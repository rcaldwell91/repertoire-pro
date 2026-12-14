import type { Level } from '../core/exercises';
import { programById, type Checkin, type DayPlan, type PlannedPart } from '../core/programs';
import { LINE_ID } from '../core/results';
import { dayOf } from '../core/streak';
import { lessonResultId } from '../core/lessons';
import { onUser, supabase, user } from './auth';
import { keptRange } from './range';
import { keptResults, saveResult } from './results';

/* A singer's program and daily check-ins (Robert, Big build 3, Part 3),
   kept per account: signed in, on the account (program_runs, checkins:
   only the owner can read them; scripts/db/2026-12-04-programs.sql), with a
   copy on the phone so Train shows it at once; signed out, on the phone
   only, under "signed-out". */

export interface Run {
  readonly id?: string;
  readonly program: string;
  /** the first day, on the phone's calendar */
  readonly started_on: string;
  /** "changes by itself" or "asks first": the singer's own pick, no default */
  readonly adjust: 'auto' | 'ask';
  readonly moves: Readonly<Record<string, Level>>;
  /** the top note when it started (for "a higher top note") */
  readonly baseline: { readonly top?: number | null; readonly easyWeeks?: readonly number[]; readonly extras?: Readonly<Record<string, readonly string[]>> };
  readonly ended_at?: string | null;
  /** a change made on this phone that hasn't reached the account yet (Big build 7, Part 4) */
  readonly unsent?: boolean;
}

const who = () => user()?.id ?? 'signed-out';
const RUN_KEY = () => 'rp.program.' + who();
const CHECK_KEY = () => 'rp.checkins.' + who();
const TICK_KEY = () => 'rp.ticks.' + who();
/** a run ended on this phone whose end hasn't reached the account yet */
const ENDED_KEY = () => 'rp.program.ended.' + who();
/** past runs this phone has seen end (Build 16, Part 6): the Programs page's Past, with the account's */
const PAST_KEY = () => 'rp.program.past.' + who();

function readLocal<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function writeLocal(key: string, v: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* nowhere to keep it on this phone */
  }
}
const listeners = new Set<() => void>();
export function onProgram(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const told = () => listeners.forEach((f) => f());
/** something a program depends on changed (an AI plan arrived from the account, Big build 5) */
export const programsChanged = (): void => told();

/** the program under way, as this phone knows it now */
export function keptRun(): Run | null {
  const r = readLocal<Run | null>(RUN_KEY(), null);
  return r && !r.ended_at && programById(r.program) ? r : null;
}

/** the program under way: from the account when signed in (kept on the phone too).
    A change this phone hasn't sent yet is sent first, never overwritten by the account's older copy. */
export async function pullRun(): Promise<Run | null> {
  const me = user()?.id;
  if (!me) return keptRun();
  await sendRun();
  const mine = readLocal<Run | null>(RUN_KEY(), null);
  if (mine?.unsent) return keptRun();
  const { data, error } = await supabase.from('program_runs').select('id,program,started_on,adjust,moves,baseline,ended_at')
    .eq('student_id', me).is('ended_at', null).order('created_at', { ascending: false }).limit(1);
  if (error) return keptRun();
  const r = (data?.[0] as Run | undefined) ?? null;
  writeLocal(RUN_KEY(), r);
  told();
  return r;
}

/** start a program today; whether it changes by itself or asks first is the singer's pick */
export async function startRun(program: string, adjust: Run['adjust']): Promise<{ run: Run; where: 'online' | 'phone' }> {
  const run: Run = { program, started_on: dayOf(Date.now()), adjust, moves: {}, baseline: { top: keptRange()?.hi ?? null } };
  const me = user()?.id;
  let saved: Run = run;
  let where: 'online' | 'phone' = 'phone';
  /* the one under way ends now: it goes into Past (Build 16, Part 6), signed in or out */
  const ending = keptRun();
  if (ending) writeLocal(PAST_KEY(), [{ ...ending, unsent: undefined, ended_at: new Date().toISOString() }, ...readLocal<Run[]>(PAST_KEY(), [])].slice(0, 20));
  if (me) {
    const was = keptRun();
    if (was?.id) await supabase.from('program_runs').update({ ended_at: new Date().toISOString() }).eq('id', was.id);
    const { data, error } = await supabase.from('program_runs').insert({ student_id: me, ...run }).select('id,program,started_on,adjust,moves,baseline,ended_at').single();
    if (!error && data) {
      saved = data as Run;
      where = 'online';
    } else saved = { ...run, unsent: true };          /* the account didn't answer: sent later, never left on the phone for good (Build 13) */
  }
  writeLocal(RUN_KEY(), saved);
  told();
  return { run: saved, where };
}

/** change the run under way: a level moved, the start measure, or its end.
    Kept on this phone at once, marked unsent; sent to the account when signed
    in, and only marked sent once the account has it. With no signal it stays
    unsent and goes up when the phone is back online, or at the next sign-in
    (Big build 7, Part 4; as the weekly ratings do). */
export async function changeRun(patch: Partial<Pick<Run, 'moves' | 'baseline' | 'adjust' | 'ended_at'>>): Promise<Run | null> {
  const r = keptRun();
  if (!r) return null;
  /* a run not on the account yet stays marked to send (Build 13) */
  const next: Run = { ...r, ...patch, unsent: !!user() && (!!r.id || !!r.unsent) };
  if (next.ended_at) {
    writeLocal(PAST_KEY(), [{ ...next, unsent: undefined }, ...readLocal<Run[]>(PAST_KEY(), [])].slice(0, 20));
    writeLocal(RUN_KEY(), null);
    if (next.unsent) writeLocal(ENDED_KEY(), { id: r.id, ended_at: next.ended_at });
  } else writeLocal(RUN_KEY(), next);
  told();
  if (next.unsent) await sendRun();
  return next.ended_at ? null : keptRun();
}

/** whether the plan under way has a change the account doesn't have yet */
export function runUnsent(): boolean {
  return !!readLocal<Run | null>(RUN_KEY(), null)?.unsent || !!readLocal<unknown>(ENDED_KEY(), null);
}

/** send this phone's unsent change to the plan (and an unsent end) to the account; true when nothing is left unsent */
export async function sendRun(): Promise<boolean> {
  if (!user()) return !runUnsent();
  try {
    const ended = readLocal<{ id?: string; ended_at: string } | null>(ENDED_KEY(), null);
    if (ended?.id) {
      const { error } = await supabase.from('program_runs').update({ ended_at: ended.ended_at }).eq('id', ended.id);
      if (!error) writeLocal(ENDED_KEY(), null);
    }
    const r = readLocal<Run | null>(RUN_KEY(), null);
    /* a program started while the account couldn't be reached: put it there now (Build 13) */
    if (r?.unsent && !r.id && !r.ended_at) {
      const { unsent: _u, ...row } = r;
      void _u;
      const { data, error } = await supabase.from('program_runs').insert({ student_id: user()!.id, ...row }).select('id,program,started_on,adjust,moves,baseline,ended_at').single();
      if (!error && data) {
        const now = readLocal<Run | null>(RUN_KEY(), null);
        if (now && !now.id && now.program === r.program && now.started_on === r.started_on) writeLocal(RUN_KEY(), { ...(data as Run), moves: now.moves, baseline: now.baseline, adjust: now.adjust, unsent: JSON.stringify(now.moves) !== JSON.stringify(r.moves) });
      }
    }
    if (r?.unsent && r.id) {
      const { data, error } = await supabase.from('program_runs').update({ moves: r.moves, baseline: r.baseline, adjust: r.adjust })
        .eq('id', r.id).select('id');
      /* sent only when the account says the row was changed */
      if (!error && data && data.length === 1) {
        const now = readLocal<Run | null>(RUN_KEY(), null);
        if (now && now.id === r.id && JSON.stringify({ ...now, unsent: true }) === JSON.stringify({ ...r, unsent: true })) writeLocal(RUN_KEY(), { ...now, unsent: false });
      }
    }
  } catch {
    /* no signal: stays unsent */
  }
  told();
  return !runUnsent();
}

let runSyncing = false;
/** on each sign-in, and when the phone comes back online */
export function startRunSync(): void {
  if (runSyncing) return;
  runSyncing = true;
  onUser(() => void sendRun().then(() => sendCheckins()));
  window.addEventListener('online', () => void sendRun().then(() => sendCheckins()));
  void sendRun().then(() => sendCheckins());
}

export const endRun = () => changeRun({ ended_at: new Date().toISOString() });

/* ---------------- check-ins ---------------- */

export function keptCheckins(): Checkin[] {
  return readLocal<Checkin[]>(CHECK_KEY(), []);
}

/** the account's check-ins (the last 60 days), with any this phone kept that never reached it */
export async function pullCheckins(): Promise<Checkin[]> {
  const me = user()?.id;
  const phone = keptCheckins();
  if (!me) return phone;
  const since = dayOf(Date.now() - 60 * 86400e3);
  const { data, error } = await supabase.from('checkins').select('day,felt,throat,note').eq('student_id', me).gte('day', since).order('day', { ascending: false });
  if (error) return phone;
  const all = [...(data as Checkin[]), ...phone.filter((c) => !(data as Checkin[]).some((d) => d.day === c.day))];
  /* still to send: those only on this phone (kept with their mark) */
  writeLocal(CHECK_KEY(), all);
  return all;
}

/** save today's check-in: kept on the phone at once, and on the account when signed in */
export async function saveCheckin(c: Checkin): Promise<'online' | 'phone'> {
  const me = user()?.id;
  /* kept on the phone at once, marked to send until the account has it (Build 13: one saved with no signal never got there) */
  writeLocal(CHECK_KEY(), [{ ...c, ...(me ? { unsent: true } : {}) }, ...keptCheckins().filter((x) => x.day !== c.day)]);
  if (!me) return 'phone';
  return (await sendCheckins()) ? 'online' : 'phone';
}

/** send every check-in this phone kept for this account that never reached it; true once none is left */
export async function sendCheckins(): Promise<boolean> {
  const me = user()?.id;
  if (!me) return false;
  const kept = keptCheckins();
  let left = false;
  const out: Checkin[] = [];
  for (const c of kept) {
    if (!(c as Checkin & { unsent?: true }).unsent) {
      out.push(c);
      continue;
    }
    /* already there (its answer was lost on the way): done, never a second one for the day; a check-in is never changed */
    const there = await supabase.from('checkins').select('id').eq('student_id', me).eq('day', c.day).limit(1);
    let done = !there.error && (there.data ?? []).length > 0;
    if (!there.error && !done) {
      const { error } = await supabase.from('checkins').insert({ student_id: me, day: c.day, felt: c.felt, throat: c.throat, note: c.note?.trim() || null });
      done = !error;
    }
    if (!done) left = true;
    out.push(done ? { day: c.day, felt: c.felt, throat: c.throat, ...(c.note ? { note: c.note } : {}) } : c);
  }
  writeLocal(CHECK_KEY(), out);
  return !left;
}

/* The assistant (Big build 5, Part D) can put a note in today's check-in
   before it is saved, with the singer's yes: kept on this phone for today,
   and shown in the check-in's note box. A saved check-in can't be changed. */
const DRAFT_KEY = () => 'rp.checkin.draft.' + who() + '.' + dayOf(Date.now());
export const checkinDraft = (): string => readLocal<string>(DRAFT_KEY(), '');
export function setCheckinDraft(text: string): void {
  writeLocal(DRAFT_KEY(), text.slice(0, 500));
  told();
}
export const checkinSavedToday = (): boolean => keptCheckins().some((c) => c.day === dayOf(Date.now()));

/** the check-in from the day before a day, if any */
export function checkinBefore(day: string, all: readonly Checkin[] = keptCheckins()): Checkin | null {
  const [y, m, d] = day.split('-').map(Number);
  const before = dayOf(new Date(y, m - 1, d - 1, 12));
  return all.find((c) => c.day === before) ?? null;
}

/* ---------------- today's ticks ---------------- */

/** today's results kept on this phone for the signed-in person (or for no one, signed out) */
function todayResults(): string[] {
  const me = user()?.id ?? null;
  const today = dayOf(Date.now());
  return keptResults().filter((r) => (r.by ?? null) === me && dayOf(r.created_at) === today).map((r) => r.app_ex_id);
}

/** parts ticked by hand today (Practice a part keeps no result: the singer says it is done) */
function handTicks(): string[] {
  const t = readLocal<{ day: string; keys: string[] } | null>(TICK_KEY(), null);
  return t && t.day === dayOf(Date.now()) ? t.keys : [];
}
export function tickByHand(key: string): void {
  writeLocal(TICK_KEY(), { day: dayOf(Date.now()), keys: [...new Set([...handTicks(), key])] });
  told();
}

/** whether a part of today's plan is done: a result saved today for it (an exercise, Practice a line, a lesson's check), or ticked by hand */
export function partDone(p: PlannedPart): boolean {
  const got = todayResults();
  if (p.kind === 'ex') return got.includes(p.id);
  if (p.kind === 'lesson') return got.includes(lessonResultId(p.id));
  if (p.to === 'line' && got.includes(LINE_ID)) return true;
  return handTicks().includes(p.key);
}

export const PROGRAM_DAY_ID = 'program-day';

/** whether today's plan has been marked done (saved as a result, so it counts as a practice day) */
export const dayMarked = () => todayResults().includes(PROGRAM_DAY_ID);

/** the whole of today's plan done: kept as a result (it counts as a practice day, whatever the plan held), once */
let marking: string | null = null;
export async function markDay(plan: DayPlan, name: string): Promise<'online' | 'phone' | null> {
  /* once a day, even when asked again before the first save has answered */
  const key = who() + ':' + dayOf(Date.now());
  if (dayMarked() || marking === key) return null;
  marking = key;
  const where = await saveResult({ kind: 'practice', label: name, app_ex_id: PROGRAM_DAY_ID, score: plan.day, out_of: plan.of });
  told();
  return where;
}

/* ---------------- past programs (Build 16, Part 6) ---------------- */

const sameRun = (a: Run, b: Run) => (a.id && b.id ? a.id === b.id : a.program === b.program && a.started_on === b.started_on);
/** programs that ended, newest first: as this phone knows them now */
export function keptPast(): Run[] {
  return readLocal<Run[]>(PAST_KEY(), []).filter((r) => !!r.ended_at);
}
/** programs that ended: the account's (signed in), with any this phone ended that the account doesn't have yet */
export async function pullPast(): Promise<Run[]> {
  const phone = keptPast();
  const me = user()?.id;
  if (!me) return phone;
  const { data, error } = await supabase.from('program_runs').select('id,program,started_on,adjust,moves,baseline,ended_at')
    .eq('student_id', me).not('ended_at', 'is', null).order('ended_at', { ascending: false }).limit(20);
  if (error || !data) return phone;
  const all = [...(data as Run[]), ...phone.filter((r) => !(data as Run[]).some((d) => sameRun(d, r)))]
    .sort((a, b) => (b.ended_at ?? '').localeCompare(a.ended_at ?? ''));
  writeLocal(PAST_KEY(), all.slice(0, 20));
  return all;
}

/* ---------------- Settings > Canta (Build 16, Part 6) ---------------- */

const ADJUST_KEY = () => 'rp.canta.adjust.' + who();
/** "Change my plan by itself" or "Ask me first": the program under way's, else the singer's last pick (none yet: null) */
export function cantaAdjust(): Run['adjust'] | null {
  return keptRun()?.adjust ?? readLocal<Run['adjust'] | null>(ADJUST_KEY(), null);
}
/** changeable any time, mid-program too: the program under way takes it at once (sent to the account like any change) */
export async function setCantaAdjust(a: Run['adjust']): Promise<void> {
  writeLocal(ADJUST_KEY(), a);
  told();
  if (keptRun()) await changeRun({ adjust: a });
}
