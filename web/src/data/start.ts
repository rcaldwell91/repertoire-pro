import { startStep, type Experience, type StartStep, type Started } from '../core/setup';
import { dayOf } from '../core/streak';
import { user } from './auth';
import { keptResults } from './results';
import { keptSetUp } from './setup';

/* The start (Robert, 13 Dec, Build 15, Part 4): where a new singer is in the questions that follow the range, kept
   on this phone, each person's own (signed out: the phone's own); and the short tour that comes after. Leaving
   partway loses nothing: the step is kept, and Home offers to pick it up. */
const KEY = (me: string | null) => 'rp.start.' + (me ?? 'out');
const who = () => user()?.id ?? null;

export function keptStart(): Started {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(who())) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
export function setStart(v: Started): void {
  try {
    localStorage.setItem(KEY(who()), JSON.stringify(v));
  } catch {
    /* nothing to keep it in: the questions may be asked again */
  }
  told();
}
/** anything practiced on this phone by this person, other than finding the range */
function practiced(): boolean {
  const me = who();
  return keptResults().some((r) => (r.by ?? null) === me && r.app_ex_id !== 'rangecheck');
}
/** the step of the start to show now, or null. `experience`: the account's answer (null: not given); signed out,
    the phone's own. */
export function startNow(experience: number | null | undefined): StartStep | null {
  const k = keptStart();
  return startStep(k, !!who(), who() ? experience : k.exp ?? null, keptSetUp().done === true, practiced());
}
/** the experience picked while signed out */
export const keptExp = (): Experience | null => keptStart().exp ?? null;

/* ---------------- the tour ---------------- */
const TOUR = 'rp.tour';
/** the tour's step to show (0 is the first), or null when it is not running */
export function tourAt(): number | null {
  try {
    const v = localStorage.getItem(TOUR);
    return v === null ? null : Math.max(0, Number(v) || 0);
  } catch {
    return null;
  }
}
/** start it (after the start's questions, or "Replay the tour" in Help), move it on, or end it (null) */
export function setTour(at: number | null): void {
  try {
    if (at === null) localStorage.removeItem(TOUR);
    else localStorage.setItem(TOUR, String(at));
  } catch {
    /* nothing to keep it in: the tour is not shown */
  }
  told();
}

/* ---------------- today's session: Canta's, for today, while in a program ---------------- */
const CANTA = (me: string | null) => 'rp.session.canta.' + (me ?? 'out');
/** "Let Canta pick" was chosen today (Change today's session): today's session is built by Canta, the program
    waits a day. Tomorrow it is the program's day again. */
export function cantaToday(): boolean {
  try {
    return localStorage.getItem(CANTA(who())) === dayOf(Date.now());
  } catch {
    return false;
  }
}
export function setCantaToday(on: boolean): void {
  try {
    if (on) localStorage.setItem(CANTA(who()), dayOf(Date.now()));
    else localStorage.removeItem(CANTA(who()));
  } catch {
    /* nothing to keep it in: the program's day stays */
  }
  told();
}

const listeners = new Set<() => void>();
const told = () => listeners.forEach((f) => f());
export function onStart(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
