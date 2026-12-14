/* Goal: a feature above the singer's plan stays on screen; tapping it says which plan has it, and (with billing on)
   offers the plans. Nothing shows with the switches off (Build 13; draft words). */
import { Lock } from 'lucide-react';
import { PLANS, planWith, type Feature, type PlanId } from '../core/billing';
import { copy, fill } from '../core/copy';
import { lockedNow, offerNow, usePlan } from '../data/billing';
import { navigate } from '../shell/router';

/** the plan that has this feature, when it is above the singer's (with the locks on); null when it's open */
export function useLocked(f: Feature) {
  usePlan();
  return lockedNow(f);
}

/** a plan and its monthly price, as every lock shows it: "Plan B · $19.99/mo" (Build 16, the price test) */
export const planPrice = (plan: PlanId): string => fill(copy.billing.planPrice, { plan: PLANS[plan].name, price: PLANS[plan].month.toFixed(2) });

/** on the locked thing itself: a lock, the plan that has it and its price. Nothing when it's open (and nothing at all
    while the locks are off) */
export function LockPrice(props: { feature?: Feature; plan?: PlanId | null; id?: string }) {
  usePlan();
  const plan = props.plan !== undefined ? props.plan : props.feature ? lockedNow(props.feature) : null;
  if (!plan) return null;
  return (
    <span className="lock-price" id={props.id} data-plan={plan}>
      <Lock size={14} strokeWidth={2} aria-hidden="true" />
      {planPrice(plan)}
    </span>
  );
}
/** the plan that has leveling, for the level card's lock */
export const levelingPlan = (): PlanId => planWith('remembers');

export function LockedNote(props: { feature: Feature; id: string }) {
  usePlan();
  const plan = lockedNow(props.feature);
  if (!plan) return null;
  return (
    <p className="hint locked-note" id={props.id} role="status">
      {fill(copy.billing.lockedOn, { plan: planPrice(plan) })}{' '}
      {offerNow('onLocked') && <button type="button" className="btn btn-quiet btn-link" id={props.id + '-plans'} onClick={() => navigate('/profile/billing', 'screen')}>{copy.billing.seePlans}</button>}
    </p>
  );
}

/** the plan offered at a moment (after the range test, after a first passed level check); never while singing */
export function PlanOffer(props: { moment: 'afterRange' | 'afterFirstCheck' }) {
  usePlan();
  if (!offerNow(props.moment)) return null;
  return (
    <div className="card plan-offer" id={'offer-' + props.moment}>
      <p className="line">{copy.billing.offerLine}</p>
      <button type="button" className="btn btn-quiet" id={'offer-' + props.moment + '-go'} onClick={() => navigate('/profile/billing', 'screen')}>{copy.billing.seePlans}</button>
    </div>
  );
}
