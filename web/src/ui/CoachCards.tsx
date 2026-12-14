import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { coachWork, onTicks, tickAssignment, unreadNotes, withTicks, type Assignment, type CoachWork } from '../data/coach';
import { useUser } from '../shell/hooks';
import { coachRoute, exRoute, navigate } from '../shell/router';
import { initials } from './Avatar';

/** a coach's picture: their initials, in blue (no pictures yet) */
export function CoachFace(props: { name: string; size?: number }) {
  const s = props.size ?? 40;
  return (
    <span className="avatar coach-face" style={{ width: s, height: s, fontSize: Math.round(s * 0.4) }} aria-hidden="true" data-user="">
      {initials({ name: props.name, username: null, email: null } as never)}
    </span>
  );
}

/** what real coaches gave this singer, for Home and "Your coaches": null until known. A tick shows at once, also with
    no signal (it waits on the phone and goes when it can); the account's answer replaces it when it comes. */
export function useCoachWork(): CoachWork[] | null {
  const me = useUser();
  const [got, setGot] = useState<{ who: string; work: CoachWork[] | null } | null>(null);
  useEffect(() => {
    if (!me) return;
    let live = true;
    const load = () => void coachWork().then((w) => live && w && setGot({ who: me.id, work: w }));
    void coachWork().then((w) => live && setGot({ who: me.id, work: w }));
    const off = onTicks(() => {
      setGot((g) => (g?.work ? { who: g.who, work: withTicks(g.work) } : g));
      load();
    });
    return () => {
      live = false;
      off();
    };
  }, [me]);
  return me && got?.who === me.id ? got.work : null;
}

/* This week's assignments from one coach, each with a tick (Build 16, Part 7): the app ticks one when the singer
   finishes that exercise; the singer ticks one done outside the app. "1 of 3 done" above them. */
export function WorkList(props: { items: readonly Assignment[] }) {
  const busy = useRef(new Set<string>());
  const done = props.items.filter((a) => a.done).length;
  const tick = (a: Assignment) => {
    if (busy.current.has(a.id)) return;       /* two quick taps tick once */
    busy.current.add(a.id);
    void tickAssignment(a.id, !a.done).finally(() => busy.current.delete(a.id));
  };
  return (
    <>
      <p className="hint coach-done" data-done={done} data-all={props.items.length}>{fill(copy.coaches.doneOf, { done, all: props.items.length })}</p>
      <ul className="coach-work">
        {props.items.map((a) => (
          <li key={a.id} data-assignment={a.id} data-done={a.done ? '1' : '0'}>
            <button type="button" className="coach-tick" role="checkbox" aria-checked={a.done} onClick={() => tick(a)}>
              <span className="coach-box" aria-hidden="true">{a.done && <Check size={18} strokeWidth={3} />}</span>
              <span data-user="coach">{a.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/* Home's blue cards (Robert, 13 and 14 Dec): one per real coach, only when that coach has given something still to
   do, or has written something not read yet. "From your coach", who, this week's work with its ticks, a new message
   as one line, and Start, which opens the first one still to do that is one of the app's exercises. Blue is only
   ever a real person. */
export function CoachCards() {
  const me = useUser();
  const work = useCoachWork();
  /* a card shown stays for this visit, so the last tick never makes it vanish under the finger (and can be undone) */
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const [notes, setNotes] = useState<Map<string, { n: number; body: string }>>(new Map());
  useEffect(() => {
    if (!me) return;
    let live = true;
    void unreadNotes().then((n) => live && setNotes(n));
    return () => {
      live = false;
    };
  }, [me]);
  const due = (work ?? []).filter((w) => w.open.length > 0 || notes.has(w.coach.id)).map((w) => w.coach.id);
  const fresh = due.filter((id) => !shown.has(id));
  /* remembered while drawing (React's own pattern for state that follows what is shown) */
  if (fresh.length) setShown(new Set([...shown, ...fresh]));
  if (!work) return null;
  return (
    <>
      {work.filter((w) => due.includes(w.coach.id) || shown.has(w.coach.id)).map((w) => {
        const first = w.open.find((a) => a.ex);
        const note = notes.get(w.coach.id);
        return (
          <section key={w.coach.id} className="card coach-card" data-coach={w.coach.id}>
            <p className="ex-label coach-label">{copy.home.fromCoach}</p>
            <p className="coach-who"><CoachFace name={w.coach.name} /> <strong data-user="name">{w.coach.name}</strong></p>
            {note && (
              <button type="button" className="coach-new" data-go="coach-new" onClick={() => navigate(coachRoute(w.coach.id), 'screen')}>
                <span className="coach-new-dot" aria-hidden="true" />
                <span className="coach-new-text" data-user="message">{note.body}</span>
              </button>
            )}
            {w.items.length > 0 && <WorkList items={w.items} />}
            {first && <button type="button" className="btn btn-coach" data-go="coach-start" onClick={() => navigate(exRoute(first.ex!), 'screen')}>{copy.home.start}</button>}
          </section>
        );
      })}
    </>
  );
}
