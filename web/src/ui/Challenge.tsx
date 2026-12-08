import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { challengeDays, challengeFor, mondayOf } from '../core/challenge';
import { dayOf } from '../core/streak';
import { addDays } from '../core/weeks';
import { openCtx, useSingerLevel } from '../data/levels';
import { myRows } from '../data/weeks';
import { exRoute, navigate } from '../shell/router';
import { setLevelFor } from '../shell/settings';
import { useUser } from '../shell/hooks';

/* The weekly challenge (Big build 8, Part 5): one exercise from the
   singer's weakest area, on a few days this week. Shown on Today and in
   the weekly wrap-up; nothing at all is said if it is missed. Draft words. */
const nameOf = (id: string) => (copy.ex as Record<string, { name: string }>)[id]?.name ?? id;

export function Challenge() {
  const me = useUser();
  const singer = useSingerLevel();
  const [today] = useState(() => dayOf(Date.now()));
  const [rows, setRows] = useState<Awaited<ReturnType<typeof myRows>>['rows'] | null>(null);
  useEffect(() => {
    let live = true;
    void myRows(addDays(mondayOf(today), -28)).then((m) => live && setRows(m.rows));
    return () => {
      live = false;
    };
  }, [today, me]);
  if (!rows) return null;
  const c = challengeFor(rows, today, openCtx(singer.level, singer.kept).open);
  if (!c) return null;
  const got = Math.min(c.days, challengeDays(rows, c));
  return (
    <div className="card" id="challenge" data-ex={c.ex} data-level={c.level} data-got={got}>
      <p className="line">{fill(copy.challenge.line, { name: nameOf(c.ex), d: copy.levels[c.level], n: c.days })}</p>
      <p className="hint" id="challenge-got">{got >= c.days ? copy.challenge.done : fill(copy.challenge.got, { k: got, n: c.days })}</p>
      {got < c.days && (
        <button type="button" className="btn btn-quiet" id="challenge-go" onClick={() => {
          setLevelFor(c.ex, c.level);
          navigate(exRoute(c.ex), 'screen');
        }}>{copy.singer.sing}</button>
      )}
    </div>
  );
}
