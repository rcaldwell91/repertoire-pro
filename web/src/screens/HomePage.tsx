/* Goal: see the next thing to do, and how many days you have practised. */
import { PlanEnded } from '../ui/PlanEnded';
import { TrialEnded } from '../ui/TrialEnded';
import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { askTheRest, welcomeStep, type SetUp } from '../core/setup';
import { keptRange, onRange } from '../data/range';
import { keptResults } from '../data/results';
import { keptSetUp, loadExperience, loadSetUp, saveSetUp } from '../data/setup';
import { useUser } from '../shell/hooks';
import { levelRoute, navigate } from '../shell/router';
import { checkUnderWay } from '../data/levels';
import { Streak } from '../ui/Streak';
import { LevelCard } from '../ui/LevelCard';
import { Challenge } from '../ui/Challenge';

/* Home (3 Dec): the next step on top. After sign-up, the welcome steps
   until they are done; after the first exercise, the rest of the set-up,
   once, until answered or put off (it stays in Profile). */
export function HomePage() {
  const me = useUser();
  const [exp, setExp] = useState<number | null | undefined>(undefined);
  const [s, setS] = useState<SetUp>(keptSetUp);
  /* the account's range can arrive after Home opens (signed in on a new phone): look again when it does */
  const [hasRange, setHasRange] = useState(() => keptRange() !== null);
  useEffect(() => onRange(() => setHasRange(keptRange() !== null)), []);

  useEffect(() => {
    if (!me) return;
    let live = true;
    void loadExperience().then((v) => live && setExp(v));
    void loadSetUp().then((v) => live && setS(v));
    return () => {
      live = false;
    };
  }, [me]);

  const unfinished = me && exp !== undefined && welcomeStep(hasRange, exp) !== 'done';
  const ask = !unfinished && askTheRest(!!me, keptResults().length, s);
  /* a level check left partway (Robert, 11 Dec): carried on at the same step */
  const check = checkUnderWay();

  return (
    <>
      <h1>{copy.tabs.home}</h1>
      <div className="home-cards">
        {/* your level and the XP bar, with the streak (Robert, 13 Dec, Build 15): the bar only, no numbers */}
        {!unfinished && <LevelCard where="home"><Streak inline /></LevelCard>}
        <TrialEnded />
        <PlanEnded />
        {unfinished && (
          <div className="card" id="home-finish-setup">
            <button type="button" className="btn" id="go-welcome" onClick={() => navigate('/profile/welcome', 'screen')}>
              {copy.setup.finish}
            </button>
          </div>
        )}
        {ask && (
          <div className="card" id="home-ask">
            <h2>{copy.setup.askTitle}</h2>
            <p className="line">{copy.setup.askLine}</p>
            <button type="button" className="btn" id="go-setup" onClick={() => navigate('/profile/setup', 'screen')}>{copy.setup.askGo}</button>
            <div className="gap" />
            <button type="button" className="btn btn-quiet" id="setup-later" onClick={() => {
              const v = { ...s, done: true };
              setS(v);
              void saveSetUp(v);
            }}>{copy.setup.askLater}</button>
          </div>
        )}
        {check && (
          <div className="card" id="home-check">
            <button type="button" className="btn" id="go-check" onClick={() => navigate(levelRoute(check.to), 'screen')}>
              {copy.singer.carryOn}
            </button>
          </div>
        )}
        {/* Coach me: one guided session (Big build 8, Part 4) */}
        {!unfinished && (
          <div className="card" id="home-coach">
            <button type="button" className="btn btn-start" id="go-coach" onClick={() => navigate('/train/coach', 'screen')}>{copy.coachMe.go}</button>
          </div>
        )}
        {me && !unfinished && <Challenge />}
        {unfinished && <Streak />}
      </div>
    </>
  );
}
