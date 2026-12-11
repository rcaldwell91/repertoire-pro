/* Goal: pause or cancel a plan from one screen; the cancel button is always there (draft words). */
import { useEffect, useState } from 'react';
import { cancelOffers, PAUSE_MONTHS } from '../core/billing';
import { copy, fill } from '../core/copy';
import { askBilling, loadPlan, usePlan } from '../data/billing';
import { back } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { SAID } from './Billing';

/* Robert, 9 Dec (Big build 12, Part 3; built in Build 13): cancelling is easy to find, not one tap: one screen. It
   offers a pause first (1, 2 or 3 months), then a discount that depends on how long they have been paying
   (placeholder amounts, Robert decides). The cancel button is on the same screen, always visible and prominent
   (California's rule), and tapping it cancels at once: no "are you sure", no second screen. A paused account keeps
   everything. Cancelling keeps the plan to the end of what was paid for; nothing is refunded. */

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export function CancelPlan() {
  const me = usePlan();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  useEffect(() => void loadPlan(), []);
  if (!me?.can_open && !me?.plan) {
    return (
      <>
        <BackButton label={copy.billing.title} onBack={() => back('/profile/billing')} />
        <h1>{copy.billing.cancelTitle}</h1>
        <p className="hint" id="cancel-none">{me ? copy.team.none : ''}</p>
      </>
    );
  }
  const daysPaying = me.paying_since ? Math.floor((now - Date.parse(me.paying_since)) / 86400e3) : 0;
  const offers = cancelOffers(daysPaying);
  const act = async (body: Record<string, unknown>, done: () => string) => {
    setBusy(true);
    setSaid(null);
    const r = await askBilling(body);
    setBusy(false);
    if (!r.ok) return setSaid(SAID[r.why]);
    const p = await loadPlan();
    void p;
    setSaid(done());
  };
  const until = me.ends_at ?? me.renews_at;
  return (
    <>
      <BackButton label={copy.billing.title} onBack={() => back('/profile/billing')} />
      <h1>{copy.billing.cancelTitle}</h1>
      {me.paused_until ? (
        <div className="card" id="cancel-paused">
          <p className="line">{fill(copy.billing.paused, { day: day(me.paused_until) })}</p>
          <button type="button" className="btn btn-quiet" id="cancel-resume" disabled={busy} onClick={() => void act({ action: 'resume' }, () => copy.billing.kept)}>{copy.billing.resume}</button>
        </div>
      ) : (
        <div className="card" id="cancel-pause">
          <p className="line">{copy.billing.pauseFirst}</p>
          {offers.pause.map((n) => (
            <button key={n} type="button" className="btn btn-quiet btn-row" id={'pause-' + n} disabled={busy}
              onClick={() => void act({ action: 'pause', months: n }, () => copy.billing.paused.replace('{day}', day(new Date(now + n * 30.5 * 86400e3).toISOString())))}>
              <span>{n === 1 ? copy.billing.pauseOne : fill(copy.billing.pauseMany, { n })}</span>
            </button>
          ))}
          {offers.discount && (
            <button type="button" className="btn btn-quiet btn-row" id="cancel-keep" disabled={busy} onClick={() => void act({ action: 'keep' }, () => copy.billing.kept)}>
              <span>{fill(copy.billing.keepOffer, { pct: offers.discount.percentOff, n: offers.discount.months })}</span>
            </button>
          )}
        </div>
      )}
      {/* always on this screen, never behind an offer, and never a second "are you sure" */}
      <button type="button" className="btn btn-danger" id="cancel-now" disabled={busy}
        onClick={() => void act({ action: 'cancel' }, () => fill(copy.billing.cancelled, { day: until ? day(until) : '' }))}>
        {copy.billing.cancelNow}
      </button>
      {said && <p className="hint" id="cancel-said" role="status">{said}</p>}
    </>
  );
}

/** the pause choices the screen offers (the settings file's) */
export const PAUSES = PAUSE_MONTHS;
