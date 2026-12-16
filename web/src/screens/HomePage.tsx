/* Goal: start today's session in one tap. */
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { coachNow, setCoachNow } from '../data/coachme';
import type { StartStep } from '../core/setup';
import { checkUnderWay } from '../data/levels';
import { keptRange, onRange, pullRange } from '../data/range';
import { loadExperience } from '../data/setup';
import { cantaToday, keptStart, onStart, startNow } from '../data/start';
import { useUser } from '../shell/hooks';
import { exRoute, levelRoute, navigate } from '../shell/router';
import { CoachCards } from '../ui/CoachCards';
import { LevelCard } from '../ui/LevelCard';
import { PlanEnded } from '../ui/PlanEnded';
import { ProgramToday } from '../ui/ProgramToday';
import { Streak } from '../ui/Streak';
import { TrialEnded } from '../ui/TrialEnded';
import { useRun } from './Programs';
import { WrapUpReady } from './Weeks';
import { activePerformance, PerformanceToday } from './Performance';
import { usePerformance } from '../data/performance';

/* Home: follow the plan (Robert, 13 Dec, Build 15, Part 4).
   A brand-new person (no range yet): one big card, "Find your range", and nothing else. The range then carries on
   to the start's questions and the tour (screens/Start, ui/Tour), with no trip back here.
   Everyone else, top to bottom: the level card with the XP bar and the streak; Today's session with one big Start
   (the program's day when in a program, else built by Canta) and "Change today's session" under it; then, only
   when they apply (a performance ahead takes over Today's session until its date: Build 16): a blue card per real coach, "Pick up where you left off", and the week's wrap-up. */
export function HomePage() {
  const me = useUser();
  /* the account's range can arrive after Home opens (signed in on a new phone): look again when it does, and
     never call someone brand-new while their account is still being asked */
  /* Home is never blank (Robert, 14 Dec, Build 16): with no range on this phone, "Find your range" shows at once;
     if the account's range then arrives, Home turns into the normal Home */
  const [hasRange, setHasRange] = useState(() => keptRange() !== null);
  useEffect(() => onRange(() => setHasRange(keptRange() !== null)), []);
  useEffect(() => {
    if (!me || keptRange() !== null) return;
    void pullRange();
  }, [me]);

  /* the start's questions left partway (or never asked): picked up from here */
  const [asked, setAsked] = useState<{ who: string; exp: number | null | undefined } | null>(null);
  const [, bump] = useState(0);
  useEffect(() => onStart(() => bump((n) => n + 1)), []);
  useEffect(() => {
    if (!me) return;
    let live = true;
    void loadExperience().then((v) => live && setAsked({ who: me.id, exp: v }));
    return () => {
      live = false;
    };
  }, [me]);
  /* signed in: the account's answer, once it is known; until then (or with no signal) only a question this phone
     knows was left partway. Signed out: the phone's own. */
  const known = !me || asked?.who === me.id;
  const start: StartStep | null = !hasRange ? null : known ? startNow(me ? asked?.exp : undefined) : keptStart().step ?? null;
  /* a Level-up test left partway (Robert, 11 Dec): carried on at the same step */
  const check = checkUnderWay();
  const run = useRun();
  const byCanta = !run || cantaToday();
  /* a performance ahead takes over Today's session until its date (Build 16, Part 4) */
  const perf = activePerformance(usePerformance());
  const session = coachNow();

  if (!hasRange) {
    /* brand-new: only the one card */
    return (
      <>
        <h1>{copy.tabs.home}</h1>
        <section className="card home-first" id="home-first">
          <h2>{copy.home.rangeTitle}</h2>
          <p className="line">{copy.home.rangeLine}</p>
          <button type="button" className="btn btn-start" id="home-find-range" onClick={() => navigate(exRoute('rangecheck'), 'screen')}>{copy.home.rangeGo}</button>
        </section>
      </>
    );
  }

  const change = (
    <button type="button" className="btn btn-quiet btn-link" id="session-change" onClick={() => navigate('/home/change', 'screen')}>{copy.home.change}</button>
  );
  return (
    <>
      <h1>{copy.tabs.home}</h1>
      <div className="home-cards">
        {/* your level and the XP bar, with the streak: the bar only, no numbers */}
        <LevelCard where="home"><Streak inline /></LevelCard>
        <TrialEnded />
        <PlanEnded />
        {/* Today's session: one big Start */}
        {perf ? (
          <PerformanceToday perf={perf} foot={change} />
        ) : byCanta ? (
          <section className="card home-session" id="home-session" data-by="canta">
            <h2>{copy.home.session}</h2>
            <p className="hint canta-label" id="session-by">{copy.home.byCanta}</p>
            {/* today's session under way (stopped by its X, or left): carried on from the same step, for the rest of the day;
                "Done for today." only once every step is done or skipped (Build 18, Part 1, item 6) */}
            {session && !session.over && <p className="line" id="session-so-far">{fill(copy.step.stoppedLine, { n: Math.min(session.at, session.queue.length), all: session.queue.length })}</p>}
            {session?.over && !session.stopped && <p className="line" id="session-done">{copy.coachMe.done}</p>}
            <button type="button" className="btn btn-start" id="go-coach" onClick={() => {
              /* Carry on goes straight back to the step, not to the stopped screen */
              if (session?.stopped && !session.over) setCoachNow({ ...session, stopped: false });
              navigate('/home/session', 'screen');
            }}>
              {session && !session.over ? copy.step.carryOn : copy.home.start}
            </button>
            {change}
          </section>
        ) : (
          <div id="home-session" data-by="program">
            <ProgramToday run={run} label={copy.home.session} foot={change} />
          </div>
        )}
        {/* only when they apply */}
        <CoachCards />
        {(check || start) && (
          <section className="card" id="home-pickup">
            <h2>{copy.home.pickUp}</h2>
            {check && (
              <button type="button" className="btn btn-quiet btn-row" id="go-check" onClick={() => navigate(levelRoute(check.to), 'screen')}>
                {copy.home.pickTest}
              </button>
            )}
            {start && <button type="button" className="btn btn-quiet btn-row" id="go-start" onClick={() => navigate('/home/start', 'screen')}>{copy.home.pickSetup}</button>}
          </section>
        )}
        <WrapUpReady />
      </div>
    </>
  );
}
