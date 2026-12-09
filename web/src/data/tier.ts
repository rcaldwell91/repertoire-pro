import type { Tier } from '../core/levels';
import { limitsActive, planNow } from './billing';

/* Which plan the singer is on, for the one rule that differs: the free tier's
   second check into Intermediate 1 (Big build 10, Part 2). Nobody is on the
   free tier unless limits apply to them (billing on, or an owner/test account
   trying the limits) and the server says free (Part 4). */
export function tierNow(): Tier {
  const p = planNow();
  return limitsActive() && p?.access === 'free' ? 'free' : 'all';
}
