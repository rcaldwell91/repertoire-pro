import { EXERCISES, type Level } from './exercises';
import { LESSONS } from './lessons';
import { ALL_LEVELS, BAND_ORDER, bandOfLevel, difficultiesOf, lessonOpensAt, LEVEL_COUNT, opensAt, type Band, type SingerLevel } from './levels';

/* XP and the bar (Robert, 13 Dec, Build 15, Part 9). Every number here is a default: the app reads them from
   public/xp.json beside the app, so they can be tuned without a rebuild.
   - Earned: a warm-up 10; an exercise 20, plus 10 if the take scores 80% or better; a lesson 30, plus 10 for
     passing its quick check; finishing all of Today's session 50. Each item counts once a day.
   - Times the item's own level: Beginner x1, Intermediate x1.5, Advanced x2, Expert x2.5. A harder setting on an
     exercise adds 50%. Bonuses scale the same way.
   - Needed for the next level: 500 at Beginner levels, 1,500 at Intermediate, 3,000 at Advanced, 5,000 at Expert. */

export interface XpSettings {
  readonly warmup: number;
  readonly exercise: number;
  readonly exerciseBonus: number;
  /** the share right a take needs for the bonus */
  readonly bonusAtPct: number;
  readonly lesson: number;
  readonly lessonBonus: number;
  readonly session: number;
  readonly band: Readonly<Record<Band, number>>;
  /** a harder setting adds this share */
  readonly harder: number;
  readonly need: Readonly<Record<Band, number>>;
}
export const XP_DEFAULT: XpSettings = {
  warmup: 10, exercise: 20, exerciseBonus: 10, bonusAtPct: 80, lesson: 30, lessonBonus: 10, session: 50,
  band: { beginner: 1, intermediate: 1.5, advanced: 2, expert: 2.5 },
  harder: 0.5,
  need: { beginner: 500, intermediate: 1500, advanced: 3000, expert: 5000 },
};

const num = (v: unknown, least = 0): v is number => typeof v === 'number' && Number.isFinite(v) && v >= least;
/** the numbers file, read: all of it or none of it (a broken file changes nothing) */
export function readXpSettings(v: unknown): XpSettings | null {
  const o = v as Partial<XpSettings> | null;
  if (!o || typeof o !== 'object') return null;
  const flat = ['warmup', 'exercise', 'exerciseBonus', 'bonusAtPct', 'lesson', 'lessonBonus', 'session', 'harder'] as const;
  if (!flat.every((k) => num(o[k]))) return null;
  const bands = (m: unknown, least: number): m is Record<Band, number> => !!m && typeof m === 'object' && BAND_ORDER.every((b) => num((m as Record<string, unknown>)[b], least));
  if (!bands(o.band, 0) || !bands(o.need, 1)) return null;
  return { warmup: o.warmup!, exercise: o.exercise!, exerciseBonus: o.exerciseBonus!, bonusAtPct: o.bonusAtPct!, lesson: o.lesson!, lessonBonus: o.lessonBonus!, session: o.session!,
    harder: o.harder!, band: { ...o.band }, need: { ...o.need } };
}

/** something done */
export type XpDone =
  | { readonly kind: 'warmup' | 'exercise'; readonly id: string; readonly difficulty: Level; readonly pct: number | null }
  | { readonly kind: 'lesson'; readonly id: string; readonly passed: boolean }
  | { readonly kind: 'session' };

/** a warm-up is anything in the warm-up group; everything else sung is an exercise */
export const xpKindOf = (id: string): 'warmup' | 'exercise' => (EXERCISES.find((e) => e.id === id)?.category === 'warmup' ? 'warmup' : 'exercise');

const easiest = (id: string): Level => {
  const e = EXERCISES.find((x) => x.id === id);
  return e ? ([...difficultiesOf(e)].sort((a, b) => a - b)[0] ?? 1) : 1;
};
/** the item's own level: where it sits on the ladder (an exercise at its easiest setting); Today's session has none */
export function ownLevel(d: XpDone): SingerLevel {
  if (d.kind === 'session') return 1;
  if (d.kind === 'lesson') {
    const l = LESSONS.find((x) => x.id === d.id);
    return l ? lessonOpensAt(l) : 1;
  }
  return opensAt(d.id, easiest(d.id));
}
/** sung on a harder setting than its easiest */
export const harderSetting = (d: XpDone): boolean => (d.kind === 'warmup' || d.kind === 'exercise') && d.difficulty > easiest(d.id);

/** what it is worth */
export function xpFor(d: XpDone, s: XpSettings = XP_DEFAULT): number {
  if (d.kind === 'session') return Math.round(s.session);
  const times = s.band[bandOfLevel(ownLevel(d))] * (harderSetting(d) ? 1 + s.harder : 1);
  const base = d.kind === 'lesson' ? s.lesson + (d.passed ? s.lessonBonus : 0)
    : d.kind === 'warmup' ? s.warmup
      : s.exercise + (d.pct != null && d.pct >= s.bonusAtPct ? s.exerciseBonus : 0);
  return Math.round(base * times);
}
/** what counts once a day */
export const xpItem = (d: XpDone): string => (d.kind === 'session' ? 'session' : d.kind === 'lesson' ? 'lesson:' + d.id : 'ex:' + d.id);

/** what a level needs to fill its bar; none at the top level */
export const needFor = (level: number, s: XpSettings = XP_DEFAULT): number | null =>
  level >= LEVEL_COUNT ? null : s.need[bandOfLevel(Math.max(1, Math.round(level)) as SingerLevel)];

/** XP earned for one item on one day */
export interface XpEvent {
  /** the singer's own day, YYYY-MM-DD */
  readonly day: string;
  readonly item: string;
  readonly xp: number;
  /** when it was first earned */
  readonly at: string;
}
/** One a day per item: a second go the same day counts only if it is better, and then as the better one (its first time kept). */
export function addEvent<T extends XpEvent>(list: readonly T[], e: XpEvent): { list: Array<T | XpEvent>; changed: boolean } {
  const i = list.findIndex((x) => x.day === e.day && x.item === e.item);
  if (i < 0) return { list: [...list, e], changed: true };
  if (e.xp <= list[i].xp) return { list: [...list], changed: false };
  return { list: list.map((x, k) => (k === i ? { ...x, xp: e.xp } : x)), changed: true };
}
/** two phones' XP for one account, joined: each item once a day, the better go, its earliest time */
export function mergeEvents(a: readonly XpEvent[], b: readonly XpEvent[]): XpEvent[] {
  const out = new Map<string, XpEvent>();
  for (const e of [...a, ...b]) {
    const k = e.day + '|' + e.item;
    const was = out.get(k);
    out.set(k, !was ? { day: e.day, item: e.item, xp: e.xp, at: e.at } : { ...was, xp: Math.max(was.xp, e.xp), at: new Date(e.at) < new Date(was.at) ? e.at : was.at });
  }
  return [...out.values()];
}

/** The bar: XP earned since this level began (all of it, at a level never tested into), up to what the level needs. */
export function barOf(events: readonly XpEvent[], since: string | null, level: number, s: XpSettings = XP_DEFAULT): { have: number; need: number | null; full: boolean; share: number } {
  const need = needFor(level, s);
  const from = since ? new Date(since).getTime() : -Infinity;
  const earned = events.filter((e) => new Date(e.at).getTime() >= from).reduce((n, e) => n + e.xp, 0);
  if (need == null) return { have: earned, need: null, full: false, share: 0 };
  const have = Math.min(need, earned);
  return { have, need, full: have >= need, share: have / need };
}

/** "How XP works": what each thing is worth and what each level needs, from the numbers in use */
export function xpTable(s: XpSettings = XP_DEFAULT) {
  return {
    earn: [
      { what: 'warmup', xp: s.warmup }, { what: 'exercise', xp: s.exercise }, { what: 'exerciseBonus', xp: s.exerciseBonus },
      { what: 'lesson', xp: s.lesson }, { what: 'lessonBonus', xp: s.lessonBonus }, { what: 'session', xp: s.session },
    ] as ReadonlyArray<{ what: 'warmup' | 'exercise' | 'exerciseBonus' | 'lesson' | 'lessonBonus' | 'session'; xp: number }>,
    bonusAtPct: s.bonusAtPct,
    harderPct: Math.round(s.harder * 100),
    bands: BAND_ORDER.map((band) => ({ band, times: s.band[band], need: s.need[band], levels: ALL_LEVELS.filter((n) => bandOfLevel(n) === band) })),
  };
}
