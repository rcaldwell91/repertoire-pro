import { adapt, type AdaptSaid, type CoachStep, type Feel, type Minutes } from '../core/coach';
import { copy, fill } from '../core/copy';
import type { Level } from '../core/exercises';
import { weekKey } from '../core/billing';
import { givesNow } from './billing';
import { openCtx } from './levels';
import { user } from './auth';
import { dayOf } from '../core/streak';

/* A Coach me session under way (Big build 8, Part 4): its steps, where it
   is, and each take's share right. Every take is also saved as an ordinary
   result as it is sung, so stopping at any point loses nothing. Kept on the
   phone for each account, for the day it began (Robert, 11 Dec: closing the
   app partway, it picks up at the same step; it was kept for this visit only). */

export interface CoachTake {
  readonly ex: string;
  readonly difficulty: Level;
  readonly pct: number | null;
  /** sung with no microphone: done, not scored, and no take kept (Build 19, Part 1, item 3) */
  readonly noMic?: boolean;
}
export interface CoachNow {
  readonly mins: Minutes;
  readonly feel: Feel;
  readonly queue: readonly CoachStep[];
  readonly at: number;
  readonly takes: readonly CoachTake[];
  readonly said?: AdaptSaid;
  readonly over?: boolean;
  /** steps skipped (Build 19, Part 1, item 3: they never count as done) */
  readonly skipped?: number;
  /** ended by Stop, before its last step */
  readonly stopped?: boolean;
  /** the day it began, on the phone's calendar: a session is planned for its day */
  readonly day?: string;
}
const KEY = 'rp.coach.now';
const keyFor = () => KEY + '.' + (user()?.id ?? 'out');
const dayNow = () => dayOf(Date.now());

export function coachNow(): CoachNow | null {
  try {
    const old = sessionStorage.getItem(KEY);
    if (old) {
      localStorage.setItem(keyFor(), JSON.stringify({ ...JSON.parse(old), day: dayNow() }));
      sessionStorage.removeItem(KEY);
    }
    const v = JSON.parse(localStorage.getItem(keyFor()) || 'null') as CoachNow | null;
    /* another day's session is over: a new one is planned for today */
    return v && Array.isArray(v.queue) && v.day === dayNow() ? v : null;
  } catch {
    return null;
  }
}
export function setCoachNow(v: CoachNow | null): void {
  try {
    if (v) localStorage.setItem(keyFor(), JSON.stringify({ ...v, day: v.day ?? dayNow() }));
    else localStorage.removeItem(keyFor());
  } catch {
    /* nothing to keep it in */
  }
}

/** an exercise's take, if Coach me is waiting on it: adapts the next step by the rules (core/coach); true if it was.
    Sung through with no microphone at all, the step counts as done, not scored, and the session moves on (Build 18,
    Part 1, item 7): it never waits on "Sing it again" for a mic that isn't there. */
export function coachHeard(ex: string, difficulty: Level, pct: number | null, noMic = false): boolean {
  const c = coachNow();
  if (!c || c.over || c.stopped) return false;
  const s = c.queue[c.at];
  if (!s || s.kind !== 'ex' || s.ex !== ex || s.difficulty !== difficulty) return false;
  const a = noMic ? { queue: [...c.queue], next: c.at + 1, said: 'next' as const } : adapt(c.queue, c.at, pct, openCtx().open);
  setCoachNow({ ...c, queue: a.queue, at: a.next, takes: [...c.takes, { ex, difficulty, pct, ...(noMic ? { noMic: true } : {}) }], said: a.said, over: a.next >= a.queue.length });
  return true;
}

/* The free plan's Coach me limit (Big build 10, Part 4): sessions begun this week
   (Monday to Sunday), kept on this phone for this person. It only applies where
   limits apply at all (billing on, or an owner/test account trying them). */
const WEEK = (who: string | null) => 'rp.coach.week.' + (who ?? 'out');
export function coachWeekUsed(who: string | null, now = Date.now()): number {
  try {
    const v = JSON.parse(localStorage.getItem(WEEK(who)) || 'null') as { week: string; n: number } | null;
    return v && v.week === weekKey(now) ? v.n : 0;
  } catch {
    return 0;
  }
}
export function coachBegan(who: string | null, now = Date.now()): void {
  try {
    localStorage.setItem(WEEK(who), JSON.stringify({ week: weekKey(now), n: coachWeekUsed(who, now) + 1 }));
  } catch {
    /* nowhere to keep it */
  }
}
/** true when this person has used this week's Coach me session(s) and the free limits apply to them */
export function coachBlocked(who: string | null, now = Date.now()): boolean {
  const cap = givesNow()?.coachMePerWeek ?? null;
  return cap !== null && coachWeekUsed(who, now) >= cap;
}

/** How far a session got, said as it really happened (Build 19, Part 1, item 3): only steps sung (or a lesson or song
    opened) count as done; skips are said apart; "Your takes are saved." only when this session kept a take. Used on
    "Session stopped" and on Home's Carry on card. */
export function sessionSoFar(c: CoachNow): string {
  const all = c.queue.length;
  const skipped = Math.max(0, c.skipped ?? 0);
  const done = Math.max(0, Math.min(c.at, all) - skipped);
  const line = skipped > 0 ? fill(copy.step.soFarSkips, { n: done, k: skipped, all }) : fill(copy.step.soFar, { n: done, all });
  const kept = c.takes.some((t) => !t.noMic);
  return kept ? line + ' ' + copy.step.takesSaved : line;
}
