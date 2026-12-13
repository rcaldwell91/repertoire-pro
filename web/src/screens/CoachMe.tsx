/* Goal: a guided session: the app picks each next step from how you sang. */
import { useEffect, useMemo, useState } from 'react';
import { copy, fill } from '../core/copy';
import { buildSession, FEELS, MINUTES, type CoachStep, type Feel, type Minutes } from '../core/coach';
import { EXERCISES, measures } from '../core/exercises';
import { LESSONS, lessonResultId } from '../core/lessons';
import { CHECK_PASS, checkFor, JUDGED, NEVER_LOCKED_EX, lessonOpen, type SingerLevel } from '../core/levels';
import { dayOf } from '../core/streak';
import { easesAfter, planFor, programById, dayIndex } from '../core/programs';
import { askAi } from '../data/ai';
import { coachBegan, coachBlocked, coachNow, setCoachNow, type CoachNow } from '../data/coachme';
import { usePlan } from '../data/billing';
import { openCtx, useSingerLevel, levelLabel } from '../data/levels';
import { checkinBefore, keptCheckins, keptRun } from '../data/programs';
import { rangeNow } from '../data/range';
import { keptResults } from '../data/results';
import { useSongs, useUser } from '../shell/hooks';
import { back, exRoute, lessonRoute, levelRoute, navigate } from '../shell/router';
import { setJumpLevel, setLevelFor } from '../shell/settings';
import { BackButton } from '../ui/BackButton';
import { CheckIn } from '../ui/ProgramToday';
import { Streak } from '../ui/Streak';

/* Coach me (Big build 8, Part 4; Robert, 7 Dec). Two taps: time, and how
   the voice feels. Then one step at a time, picked and adapted by the
   app's own rules (core/coach, docs/coach.md). A question can be typed
   between takes; the AI answers it. Stop is one tap: every take is already
   saved. The end: wins first, the check-in, the streak. Draft words. */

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
    const done = new Set(keptResults().filter((r) => r.app_ex_id.startsWith('lesson-')).map((r) => r.app_ex_id));
    const lesson = LESSONS.find((l) => l.area !== 'care' && l.scored && lessonOpen(l, singer.level, singer.kept) && !done.has(lessonResultId(l.id)))?.id ?? null;
    const hasSong = !!songs && songs.some((s) => (s.voice && s.music) || (s.voice30 && s.music30));
    const queue = buildSession({ mins, feel, range: rangeNow(), open: ctx.open, lessonOpen: ctx.lessonOpen, program, pool, recent,
      easedYesterday: easesAfter(checkinBefore(today, keptCheckins())), lesson, hasSong });
    const v: CoachNow = { mins, feel, queue, at: 0, takes: [] };
    coachBegan(me);
    setCoachNow(v);
    setNow(v);
  };
  const stop = () => {
    if (!now) return;
    const v = { ...now, over: true };
    setCoachNow(v);
    setNow(v);
  };
  const skip = () => {
    if (!now) return;
    const at = now.at + 1;
    const v = { ...now, at, over: at >= now.queue.length };
    setCoachNow(v);
    setNow(v);
  };
  const again = () => {
    setCoachNow(null);
    setNow(null);
    setMins(null);
  };

  return (
    <section className="coach-me" id="coach-me">
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{copy.coachMe.title}</h1>
      {!now && coachBlocked(me) && <p className="line" id="coach-limit">{copy.billing.limitCoach}</p>}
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
      {now && !now.over && <Step now={now} onSkip={skip} onStop={stop} />}
      {now && now.over && <End now={now} me={me} level={singer.level} onAgain={again} />}
    </section>
  );
}

function Step(props: { now: CoachNow; onSkip: () => void; onStop: () => void }) {
  const { now } = props;
  const s = now.queue[now.at] as CoachStep;
  const last = now.takes.at(-1);
  const sing = () => {
    if (s.kind !== 'ex') return;
    if (s.ex === 'interval') setJumpLevel(s.difficulty);
    else setLevelFor(s.ex, s.difficulty);
    navigate(exRoute(s.ex), 'screen');
  };
  return (
    <>
      {now.feel === 'sore' && <p className="line" id="coach-gentle">{copy.coachMe.gentle}</p>}
      {last && last.pct == null && now.said === 'again' && <p className="hint" id="coach-again">{copy.singer.notScored}</p>}
      <div className="card" id="coach-step" data-kind={s.kind} data-ex={s.kind === 'ex' ? s.ex : ''} data-d={s.kind === 'ex' ? s.difficulty : ''}>
        <p className="hint">{fill(copy.coachMe.of, { n: now.at + 1, all: now.queue.length })}</p>
        {s.kind === 'ex' && (
          <>
            <p className="line"><strong>{fill(copy.singer.step, { name: nameOf(s.ex), d: copy.levels[s.difficulty] })}</strong></p>
            <button type="button" className="btn btn-start" id="coach-sing" onClick={sing}>{copy.singer.sing}</button>
            <div className="gap" />
            {/* every step can be skipped (Robert, 10 Dec, Build 13) */}
            <button type="button" className="btn btn-quiet" id="coach-skip" onClick={props.onSkip}>{copy.coachMe.skip}</button>
          </>
        )}
        {s.kind === 'lesson' && (
          <>
            <p className="line"><strong>{LESSONS.find((l) => l.id === s.id)?.title}</strong></p>
            <button type="button" className="btn" id="coach-lesson" onClick={() => navigate(lessonRoute(s.id), 'screen')}>{copy.singer.open}</button>
            <div className="gap" />
            <button type="button" className="btn btn-quiet" id="coach-next" onClick={props.onSkip}>{copy.coachMe.next}</button>
          </>
        )}
        {s.kind === 'part' && (
          <>
            <p className="line">{copy.coachMe.part}</p>
            <button type="button" className="btn" id="coach-part" onClick={() => navigate('/sing/part', 'screen')}>{copy.coachMe.partGo}</button>
            <div className="gap" />
            <button type="button" className="btn btn-quiet" id="coach-next" onClick={props.onSkip}>{copy.coachMe.next}</button>
          </>
        )}
      </div>
      <Ask />
      <button type="button" className="btn btn-quiet" id="coach-stop" onClick={props.onStop}>{copy.coachMe.stop}</button>
    </>
  );
}

/** a question typed between takes: the AI answers (the existing service and its limits) */
function Ask() {
  const [q, setQ] = useState('');
  const [a, setA] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    if (!q.trim() || busy) return;
    setBusy(true);
    const r = await askAi<{ answer?: string }>({ kind: 'help', question: q.trim(), history: [] });
    setA(r.ok && r.data.answer ? r.data.answer : copy.coachMe.noAnswer);
    setBusy(false);
  };
  return (
    <div className="card" id="coach-ask">
      <label>
        <span className="hint">{copy.coachMe.ask}</span>
        <input type="text" id="coach-q" maxLength={300} value={q} onChange={(ev) => setQ(ev.target.value)} />
      </label>
      <button type="button" className="btn btn-quiet" id="coach-ask-go" disabled={!q.trim() || busy} onClick={() => void ask()}>{copy.coachMe.askGo}</button>
      {a && <p className="line" id="coach-answer" role="status">{a}</p>}
    </div>
  );
}

function End(props: { now: CoachNow; me: string | null; level: SingerLevel; onAgain: () => void }) {
  const { now } = props;
  /* wins first: each exercise's best take today */
  const wins = useMemo(() => {
    const best = new Map<string, number>();
    for (const t of now.takes) if (t.pct != null) best.set(t.ex, Math.max(best.get(t.ex) ?? 0, t.pct));
    return [...best.entries()];
  }, [now.takes]);
  /* close to the next level: every take its check uses reached the pass mark today */
  const nextLv = Math.min(16, props.level + 1) as SingerLevel;
  const c = props.level < 16 ? checkFor(nextLv) : null;
  const close = !!c && c.takes.length > 0 && c.takes.every((s) => now.takes.some((t) => t.ex === s.ex && t.difficulty === s.difficulty && (t.pct ?? 0) >= CHECK_PASS * 100));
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
      <div className="card" id="coach-wins">
        <p className="line"><strong>{copy.coachMe.done}</strong></p>
        {wins.length > 0 && <p className="hint">{copy.coachMe.best}</p>}
        {wins.map(([id, p]) => <p key={id} className="line" data-ex={id}>{fill(copy.coachMe.win, { name: nameOf(id), pct: p })}</p>)}
        {note && <p className="line" id="coach-note">{note}</p>}
      </div>
      {close && (
        <div className="card" id="coach-close">
          <p className="line">{fill(copy.coachMe.close, { name: levelLabel(nextLv) })}</p>
          <button type="button" className="btn" id="coach-close-check" onClick={() => navigate(levelRoute(nextLv), 'screen')}>{copy.singer.takeCheck}</button>
        </div>
      )}
      {props.me && <CheckIn me={props.me} today={today} checkins={keptCheckins()} onSaved={() => undefined} />}
      <Streak />
      <button type="button" className="btn btn-quiet" id="coach-again-start" onClick={props.onAgain}>{copy.coachMe.another}</button>
    </>
  );
}
