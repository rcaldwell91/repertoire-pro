import { adapt, type AdaptSaid, type CoachStep, type Feel, type Minutes } from '../core/coach';
import type { Level } from '../core/exercises';
import { openCtx } from './levels';

/* A Coach me session under way (Big build 8, Part 4), kept for this visit
   only (sessionStorage): its steps, where it is, and each take's share
   right. Every take is also saved as an ordinary result as it is sung, so
   stopping at any point loses nothing. */

export interface CoachTake {
  readonly ex: string;
  readonly difficulty: Level;
  readonly pct: number | null;
}
export interface CoachNow {
  readonly mins: Minutes;
  readonly feel: Feel;
  readonly queue: readonly CoachStep[];
  readonly at: number;
  readonly takes: readonly CoachTake[];
  readonly said?: AdaptSaid;
  readonly over?: boolean;
}
const KEY = 'rp.coach.now';

export function coachNow(): CoachNow | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null') as CoachNow | null;
    return v && Array.isArray(v.queue) ? v : null;
  } catch {
    return null;
  }
}
export function setCoachNow(v: CoachNow | null): void {
  try {
    if (v) sessionStorage.setItem(KEY, JSON.stringify(v));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to keep it in */
  }
}

/** an exercise's take, if Coach me is waiting on it: adapts the next step by the rules (core/coach); true if it was */
export function coachHeard(ex: string, difficulty: Level, pct: number | null): boolean {
  const c = coachNow();
  if (!c || c.over) return false;
  const s = c.queue[c.at];
  if (!s || s.kind !== 'ex' || s.ex !== ex || s.difficulty !== difficulty) return false;
  const a = adapt(c.queue, c.at, pct, openCtx().open);
  setCoachNow({ ...c, queue: a.queue, at: a.next, takes: [...c.takes, { ex, difficulty, pct }], said: a.said, over: a.next >= a.queue.length });
  return true;
}
