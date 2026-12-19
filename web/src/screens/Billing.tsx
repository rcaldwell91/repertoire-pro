/* Goal: as the owner or a test account, try subscribing, managing and the free limits (test mode only). */
import { useEffect, useState } from 'react';
import { gives, PLAN_IDS, PLANS, TRIAL_NEEDS_CARD, weekKey, type Access, type Interval, type PlanId } from '../core/billing';
import { copy, fill } from '../core/copy';
import { LESSONS } from '../core/lessons';
import { bandOfSingerLevel, weeklySet } from '../core/weekly';
import { singerLevel } from '../data/levels';
import { askBilling, loadPlan, previewAs, setPreviewAs, startTrial, usePlan, type BillingError } from '../data/billing';
import { myRole } from '../data/roles';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/* Test mode only (Big build 10, Part 4). The server decides who may be here
   (billing_allowed: the owner and the test accounts); everyone else sees
   nothing. Stripe's own page takes the card; the app never sees it. */

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
/** what a plan gives, in draft words (real wording is written at screen design) */
function summary(a: Access): string[] {
  const g = gives(a);
  return [
    fill(copy.billing.sumAi, { n: g.aiMessagesPerDay }),
    g.coachMeEveryDay ? copy.billing.sumCoachDaily : fill(copy.billing.sumCoachWeekly, { n: g.coachMePerWeek ?? 1 }),
    fill(copy.billing.sumSongs, { list: g.songsOnList, month: g.newSongsPerMonth }),
    g.savedTakes === null ? copy.billing.sumTakesAll : g.savedTakes === 0 ? copy.billing.sumTakesNone : fill(copy.billing.sumTakes, { n: g.savedTakes }),
    g.programDays === null ? copy.billing.sumProgramsAll : fill(copy.billing.sumProgramsDays, { n: g.programDays }),
    g.remembers ? copy.billing.sumRemembers : copy.billing.sumForgets,
  ];
}
/** the free plan's set this week, by name (draft; the app shows it to testers only) */
function weekNames(): string {
  const s = weeklySet(bandOfSingerLevel(singerLevel()), weekKey(Date.now()));
  return [...s.exercises, ...s.warmups].map((id) => (copy.ex as Record<string, { name: string }>)[id]?.name ?? id).concat(s.lessons.map((id) => LESSONS.find((l) => l.id === id)?.title ?? id)).join(', ');
}
export const SAID: Record<BillingError, string> = {
  signed_out: copy.billing.needSignIn, not_allowed: copy.billing.notReady, not_ready: copy.billing.notReady, no_customer: copy.billing.notReady,
  live_key_refused: copy.billing.notReady, owner_only: copy.billing.notReady, had_trial: copy.billing.trialNo, bad_request: copy.billing.failed, failed: copy.billing.failed, offline: copy.billing.offline,
};

export function Billing() {
  const me = usePlan();
  const [owner, setOwner] = useState(false);
  const [said, setSaid] = useState<string | null>(() => {
    const paid = /[?&]paid=(\d)/.exec(location.hash)?.[1];
    return paid ? (paid === '1' ? copy.billing.paid : copy.billing.notPaid) : null;
  });
  const [busy, setBusy] = useState(false);
  const [preview, setPrev] = useState(previewAs);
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
      {/* the trial (Big build 12): one per account; with TRIAL_NEEDS_CARD on, Stripe's page saves a card and nothing is bought */}
      {me.trial ? (
        <p className="hint" id="billing-trial">{me.trial.running ? fill(copy.billing.trialOn, { day: day(me.trial.ends_at) }) : copy.billing.trialUsed}</p>
      ) : (
        <button type="button" className="btn btn-quiet btn-row billing-trial-start" id="billing-trial-start" disabled={busy} onClick={() => {
          if (TRIAL_NEEDS_CARD) return void go({ action: 'trial' }, (d) => { if (typeof d.url === 'string') location.assign(d.url); });
          setBusy(true);
          void startTrial().then((ok) => { setBusy(false); if (!ok) setSaid(copy.billing.trialNo); });
        }}><span>{copy.billing.trialStart}</span></button>
      )}
      <h2>{copy.billing.pick}</h2>
      {PLAN_IDS.flatMap((p) =>
        (['month', 'year'] as Interval[]).map((i) => (
          /* the plan you're on isn't offered as a purchase: it's marked as yours (Build 21) */
          me.access !== 'free' && me.plan === p && me.interval === i ? (
            <p key={p + i} className="line" id={`buy-${p}-${i}`} data-current="1">
              {fill(i === 'year' ? copy.billing.year : copy.billing.month, { plan: PLANS[p].name, price: '$' + PLANS[p][i] })}{' '}<span className="yours-chip">{copy.billing.yours}</span>
            </p>
          ) : (
          <button key={p + i} type="button" className="btn btn-quiet btn-row" id={`buy-${p}-${i}`} disabled={busy} onClick={() => void pick(p, i)}>
            <span>{fill(i === 'year' ? copy.billing.year : copy.billing.month, { plan: PLANS[p].name, price: '$' + PLANS[p][i] })}</span>
          </button>
          )
        )),
      )}
      {me.paused_until && <p className="hint" id="billing-paused">{fill(copy.billing.paused, { day: day(me.paused_until) })}</p>}
      {(me.plan || (preview && preview !== 'free')) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-cancel" onClick={() => navigate('/profile/billing/cancel', 'screen')}>
          <span>{copy.billing.cancelGo}</span>
        </button>
      )}
      {me.has_customer && (
        <button type="button" className="btn btn-quiet btn-row" id="billing-manage" disabled={busy} onClick={() => void go({ action: 'portal' }, (d) => { if (typeof d.url === 'string') location.assign(d.url); })}>
          <span>{copy.billing.manage}</span>
        </button>
      )}
      <h2>{copy.billing.tryPlan}</h2>
      <div className="choices" role="radiogroup" id="billing-preview" aria-label={copy.billing.tryPlan}>
        {([null, 'free', ...PLAN_IDS] as Array<Access | null>).map((a) => (
          <button key={a ?? 'off'} type="button" className="choice" role="radio" aria-checked={preview === a} id={'preview-' + (a ?? 'off')}
            onClick={() => { setPreviewAs(a); setPrev(a); void loadPlan(); }}>
            {a === null ? copy.billing.previewOff : a === 'free' ? copy.billing.previewFree : PLANS[a as PlanId].name}
          </button>
        ))}
      </div>
      {preview && <p className="hint" id="billing-preview-on">{fill(copy.billing.previewOn, { plan: preview === 'free' ? copy.billing.previewFree : PLANS[preview as PlanId].name })}</p>}
      <ul className="del-list" id="billing-limits">
        {summary(preview ?? me.access).map((t) => <li key={t}>{t}</li>)}
      </ul>
      {(preview ?? me.access) === 'free' && <p className="hint" id="billing-week">{fill(copy.billing.thisWeek, { names: weekNames() })}</p>}
      {owner && (
        <button type="button" className="btn btn-quiet btn-row" id="billing-setup" disabled={busy} onClick={() => void go({ action: 'setup' }, () => setSaid(copy.billing.setupDone))}>
          <span>{copy.billing.setup}</span>
        </button>
      )}
      {said && <p className="hint" id="billing-said" role="status">{said}</p>}
    </>
  );
}
