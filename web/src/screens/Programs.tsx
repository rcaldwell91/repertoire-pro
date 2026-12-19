/* Goal: pick a program to follow, or see how the one under way is going. */
import { openCtx } from '../data/levels';
import { setCantaToday } from '../data/start';
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { keyName } from '../core/notemap';
import { checkpoints, dayIndex, goalProgress, planFor, programById, PROGRAMS, type Scored } from '../core/programs';
import type { Program } from '../core/program-rules';
import { dayOf } from '../core/streak';
import { cantaAdjust, endRun, keptPast, keptRun, onProgram, pullPast, pullRun, startRun, type Run } from '../data/programs';
import { keptRange } from '../data/range';
import { myResults } from '../data/results';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { DayOneAtMark } from '../ui/DayOne';
import { isAiProgram } from '../core/aiplan';
import { hidePlan, makePlan, myMade, pullMade, type Made } from '../data/aiplans';
import { LockedNote, LockPrice, useLocked } from '../ui/Locked';
import type { AiError } from '../data/ai';
import { useUser } from '../shell/hooks';
import { toTop } from '../shell/pinned';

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

/* the goals sit behind a tap (Big build 9: each program shows its name and one line) */
function GoalList(props: { p: Program }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-quiet btn-link" id={'goals-' + props.p.id} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {copy.program.goalsTitle}
      </button>
      {open && (
        <ul className="program-goals" data-user={isAiProgram(props.p.id) ? 'ai' : undefined}>
          {props.p.goals.map((g) => <li key={g.id}>{g.line}</li>)}
        </ul>
      )}
    </>
  );
}

/* "Make me a plan" (Big build 5, Part E): the app's AI builds a plan from the
   singer's profile, checked by the presets' own rules before it is shown;
   if two tries fail, the closest preset is offered instead, and it says so. */
function MakePlan(props: { onMade: (m: Made) => void; onPreset: (p: Program) => void }) {
  const me = useUser();
  const [wish, setWish] = useState('');
  const [step, setStep] = useState<'making' | 'checking' | null>(null);
  const [why, setWhy] = useState<AiError | null>(null);
  const [fell, setFell] = useState<string | null>(null);
  /* a small link under the choices (Build 6: never more than 4 choices to tap); it opens here */
  const [open, setOpen] = useState(false);
  const aiLocked = useLocked('aiPlan');
  const [tried, setTried] = useState(false);
  const go = async () => {
    if (aiLocked) return setTried(true);
    setWhy(null);
    setFell(null);
    const r = await makePlan(wish.trim(), setStep);
    setStep(null);
    if (r.kind === 'made') props.onMade(r.made);
    else if (r.kind === 'preset') {
      setFell(r.preset.name);
      props.onPreset(r.preset);
    } else setWhy(r.why);
  };
  if (!open) {
    return <button type="button" className="btn btn-quiet btn-link" id="make-open" onClick={() => setOpen(true)}>{copy.ai.make}</button>;
  }
  return (
    <div className="card" id="program-make">
      <h2>{copy.ai.make}</h2>
      {!me && <p className="line" id="make-signin">{copy.ai.signIn}</p>}
      {me && (
        <>
          <label className="field">
            <span className="hint">{copy.ai.wish}</span>
            <textarea className="input" id="make-wish" rows={2} maxLength={300} value={wish} onChange={(e) => setWish(e.target.value)} />
          </label>
          {tried && <LockedNote feature="aiPlan" id="make-locked" />}
          <button type="button" className="btn btn-quiet" id="make-go" disabled={!!step} onClick={() => void go()}>
            {step === 'making' ? copy.ai.making : step === 'checking' ? copy.ai.checking : copy.ai.make}
            <LockPrice feature="aiPlan" />
          </button>
        </>
      )}
      {why && <p className="line" role="status" id="make-error">{copy.ai.errors[why]}</p>}
      {fell && <p className="line" role="status" id="make-fell">{copy.ai.failedTwice} {fell}</p>}
    </div>
  );
}

export function ProgramPick() {
  const run = useRun();
  const me = useUser();
  const [made, setMade] = useState<Made | null>(() => myMade()[0] ?? null);
  useEffect(() => {
    let live = true;
    if (me) void pullMade().then((m) => live && m[0] && setMade(m[0]));
    return () => {
      live = false;
    };
  }, [me]);
  const [chosen, setChosen] = useState<string | null>(null);
  /* the singer's pick in Settings > Canta, if they made one (Build 16); else none, and Start waits for one */
  const [adjust, setAdjust] = useState<Run['adjust'] | null>(cantaAdjust);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const p = programById(chosen);
  const presetLocked = useLocked('presetPrograms');
  const [tried, setTried] = useState(false);
  const go = async () => {
    if (!p || !adjust) return;
    if (presetLocked && !isAiProgram(p.id)) return setTried(true);
    setBusy(true);
    const { where } = await startRun(p.id, adjust);
    setBusy(false);
    setSaid(where === 'online' ? copy.program.startedOnline : copy.program.startedPhone);
    /* its first day is today's session, on Home (Build 15) */
    setCantaToday(false);
    navigate('/home', 'screen');
  };
  const on = run ? programById(run.program) : null;
  return (
    <section className="program-pick" id="program-pick">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.program.pick}</h1>
      {run && on && <h2 className="section-head" id="programs-current">{copy.program.current}</h2>}
      {run && on && (
        <div className="card" id="program-on">
          <p>{fill(copy.program.onIt, { name: on.name, n: Math.min(dayIndex(run.started_on) + 1, on.days) })}</p>
          <button type="button" className="btn btn-quiet btn-link" id="go-progress" onClick={() => navigate('/profile/program', 'screen')}>{copy.program.progress}</button>
        </div>
      )}
      {[...(made ? [made.program] : []), ...PROGRAMS].map((x) => (
        <div key={x.id} className="card program-card" id={isAiProgram(x.id) ? 'program-made' : 'program-' + x.id} data-chosen={chosen === x.id}>
          <h2 data-user={isAiProgram(x.id) ? 'ai' : undefined}>{x.name}</h2>
          {isAiProgram(x.id) && <p className="tag">{copy.ai.madeTag}</p>}
          {isAiProgram(x.id) && made?.coach && <p className="hint made-coach" data-user="ai">{made.coach}</p>}
          <p data-user={isAiProgram(x.id) ? 'ai' : undefined}>{x.line}</p>
          <p className="hint">{fill(copy.program.days, { n: x.days })}</p>
          <GoalList p={x} />
          {isAiProgram(x.id) && run?.program !== x.id && <DeletePlan id={x.id} onGone={() => { setMade(null); if (chosen === x.id) setChosen(null); }} />}
          <button type="button" className="btn btn-quiet" id={isAiProgram(x.id) ? 'choose-made' : 'choose-' + x.id} aria-pressed={chosen === x.id}
            onClick={() => setChosen(x.id)}>
            {chosen === x.id ? copy.program.chosen : copy.program.choose}
            {!isAiProgram(x.id) && <LockPrice feature="presetPrograms" />}
          </button>
        </div>
      ))}
      {/* Build 13: with three presets, "just browse" is a link that leaves the page, not a choice (never more than 4) */}
      <div id="program-browse">
        <button type="button" className="btn btn-quiet btn-link" id="browse-open" onClick={() => navigate('/train', 'screen')}>{copy.program.browse}</button>
        <p className="hint">{copy.program.browseLine}</p>
      </div>
      {/* the AI's plan: a link under the choices, not a fifth choice (Build 6) */}
      <MakePlan onMade={(m) => {
        setMade(m);
        setChosen(m.program.id);
      }} onPreset={(x) => setChosen(x.id)} />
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
          {tried && <LockedNote feature="presetPrograms" id="program-locked" />}
        </fieldset>
      )}
      {/* Start pinned above Ask Canta and the tab bar, so it is on the first screen without scrolling (Build 20) */}
      {p && (
        <div className="pin-main" id="program-start-pin">
          <button type="button" className="btn btn-start" id="program-start" disabled={!adjust || busy} onClick={() => void go()}>{copy.program.start}</button>
        </div>
      )}
      {said && <p className="hint" role="status" id="program-said">{said}</p>}
      <PastPrograms run={run} />
    </section>
  );
}

/* Delete on a plan Canta built (Build 16, Part 6): asked first; the plan is hidden, never deleted */
function DeletePlan(props: { id: string; onGone: () => void }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <button type="button" className="btn btn-quiet btn-link" id="made-delete" onClick={() => setSure(true)}>{copy.program.deletePlan}</button>;
  return (
    <div className="take-menu take-sure" id="made-delete-sure" role="group" aria-label={copy.program.deleteSure}>
      <span className="take-sure-q">{copy.program.deleteSure}</span>
      <button type="button" className="btn btn-quiet" id="made-delete-no" onClick={() => setSure(false)}>{copy.library.no}</button>
      <button type="button" className="btn btn-quiet btn-danger" id="made-delete-yes" onClick={() => { void hidePlan(props.id); props.onGone(); }}>{copy.library.yes}</button>
    </div>
  );
}

/* Past (Build 16, Part 6): each program that ended, newest first, with Start again (a plan Canta built that was
   deleted can't be started again, so it has none). Starting again while another is under way says it ends that one. */
function PastPrograms(props: { run: Run | null }) {
  const [past, setPast] = useState<Run[]>(keptPast);
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    const load = () => void pullPast().then((p) => live && setPast(p));
    load();
    const off = onProgram(() => setPast(keptPast()));
    return () => {
      live = false;
      off();
    };
  }, [props.run?.id, props.run?.started_on]);
  const rows = past.filter((r) => !!programById(r.program) || isAiProgram(r.program));
  if (!rows.length) return null;
  const on = props.run ? programById(props.run.program) : null;
  async function again(r: Run) {
    setBusy(true);
    await startRun(r.program, r.adjust);
    setBusy(false);
    setCantaToday(false);
    navigate('/home', 'screen');
  }
  return (
    <section id="programs-past">
      <h2 className="section-head">{copy.program.past}</h2>
      {rows.map((r) => {
        const p = programById(r.program);
        const key = (r.id ?? '') + r.program + r.started_on;
        return (
          <div key={key} className="card past-program" data-program={r.program}>
            <p><strong data-user={isAiProgram(r.program) ? 'ai' : undefined}>{p?.name ?? copy.program.deleted}</strong></p>
            <p className="hint">{fill(copy.program.endedOn, { date: new Date(r.ended_at ?? '').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) })}</p>
            {p && asking !== key && (
              <button type="button" className="btn btn-quiet past-again" disabled={busy} onClick={() => (on ? setAsking(key) : void again(r))}>{copy.program.startAgain}</button>
            )}
            {p && asking === key && on && (
              <div className="take-menu take-sure past-again-sure" role="group">
                <span className="take-sure-q">{fill(copy.program.endsOther, { name: on.name })}</span>
                <button type="button" className="btn btn-quiet past-again-no" onClick={() => setAsking(null)}>{copy.library.no}</button>
                <button type="button" className="btn btn-quiet past-again-yes" disabled={busy} onClick={() => void again(r)}>{copy.program.startAgain}</button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

const shown = (v: number | null, by: 'pct' | 'seconds' | 'top') =>
  /* a top note is the singer's own (their range), not the app's words */
  v == null ? copy.program.notYet : by === 'top' ? <span data-user="">{keyName(v)}</span> : fill(by === 'pct' ? copy.program.pct : copy.program.secs, { v });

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
        <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
        <h1>{copy.program.progress}</h1>
        <button type="button" className="btn" id="go-pick" onClick={() => navigate('/profile/programs', 'screen')}>{copy.program.pick}</button>
      </>
    );
  }
  const dayNow = Math.min(dayIndex(run.started_on, today) + 1, p.days);
  const top = { start: run.baseline.top ?? null, now: keptRange()?.hi ?? null };
  const marks = checkpoints(p).filter((d) => d <= dayNow);
  const plan = planFor(p, dayNow - 1, openCtx());
  return (
    <section className="program-progress" id="program-progress">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.program.progress}</h1>
      <p><strong>{p.name}</strong></p>
      <p className="day-count">{fill(copy.program.dayOf, { n: plan.day, all: p.days })}</p>
      {/* ending a program: the question on top, where the page goes back up to (Build 20) */}
      {sure && (
        <div className="card" id="program-end-sure">
          <p>{copy.program.endSure}</p>
          <button type="button" className="btn" id="program-end-no" onClick={() => setSure(false)}>{copy.program.endNo}</button>
          {/* nothing destructive beside the main button: End it is a small red link (Build 20) */}
          <button type="button" className="text-link text-danger" id="program-end-yes" onClick={() => void endRun().then(() => navigate('/home', 'screen'))}>{copy.program.endYes}</button>
        </div>
      )}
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
      <button type="button" className="btn btn-quiet btn-link" id="go-months" onClick={() => navigate('/profile/progress', 'screen')}>{copy.week.months}</button>
      {!sure && (
        <button type="button" className="btn btn-quiet btn-danger" id="program-end" onClick={() => { setSure(true); toTop(); }}>{copy.program.end}</button>
      )}
    </section>
  );
}
