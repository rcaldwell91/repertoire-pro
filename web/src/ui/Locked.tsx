/* Goal: a feature above the singer's plan stays on screen; tapping it says which plan has it, and (with billing on)
   offers the plans. Nothing shows with the switches off (Build 13; draft words). */
import { PLANS, type Feature } from '../core/billing';
import { copy, fill } from '../core/copy';
import { lockedNow, offerNow, usePlan } from '../data/billing';
import { navigate } from '../shell/router';

/** the plan that has this feature, when it is above the singer's (with the locks on); null when it's open */
export function useLocked(f: Feature) {
  usePlan();
  return lockedNow(f);
}

export function LockedNote(props: { feature: Feature; id: string }) {
  usePlan();
  const plan = lockedNow(props.feature);
  if (!plan) return null;
  return (
    <p className="hint locked-note" id={props.id} role="status">
      {fill(copy.billing.lockedOn, { plan: PLANS[plan].name })}{' '}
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
