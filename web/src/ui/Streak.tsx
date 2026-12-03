import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { dayOf, streakDays } from '../core/streak';
import { practisedDays } from '../data/streak';

/* The streak on Home (Robert, 3 Dec): days practised, a missed day a rest
   day. Nothing is shown when there is none: no "streak lost", no badge. */
export function Streak() {
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    void practisedDays().then((d) => live && setN(streakDays(d, dayOf(Date.now()))));
    return () => {
      live = false;
    };
  }, []);
  if (n < 1) return null;
  return (
    <div className="card" id="streak">
      <p className="streak-n">{fill(n === 1 ? copy.streak.one : copy.streak.many, { n })}</p>
      <p className="line sub">{copy.streak.rest}</p>
    </div>
  );
}
