/* Goal: as the owner or a test account, try subscribing, managing and the free limits (test mode only). */
import { useEffect, useState } from 'react';
import { FREE_LIMITS, PLANS, type Interval, type PlanId } from '../core/billing';
import { copy, fill } from '../core/copy';
import { askBilling, loadPlan, previewOn, setPreview, usePlan, type BillingError } from '../data/billing';
import { myRole } from '../data/roles';
import { back } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/* Test mode only (Big build 10, Part 4). The server decides who may be here
   (billing_allowed: the owner and the test accounts); everyone else sees
   nothing. Stripe's own page takes the card; the app never sees it. */

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const SAID: Record<BillingError, string> = {
  signed_out: copy.billing.needSignIn, not_allowed: copy.billing.notReady, not_ready: copy.billing.notReady, no_customer: copy.billing.notReady,
  live_key_refused: copy.billing.notReady, owner_only: copy.billing.notReady, failed: copy.billing.failed, offline: copy.billing.offline,
};

export function Billing() {
  const me = usePlan();
  const [owner, setOwner] = useState(false);
  const [said, setSaid] = useState<string | null>(() => {
    const paid = /[?&]paid=(\d)/.exec(location.hash)?.[1];
    return paid ? (paid === '1' ? copy.billing.paid : copy.billing.notPaid) : null;
  });
  const [busy, setBusy] = useState(false);
  const [preview, setPrev] = useState(previewOn);
  useEffect(() => {
    void loadPlan();
    void myRole().then((r) => setOwner(r?.role === 'owner'));
  }, []);

  if (!me?.can_open) {
    return (
      <>
        <BackButton label={copy.billing.back} onBack={() => back('/profile')} />
        <h1>{copy.billing.title}</h1>
        <p className="hint" id="billing-none">{me ? copy.team.none : ''}</p>
      </>
    );
  }
  const go = async (body: Record<string, unknown>, then?: (d: Record<string, unknown>) => void) => {
    setBusy(true);
    setSaid(null);
    const r = await askBilling(body);
    setBusy(false);
    if (!r.ok) return setSaid(SAID[r.why]);
    then?.(r.data);
  };
  const pick = (plan: PlanId, interval: Interval) => go({ action: 'checkout', plan, interval }, (d) => { if (typeof d.url === 'string') location.assign(d.url); });
  const plan = me.plan ? PLANS[me.plan].name : '';
  return (
    <>
      <BackButton label={copy.billing.back} onBack={() => back('/profile')} />
      <h1>{copy.billing.title}</h1>
      <p className="hint" id="billing-test">{copy.billing.testMode}</p>
      <div className="card" id="billing-now" data-access={me.access}>
        <p className="line" id="billing-line">
          {me.access === 'free' ? copy.billing.freeNow : fill(copy.billing.onPlan, { plan })}
        </p>
        {me.access !== 'free' && me.renews_at && <p className="hint" id="billing-renews">{fill(copy.billing.renews, { day: day(me.renews_at) })}</p>}
        {me.access !== 'free' && me.ends_at && <p className="hint" id="billing-ends">{fill(copy.billing.ends, { day: day(me.ends_at) })}</p>}
        {me.grace_until && <p className="hint" id="billing-grace">{fill(copy.billing.grace, { plan, day: day(me.grace_until) })}</p>}
      </div>
      <h2>{copy.billing.pick}</h2>
      {(['plan1', 'plan2'] as PlanId[]).flatMap((p) =>
        (['month', 'year'] as Interval[]).map((i) => (
          <button key={p + i} type="button" className="btn btn-quiet btn-row" id={`buy-${p}-${i}`} disabled={busy} onClick={() => void pick(p, i)}>
            <span>{fill(i === 'year' ? copy.billing.year : copy.billing.month, { plan: PLANS[p].name, price: '$' + PLANS[p][i] })}</span>
          </button>
        )),
      )}
      {me.has_customer && (
        <button type="button" className="btn btn-quiet btn-row" id="billing-manage" disabled={busy} onClick={() => void go({ action: 'portal' }, (d) => { if (typeof d.url === 'string') location.assign(d.url); })}>
          <span>{copy.billing.manage}</span>
        </button>
      )}
      <h2>{copy.billing.tryLimits}</h2>
      <label className="row" htmlFor="billing-preview">
        <input id="billing-preview" type="checkbox" checked={preview} onChange={(e) => { setPreview(e.target.checked); setPrev(e.target.checked); void loadPlan(); }} />
        <span>{preview ? copy.billing.tryLimitsOn : copy.billing.tryLimits}</span>
      </label>
      <ul className="del-list" id="billing-limits">
        <li>{copy.billing.limitCoach}</li>
        <li>{fill(copy.billing.limitProgram, { n: FREE_LIMITS.programDays })}</li>
        <li>{copy.billing.limitSplit}</li>
        <li>{copy.billing.limitAi}</li>
        <li>{copy.billing.limitFreeSing}</li>
      </ul>
      {owner && (
        <button type="button" className="btn btn-quiet btn-row" id="billing-setup" disabled={busy} onClick={() => void go({ action: 'setup' }, () => setSaid(copy.billing.setupDone))}>
          <span>{copy.billing.setup}</span>
        </button>
      )}
      {said && <p className="hint" id="billing-said" role="status">{said}</p>}
    </>
  );
}
