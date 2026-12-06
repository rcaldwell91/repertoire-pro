import type { Level } from './exercises';
import { dayOf } from './streak.ts';
import { WEEK_TUNING } from './program-tuning.ts';

/* The weekly wrap-up and the monthly page (Robert, Big build 4, Parts 2 and
   3: the Path Map decisions, 30 Nov to 3 Dec). Plain rules on what was
   saved, nothing guessed:
   - a week is 7 days from the program's first day, or from sign-up with no
     program; the wrap-up is offered once the week is over, and is optional;
   - wins first: personal bests and improvements at the same exercise and
     level, never against anyone else;
   - how they showed up: days practiced against days planned, a missed day
     counted as rest; exercises and lessons done; days the whole plan was done;
   - their own rating of the week (comfort and confidence, 1 to 5);
   - month by month: only what has enough data, like with like.
   Never: other singers, shame, money, minutes as a goal. */

export interface Row {
  readonly app_ex_id: string;
  readonly created_at: string;
  readonly level?: Level | null;
  readonly pct?: number | null;
  readonly seconds?: number | null;
  readonly details?: unknown;
}

/** how an exercise is measured, for wins and the monthly page: by its score (%), its seconds, or not at all */
export type By = 'pct' | 'seconds' | null;

const utc = (d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return Date.UTC(y, m - 1, dd);
};
export const addDays = (d: string, n: number): string => {
  const [y, m, dd] = d.split('-').map(Number);
  return dayOf(new Date(y, m - 1, dd + n, 12));
};
export const daysBetween = (a: string, b: string): number => Math.round((utc(b) - utc(a)) / 86400e3);

/** whole weeks finished since the first day */
export function weeksDone(anchor: string, today: string): number {
  return Math.max(0, Math.floor(daysBetween(anchor, today) / 7));
}

export interface Span {
  readonly n: number;
  readonly from: string;
  readonly to: string;
}
/** week n (from 1): its first and last day */
export function weekSpan(anchor: string, n: number): Span {
  const from = addDays(anchor, 7 * (n - 1));
  return { n, from, to: addDays(from, 6) };
}

/** the wrap-up to offer now: the week just finished, unless it was opened or put off already */
export function wrapUpDue(anchor: string, today: string, seen: readonly string[]): Span | null {
  const n = weeksDone(anchor, today);
  if (n < 1) return null;
  const w = weekSpan(anchor, n);
  return seen.includes(w.from) ? null : w;
}

/** the wrap-up card is offered only after a week with at least one practice day (Build 6: a week with none gets no card, the no-guilt rule) */
export function wrapUpOffered(due: Span | null, rows: readonly Row[]): Span | null {
  if (!due) return null;
  return rows.some((r) => dayOf(r.created_at) >= due.from && dayOf(r.created_at) <= due.to) ? due : null;
}

const inSpan = (r: Row, s: { from: string; to: string }) => {
  const d = dayOf(r.created_at);
  return d >= s.from && d <= s.to;
};
/* a score of 0% is a score (no notes hit) and counts; a hold of 0 seconds was not timed */
const value = (r: Row, by: Exclude<By, null>): number | null => {
  const v = by === 'pct' ? r.pct : r.seconds;
  return typeof v === 'number' && Number.isFinite(v) && (by === 'pct' ? v >= 0 : v > 0) ? v : null;
};
const avg = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export interface Win {
  readonly id: string;
  readonly level: Level | null;
  readonly by: Exclude<By, null>;
  /** 'best': beat every earlier one; 'better': this week's average beat last week's */
  readonly kind: 'best' | 'better';
  readonly was: number;
  readonly now: number;
}

/** the week's wins: personal bests and improvements, each at the same exercise and level, biggest first */
export function winsOf(rows: readonly Row[], week: Span, byOf: (id: string) => By): Win[] {
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    if (!byOf(r.app_ex_id)) continue;
    const k = r.app_ex_id + '|' + (r.level ?? '');
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const prev = { from: addDays(week.from, -7), to: addDays(week.from, -1) };
  const out: Win[] = [];
  for (const g of groups.values()) {
    const id = g[0].app_ex_id;
    const by = byOf(id)!;
    const vals = (f: (r: Row) => boolean) => g.filter(f).map((r) => value(r, by)).filter((v): v is number => v != null);
    const now = vals((r) => inSpan(r, week));
    if (!now.length) continue;
    const before = vals((r) => dayOf(r.created_at) < week.from);
    const level = g[0].level ?? null;
    if (before.length && Math.max(...now) > Math.max(...before)) {
      out.push({ id, level, by, kind: 'best', was: Math.max(...before), now: Math.max(...now) });
      continue;
    }
    const last = vals((r) => inSpan(r, prev));
    if (now.length >= WEEK_TUNING.betterMinEach && last.length >= WEEK_TUNING.betterMinEach) {
      const [a, b] = [avg(last), avg(now)];
      if (Math.round(b) > Math.round(a)) out.push({ id, level, by, kind: 'better', was: Math.round(a), now: Math.round(b) });
    }
  }
  const gain = (w: Win) => (w.now - w.was) / Math.max(1, w.was);
  return out.sort((a, b) => (a.kind === b.kind ? gain(b) - gain(a) : a.kind === 'best' ? -1 : 1));
}

export interface ShowedUp {
  /** days with anything saved */
  readonly practiced: number;
  /** days the plan had in this week (null with no program) */
  readonly planned: number | null;
  /** days off: counted as rest, never as failing */
  readonly rest: number;
  /** exercise sessions saved */
  readonly exercises: number;
  /** Learn lessons whose check was finished */
  readonly lessons: number;
  /** days the whole day's plan was finished */
  readonly planDays: number;
}

export function showedUpIn(rows: readonly Row[], week: Span, planned: number | null, isExercise: (id: string) => boolean): ShowedUp {
  const mine = rows.filter((r) => inSpan(r, week));
  const days = new Set(mine.map((r) => dayOf(r.created_at)));
  const practiced = days.size;
  const of = planned ?? 7;
  return {
    practiced,
    planned,
    rest: Math.max(0, of - practiced),
    exercises: mine.filter((r) => isExercise(r.app_ex_id)).length,
    lessons: new Set(mine.filter((r) => r.app_ex_id.startsWith('lesson-')).map((r) => r.app_ex_id)).size,
    planDays: new Set(mine.filter((r) => r.app_ex_id === 'program-day').map((r) => dayOf(r.created_at))).size,
  };
}

export interface Rating {
  /** the week's first day */
  readonly week: string;
  readonly comfort: number;
  readonly confidence: number;
  readonly note?: string | null;
}

/** a hard week: a low rating of their own, and low scores (enough of them to be sure); then next week can be easier */
export function hardWeek(rating: Rating | null, rows: readonly Row[], week: Span, byOf: (id: string) => By): boolean {
  if (!rating) return false;
  const T = WEEK_TUNING;
  if (rating.comfort > T.lowRating && rating.confidence > T.lowRating) return false;
  const pcts = rows.filter((r) => inSpan(r, week) && byOf(r.app_ex_id) === 'pct').map((r) => value(r, 'pct')).filter((v): v is number => v != null);
  return pcts.length >= T.lowScoreMin && avg(pcts) < T.lowScorePct;
}

/** whether the wrap-up offers a range retest: about once a month, never more */
export function rangeRetestDue(lastTest: string | null, lastOffer: string | null, today: string): boolean {
  const T = WEEK_TUNING.rangeEveryDays;
  return (!lastTest || daysBetween(lastTest, today) >= T) && (!lastOffer || daysBetween(lastOffer, today) >= T);
}

/* ---------------- month by month (Part 3) ---------------- */

export const monthOf = (day: string): string => day.slice(0, 7);

/** the months shown, oldest first, ending with this one */
export function monthsTo(today: string, count: number = WEEK_TUNING.monthsShown): string[] {
  const [y, m] = today.split('-').map(Number);
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 15);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export interface MonthValue {
  readonly month: string;
  readonly value: number;
  /** how many it rests on */
  readonly n: number;
}

/** the average of each month that has enough to be sure (like with like is the caller's: one exercise at one level) */
export function averageByMonth(rows: readonly Row[], by: Exclude<By, null>, months: readonly string[], min: number = WEEK_TUNING.minPerMonth): MonthValue[] {
  return months.flatMap((mo) => {
    const v = rows.filter((r) => monthOf(dayOf(r.created_at)) === mo).map((r) => value(r, by)).filter((x): x is number => x != null);
    return v.length >= min ? [{ month: mo, value: Math.round(avg(v)), n: v.length }] : [];
  });
}

/** the longest each month (one measured hold is a sure number) */
export function longestByMonth(rows: readonly Row[], months: readonly string[]): MonthValue[] {
  return months.flatMap((mo) => {
    const v = rows.filter((r) => monthOf(dayOf(r.created_at)) === mo).map((r) => value(r, 'seconds')).filter((x): x is number => x != null);
    return v.length ? [{ month: mo, value: Math.round(Math.max(...v) * 10) / 10, n: v.length }] : [];
  });
}

/** pitch accuracy: each exercise at each level, on its own, month by month */
export function pitchByMonth(rows: readonly Row[], byOf: (id: string) => By, months: readonly string[]): Array<{ id: string; level: Level | null; months: MonthValue[] }> {
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    if (byOf(r.app_ex_id) !== 'pct' || r.app_ex_id.startsWith('lesson-') || r.app_ex_id === 'practise-line') continue;
    const k = r.app_ex_id + '|' + (r.level ?? '');
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()]
    .map((g) => ({ id: g[0].app_ex_id, level: g[0].level ?? null, months: averageByMonth(g, 'pct', months) }))
    .filter((g) => g.months.length > 0)
    .sort((a, b) => b.months.length - a.months.length || a.id.localeCompare(b.id));
}

export interface RangeFound {
  readonly at: string;
  readonly lo: number;
  readonly hi: number;
}
/** range: the last test each month */
export function rangeByMonth(found: readonly RangeFound[], months: readonly string[]): Array<{ month: string; lo: number; hi: number }> {
  return months.flatMap((mo) => {
    const f = found.filter((x) => monthOf(dayOf(x.at)) === mo).sort((a, b) => b.at.localeCompare(a.at))[0];
    return f ? [{ month: mo, lo: f.lo, hi: f.hi }] : [];
  });
}

/** consistency: days practiced a week, each month (only months with a full week or more to count) */
export function daysAWeekByMonth(days: ReadonlySet<string>, first: string, today: string, months: readonly string[]): MonthValue[] {
  return months.flatMap((mo) => {
    const [y, m] = mo.split('-').map(Number);
    const start = dayOf(new Date(y, m - 1, 1, 12));
    const end = dayOf(new Date(y, m, 0, 12));
    const from = start > first ? start : first;
    const to = end < today ? end : today;
    if (to < from) return [];
    const span = daysBetween(from, to) + 1;
    if (span < WEEK_TUNING.minDaysForWeekRate) return [];
    const n = [...days].filter((d) => d >= from && d <= to).length;
    return [{ month: mo, value: Math.round((n / span) * 7 * 10) / 10, n }];
  });
}

/** comfort and confidence: the average of each month's weekly ratings (by the week's first day) */
export function feelByMonth(ratings: readonly Rating[], months: readonly string[]): Array<{ month: string; comfort: number; confidence: number; n: number }> {
  return months.flatMap((mo) => {
    const r = ratings.filter((x) => monthOf(x.week) === mo);
    if (!r.length) return [];
    const one = (xs: number[]) => Math.round(avg(xs) * 10) / 10;
    return [{ month: mo, comfort: one(r.map((x) => x.comfort)), confidence: one(r.map((x) => x.confidence)), n: r.length }];
  });
}
