/* Goal: when a trial has ended, pick a plan or stay on free (draft words). No answer means free; nothing is charged by itself. */
import { copy } from '../core/copy';
import { answerTrial, trialToAnswer, usePlan } from '../data/billing';
import { navigate } from '../shell/router';

export function TrialEnded() {
  const p = usePlan();
  if (!trialToAnswer(p)) return null;
  return (
    <div className="card" id="trial-ended">
      <p className="line">{copy.billing.trialEnded}</p>
      <button type="button" className="btn btn-quiet" id="trial-pay" onClick={() => { void answerTrial('pay'); navigate('/profile/billing', 'screen'); }}>{copy.billing.trialPay}</button>
      <div className="gap" />
      <button type="button" className="text-link" id="trial-free" onClick={() => void answerTrial('free')}>{copy.billing.trialFree}</button>
    </div>
  );
}
