/* Goal: right after the range, answer the set-up's few questions, then see the app. */
import { useEffect, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { placementsFor } from '../core/levels';
import { EXPERIENCE, GOALS, goalIds, nextStartStep, OFTEN, type Experience, type SetUp, type StartStep } from '../core/setup';
import { levelShort, setCheckNow } from '../data/levels';
import { keptSetUp, loadExperience, loadSetUp, saveExperience, saveSetUp } from '../data/setup';
import { keptStart, setStart, setTour, startNow } from '../data/start';
import { useUser } from '../shell/hooks';
import { back, levelRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { Reminders } from '../ui/Reminders';
import { notDoubleTap } from '../ui/tap';
import { toTop } from '../shell/pinned';

/* The start (Robert, 13 Dec, Build 15, Part 4). Right after the range, the same flow carries on, with no trip back
   to Home: goals; experience, with the placement test; how often and reminders. Then the short tour, on Home.
   One question a screen, each answer saved as it is given, "Next" with or without an answer. The step is kept on
   the phone: leaving partway, Home offers to pick it up at the same question. */
export function Start() {
  const me = useUser();
  const [exp, setExp] = useState<Experience | null | undefined>(() => (me ? undefined : keptStart().exp ?? null));
  const [s, setS] = useState<SetUp>(keptSetUp);
  const [note, setNote] = useState<string | null>(null);
  const [step, setStep] = useState<StartStep | null | undefined>(() => (me ? keptStart().step : startNow(keptStart().exp ?? null)));
  const touched = useRef(false);

  useEffect(() => {
    if (!me) return;
    let live = true;
    void loadSetUp().then((v) => live && !touched.current && setS(v));
    void loadExperience().then((v) => {
      if (!live) return;
      setExp((was) => was ?? v);
      setStep((was) => was ?? startNow(v));
    });
    return () => {
      live = false;
    };
  }, [me]);
  /* nothing left to ask (finished, or never theirs to do): Home */
  useEffect(() => {
    if (step === null) navigate('/home', 'screen');
  }, [step]);

  function change(v: SetUp) {
    touched.current = true;
    setS(v);
    void saveSetUp(v);
  }
  async function pick(v: Experience) {
    setExp(v);
    setNote(null);
    if (!me) return setStart({ ...keptStart(), step: 'experience', exp: v });
    if (!(await saveExperience(v))) setNote(copy.welcome.notSaved);
  }
  /* on to the next question; after the last, the set-up is done and the tour starts on Home. A second tap landing
     right after the first (a double tap) does not skip the question that just appeared. */
  const movedAt = useRef(0);
  function next(from: StartStep) {
    if (!notDoubleTap(movedAt)) return;
    const to = nextStartStep(from);
    if (to) {
      setStart({ ...keptStart(), step: to });
      setStep(to);
      toTop();
      return;
    }
    setStart({ ...keptStart(), step: undefined, done: true });
    change({ ...s, done: true });
    setTour(0);
    navigate('/home', 'screen');
  }

  const goals = goalIds(s.goals);
  const reminders = s.reminders ?? [];
  const places = placementsFor(exp ?? null);

  return (
    <section id="start" data-step={step ?? ''}>
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      {step === 'goals' && (
        <div id="start-goals">
          <h1>{copy.setup.goals}</h1>
          {GOALS.map((g) => (
            <label className="check" key={g.id}>
              <input type="checkbox" id={'goal-' + g.id} checked={goals.includes(g.id)}
                onChange={(e) => change({ ...s, goals: e.target.checked ? [...goals, g.id] : goals.filter((x) => x !== g.id) })} />
              <span>{g.name}</span>
            </label>
          ))}
        </div>
      )}
      {step === 'experience' && (
        <div id="start-experience">
          <h1>{copy.welcome.expLine}</h1>
          <div className="choices" role="radiogroup" aria-label={copy.welcome.expLine}>
            {EXPERIENCE.map((e) => (
              <button key={e.value} type="button" className="choice choice-two" role="radio" aria-checked={exp === e.value}
                id={'exp-' + e.value} onClick={() => void pick(e.value)}>
                <span>{e.name}</span>
                <span className="sub">{e.line}</span>
              </button>
            ))}
          </div>
          {/* not a beginner: a test to find their level, offered here, once (Big build 8; in the start since Build 15) */}
          {places.map((to, i) => (
            <button key={to} type="button" className="btn btn-quiet" id={i === 0 ? 'welcome-place' : 'welcome-place-' + to} data-place={to}
              onClick={() => {
                /* the questions carry on from the next one when the test is over, or left */
                const after = nextStartStep('experience');
                setStart({ ...keptStart(), step: after ?? undefined, ...(after ? {} : { done: true }) });
                setCheckNow({ to: to as never, takes: {}, place: true }, true);
                navigate(levelRoute(to), 'screen');
              }}>
              {fill(copy.singer.placeInto, { name: levelShort(to as never) })}
            </button>
          ))}
        </div>
      )}
      {step === 'often' && (
        <div id="start-often">
          <h1>{copy.setup.often}</h1>
          <div className="choices" role="radiogroup" aria-label={copy.setup.often}>
            {OFTEN.map((o) => (
              <button key={o.id} type="button" className="choice" role="radio" aria-checked={s.often === o.id} id={'often-' + o.id}
                onClick={() => change({ ...s, often: o.id })}>
                {o.name}
              </button>
            ))}
          </div>
          <h2>{copy.setup.reminders}</h2>
          {[0, 1].map((i) => (
            <label className="field" key={i}>
              <span>{i === 0 ? copy.setup.reminderFirst : copy.setup.reminderSecond}</span>
              <input className="input" id={'reminder-' + i} type="time" value={reminders[i] ?? ''}
                onChange={(e) => {
                  const r = [...reminders];
                  r[i] = e.target.value;
                  change({ ...s, reminders: r.filter(Boolean) });
                }} />
            </label>
          ))}
          <Reminders times={reminders} />
        </div>
      )}
      {note && <p className="line problem" role="status" id="start-note">{note}</p>}
      {/* pinned above Ask Canta and the tab bar, so Next is on the first screen on every question (Build 18, Part 3) */}
      {step && (
        <div className="pin-main" id="pin-main">
          <button type="button" className="btn" id="start-next" onClick={() => next(step)}>
            {nextStartStep(step) ? copy.home.next : copy.home.done}
          </button>
        </div>
      )}
    </section>
  );
}
