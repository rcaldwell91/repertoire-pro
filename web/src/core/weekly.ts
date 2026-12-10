import { EXERCISES } from './exercises';
import { LADDER, type SingerLevel } from './levels';
import { LESSONS } from './lessons';

/* The free plan's weekly set (Robert, 9 Dec, Big build 12): the same for every
   free singer in the same band, changing every week by a fixed rule, never
   random per person: 2 exercises, 2 warm-ups and 2 lessons from the band.
   Free singers are placed at Beginner 1 or Intermediate 1, so the bands are
   Beginner (levels 1 to 4) and Intermediate (levels 5 to 8). Always open on
   top of the set: the daily warm-up, the range test, Voice care. */

export type FreeBand = 'beginner' | 'intermediate';
const LEVELS: Readonly<Record<FreeBand, readonly SingerLevel[]>> = { beginner: [1, 2, 3, 4], intermediate: [5, 6, 7, 8] };
export const bandOfSingerLevel = (n: number): FreeBand => (n >= 5 ? 'intermediate' : 'beginner');

const warmups = new Set(EXERCISES.filter((e) => e.category === 'warmup').map((e) => e.id as string));

/** the band's pools, in the ladder's own order: exercises (not warm-ups), warm-ups, lessons (not Voice care) */
export function bandPools(band: FreeBand): { exercises: string[]; warmups: string[]; lessons: string[] } {
  const ex: string[] = [], wu: string[] = [], ls: string[] = [];
  const care = new Set(LESSONS.filter((l) => l.area === 'care').map((l) => l.id as string));
  for (const n of LEVELS[band]) {
    for (const id of LADDER[n].exercises) (warmups.has(id) ? wu : ex).push(id);
    for (const id of LADDER[n].lessons) if (!care.has(id)) ls.push(id);
  }
  return { exercises: ex, warmups: wu, lessons: ls };
}

/** whole weeks since Monday 4 Jan 2021 (a fixed Monday), from a week key (the Monday's date, core/billing weekKey) */
export function weekNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2021, 0, 4)) / (7 * 86400e3));
}
const pick = (pool: readonly string[], week: number, n: number): string[] => (pool.length ? Array.from({ length: Math.min(n, pool.length) }, (_, i) => pool[(week * n + i) % pool.length]) : []);

/** the set for a band in a week: the same for everyone, the next two of each pool the week after */
export function weeklySet(band: FreeBand, key: string): { exercises: string[]; warmups: string[]; lessons: string[] } {
  const p = bandPools(band);
  const w = weekNumber(key);
  return { exercises: pick(p.exercises, w, 2), warmups: pick(p.warmups, w, 2), lessons: pick(p.lessons, w, 2) };
}
/** is an item in the week's set (or one of the things always open) */
export function inWeeklySet(kind: 'exercise' | 'lesson', id: string, band: FreeBand, key: string): boolean {
  const s = weeklySet(band, key);
  return kind === 'lesson' ? s.lessons.includes(id) : s.exercises.includes(id) || s.warmups.includes(id);
}
