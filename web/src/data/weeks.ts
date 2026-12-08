import { exercise, measures } from '../core/exercises';
import { dayOf } from '../core/streak';
import type { By, RangeFound, Rating, Row } from '../core/weeks';
import { onUser, supabase, user } from './auth';
import type { Run } from './programs';
import { keptResults, unsentMine } from './results';

/* The weekly wrap-up's and the monthly page's data (Robert, Big build 4,
   Parts 2 and 3). Everything is the singer's own: their results and takes on
   the account when signed in (with any this phone kept that never reached
   it), this phone's when signed out. Their weekly rating is kept per account
   (weekly_ratings; scripts/db/2026-12-04-weekly-ratings.sql) with a copy on
   the phone; until that table is in, on the phone only, and the page says so. */

const who = () => user()?.id ?? 'signed-out';
const SEEN_KEY = () => 'rp.wrapup.seen.' + who();
const RATE_KEY = () => 'rp.ratings.' + who();
const OFFER_KEY = () => 'rp.rangeoffer.' + who();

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
export function onWeeks(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const told = () => listeners.forEach((f) => f());

/** how an exercise is measured: its score (%) when pitch is scored, its seconds when it is timed (Steady hiss, Long soft notes); nothing else */
export function byOf(id: string): By {
  const e = exercise(id);
  if (!e) return null;
  const m = measures(e);
  return m === 'pitch' ? 'pct' : m === 'time' ? 'seconds' : null;
}
export const isExercise = (id: string): boolean => !!exercise(id);

export interface Mine {
  readonly rows: Row[];
  /** where they came from: the account (with this phone's unsent), this phone only, or this phone because the account couldn't be reached */
  readonly from: 'account' | 'phone' | 'unreached';
}

/** the singer's own results (and the days they kept a take) since a day */
export async function myRows(since: string): Promise<Mine> {
  const me = user()?.id ?? null;
  const phone: Row[] = keptResults().filter((r) => (r.by ?? null) === me && dayOf(r.created_at) >= since)
    .map((r) => ({ app_ex_id: r.app_ex_id, created_at: r.created_at, level: r.level ?? null, pct: r.pct ?? null, seconds: r.seconds ?? null, details: r.details }));
  if (!me) return { rows: phone, from: 'phone' };
  try {
    const iso = new Date(since + 'T00:00:00').toISOString();
    const [res, takes] = await Promise.all([
      supabase.from('results').select('id,app_ex_id,created_at,level,pct,seconds,details').eq('student_id', me).gte('created_at', iso).order('created_at', { ascending: false }).limit(5000),
      supabase.from('takes').select('created_at').eq('student_id', me).gte('created_at', iso).order('created_at', { ascending: false }).limit(2000),
    ]);
    if (res.error) return { rows: phone, from: 'unreached' };
    /* not one the account already has (its answer lost on the way): never counted twice (Big build 8, Part 2) */
    const have = new Set((res.data as Array<{ id: string }>).map((r) => r.id));
    const unsent = unsentMine(me, have).filter((r) => dayOf(r.created_at) >= since)
      .map((r) => ({ app_ex_id: r.app_ex_id, created_at: r.created_at, level: r.level ?? null, pct: r.pct ?? null, seconds: r.seconds ?? null, details: r.details }));
    const kept = (takes.data ?? []).map((t) => ({ app_ex_id: 'take', created_at: t.created_at as string }));
    return { rows: [...(res.data as Array<Row & { id?: string }>).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'id')) as unknown as Row), ...unsent, ...kept], from: 'account' };
  } catch {
    return { rows: phone, from: 'unreached' };
  }
}

/** the first day the weeks count from: the program's first day, or sign-up, or (signed out, no program) the first day this phone kept anything */
export function anchorDay(run: Run | null, rows: readonly Row[]): string | null {
  if (run) return run.started_on;
  const u = user();
  if (u?.since) return dayOf(u.since);
  return rows.map((r) => dayOf(r.created_at)).sort()[0] ?? null;
}

/* ---------------- opened or put off ---------------- */

export const seenWeeks = (): string[] => readLocal<string[]>(SEEN_KEY(), []);
export function markSeen(from: string): void {
  writeLocal(SEEN_KEY(), [...new Set([...seenWeeks(), from])]);
  told();
}

/* ---------------- the range retest offer: about once a month ---------------- */

export const lastRangeOffer = (): string | null => readLocal<string | null>(OFFER_KEY(), null);
export function markRangeOffered(day: string): void {
  writeLocal(OFFER_KEY(), day);
}
/** range tests found, from the Range check's results (Build 4 keeps the notes found with each) */
export function rangesFound(rows: readonly Row[]): RangeFound[] {
  return rows.flatMap((r) => {
    const d = r.details as { lo?: unknown; hi?: unknown } | null | undefined;
    return r.app_ex_id === 'rangecheck' && d && typeof d.lo === 'number' && typeof d.hi === 'number' ? [{ at: r.created_at, lo: d.lo, hi: d.hi }] : [];
  });
}

/* ---------------- the singer's own rating of the week ---------------- */

export function keptRatings(): Rating[] {
  return readLocal<Rating[]>(RATE_KEY(), []);
}

/** the account's ratings (newest for each week), with any this phone kept that never reached it */
export async function pullRatings(): Promise<Rating[]> {
  const me = user()?.id;
  const phone = keptRatings();
  if (!me) return phone;
  try {
    const { data, error } = await supabase.from('weekly_ratings').select('week,comfort,confidence,note,created_at').eq('student_id', me).order('created_at', { ascending: false }).limit(200);
    if (error || !data) return phone;
    const newest = new Map<string, Rating>();
    for (const r of data as Array<Rating & { created_at: string }>) if (!newest.has(r.week)) newest.set(r.week, { week: r.week, comfort: r.comfort, confidence: r.confidence, note: r.note });
    for (const r of phone) if (!newest.has(r.week)) newest.set(r.week, r);
    const all = [...newest.values()].sort((a, b) => b.week.localeCompare(a.week));
    writeLocal(RATE_KEY(), all);
    return all;
  } catch {
    return phone;
  }
}

/** a rating as this phone keeps it: whether it has reached the account */
type KeptRating = Rating & { readonly sent?: boolean };

/** save the week's rating: on the phone at once, and on the account when signed in */
export async function saveRating(r: Rating): Promise<'online' | 'phone' | 'unsent'> {
  const me = user()?.id;
  const keep = (sent: boolean) => writeLocal(RATE_KEY(), [{ ...r, sent }, ...(keptRatings() as KeptRating[]).filter((x) => x.week !== r.week)]);
  keep(false);
  told();
  if (!me) return 'phone';
  try {
    const { error } = await supabase.from('weekly_ratings').insert({ student_id: me, week: r.week, comfort: r.comfort, confidence: r.confidence, note: r.note?.trim() || null });
    if (error) return 'unsent';
    keep(true);
    return 'online';
  } catch {
    return 'unsent';
  }
}

/** Ratings this phone kept for the signed-in account that never reached it
    (before the account's table was in, 4 Dec, or saved offline) go up now:
    the account's newest for a week wins, so one already there is not sent
    again. Ratings made signed out stay on the phone, as a program does. */
export async function sendRatings(): Promise<number> {
  const me = user()?.id;
  if (!me) return 0;
  const kept = keptRatings() as KeptRating[];
  const unsent = kept.filter((r) => r.sent !== true);
  if (!unsent.length) return 0;
  try {
    const { data, error } = await supabase.from('weekly_ratings').select('week').eq('student_id', me);
    if (error || !data) return 0;
    const there = new Set((data as Array<{ week: string }>).map((x) => x.week));
    let sent = 0;
    const next: KeptRating[] = [];
    for (const r of kept) {
      if (r.sent === true || there.has(r.week)) {
        next.push({ ...r, sent: true });
        continue;
      }
      const { error: e } = await supabase.from('weekly_ratings').insert({ student_id: me, week: r.week, comfort: r.comfort, confidence: r.confidence, note: r.note?.trim() || null });
      if (!e) sent++;
      next.push({ ...r, sent: !e });
    }
    writeLocal(RATE_KEY(), next);
    return sent;
  } catch {
    return 0;
  }
}

let syncing = false;
/** on each sign-in, and when the phone comes back online */
export function startRatingSync(): void {
  if (syncing) return;
  syncing = true;
  onUser(() => void sendRatings());
  window.addEventListener('online', () => void sendRatings());
  void sendRatings();
}
