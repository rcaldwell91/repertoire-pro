/* The app's AI (Big build 5, Parts B to E): every AI call goes through here.
   - The key is the Supabase secret ANTHROPIC_API_KEY: never in the app, the
     repo, a report or a log.
   - Only signed-in accounts with a confirmed email; the owner's daily caps and
     a per-minute burst limit (ai_settings), counted from ai_calls.
   - ai_calls keeps who, when, which feature and the token counts: never
     content. A help request (the question only) is kept when the AI can't
     answer or the singer asks for a person; a plan is kept by the app, in
     ai_plans, once it passes the rules check. Nothing else a singer types is
     kept here.
   Deployed with verify_jwt on. Source: web/supabase/functions/ai. */
import Anthropic from 'npm:@anthropic-ai/sdk@1.12.0';
import { createClient } from 'npm:@supabase/supabase-js@2.117.2';
import { CARE_LESSONS, EXERCISE_IDS, LESSON_IDS, PRESET_IDS, RESEARCH, SETUP_NAMES } from './knowledge.ts';
import { FREE_LIMITS } from '../../../src/core/billing.ts';
import { adjustSchema, assistantSchema, capFor, helpSchema, planProfile, planSchema, readIn, refusal, type In, type Kind, type Limits, type Outcome } from './logic.ts';
import { ADJUST, ASSISTANT, HELP, PLAN, RULES } from './prompts.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const refuse = (status: number, error: string) => reply(status, { error });

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(URL_, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });


const RESEARCH_IDS = RESEARCH.map((r) => r.id);
const TASK: Record<Kind, { text: string; cacheTask: boolean; schema: unknown; max: number; thinking: boolean }> = {
  help: { text: HELP, cacheTask: false, schema: helpSchema(LESSON_IDS), max: 1200, thinking: false },
  assistant: { text: ASSISTANT, cacheTask: false, schema: assistantSchema(LESSON_IDS), max: 1200, thinking: false },
  plan: { text: PLAN, cacheTask: true, schema: planSchema(EXERCISE_IDS, LESSON_IDS, PRESET_IDS, RESEARCH_IDS), max: 24000, thinking: true },
  adjust: { text: ADJUST, cacheTask: true, schema: adjustSchema(EXERCISE_IDS, LESSON_IDS, PRESET_IDS, RESEARCH_IDS), max: 24000, thinking: true },
};

/** the singer's own profile, from the account (never from the phone): what a plan is built from; the fields are picked in logic.ts (planProfile), never the birthday */
async function profileOf(user: { id: string; user_metadata?: Record<string, unknown> }) {
  const { data } = await db.from('profiles').select('experience,range_lo,range_hi').eq('id', user.id).maybeSingle();
  return planProfile(data, user.user_metadata?.setup, SETUP_NAMES);
}

type Msg = { role: 'user' | 'assistant'; content: string };
async function messagesFor(x: In, user: { id: string; user_metadata?: Record<string, unknown> }): Promise<Msg[]> {
  const past = (h: ReadonlyArray<{ q: string; a: string }>): Msg[] => h.flatMap((t) => [{ role: 'user' as const, content: t.q }, ...(t.a ? [{ role: 'assistant' as const, content: t.a }] : [])]);
  switch (x.kind) {
    case 'help':
      return [...past(x.history), { role: 'user', content: x.question }];
    case 'assistant': {
      const songs = x.songs.length ? x.songs.map((s) => `${s.id}: ${s.title}`).join('\n') : '(none)';
      return [...past(x.history), { role: 'user', content: `Screen open: ${x.screen || 'unknown'}\nThe singer's songs (id: title):\n${songs}\n\nThe singer says: ${x.message}` }];
    }
    case 'plan': {
      const p = await profileOf(user);
      const again = x.retry && x.problems.length ? `\n\nYour last plan failed the rules check:\n- ${x.problems.join('\n- ')}\nBuild it again and fix these.` : '';
      return [{ role: 'user', content: `The singer's profile:\n${JSON.stringify(p)}${x.wish ? `\nWhat they want, in their words: ${x.wish}` : ''}${again}` }];
    }
    case 'adjust': {
      const again = x.retry && x.problems.length ? `\n\nYour last plan failed the rules check:\n- ${x.problems.join('\n- ')}\nFix these.` : '';
      return [{ role: 'user', content: `The plan under way:\n${JSON.stringify(x.plan)}\n\nToday is day ${x.day + 1}.\nLast week:\n${JSON.stringify(x.week)}${again}` }];
    }
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return refuse(405, 'bad_request');

  /* who: a signed-in account, email confirmed (decided here, never from what the phone says) */
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: got } = await db.auth.getUser(jwt);
  const user = got?.user;
  if (!user) return refuse(401, 'signed_out');
  if (!user.email_confirmed_at) return refuse(403, 'not_confirmed');

  let raw: unknown;
  try {
    const text = await req.text();
    if (text.length > 60000) return refuse(413, 'bad_request');
    raw = JSON.parse(text);
  } catch {
    return refuse(400, 'bad_request');
  }
  const x = readIn(raw);
  if (!x) return refuse(400, 'bad_request');

  /* silent while the singer sings: nothing is sent to the AI, nothing is counted */
  if (x.kind === 'assistant' && x.singing) return reply(200, { silent: true });

  const { data: s } = await db.from('ai_settings').select('*').eq('id', 1).single();
  if (!s?.enabled) return refuse(503, 'off');
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return refuse(503, 'not_ready');

  /* counted first, then checked, so calls made at the same moment can't all slip under the caps */
  const { data: row, error: rowErr } = await db.from('ai_calls').insert({ student_id: user.id, feature: x.kind, model: s.model, ok: false }).select('id').single();
  if (rowErr || !row) return refuse(502, 'failed');
  const midnight = new Date();
  midnight.setUTCHours(0, 0, 0, 0);
  const minute = new Date(Date.now() - 60e3).toISOString();
  const count = async (since: string, plans: boolean) => {
    let q = db.from('ai_calls').select('id', { count: 'exact', head: true }).eq('student_id', user.id).gte('at', since);
    if (plans) q = q.in('feature', ['plan', 'adjust']);
    const { count: n } = await q;
    return n ?? 0;
  };
  const [today, plansToday, lastMinute] = await Promise.all([count(midnight.toISOString(), false), count(midnight.toISOString(), true), count(minute, false)]);
  /* the free plan has fewer messages a day, but only once the server's billing flag is on (Big build 10, Part 4; off: nobody is limited) */
  let limits = s as Limits;
  const { data: bill } = await db.from('billing_settings').select('billing_on').eq('id', 1).maybeSingle();
  if (bill?.billing_on) {
    const { data: sub } = await db.from('subscriptions').select('plan,status,current_period_end,grace_until').eq('user_id', user.id).maybeSingle();
    const { data: acc } = await db.rpc('plan_access', { p_plan: sub?.plan ?? null, p_status: sub?.status ?? null, p_end: sub?.current_period_end ?? null, p_grace: sub?.grace_until ?? null });
    limits = capFor(limits, acc === 'plan1' || acc === 'plan2' ? acc : 'free', FREE_LIMITS.aiMessagesPerDay);
  }
  const no = refusal(limits, { today, plansToday, lastMinute }, x.kind, 'retry' in x && x.retry);
  if (no) {
    await db.from('ai_calls').delete().eq('id', row.id);
    return refuse(no === 'off' ? 503 : 429, no);
  }

  const task = TASK[x.kind];
  const client = new Anthropic({ apiKey: key });
  let out: Record<string, unknown> | null = null;
  /* the call's token counts (numbers only), so a test run can add up its real cost */
  let usage: Record<string, number> | null = null;
  try {
    const params = {
      model: s.model as string,
      max_tokens: task.max,
      system: [
        { type: 'text' as const, text: RULES, cache_control: { type: 'ephemeral' as const } },
        { type: 'text' as const, text: task.text, ...(task.cacheTask ? { cache_control: { type: 'ephemeral' as const } } : {}) },
      ],
      messages: await messagesFor(x, user),
      ...(task.thinking ? {} : { thinking: { type: 'disabled' as const } }),
      output_config: { effort: task.thinking ? ('medium' as const) : ('low' as const), format: { type: 'json_schema' as const, schema: task.schema as Record<string, unknown> } },
    };
    const msg = await client.messages.stream(params as Parameters<typeof client.messages.stream>[0]).finalMessage();
    const u = msg.usage;
    usage = { input_tokens: u.input_tokens, output_tokens: u.output_tokens, cache_read_tokens: u.cache_read_input_tokens ?? 0, cache_write_tokens: u.cache_creation_input_tokens ?? 0 };
    await db.from('ai_calls').update({
      input_tokens: u.input_tokens, output_tokens: u.output_tokens,
      cache_read_tokens: u.cache_read_input_tokens ?? 0, cache_write_tokens: u.cache_creation_input_tokens ?? 0,
      ok: msg.stop_reason === 'end_turn',
    }).eq('id', row.id);
    const text = msg.content.find((b) => b.type === 'text');
    if (msg.stop_reason === 'end_turn' && text && text.type === 'text') out = JSON.parse(text.text);
  } catch (e) {
    /* the kind of fault only: never the request or the answer */
    console.error('ai call failed', e instanceof Anthropic.APIError ? e.status : (e as Error)?.name);
  }
  if (!out) return reply(502, { error: 'failed', usage });

  /* a person will reply: the question alone is kept, for the owner and admins with "help users" */
  let person = false;
  if (x.kind === 'help' || x.kind === 'assistant') {
    const outcome = out.outcome as Outcome;
    if (outcome === 'cannot_answer' || outcome === 'wants_person') {
      const { error } = await db.from('help_requests').insert({
        student_id: user.id, question: (x.kind === 'help' ? x.question : x.message).slice(0, 1000), reason: outcome === 'cannot_answer' ? 'ai_could_not' : 'asked_person',
      });
      person = !error;
    }
    if (outcome === 'care') out.lessons = [...new Set([...['stop', 'rest', 'doctor'].filter((l) => CARE_LESSONS.includes(l)), ...((out.lessons as string[]) ?? [])])].slice(0, 3);
  }
  return reply(200, { ...out, person, ai: true, usage });
});
