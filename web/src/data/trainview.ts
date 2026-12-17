import type { TrainSide } from '../core/traingroups';

/* How Train is being looked at (Build 15, Part 5): which side of the switch (kept for this visit, so Back from a
   group returns to the same side; a new visit opens on Warm-ups), and "Quiet only" (kept on the phone). */
const SIDE = 'rp.train.side';
const QUIET = 'rp.train.quiet';
const listeners = new Set<() => void>();

export function trainSide(): TrainSide {
  try {
    const v = sessionStorage.getItem(SIDE);
    return v === 'ex' || v === 'mine' ? v : 'warm';
  } catch {
    return 'warm';
  }
}
export function setTrainSide(s: TrainSide): void {
  try {
    sessionStorage.setItem(SIDE, s);
  } catch {
    /* nothing to keep it in: Warm-ups next time */
  }
}
export function quietOnly(): boolean {
  try {
    return localStorage.getItem(QUIET) === '1';
  } catch {
    return false;
  }
}
export function setQuietOnly(on: boolean): void {
  try {
    if (on) localStorage.setItem(QUIET, '1');
    else localStorage.removeItem(QUIET);
  } catch {
    /* nothing to keep it in */
  }
  listeners.forEach((f) => f());
}
export function onQuietOnly(f: () => void): () => void {
  listeners.add(f);
  return () => void listeners.delete(f);
}
