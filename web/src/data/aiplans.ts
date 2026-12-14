import { aiPlanProblems, closestPreset, keepsThePast, toProgram, type AiPlan } from '../core/aiplan';
import type { Program } from '../core/program-rules';
import { addMadeProgram } from '../core/programs';
import { askAi, type AiError } from './ai';
import { onUser, supabase, user } from './auth';
import { programsChanged } from './programs';

/* Plans the app's AI made (Big build 5, Part E): on the account (ai_plans:
   only its owner reads or changes it; scripts/db/2026-12-05-ai.sql), with a
   copy on the phone so a program under way opens at once. Each is checked
   by the presets' own rules before the singer sees it; two failed tries and
   the closest preset is offered instead. The research the AI used is kept
   with the plan and never shown, like a lesson's sources. */

export interface Made {
  readonly program: Program;
  readonly research: ReadonlyArray<{ readonly id: string; readonly used_for: string }>;
  /** where a goal needs ears, the AI's line that a coach can hear what the app can't */
  readonly coach: string;
  readonly by: string;
  readonly version: number;
}

const KEY = 'rp.aiplans';
function kept(): Made[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function keep(all: Made[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, 12)));
  } catch {
    /* nowhere to keep it */
  }
}
/* every plan this phone keeps is known to the app at once, so a run of one opens */
kept().forEach((m) => addMadeProgram(m.program));

/* a plan deleted on this phone (Build 16, Part 6): hidden on the account (hidden_at; nothing is deleted), and left
   out here at once, even before the account has it */
const HIDDEN = () => 'rp.aiplans.hidden.' + (user()?.id ?? 'out');
function hiddenHere(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(HIDDEN()) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
/** this account's plans, newest first, as this phone knows them */
export const myMade = (): Made[] => kept().filter((m) => m.by === user()?.id && !hiddenHere().includes(m.program.id));

/** Delete a plan Canta built: out of the list now; hidden on the account (sent again later if it can't be now) */
export async function hidePlan(programId: string): Promise<boolean> {
  try {
    localStorage.setItem(HIDDEN(), JSON.stringify([...new Set([...hiddenHere(), programId])]));
  } catch {
    /* not kept on this phone: the account still hides it */
  }
  programsChanged();
  return sendHidden();
}
async function sendHidden(): Promise<boolean> {
  const me = user()?.id;
  const ids = hiddenHere().filter((p) => p.startsWith('ai-')).map((p) => p.slice(3));
  if (!me || !ids.length) return !ids.length;
  try {
    const r = await supabase.from('ai_plans').update({ hidden_at: new Date().toISOString() }).eq('student_id', me).in('id', ids).is('hidden_at', null).select('id');
    return !r.error;
  } catch {
    return false;
  }
}

/** this account's plans from the account (kept on the phone too) */
export async function pullMade(): Promise<Made[]> {
  const me = user()?.id;
  if (!me) return [];
  void sendHidden();
  const { data, error } = await supabase.from('ai_plans').select('id,plan,research,version').eq('student_id', me).is('hidden_at', null).order('created_at', { ascending: false }).limit(6);
  if (error || !data) return myMade();
  const got: Made[] = (data as Array<{ id: string; plan: { program: Program; coach?: string }; research: Made['research']; version: number }>)
    .filter((r) => r.plan?.program?.id === 'ai-' + r.id && !hiddenHere().includes('ai-' + r.id))
    .map((r) => ({ program: r.plan.program, coach: r.plan.coach ?? '', research: r.research ?? [], by: me, version: r.version }));
  got.forEach((m) => addMadeProgram(m.program));
  keep([...got, ...kept().filter((m) => m.by !== me)]);
  /* a run of one of these, pulled before it was known, now opens */
  programsChanged();
  return got;
}
let started = false;
export function startMadeSync(): void {
  if (started) return;
  started = true;
  onUser((u) => u && void pullMade());
  if (user()) void pullMade();
}

export type MakeResult =
  | { readonly kind: 'made'; readonly made: Made; readonly saved: boolean }
  | { readonly kind: 'preset'; readonly preset: Program; readonly problems: readonly string[] }
  | { readonly kind: 'error'; readonly why: AiError };


/** "Make me a plan": the AI builds one from the singer's profile (read on the server); the rules check, a second try with what failed, then the closest preset */
export async function makePlan(wish: string, onStep?: (s: 'making' | 'checking') => void): Promise<MakeResult> {
  const me = user()?.id;
  if (!me) return { kind: 'error', why: 'signed_out' };
  const id = crypto.randomUUID();
  let problems: string[] = [];
  let last: Program | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    onStep?.('making');
    const r = await askAi<AiPlan>({ kind: 'plan', wish, retry: attempt > 0, problems });
    if (!r.ok) {
      if (attempt === 0 || !last) return { kind: 'error', why: r.why };
      break;
    }
    onStep?.('checking');
    last = toProgram(r.data, 'ai-' + id);
    problems = aiPlanProblems(last);
    if (!problems.length) {
      const made: Made = { program: last, research: (r.data.research ?? []).slice(0, 20), coach: (r.data.coach ?? '').slice(0, 300), by: me, version: 1 };
      const { error } = await supabase.from('ai_plans').insert({ id, plan: { program: made.program, coach: made.coach }, research: made.research, version: 1 });
      addMadeProgram(made.program);
      keep([made, ...kept()]);
      return { kind: 'made', made, saved: !error };
    }
  }
  return { kind: 'preset', preset: closestPreset(last), problems };
}

/* ---------------- the weekly change ---------------- */

export type WeekResult =
  | { readonly kind: 'same'; readonly summary: string }
  | { readonly kind: 'change'; readonly summary: string; readonly next: Made }
  | { readonly kind: 'failed' }
  | { readonly kind: 'error'; readonly why: AiError };

/** what the AI would change for next week: checked by the rules, and the days already sung left as they were; two tries */
export async function proposeWeek(made: Made, day: number, week: Record<string, unknown>): Promise<WeekResult> {
  let problems: string[] = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await askAi<{ summary: string; changed: boolean; plan: AiPlan }>({ kind: 'adjust', plan: made.program, day, week, retry: attempt > 0, problems });
    if (!r.ok) return attempt === 0 ? { kind: 'error', why: r.why } : { kind: 'failed' };
    const summary = (r.data.summary ?? '').slice(0, 400);
    if (!r.data.changed) return { kind: 'same', summary };
    const next = toProgram(r.data.plan, made.program.id);
    problems = [...aiPlanProblems(next), ...keepsThePast(made.program, next, day)];
    if (!problems.length) return { kind: 'change', summary, next: { ...made, program: next, version: made.version + 1 } };
  }
  return { kind: 'failed' };
}

/** the singer's plan, changed (by itself, or after their yes) */
export async function applyWeek(next: Made): Promise<boolean> {
  addMadeProgram(next.program);
  keep([next, ...kept().filter((m) => m.program.id !== next.program.id)]);
  const { error } = await supabase.from('ai_plans').update({ plan: { program: next.program, coach: next.coach }, version: next.version, updated_at: new Date().toISOString() })
    .eq('id', next.program.id.slice(3));
  return !error;
}
