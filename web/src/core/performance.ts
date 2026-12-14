/* Prepare for a performance (Robert, 14 Dec, Build 16, Part 4; Plan C). The singer picks a date and their set, in
   order; the plan is built by plain rules (Canta's plan), one day at a time, from the parts' scores:
   - first, each song part by part (parts not yet nailed first, in order);
   - then the hard parts (the lowest best scores first);
   - then whole songs (the weakest first);
   - the last 5 days before the day before: the whole set, in order, every day;
   - the day before: a light run of the set; show day: warm-up only.
   Each day fits the time the singer picks at Start, and how the voice feels. Every number is here, in one place. */

/** the last days, before the day before, when the whole set is sung in order every day */
export const SET_DAYS = 5;
/** of the days before those: the share spent learning part by part, then on the hard parts (the rest: whole songs) */
export const LEARN_SHARE = 0.5;
export const HARD_SHARE = 0.25;
/** minutes: the warm-up, one part worked, and around a whole song (added to its own length) */
export const WARMUP_MIN = 5;
export const PART_MIN = 6;
export const SONG_EXTRA_MIN = 2;
/** the time asked at Start when nothing was picked */
export const DEFAULT_MIN = 20;
/** a tired voice gets this share of the time; a sore one the warm-up only */
export const TIRED_SHARE = 0.6;
/** a part counts as nailed at this best score (as on Parts) */
export const NAILED = 80;
/** the furthest a date can be set ahead */
export const MAX_DAYS_AHEAD = 365;

export interface Performance {
  /** YYYY-MM-DD, the day of the performance */
  readonly date: string;
  /** song ids, in the order they are sung */
  readonly songs: readonly string[];
  /** YYYY-MM-DD, the day the plan was built */
  readonly built: string;
}
export interface PerfPart {
  readonly id: string;
  readonly name: string;
  readonly best: number | null;
  readonly done: boolean;
}
export interface PerfSong {
  readonly id: string;
  readonly title: string;
  readonly seconds: number;
  readonly parts: readonly PerfPart[];
}
export type Phase = 'learn' | 'hard' | 'whole' | 'set' | 'light' | 'show';
export type Work =
  | { readonly kind: 'warmup' }
  | { readonly kind: 'part'; readonly song: string; readonly title: string; readonly part: string; readonly name: string }
  | { readonly kind: 'song'; readonly song: string; readonly title: string }
  | { readonly kind: 'set'; readonly songs: readonly string[] };
export interface PerfDay {
  readonly daysLeft: number;
  readonly phase: Phase;
  readonly work: readonly Work[];
  readonly minutes: number;
}
export type Feel = 'good' | 'tired' | 'sore';

const DAY = 86400000;
const at = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
/** whole days from a to b (YYYY-MM-DD) */
export function daysBetween(a: string, b: string): number {
  return Math.round((at(b) - at(a)) / DAY);
}

/** the phase for a day: by days left, then by how far through the early days it is */
export function phaseOf(p: Performance, today: string): Phase | null {
  const left = daysBetween(today, p.date);
  if (left < 0) return null;
  if (left === 0) return 'show';
  if (left === 1) return 'light';
  if (left <= SET_DAYS + 1) return 'set';
  /* the early days: from the day it was built to the first set day */
  const early = Math.max(1, daysBetween(p.built, p.date) - SET_DAYS - 1);
  const into = Math.max(0, daysBetween(p.built, today));
  const f = into / early;
  return f < LEARN_SHARE ? 'learn' : f < LEARN_SHARE + HARD_SHARE ? 'hard' : 'whole';
}

const songMin = (s: PerfSong) => Math.max(1, Math.round(s.seconds / 60)) + SONG_EXTRA_MIN;
const nailed = (x: PerfPart) => x.done || (x.best != null && x.best >= NAILED);
/** the weakest first: unnailed before nailed, then the lowest best score (none sung counts as 0) */
const weak = (a: PerfPart, b: PerfPart) => Number(nailed(a)) - Number(nailed(b)) || (a.best ?? 0) - (b.best ?? 0);
const songScore = (s: PerfSong) => (s.parts.length ? s.parts.reduce((t, x) => t + (nailed(x) ? 100 : x.best ?? 0), 0) / s.parts.length : 0);

/** the time for today: what was picked, less for a tired voice */
export function minutesFor(picked: number | null, feel: Feel | null): number {
  const m = picked ?? DEFAULT_MIN;
  return feel === 'tired' ? Math.max(WARMUP_MIN, Math.round(m * TIRED_SHARE)) : m;
}

/** today's work: always the warm-up first; then the phase's work, as much as fits the time (at least one thing) */
export function perfDay(p: Performance, today: string, set: readonly PerfSong[], picked: number | null = null, feel: Feel | null = null): PerfDay | null {
  const phase = phaseOf(p, today);
  if (!phase) return null;
  const daysLeft = daysBetween(today, p.date);
  const songs = p.songs.map((id) => set.find((s) => s.id === id)).filter((s): s is PerfSong => !!s);
  const warm: Work = { kind: 'warmup' };
  if (phase === 'show' || feel === 'sore') return { daysLeft, phase, work: [warm], minutes: WARMUP_MIN };
  const room = minutesFor(picked, feel) - WARMUP_MIN;
  const setMin = songs.reduce((t, s) => t + songMin(s), 0);
  if (phase === 'light' || phase === 'set') {
    const work: Work[] = [warm, { kind: 'set', songs: songs.map((s) => s.id) }];
    let used = setMin;
    /* in the set days, the time left over goes to the weakest parts */
    if (phase === 'set') {
      for (const { s, x } of songs.flatMap((s) => s.parts.map((x) => ({ s, x }))).filter((w) => !nailed(w.x)).sort((a, b) => weak(a.x, b.x))) {
        if (used + PART_MIN > room) break;
        work.push({ kind: 'part', song: s.id, title: s.title, part: x.id, name: x.name });
        used += PART_MIN;
      }
    }
    return { daysLeft, phase, work, minutes: WARMUP_MIN + used };
  }
  const work: Work[] = [warm];
  let used = 0;
  const add = (w: Work, m: number) => {
    if (work.length > 1 && used + m > room) return false;
    work.push(w);
    used += m;
    return true;
  };
  if (phase === 'whole') {
    for (const s of [...songs].sort((a, b) => songScore(a) - songScore(b))) if (!add({ kind: 'song', song: s.id, title: s.title }, songMin(s))) break;
  } else {
    /* part by part in set order (a song with no parts is learned whole); the hard parts: the weakest first */
    const all: Array<{ s: PerfSong; x: PerfPart | null }> = songs.flatMap((s): Array<{ s: PerfSong; x: PerfPart | null }> => (s.parts.length ? s.parts.map((x) => ({ s, x })) : [{ s, x: null }]));
    const todo = all.filter((w) => !w.x || !nailed(w.x));
    const list = phase === 'hard' ? [...(todo.length ? todo : all)].sort((a, b) => (a.x && b.x ? weak(a.x, b.x) : a.x ? 1 : -1)) : todo.length ? todo : all;
    for (const { s, x } of list) {
      const ok = x ? add({ kind: 'part', song: s.id, title: s.title, part: x.id, name: x.name }, PART_MIN) : add({ kind: 'song', song: s.id, title: s.title }, songMin(s));
      if (!ok) break;
    }
  }
  return { daysLeft, phase, work, minutes: WARMUP_MIN + used };
}

/** a work item's own key, to tick it done for the day */
export function workKey(w: Work): string {
  return w.kind === 'part' ? 'part:' + w.song + ':' + w.part : w.kind === 'song' ? 'song:' + w.song : w.kind;
}
