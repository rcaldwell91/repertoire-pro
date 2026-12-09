import type { Tier } from '../core/levels';

/* Which plan the singer is on, for the one rule that differs: the free tier's
   second check into Intermediate 1 (Big build 10, Part 2). Until billing is on
   (Part 4: BILLING_ON, off) nobody is on the free tier. */
export function tierNow(): Tier {
  return 'all';
}
