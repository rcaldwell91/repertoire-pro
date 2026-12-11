/* Goal: on a screen of kept scores or takes, a singer whose scores aren't kept (the free plan, or a plan that ended and
   whose data is held) sees one line instead of the data (draft words). Nothing changes unless limits apply. */
import { copy } from '../core/copy';
import { givesNow, usePlan } from '../data/billing';

/** whether this person's kept scores, takes and tracking are hidden now (Build 13: hidden, never deleted, while held) */
export function useScoresHidden(): boolean {
  usePlan();
  return givesNow()?.remembers === false;
}

export function NotKept() {
  const hidden = useScoresHidden();
  if (!hidden) return null;
  return <p className="hint" id="not-kept" role="status">{copy.billing.notKept}</p>;
}
