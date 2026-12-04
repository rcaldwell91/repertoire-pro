/* Goal: pick a program to follow, or see how the one under way is going. */
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { keyName } from '../core/notemap';
import { checkpoints, dayIndex, goalProgress, planFor, programById, PROGRAMS, type Scored } from '../core/programs';
import type { Program } from '../core/program-rules';
import { dayOf } from '../core/streak';
import { endRun, keptRun, onProgram, pullRun, startRun, type Run } from '../data/programs';
import { keptRange } from '../data/range';
import { myResults } from '../data/results';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { DayOneAtMark } from '../ui/DayOne';

/* Programs (Robert, Big build 3, Part 3). Picking: the two presets, each
   marked draft, with its goals ("By the end, you can ...": here and in the
   plan only, never on the exercise screen), or browse the exercises
   yourself; then "changes by itself or asks first", with no default: Start
   waits until one is picked. At most 3 choices on screen at once. */

export function useRun(): Run | null {
  const [run, setRun] = useState<Run | null>(keptRun);
  useEffect(() => {
    const off = onProgram(() => setRun(keptRun()));
    void pullRun();
    return off;
  }, []);
  return run;
}

function GoalList(props: { p: Program }) {
  return (
    <ul className="program-goals">
      {props.p.goals.map((g) => <li key={g.id}>{g.line}</li>)}
    </ul>
  );
}

export function ProgramPick() {
  const run = useRun();
  const [chosen, setChosen] = useState<string | null>(null);
  const [adjust, setAdjust] = useState<Run['adjust'] | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const p = programById(chosen);
  const go = async () => {
    if (!p || !adjust) return;
    setBusy(true);
    const { where } = await startRun(p.id, adjust);
    setBusy(false);
    setSaid(where === 'online' ? copy.program.startedOnline : copy.program.startedPhone);
    navigate('/train', 'screen');
  };
  const on = run ? programById(run.program) : null;
  return (
    <section className="program-pick" id="program-pick">
      <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
      <h1>{copy.program.pick}</h1>
      <p className="hint">{copy.program.pickLine}</p>
      {run && on && (
        <div className="card" id="program-on">
          <p>{fill(copy.program.onIt, { name: on.name, n: Math.min(dayIndex(run.started_on) + 1, on.days) })}</p>
          <button type="button" className="btn btn-quiet btn-link" id="go-progress" onClick={() => navigate('/train/program', 'screen')}>{copy.program.progress}</button>
        </div>
      )}
      {PROGRAMS.map((x) => (
        <div key={x.id} className="card program-card" id={'program-' + x.id} data-chosen={chosen === x.id}>
          <h2>{x.name}</h2>
          <p className="tag">{copy.program.draft}</p>
          <p>{x.line}</p>
          <p className="hint">{fill(copy.program.days, { n: x.days })}</p>
          <p className="hint">{copy.program.goalsTitle}</p>
          <GoalList p={x} />
          <button type="button" className={chosen === x.id ? 'btn' : 'btn btn-quiet'} id={'choose-' + x.id} aria-pressed={chosen === x.id}
            onClick={() => setChosen(x.id)}>
            {chosen === x.id ? copy.program.chosen : copy.program.choose}
          </button>
        </div>
      ))}
      <div className="card" id="program-browse">
        <button type="button" className="btn btn-quiet" id="choose-browse" onClick={() => navigate('/train', 'screen')}>{copy.program.browse}</button>
        <p className="hint">{copy.program.browseLine}</p>
      </div>
      {p && (
        <fieldset className="card" id="program-adjust">
          <legend>{copy.program.adjustQ}</legend>
          <div className="lesson-options" role="radiogroup">
            {(['auto', 'ask'] as const).map((a) => (
              <button key={a} type="button" className="choice" role="radio" id={'adjust-' + a} aria-checked={adjust === a} onClick={() => setAdjust(a)}>
                <span>{a === 'auto' ? copy.program.adjustAuto : copy.program.adjustAsk}</span>
                <span className="hint"> {a === 'auto' ? copy.program.adjustAutoLine : copy.program.adjustAskLine}</span>
              </button>
            ))}
          </div>
          {!adjust && <p className="hint" id="adjust-pick">{copy.program.adjustPick}</p>}
          <p className="hint">{copy.program.notCoach}</p>
          <button type="button" className="btn btn-start" id="program-start" disabled={!adjust || busy} onClick={() => void go()}>{copy.program.start}</button>
        </fieldset>
      )}
      {said && <p className="hint" role="status" id="program-said">{said}</p>}
    </section>
  );
}

const shown = (v: number | null, by: 'pct' | 'seconds' | 'top') =>
  v == null ? copy.program.notYet : by === 'top' ? keyName(v) : fill(by === 'pct' ? copy.program.pct : copy.program.secs, { v });

/** the date a 1-based day of a run falls on */
function dateOf(run: Run, day: number): string {
  const [y, m, d] = run.started_on.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + day - 1, 12));
}

export function ProgramProgress() {
  const run = useRun();
  const p = run ? programById(run.program) : null;
  const [rows, setRows] = useState<Scored[]>([]);
  const [sure, setSure] = useState(false);
  const [today] = useState(() => dayOf(Date.now()));
  useEffect(() => {
    if (!p) return;
    let live = true;
    void Promise.all(p.goals.filter((g) => g.test.by !== 'top').map((g) => myResults(g.test.ex))).then((all) => live && setRows(all.flat() as Scored[]));
    return () => {
      live = false;
    };
  }, [p]);
  if (!run || !p) {
    return (
      <>
        <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
        <h1>{copy.program.progress}</h1>
        <button type="button" className="btn" id="go-pick" onClick={() => navigate('/train/programs', 'screen')}>{copy.program.pick}</button>
      </>
    );
  }
  const dayNow = Math.min(dayIndex(run.started_on, today) + 1, p.days);
  const top = { start: run.baseline.top ?? null, now: keptRange()?.hi ?? null };
  const marks = checkpoints(p).filter((d) => d <= dayNow);
  const plan = planFor(p, dayNow - 1);
  return (
    <section className="program-progress" id="program-progress">
      <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
      <h1>{copy.program.progress}</h1>
      <p><strong>{p.name}</strong></p>
      <p className="day-count">{fill(copy.program.dayOf, { n: plan.day, all: p.days })}</p>
      <p className="tag">{copy.program.draft}</p>
      <p className="hint">{copy.program.likeWithLike}</p>
      {p.goals.map((g) => {
        const now = goalProgress(g, rows, run.started_on, today, top);
        return (
          <div key={g.id} className="card program-goal" id={'goal-' + g.id}>
            <p>{g.line}</p>
            <p className="goal-start"><span className="hint goal-label">{copy.program.start1}</span>{shown(now.start, g.test.by)}</p>
            {marks.map((d) => {
              const at = goalProgress(g, rows, run.started_on, dateOf(run, d), top);
              return (
                <p key={d} className="goal-mark" data-day={d}>
                  <span className="hint goal-label">{d === 7 ? copy.program.week1 : fill(copy.program.checkpoint, { n: d })}</span>{shown(g.test.by === 'top' ? top.now : at.now, g.test.by)}
                </p>
              );
            })}
            <p className="goal-now"><span className="hint goal-label">{copy.program.nowAt}</span>{shown(now.now, g.test.by)}</p>
          </div>
        );
      })}
      {marks.map((d) => <DayOneAtMark key={'day1:' + d} run={run} p={p} mark={d} label={d === 7 ? copy.program.week1 : fill(copy.program.checkpoint, { n: d })} />)}
      <button type="button" className="btn btn-quiet btn-link" id="go-months" onClick={() => navigate('/train/months', 'screen')}>{copy.week.months}</button>
      {!sure ? (
        <button type="button" className="btn btn-quiet btn-danger" id="program-end" onClick={() => setSure(true)}>{copy.program.end}</button>
      ) : (
        <div className="card" id="program-end-sure">
          <p>{copy.program.endSure}</p>
          <button type="button" className="btn" id="program-end-no" onClick={() => setSure(false)}>{copy.program.endNo}</button>
          <div className="gap" />
          <button type="button" className="btn btn-quiet btn-danger" id="program-end-yes" onClick={() => void endRun().then(() => navigate('/train', 'screen'))}>{copy.program.endYes}</button>
        </div>
      )}
    </section>
  );
}
