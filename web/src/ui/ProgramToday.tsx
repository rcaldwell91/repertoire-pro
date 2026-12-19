import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { openCtx, useSingerLevel } from '../data/levels';
import { givesNow, usePlan } from '../data/billing';
import { planWith } from '../core/billing';
import { LockPrice } from './Locked';
import { copy, fill } from '../core/copy';
import type { Level, RoutineStep } from '../core/exercises';
import { lessonById } from '../core/lessons';
import { blockAt, dayIndex, fitDay, goalMet, goalProgress, goodRun, moveUpDue, OFFERS_FROM, planFor, programById, type Checkin, type Felt,
  type FeelToday, type PlannedPart, type Scored, type Throat } from '../core/programs';
import { FEELS, MINUTES, type Minutes } from '../core/coach';
import { EXERCISES } from '../core/exercises';
import { isQuiet } from '../core/traingroups';
import { dayOf } from '../core/streak';
import { changeRun, checkinBefore, checkinDraft, dayMarked, keptCheckins, markDay, partDone, pullCheckins, saveCheckin, startRun, tickByHand,
  type Run } from '../data/programs';
import { myResults } from '../data/results';
import { useUser } from '../shell/hooks';
import { DayOneCard } from './DayOne';
import { beginPlanned, beginRoutine } from '../shell/routine-session';
import { lessonRoute, navigate, routineRoute } from '../shell/router';

/* The Today card for a program's day (Robert, Big build 3, Part 3). The
   day counter; today's plan in the spec's order, each part ticked off as
   it is done (a result saved for it today, or "I've done this" for Practice
   a part, which keeps none); Start runs the next part not done. When it is
   all done, the day is kept as a result (it counts as a practice day,
   whatever the plan held), then the optional check-in, one screen, never
   during singing. Moving up is an offer with two choices, or, if the singer
   picked "by itself", it is done and said. */

type ExPlanned = Extract<PlannedPart, { kind: 'ex' }>;
const KEEP_KEY = (me: string) => 'rp.keepat.' + me;
const SKIP_KEY = (me: string) => 'rp.checkin.skip.' + me;
/* today's time and voice, asked at Start (Robert, 14 Dec, Build 16): kept for the day, so leaving and coming back
   keeps the same trimmed day */
const FIT_KEY = (me: string) => 'rp.program.fit.' + me;
interface Fit {
  readonly day: string;
  readonly mins: Minutes;
  readonly feel: FeelToday;
}
function readFit(me: string, today: string): Fit | null {
  try {
    const v = JSON.parse(localStorage.getItem(FIT_KEY(me)) || 'null') as Fit | null;
    return v && v.day === today && (MINUTES as readonly number[]).includes(v.mins) && (FEELS as readonly string[]).includes(v.feel) ? v : null;
  } catch {
    return null;
  }
}
const quietEx = (id: string) => {
  const e = EXERCISES.find((x) => x.id === id);
  return !!e && isQuiet(e);
};
const readDay = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const writeDay = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* nowhere to keep it */
  }
};

export function ProgramToday(props: { run: Run; label?: string; foot?: ReactNode }) {
  const run = props.run;
  /* on Home it is "Today's session" (Build 15), with "Change today's session" at its foot */
  const label = props.label ?? copy.train.today;
  usePlan();
  const p = programById(run.program)!;
  const me = useUser()?.id ?? 'signed-out';
  const [today] = useState(() => dayOf(Date.now()));
  const index = dayIndex(run.started_on, today);
  const [checkins, setCheckins] = useState<Checkin[]>(keptCheckins);
  const [rows, setRows] = useState<Scored[]>([]);
  const [, setTick] = useState(0);
  const [moved, setMoved] = useState<string | null>(null);
  const [keptAt, setKeptAt] = useState<string | null>(() => readDay(KEEP_KEY(me)));
  const refresh = () => setTick((x) => x + 1);

  useEffect(() => {
    let live = true;
    void pullCheckins().then((c) => live && setCheckins(c));
    const ids = [...new Set([...p.goals.map((g) => g.test.ex), ...p.blocks.flatMap((b) => b.parts.filter((x) => x.kind === 'ex' && x.role === 'focus').map((x) => (x as ExPlanned).id))])];
    void Promise.all(ids.map((id) => myResults(id))).then((all) => live && setRows(all.flat() as Scored[]));
    window.addEventListener('focus', refresh);
    return () => {
      live = false;
      window.removeEventListener('focus', refresh);
    };
  }, [p]);

  /* goals not met when this block began bring their exercise back */
  const unmet = useMemo(() => {
    const { index: b, start } = blockAt(p, Math.min(index, p.days - 1));
    if (b === 0) return [];
    const [y, m, d] = run.started_on.split('-').map(Number);
    const until = dayOf(new Date(y, m - 1, d + start - 1, 12));
    return p.goals.filter((g) => g.test.by === 'pct' && !goalMet(goalProgress(g, rows, run.started_on, until))).map((g) => g.id);
  }, [p, rows, index, run.started_on]);
  /* nothing locked in a program, and never blocked in one (Big build 8, Part 3) */
  const singer = useSingerLevel();
  const plan = useMemo(() => planFor(p, index, { yesterday: checkinBefore(today, checkins), moves: run.moves, unmet, easyWeeks: run.baseline.easyWeeks, extras: run.baseline.extras,
    ...openCtx(singer.level, singer.kept) }), [p, index, today, checkins, run.moves, unmet, run.baseline.easyWeeks, run.baseline.extras, singer]);

  /* a move up: offered (two choices), or done and said ("by itself") */
  const offer = useMemo(() => {
    if (index < (OFFERS_FROM[p.id] ?? 0) || plan.eased) return null;
    const good = goodRun(checkins);
    for (const x of plan.parts) {
      if (x.kind !== 'ex' || x.role !== 'focus' || x.test) continue;
      if (keptAt === today + ':' + x.id + ':' + x.level) continue;
      if (moveUpDue(rows, x.id, x.level, run.started_on, good)) return x as ExPlanned;
    }
    return null;
  }, [plan, rows, checkins, keptAt, index, p.id, run.started_on, today]);
  const moveUp = async (x: ExPlanned) => {
    const to = Math.min(3, x.level + 1) as Level;
    await changeRun({ moves: { ...run.moves, [x.id]: to } });
    setMoved(fill(copy.program.moved, { name: copy.ex[x.id as keyof typeof copy.ex].name, level: copy.levels[to] }));
  };
  /* by itself: moved, then said. Saving the move changes the run, which re-runs
     this effect; the line is said once the move is saved, whatever re-ran in
     between (Build 4: it was said only sometimes, when the save came back
     before the re-run) */
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!offer || run.adjust !== 'auto') return;
    const to = Math.min(3, offer.level + 1) as Level;
    const said = fill(copy.program.moved, { name: copy.ex[offer.id as keyof typeof copy.ex].name, level: copy.levels[to] });
    void changeRun({ moves: { ...run.moves, [offer.id]: to } }).then((r) => {
      if (mounted.current && r?.moves?.[offer.id] === to) setMoved(said);
    });
  }, [offer, run.adjust, run.moves]);

  /* Start asks how much time and how the voice feels; Canta trims the day to fit (Build 16) */
  const [fit, setFit] = useState<Fit | null>(() => readFit(me, today));
  const [asking, setAsking] = useState<Minutes | 'time' | null>(null);
  /* whose it is is known a moment after the app opens */
  const [fitFor, setFitFor] = useState(me);
  if (fitFor !== me) {
    setFitFor(me);
    setFit(readFit(me, today));
  }
  const fitted = fit ? fitDay(plan.parts, fit.mins, fit.feel, quietEx) : null;
  const parts = fitted ? fitted.parts : plan.parts;
  const done = parts.map(partDone);
  const allDone = done.every(Boolean);
  useEffect(() => {
    if (allDone && !plan.over && !dayMarked()) void markDay(plan, p.name).then(refresh);
  }, [allDone, plan, p.name]);

  if (plan.over) {
    const next = programById(p.next);
    return (
      <section className="card routine" id="today" data-from="program">
        <p className="ex-label">{label}</p>
        <h2 id="today-name">{p.name}</h2>
        <p id="program-over">{copy.program.over}</p>
        {next && (
          <>
            <p>{fill(copy.program.next, { name: next.name })}</p>
            <button type="button" className="btn btn-start" id="program-next" onClick={() => void startRun(next.id, run.adjust)}>{fill(copy.program.nextGo, { name: next.name })}</button>
          </>
        )}
        <button type="button" className="btn btn-quiet btn-link" id="go-progress" onClick={() => navigate('/profile/program', 'screen')}>{copy.program.progress}</button>
        {props.foot}
      </section>
    );
  }

  /* the free plan has the first days of the 30-day program (Big build 10, Part 4; only where limits apply: billing on, or an owner/test account trying them) */
  const cap = givesNow()?.programDays ?? null;
  if (cap !== null && p.days === 30 && index >= cap) {
    return (
      <section className="card routine" id="today" data-from="program">
        <p className="ex-label">{label}</p>
        <h2 id="today-name">{p.name}</h2>
        <p id="program-limit">{fill(copy.billing.limitProgram, { n: cap })} <LockPrice plan={planWith('presetPrograms')} id="program-limit-price" /></p>
        <button type="button" className="btn btn-quiet btn-link" id="go-progress" onClick={() => navigate('/profile/program', 'screen')}>{copy.program.progress}</button>
        {props.foot}
      </section>
    );
  }

  const before = parts.filter((x) => x.kind === 'ex' && x.role !== 'cooldown') as ExPlanned[];
  const cool = parts.filter((x) => x.kind === 'ex' && x.role === 'cooldown') as ExPlanned[];
  const keepFit = (v: Fit | null) => {
    try {
      if (v) localStorage.setItem(FIT_KEY(me), JSON.stringify(v));
      else localStorage.removeItem(FIT_KEY(me));
    } catch {
      /* nowhere to keep it: this visit only */
    }
    setFit(v);
  };
  const answered = (mins: Minutes, feel: FeelToday) => {
    const v: Fit = { day: today, mins, feel };
    keepFit(v);
    setAsking(null);
    const list = fitDay(plan.parts, mins, feel, quietEx).parts.filter((x) => x.kind === 'ex' && x.role !== 'cooldown') as ExPlanned[];
    if (list.some((x) => !partDone(x))) runFrom(list, 'today');
  };
  const runFrom = (list: ExPlanned[], key: 'today' | 'todaycool') => {
    beginPlanned(key, list.map((x) => ({ id: x.id as RoutineStep['id'], level: x.level })));
    const first = list.findIndex((x) => !partDone(x));
    navigate(routineRoute(key, Math.max(0, first)), 'screen');
  };
  const tick = (x: PlannedPart) => (partDone(x) ? <span className="plan-tick" data-done="true">{copy.program.done}</span> : <span className="plan-tick hint" data-done="false">{copy.program.toDo}</span>);
  const nameOf = (x: PlannedPart) => (x.kind === 'ex' ? copy.ex[x.id as keyof typeof copy.ex].name : x.kind === 'lesson' ? fill(copy.program.lesson, { name: lessonById(x.id)?.title ?? x.id })
    : x.to === 'line' ? copy.program.songLine : copy.program.songPart);

  return (
    <section className="card routine" id="today" data-from="program" data-eased={plan.eased ? (plan.easedFor ?? "yesterday") : ""}>
      <p className="ex-label">{label}</p>
      <h2 id="today-name">{p.name}</h2>
      <p className="day-count" id="program-day">{fill(copy.program.dayOf, { n: plan.day, all: plan.of })}</p>
      {!allDone && <p className="hint" id="program-focus">{fill(copy.program.focus, { focus: plan.focus })}</p>}
      {/* the day done: "Done for today." and the check-in, its next step, on top above the day's list (Build 20: its Save
          on the first screen without scrolling) */}
      {allDone && (
        <>
          <p id="program-day-done"><strong>{copy.program.dayDone}</strong></p>
          <CheckIn me={me} today={today} checkins={checkins} onSaved={(c) => setCheckins([c, ...checkins.filter((x) => x.day !== c.day)])} />
          <p className="hint">{copy.program.extras}</p>
          <button type="button" className="btn btn-quiet btn-link" id="program-extras" onClick={() => {
            beginRoutine('quiet');
            navigate(routineRoute('quiet', 0), 'screen');
          }}>{copy.program.extrasGo}</button>
        </>
      )}
      {/* the day's one main button (and the two questions before it), on the first screen, above the day's list (Build 18,
          Part 3: the main button on the first screen without scrolling) */}
      {asking === 'time' && (
        <div className="choices" role="radiogroup" id="coach-mins" aria-label={copy.coachMe.time}>
          <p className="line">{copy.coachMe.time}</p>
          {MINUTES.map((m) => (
            <button key={m} type="button" className="choice" role="radio" aria-checked={false} data-mins={m} onClick={() => setAsking(m)}>{fill(copy.coachMe.mins, { n: m })}</button>
          ))}
        </div>
      )}
      {asking !== null && asking !== 'time' && (
        <div className="choices" role="radiogroup" id="coach-feel" aria-label={copy.coachMe.feel}>
          <p className="line">{copy.coachMe.feel}</p>
          {FEELS.map((f) => (
            <button key={f} type="button" className="choice" role="radio" aria-checked={false} data-feel={f} onClick={() => answered(asking, f)}>{copy.coachMe.feels[f]}</button>
          ))}
        </div>
      )}
      {!allDone && asking === null && before.some((x) => !partDone(x)) && (
        <button type="button" className="btn btn-start" id="today-start" onClick={() => (fit ? runFrom(before, 'today') : setAsking('time'))}>{copy.program.run}</button>
      )}
      {!allDone && asking === null && !before.some((x) => !partDone(x)) && cool.some((x) => !partDone(x)) && (
        <button type="button" className="btn btn-start" id="today-cool" onClick={() => runFrom(cool, 'todaycool')}>{copy.program.runCool}</button>
      )}
      {moved && <p role="status" id="program-moved">{moved}</p>}
      {offer && run.adjust === 'ask' && !moved && (
        <div className="card" id="program-offer">
          <p>{fill(copy.program.moveUp, { name: copy.ex[offer.id as keyof typeof copy.ex].name, level: copy.levels[Math.min(3, offer.level + 1) as Level] })}</p>
          <button type="button" className="btn btn-quiet" id="offer-up" onClick={() => void moveUp(offer)}>{copy.program.moveYes}</button>
          <div className="gap" />
          <button type="button" className="btn btn-quiet" id="offer-keep" onClick={() => {
            const k = today + ':' + offer.id + ':' + offer.level;
            writeDay(KEEP_KEY(me), k);
            setKeptAt(k);
          }}>{copy.program.moveKeep}</button>
        </div>
      )}
      {/* Day 1 versus now (Big build 4): keep a first take; at a checkpoint, hear it next to a new one */}
      <DayOneCard run={run} p={p} index={index} />
      <ol className="plan-parts" id="plan-parts">
        {parts.map((x, i) => (
          <li key={x.key} className="plan-part" data-key={x.key} data-role={x.role} data-done={done[i]}>
            <span className="plan-name">{nameOf(x)}</span> {tick(x)}
            {x.kind === 'song' && !done[i] && (
              <span className="plan-acts">
                <button type="button" className="btn btn-quiet btn-small" data-go="song" onClick={() => navigate(x.to === 'line' ? '/sing/learn' : '/sing/part', 'screen')}>{copy.program.songGo}</button>
                {x.to === 'part' && <button type="button" className="btn btn-quiet btn-small" data-hand={x.key} onClick={() => {
                  tickByHand(x.key);
                  refresh();
                }}>{copy.program.handDone}</button>}
              </span>
            )}
            {x.kind === 'lesson' && !done[i] && (
              <button type="button" className="btn btn-quiet btn-small" data-go="lesson" onClick={() => navigate(lessonRoute(x.id), 'screen')}>{copy.program.lessonGo}</button>
            )}
          </li>
        ))}
      </ol>
      {fit && fitted && !allDone && (
        <p className="hint canta-label" id="program-fit">
          {fill(copy.program.fitted, { n: fitted.mins })}{' '}
          <button type="button" className="btn btn-quiet btn-link" id="program-fit-change" onClick={() => {
            keepFit(null);
            setAsking('time');
          }}>{copy.program.fitChange}</button>
        </p>
      )}
      <button type="button" className="btn btn-quiet btn-link" id="go-progress" onClick={() => navigate('/profile/program', 'screen')}>{copy.program.progress}</button>
        {props.foot}
    </section>
  );
}

/** the daily check-in: one tap for how today felt, one for the throat, an optional note; optional, one screen */
export function CheckIn(props: { me: string; today: string; checkins: readonly Checkin[]; onSaved: (c: Checkin) => void }) {
  const had = props.checkins.find((c) => c.day === props.today);
  const [skipped, setSkipped] = useState(() => readDay(SKIP_KEY(props.me)) === props.today);
  const [felt, setFelt] = useState<Felt | null>(null);
  const [throat, setThroat] = useState<Throat | null>(null);
  const [note, setNote] = useState(checkinDraft);
  const [where, setWhere] = useState<'online' | 'phone' | null>(null);
  if (skipped) return null;
  if (had || where) {
    const c = had ?? { throat };
    return (
      <div className="card" id="checkin-saved">
        {where && <p role="status">{where === 'online' ? copy.checkin.savedOnline : copy.checkin.savedPhone}</p>}
        {c.throat === 'sore' && <p id="checkin-sore">{copy.checkin.sore2}</p>}
      </div>
    );
  }
  const save = async () => {
    if (!felt || !throat) return;
    const c: Checkin = { day: props.today, felt, throat, ...(note.trim() ? { note: note.trim().slice(0, 500) } : {}) };
    setWhere(await saveCheckin(c));
    props.onSaved(c);
  };
  const group = <T extends string>(id: string, label: string, vals: readonly T[], value: T | null, set: (v: T) => void) => (
    <fieldset className="checkin-group" id={id}>
      <legend>{label}</legend>
      <div className="fx-choices" role="radiogroup">
        {vals.map((v) => (
          <button key={v} type="button" className="choice" role="radio" data-val={v} aria-checked={value === v} onClick={() => set(v)}>{copy.checkin[v as keyof typeof copy.checkin]}</button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="card" id="checkin">
      <h3>{copy.checkin.title}</h3>
      {group('checkin-felt', copy.checkin.felt, ['good', 'okay', 'bad'] as const, felt, setFelt)}
      {group('checkin-throat', copy.checkin.throat, ['fine', 'tired', 'sore'] as const, throat, setThroat)}
      <label className="checkin-note">
        <span className="hint">{copy.checkin.note}</span>
        <textarea className="input" id="checkin-note" maxLength={500} rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} />
      </label>
      {(!felt || !throat) && <p className="hint" id="checkin-pick">{copy.checkin.pickBoth}</p>}
      <button type="button" className="btn" id="checkin-save" disabled={!felt || !throat} onClick={() => void save()}>{copy.checkin.save}</button>
      <button type="button" className="text-link" id="checkin-skip" onClick={() => {
        writeDay(SKIP_KEY(props.me), props.today);
        setSkipped(true);
      }}>{copy.checkin.skip}</button>
    </div>
  );
}
