import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { coachWork, type CoachWork } from '../data/coach';
import { useUser } from '../shell/hooks';
import { exRoute, navigate } from '../shell/router';
import { initials } from './Avatar';

/** a coach's picture: their initials, in gold (no pictures yet) */
export function CoachFace(props: { name: string; size?: number }) {
  const s = props.size ?? 40;
  return (
    <span className="avatar coach-face" style={{ width: s, height: s, fontSize: Math.round(s * 0.4) }} aria-hidden="true" data-user="">
      {initials({ name: props.name, username: null, email: null } as never)}
    </span>
  );
}

/** what real coaches gave this singer, for Home and "Your coaches": loaded once, null until known */
export function useCoachWork(): CoachWork[] | null {
  const me = useUser();
  const [got, setGot] = useState<{ who: string; work: CoachWork[] | null } | null>(null);
  useEffect(() => {
    if (!me) return;
    let live = true;
    void coachWork().then((w) => live && setGot({ who: me.id, work: w }));
    return () => {
      live = false;
    };
  }, [me]);
  return me && got?.who === me.id ? got.work : null;
}

/* Home's gold cards (Robert, 13 Dec, Build 15, Part 4): one per real coach, only when that coach has given
   something still to do. "From your coach", who, what they assigned, and Start, which opens the first one that is
   one of the app's exercises. Gold is only ever a real person. */
export function CoachCards() {
  const work = useCoachWork();
  if (!work) return null;
  return (
    <>
      {work.filter((w) => w.open.length > 0).map((w) => {
        const first = w.open.find((a) => a.ex);
        return (
          <section key={w.coach.id} className="card coach-card" data-coach={w.coach.id}>
            <p className="ex-label coach-label">{copy.home.fromCoach}</p>
            <p className="coach-who"><CoachFace name={w.coach.name} /> <strong data-user="name">{w.coach.name}</strong></p>
            <ul className="coach-work">
              {w.open.map((a) => <li key={a.id} data-assignment={a.id} data-user="coach">{a.title}</li>)}
            </ul>
            {first && <button type="button" className="btn btn-coach" data-go="coach-start" onClick={() => navigate(exRoute(first.ex!), 'screen')}>{copy.home.start}</button>}
          </section>
        );
      })}
    </>
  );
}
