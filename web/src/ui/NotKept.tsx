/* Goal: tell a free-plan singer, on a screen of kept scores, that scores are not kept (draft words). Nothing shows unless limits apply. */
import { copy } from '../core/copy';
import { givesNow, usePlan } from '../data/billing';

export function NotKept() {
  usePlan();
  if (givesNow()?.remembers !== false) return null;
  return <p className="hint" id="not-kept" role="status">{copy.billing.notKept}</p>;
}
