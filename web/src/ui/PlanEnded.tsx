/* Goal: a singer whose plan ended learns their data is kept until a day, and can download it or pick a plan (draft words). */
import { useState } from 'react';
import { copy, fill } from '../core/copy';
import { downloadAllTakes, downloadMyRecords } from '../data/download';
import { planEnded, saleEnding, usePlan } from '../data/billing';
import { navigate } from '../shell/router';

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export function PlanEnded() {
  const p = usePlan();
  const [going, setGoing] = useState<{ stop: AbortController; done: number; of: number | string } | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const e = planEnded(p);
  const sale = saleEnding(p);
  if (!e && sale) return <div className="card" id="sale-ending"><p className="line">{fill(copy.billing.saleEnds, { day: day(sale) })}</p></div>;
  if (!e) return null;
  return (
    <div className="card" id="plan-ended" data-warn={e.warn ? '1' : '0'}>
      <p className="line">{copy.billing.endedTitle}</p>
      {/* one situation, one message: in the last week the warning says the day, so the "kept until" line steps aside (Build 21) */}
      {!e.warn && <p className="hint" id="plan-ended-kept">{fill(copy.billing.endedKept, { day: day(e.deleteOn) })}</p>}
      {e.warn && <p className="line problem" id="plan-ended-warn" role="status">{fill(copy.billing.endedWarn, { day: day(e.deleteOn) })}</p>}
      {/* Build 21: Home's Start stays the one main button and on the first screen; this card's steps are links in one row */}
      <div className="link-row">
      <button type="button" className="text-link" id="plan-ended-pick" onClick={() => navigate('/profile/billing', 'screen')}>{copy.billing.pickAgain}</button>
      <button type="button" className="text-link" id="plan-ended-records" disabled={busy} onClick={() => {
        setBusy(true);
        void downloadMyRecords().then((ok) => { setBusy(false); setSaid(ok ? null : copy.billing.downloadFailed); });
      }}>{copy.billing.downloadRecords}</button>
      {!going ? (
        <button type="button" className="text-link" id="plan-ended-takes" disabled={busy} onClick={() => {
          const stop = new AbortController();
          setGoing({ stop, done: 0, of: 0 });
          setBusy(true);
          void downloadAllTakes((done, of) => setGoing((g) => (g ? { ...g, done, of } : g)), stop.signal).then((r) => {
            setBusy(false);
            setGoing(null);
            setSaid(r.failed ? copy.billing.downloadFailed : fill(copy.billing.downloadedTakes, { n: r.saved }));
          });
        }}>{copy.billing.downloadTakes}</button>
      ) : (
        /* real progress, and Stop (Build 13) */
        <p className="line" id="plan-ended-progress" role="status">{fill(copy.billing.downloading, { done: going.done, of: going.of || '…' })}{' '}
          <button type="button" className="btn btn-quiet" id="plan-ended-stop" onClick={() => going.stop.abort()}>{copy.billing.stopDownload}</button>
        </p>
      )}
      </div>
      {said && <p className="hint" id="plan-ended-said" role="status">{said}</p>}
    </div>
  );
}
