/* Goal: a guided session: the app picks each next step from how you sang. */
import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { buildSession, FEELS, MINUTES, type CoachStep, type Feel, type Minutes } from '../core/coach';
import { EXERCISES, exercise, measures } from '../core/exercises';
import { LESSONS } from '../core/lessons';
import { lessonDone } from '../data/lessondone';
import { JUDGED, NEVER_LOCKED_EX, lessonOpen } from '../core/levels';
import { dayOf } from '../core/streak';
import { easesAfter, planFor, programById, dayIndex } from '../core/programs';
import { askAi } from '../data/ai';
import { ExerciseFor, type StepFrame } from './ExerciseScreen';
import { coachBegan, coachBlocked, coachHeard, coachNow, sessionSoFar, setCoachNow, type CoachNow } from '../data/coachme';
import { usePlan } from '../data/billing';
import { planWith } from '../core/billing';
import { LockPrice } from '../ui/Locked';
import { openCtx, useSingerLevel } from '../data/levels';
import { earn } from '../data/xp';
import { checkinBefore, keptCheckins, keptRun } from '../data/programs';
import { rangeNow } from '../data/range';
import { keptResults } from '../data/results';
import { useSongs, useUser } from '../shell/hooks';
import { back, lessonRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { CheckIn } from '../ui/ProgramToday';
import { Streak } from '../ui/Streak';

/* Coach me (Big build 8, Part 4; Robert, 7 Dec). Two taps: time, and how
   the voice feels. Then one step at a time, picked and adapted by the
   app's own rules (core/coach, docs/coach.md). The end: wins first, the
   check-in, the streak.
   Build 18 (Robert okayed the mockup, 15 Dec): each step in the one step layout ("Today's session" and the X on top,
   the exercise as the title, "Step N of M · kind · about N min", a bar a step, the plain line, "How to do it", one
   big Start pinned, "More about this" and "Skip" under it). The exercise runs here, inside the session: it never
   opens the Train page. After a step, "Next: [name]" (the last: "Finish") and a small "Try again". The X stops at
   once (no confirm): "Session stopped", with Carry on (the same step) and Back to Home; Home offers Carry on too,
   for the rest of the day. "A question?" is gone: Ask Canta is on every screen. */

/** today, on the phone's calendar */
function todayNow(): string {
  return dayOf(Date.now());
}
const nameOf = (id: string) => (copy.ex as Record<string, { name: string }>)[id]?.name ?? id;

export function CoachMe() {
  const me = useUser()?.id ?? null;
  const singer = useSingerLevel();
  usePlan();
  const songs = useSongs();
  const [now, setNow] = useState<CoachNow | null>(coachNow);
  const [mins, setMins] = useState<Minutes | null>(null);
  /* the session kept for whoever is signed in (it is known a moment after the app opens) */
  const [whose, setWhose] = useState(me);
  if (whose !== me) {
    setWhose(me);
    setNow(coachNow());
  }

  const begin = (feel: Feel) => {
    if (!mins) return;
    const ctx = openCtx(singer.level, singer.kept);
    const today = todayNow();
    const run = keptRun();
    const p = run ? programById(run.program) : undefined;
    const program = run && p ? planFor(p, dayIndex(run.started_on), { ...ctx }).parts.flatMap((x) => (x.kind === 'ex' && x.role === 'focus' ? [{ id: x.id, level: x.level }] : [])) : undefined;
    /* scored exercises open to the singer (not warm-ups), the judged-accurate ones first */
    const pool = EXERCISES.filter((e) => measures(e) === 'pitch' && !NEVER_LOCKED_EX.has(e.id) && ([1, 2, 3] as const).some((d) => ctx.open(e.id, d)))
      .map((e) => e.id).sort((a, b) => Number(!JUDGED[a]) - Number(!JUDGED[b]));
    const recent = keptResults().filter((r) => (r.by ?? null) === me).slice(0, 100);
    /* a lesson marked not done (Build 16, Part 6) can be picked again */
    const lesson = LESSONS.find((l) => l.area !== 'care' && l.scored && lessonOpen(l, singer.level, singer.kept) && !lessonDone(l.id, me))?.id ?? null;
    const hasSong = !!songs && songs.some((s) => (s.voice && s.music) || (s.voice30 && s.music30));
    const queue = buildSession({ mins, feel, range: rangeNow(), open: ctx.open, lessonOpen: ctx.lessonOpen, program, pool, recent,
      easedYesterday: easesAfter(checkinBefore(today, keptCheckins())), lesson, hasSong });
    const v: CoachNow = { mins, feel, queue, at: 0, takes: [] };
    coachBegan(me);
    setCoachNow(v);
    setNow(v);
  };
  /* the step on screen: it stays after its result until Next, while the session has already moved on */
  const [viewAt, setViewAt] = useState<number | null>(() => (now && !now.over ? now.at : null));
  if (now && viewAt == null && !now.over && !now.stopped) setViewAt(now.at);
  const keep = (v: CoachNow | null) => {
    setCoachNow(v);
    setNow(v);
  };
  /* the X: stopped at once, no confirm (Build 18, Part 1, item 6); the session waits, for the rest of the day */
  const stop = () => {
    if (!now) return;
    keep({ ...now, stopped: true });
  };
  const carryOn = () => {
    if (!now) return;
    keep({ ...now, stopped: false });
    setViewAt(now.at);
  };
  const skip = () => {
    if (!now) return;
    const at = Math.max(now.at, (viewAt ?? now.at)) + 1;
    const v = { ...now, at, over: at >= now.queue.length, said: undefined, skipped: (now.skipped ?? 0) + 1 };
    keep(v);
    setViewAt(v.over ? null : at);
  };
  const next = () => {
    const v = coachNow();
    if (!v) return;
    setNow(v);
    setViewAt(v.over ? null : v.at);
  };
  const again = () => {
    keep(null);
    setViewAt(null);
    setMins(null);
  };
  /* a lesson or a song part: opened from here, and the step counts as done */
  const openStep = (to: string) => {
    if (!now) return;
    const at = now.at + 1;
    keep({ ...now, at, over: at >= now.queue.length });
    navigate(to, 'screen');
  };

  /* the step on screen stays through its result, the last one too (its Finish), until Next or Finish is tapped */
  const stepOn = now && !now.stopped && viewAt != null ? now.queue[viewAt] ?? null : null;
  const showEnd = now && now.over && viewAt == null && !now.stopped;
  return (
    <section className="coach-me" id="coach-me">
      {!now && (
        <>
          <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
          <h1>{copy.coachMe.title}</h1>
        </>
      )}
      {!now && coachBlocked(me) && <p className="line" id="coach-limit">{copy.billing.limitCoach} <LockPrice plan={planWith('coachMeEveryDay')} id="coach-limit-price" /></p>}
      {!now && !mins && !coachBlocked(me) && (
        <div className="choices" role="radiogroup" id="coach-mins" aria-label={copy.coachMe.time}>
          <p className="line">{copy.coachMe.time}</p>
          {MINUTES.map((m) => (
            <button key={m} type="button" className="choice" role="radio" aria-checked={false} data-mins={m} onClick={() => setMins(m)}>{fill(copy.coachMe.mins, { n: m })}</button>
          ))}
        </div>
      )}
      {!now && mins && (
        <div className="choices" role="radiogroup" id="coach-feel" aria-label={copy.coachMe.feel}>
          <p className="line">{copy.coachMe.feel}</p>
          {FEELS.map((f) => (
            <button key={f} type="button" className="choice" role="radio" aria-checked={false} data-feel={f} onClick={() => begin(f)}>{copy.coachMe.feels[f]}</button>
          ))}
        </div>
      )}
      {now && now.stopped && <Stopped now={now} onCarryOn={carryOn} />}
      {now && stepOn && viewAt != null && (
        <Step key={viewAt + ':' + JSON.stringify(stepOn)} now={now} at={viewAt} onSkip={skip} onStop={stop} onNext={next}
          onHeard={() => setNow(coachNow())} onOpen={openStep} />
      )}
      {now && showEnd && (
        <>
          <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
          <h1>{copy.coachMe.title}</h1>
          <End now={now} me={me} onAgain={again} />
        </>
      )}
    </section>
  );
}

const stepName = (s: CoachStep | undefined): string | null =>
  !s ? null : s.kind === 'ex' ? nameOf(s.ex) : s.kind === 'lesson' ? LESSONS.find((l) => l.id === s.id)?.title ?? '' : copy.coachMe.partGo;

/* a step of the session (Build 18): an exercise runs right here; a lesson or a song part opens from here */
function Step(props: { now: CoachNow; at: number; onSkip: () => void; onStop: () => void; onNext: () => void; onHeard: () => void; onOpen: (to: string) => void }) {
  const { now, at } = props;
  const s = now.queue[at] as CoachStep;
  const moved = now.at > at || !!now.over;
  if (s.kind === 'ex') {
    const e = exercise(s.ex);
    if (!e) return null;
    const frame: StepFrame = {
      label: copy.coachMe.title, at, of: now.queue.length, onEnd: props.onStop, onSkip: props.onSkip,
      nextName: moved ? stepName(now.queue[now.at]) : stepName(now.queue[at + 1]), onNext: props.onNext,
      onResult: (pct, noMic) => {
        coachHeard(s.ex, s.difficulty, pct, noMic);
        props.onHeard();
      },
      again: !moved,
    };
    return (
      <>
        {now.feel === 'sore' && <p className="hint" id="coach-gentle">{copy.coachMe.gentle}</p>}
        <ExerciseFor e={e} routine={null} step={at} steps={null} stepLevel={s.difficulty} frame={frame} />
      </>
    );
  }
  const title = stepName(s) ?? '';
  const to = s.kind === 'lesson' ? lessonRoute(s.id) : '/sing/part';
  return (
    <div className="pin-page" id="coach-step" data-kind={s.kind}>
      <StepTop onEnd={props.onStop} />
      <h1 id="ex-name">{title}</h1>
      <p className="step-meta" id="step-of">{fill(copy.step.metaNoTime, { n: at + 1, all: now.queue.length, kind: s.kind === 'lesson' ? copy.step.lesson : copy.step.song })}</p>
      <StepBars at={at} of={now.queue.length} />
      <p className="ex-plain" id="ex-plain">{s.kind === 'part' ? copy.coachMe.part : LESSONS.find((l) => l.id === s.id)?.line}</p>
      <div className="pin-main" id="pin-main">
        <button type="button" className="btn btn-start" id={s.kind === 'lesson' ? 'coach-lesson' : 'coach-part'} onClick={() => props.onOpen(to)}>{copy.train.start}</button>
        <div className="pin-links">
          <button type="button" className="text-link right" id="skip-step" onClick={props.onSkip}>{copy.step.skip}</button>
        </div>
      </div>
    </div>
  );
}

function StepTop(props: { onEnd: () => void }) {
  return (
    <div className="step-top">
      <span className="step-label" id="step-label">{copy.coachMe.title}</span>
      <button type="button" className="round step-end" id="step-end" aria-label={copy.step.end} onClick={props.onEnd}>
        <X size={22} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

function StepBars(props: { at: number; of: number }) {
  return (
    <div className="step-bars" id="step-bars" aria-hidden="true">
      {Array.from({ length: props.of }, (_, i) => <span key={i} data-done={i < props.at ? 'true' : undefined} data-now={i === props.at ? 'true' : undefined} />)}
    </div>
  );
}

/* the X, at once (Build 18, Part 1, item 6): how far it got, and the way back in */
function Stopped(props: { now: CoachNow; onCarryOn: () => void }) {
  return (
    <div className="pin-page" id="coach-stopped">
      <h1>{copy.step.stopped}</h1>
      <p className="line" id="stopped-line">{sessionSoFar(props.now)}</p>
      <div className="pin-main" id="pin-main">
        <button type="button" className="btn btn-start" id="coach-carry-on" onClick={props.onCarryOn}>{copy.step.carryOn}</button>
        <div className="pin-links">
          <button type="button" className="text-link" id="coach-home" onClick={() => navigate('/home', 'screen')}>{copy.step.backHome}</button>
        </div>
      </div>
    </div>
  );
}

function End(props: { now: CoachNow; me: string | null; onAgain: () => void }) {
  const { now } = props;
  /* wins first: each exercise's best take today */
  const wins = useMemo(() => {
    const best = new Map<string, number>();
    for (const t of now.takes) if (t.pct != null) best.set(t.ex, Math.max(best.get(t.ex) ?? 0, t.pct));
    return [...best.entries()];
  }, [now.takes]);
  /* finishing all of Today's session earns its XP, once a day (Robert, 13 Dec): taken to its end, not stopped, with
     something sung */
  useEffect(() => {
    if (!now.stopped && now.takes.length > 0) earn({ kind: 'session' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!wins.length) return;
    let live = true;
    const said = wins.map(([id, p]) => `${nameOf(id)} ${p}%`).join(', ');
    void askAi<{ answer?: string }>({ kind: 'help', question: `Today's session just ended. Today's best takes: ${said}. In one short, plain sentence, what's one thing to keep doing?`, history: [] })
      .then((r) => live && r.ok && r.data.answer && setNote(r.data.answer));
    return () => {
      live = false;
    };
  }, [wins]);
  const [today] = useState(todayNow);
  return (
    <>
      {/* the check-in, the day's next step, first: its Save on the first screen without scrolling (Build 20) */}
      {props.me && <CheckIn me={props.me} today={today} checkins={keptCheckins()} onSaved={() => undefined} />}
      <div className="card" id="coach-wins">
        <p className="line"><strong>{copy.coachMe.done}</strong></p>
        {wins.length > 0 && <p className="hint">{copy.coachMe.best}</p>}
        {wins.map(([id, p]) => <p key={id} className="line" data-ex={id}>{fill(copy.coachMe.win, { name: nameOf(id), pct: p })}</p>)}
        {note && <p className="line" id="coach-note">{note}</p>}
      </div>
      <Streak />
      <button type="button" className="btn btn-quiet" id="coach-again-start" onClick={props.onAgain}>{copy.coachMe.another}</button>
    </>
  );
}
