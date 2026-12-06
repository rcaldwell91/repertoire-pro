import { useEffect, useRef, useState } from 'react';
import { copy } from '../core/copy';
import { pushSupport, reminderState, reminderTimes, turnOff, turnOn, type ReminderState, type TurnOn } from '../data/reminders';
import { useUser } from '../shell/hooks';

/* Reminders in set-up (Big build 6, Part 4), under the times the singer
   picked: turn them on (the browser asks for permission then, and only
   then: from this tap), turn them off, or, on an iPhone not yet opened from
   the home screen, the steps to do that first. Changing the times here
   changes them for every phone of theirs. */
export function Reminders(props: { times: readonly string[] }) {
  const me = useUser();
  const support = pushSupport();
  const [state, setState] = useState<ReminderState | null>(null);
  const [said, setSaid] = useState<TurnOn | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void reminderState().then((s) => live && setState(s));
    return () => {
      live = false;
    };
  }, [me?.id]);
  /* new times: the server follows (only once reminders are on) */
  const first = useRef(true);
  const key = props.times.join(',');
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (state === 'on') void reminderTimes(props.times);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!me) return <p className="hint" id="reminders-signin">{copy.ai.errors.signed_out}</p>;
  if (support === 'ios-home') {
    return (
      <div id="reminders-ios">
        <p className="line">{copy.setup.remindersIos}</p>
        <ol className="steps">
          <li>{copy.setup.remindersIos1}</li>
          <li>{copy.setup.remindersIos2}</li>
        </ol>
      </div>
    );
  }
  if (support === 'no') return <p className="line" id="reminders-unsupported">{copy.setup.remindersNoBrowser}</p>;
  if (state === null) return null;
  if (state === 'blocked') return <p className="line" id="reminders-blocked">{copy.setup.remindersBlocked}</p>;
  if (state === 'on') {
    return (
      <div id="reminders-on">
        <p className="line" role="status">{copy.setup.remindersAreOn}</p>
        <p className="hint">{copy.setup.remindersLine}</p>
        <button type="button" className="btn btn-quiet" id="reminders-off" disabled={busy} onClick={() => {
          setBusy(true);
          void turnOff().then(() => {
            setBusy(false);
            setState('off');
            setSaid(null);
          });
        }}>{copy.setup.remindersOff}</button>
      </div>
    );
  }
  return (
    <div id="reminders-offered">
      {!props.times.length ? (
        <p className="hint" id="reminders-pick">{copy.setup.remindersPick}</p>
      ) : (
        <>
          <p className="hint">{copy.setup.remindersLine}</p>
          <button type="button" className="btn btn-quiet" id="reminders-turn-on" disabled={busy} onClick={() => {
            setBusy(true);
            void turnOn(props.times).then((r) => {
              setBusy(false);
              setSaid(r);
              if (r === 'on') setState('on');
              if (r === 'blocked') setState('blocked');
            });
          }}>{copy.setup.remindersOn}</button>
        </>
      )}
      {said === 'failed' && <p className="line" role="status" id="reminders-failed">{copy.setup.remindersFailed}</p>}
    </div>
  );
}
