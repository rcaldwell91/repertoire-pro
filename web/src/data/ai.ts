import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { accessToken, supabase, user } from './auth';

/* The app's AI (Big build 5). Every call goes to the server function "ai"
   (web/supabase/functions/ai), which holds the key, checks the account and
   the daily limits, and keeps no content. The app never holds a key. */

export type AiError = 'signed_out' | 'not_confirmed' | 'bad_request' | 'off' | 'not_ready' | 'daily' | 'plans' | 'burst' | 'failed' | 'offline';
const KNOWN: readonly AiError[] = ['signed_out', 'not_confirmed', 'bad_request', 'off', 'not_ready', 'daily', 'plans', 'burst', 'failed'];

export type AiResult<T> = { ok: true; data: T } | { ok: false; why: AiError };

/** how long an answer may take before the app says so and lets the singer try again (Build 13: it could wait for
    ever); a plan is built and checked twice on the server, so it gets longer */
export const AI_WAIT_MS = { answer: 45_000, plan: 150_000 } as const;

export async function askAi<T>(body: Record<string, unknown>): Promise<AiResult<T>> {
  const token = user() ? await accessToken() : null;
  if (!token) return { ok: false, why: 'signed_out' };
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), body.kind === 'plan' || body.kind === 'adjust' ? AI_WAIT_MS.plan : AI_WAIT_MS.answer);
  try {
    const r = await fetch(SUPABASE_URL + '/functions/v1/ai', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, apikey: SUPABASE_KEY, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: stop.signal,
    });
    const json = (await r.json().catch(() => null)) as (T & { error?: string }) | null;
    if (r.ok && json && !json.error) return { ok: true, data: json };
    const why = json?.error as AiError | undefined;
    return { ok: false, why: why && KNOWN.includes(why) ? why : r.status === 401 ? 'signed_out' : 'failed' };
  } catch {
    /* no answer in time: it didn't answer, try again; no signal: offline */
    return { ok: false, why: stop.signal.aborted ? 'failed' : 'offline' };
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- help requests: a question for a person ---------------- */

export interface HelpRequest {
  readonly id: string;
  readonly question: string;
  readonly status: 'open' | 'answered' | 'closed';
  readonly reply: string | null;
  readonly created_at: string;
}

/** the singer's own questions to a person, newest first */
export async function myHelpRequests(): Promise<HelpRequest[] | null> {
  const me = user()?.id;
  if (!me) return null;
  const { data, error } = await supabase.from('help_requests').select('id,question,status,reply,created_at').eq('student_id', me).order('created_at', { ascending: false }).limit(20);
  return error ? null : (data as HelpRequest[]);
}

/** Withdraw (Build 16, Part 6): the singer's own open question is closed; nothing is deleted */
export async function withdrawHelp(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.rpc('withdraw_help', { p_id: id });
    return !error;
  } catch {
    return false;
  }
}

/** ask a person straight away (no AI): kept for the owner and admins with "help users" */
export async function askPerson(question: string): Promise<boolean> {
  const q = question.trim().slice(0, 1000);
  if (!q || !user()) return false;
  const { error } = await supabase.from('help_requests').insert({ question: q, reason: 'asked_person' });
  return !error;
}
