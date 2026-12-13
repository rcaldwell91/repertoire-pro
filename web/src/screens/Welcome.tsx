/* Goal: right after sign-up, find your range first, then pick your experience. */
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { EXPERIENCE, welcomeStep, type Experience } from '../core/setup';
import { keptRange, onRange, pullRange } from '../data/range';
import { loadExperience, saveExperience } from '../data/setup';
import { exRoute, levelRoute, navigate } from '../shell/router';
import { placementsFor } from '../core/levels';
import { setCheckNow, levelShort } from '../data/levels';

/* Sign-up's first two steps, in order (Robert, 3 Dec): the range test, then
   the experience level. The next step is the biggest thing on the screen. */
export function Welcome() {
  const [hasRange, setHasRange] = useState(() => keptRange() !== null);
  const [exp, setExp] = useState<Experience | null | undefined>(undefined);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => onRange(() => setHasRange(keptRange() !== null)), []);
  /* the range comes from the account on any phone (Robert, 10 Dec): asked for only when the account has none */
  const [pulled, setPulled] = useState(() => keptRange() !== null);
  useEffect(() => {
    let live = true;
    void pullRange().finally(() => live && setPulled(true));
    void loadExperience().then((v) => live && setExp(v));
    return () => {
      live = false;
    };
  }, []);

  const step = welcomeStep(hasRange, exp);

  async function pick(v: Experience) {
    setExp(v);
    setNote(null);
    if (!(await saveExperience(v))) setNote(copy.welcome.notSaved);
  }

  return (
    <>
      <h1>{copy.welcome.title}</h1>
      {step === 'range' && pulled && (
        <section id="welcome-range">
          <p className="line">{copy.welcome.rangeLine}</p>
          <button type="button" className="btn" id="welcome-find-range" onClick={() => navigate(exRoute('rangecheck'), 'screen')}>
            {copy.welcome.findRange}
          </button>
        </section>
      )}
      {step === 'experience' && (
        <section id="welcome-experience">
          <p className="line">{copy.welcome.expLine}</p>
          <div className="choices" role="radiogroup" aria-label={copy.welcome.expLine}>
            {EXPERIENCE.map((e) => (
              <button key={e.value} type="button" className="choice choice-two" role="radio" aria-checked={exp === e.value}
                id={'exp-' + e.value} onClick={() => void pick(e.value)}>
                <span>{e.name}</span>
                <span className="sub">{e.line}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {step === 'done' && (
        <section id="welcome-done">
          <p className="line">{copy.welcome.doneLine}</p>
          <button type="button" className="btn" id="welcome-first" onClick={() => navigate('/train', 'screen')}>
            {copy.welcome.firstExercise}
          </button>
          {/* not a beginner: a check to find their singer level, offered once here (Big build 8, Part 3) */}
          {placementsFor(exp).length > 0 && (
            <>
              <p className="hint" id="welcome-place-line">{copy.singer.placeLine}</p>
              {placementsFor(exp).map((to, i) => (
                <button key={to} type="button" className="btn btn-quiet" id={i === 0 ? 'welcome-place' : 'welcome-place-' + to} data-place={to}
                  onClick={() => { setCheckNow({ to: to as never, takes: {}, place: true }, true); navigate(levelRoute(to), 'screen'); }}>
                  {fill(copy.singer.placeInto, { name: levelShort(to as never) })}
                </button>
              ))}
            </>
          )}
        </section>
      )}
      {note && <p className="line problem" role="status">{note}</p>}
    </>
  );
}
