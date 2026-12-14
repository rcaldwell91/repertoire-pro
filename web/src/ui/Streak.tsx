import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { dayOf, streakDays } from '../core/streak';
import { practisedDays } from '../data/streak';
import { useUser } from '../shell/hooks';

/* The streak on Home (Robert, 3 Dec): days practised, a missed day a rest
   day, counted from the signed-in account (4 Dec). Nothing is shown when
   there is none, when signed out, or when the account can't be reached: no
   "streak lost", no badge. */
/* On the profile (Robert, 14 Dec, Build 16: the profile shows the streak), a signed-in singer with none yet sees how to
   start one. */
export function Streak(props: { inline?: boolean; showNone?: boolean }) {
  const me = useUser();
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    void practisedDays().then((d) => live && setN(d ? streakDays(d, dayOf(Date.now())) : 0));
    return () => {
      live = false;
    };
  }, [me]);
  if (n < 1) {
    if (!props.showNone || !me) return null;
    return (
      <div className="card" id="streak">
        <p className="line" id="streak-none">{copy.streak.none}</p>
      </div>
    );
  }
  /* inside the level card on Home (Build 15): no card of its own */
  if (props.inline) return <p className="streak-inline" id="streak"><span className="streak-n">{fill(n === 1 ? copy.streak.one : copy.streak.many, { n })}</span></p>;
  return (
    <div className="card" id="streak">
      <p className="streak-n">{fill(n === 1 ? copy.streak.one : copy.streak.many, { n })}</p>
    </div>
  );
}
