/* Goal: learn one thing a singer needs to know, then check it. */
import { LevelCard } from '../ui/LevelCard';
import { useState, useSyncExternalStore } from 'react';
import type { ComponentType, ReactNode, SyntheticEvent } from 'react';
import { AudioLines, BookOpen, Brain, Ear, HeartPulse, Lock, MicVocal, MoreHorizontal } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { AREAS, lessonById, lessonResultId, lessonsIn, type AreaId, type Block, type Lesson } from '../core/lessons';
import { listenRound, type ListenQuestion } from '../core/learn-games';
import { inOrder } from '../core/traingroups';
import { saveResult } from '../data/results';
import { lessonDone, markNotDone, onLessonDone } from '../data/lessondone';
import { checkFor, lessonLabelOf, lessonOpen, lessonOpensAt, type SingerLevel } from '../core/levels';
import { LOCKS_ON } from '../core/settings';
import { checkLessonHeard, checkNow, useSingerLevel, levelShort } from '../data/levels';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { useUser } from '../shell/hooks';
import { listenStep } from '../shell/learn-step';
import { back, exRoute, learnAreaRoute, lessonRoute, levelRoute, navigate, routineRoute } from '../shell/router';
import type { RoutineId } from '../core/exercises';
import { BackButton } from '../ui/BackButton';
import { LevelTag } from '../ui/LevelTag';
import { SoundTrouble } from '../ui/SoundTrouble';

/* The Learn tab (Robert, 3 Dec, Part C): everything a singer learns rather
   than does, in six areas in his order. An area lists its lessons; a
   lesson is a short read with a worked example, then a quick tap check
   (right or wrong), or a sung check in an exercise that scores by pitch,
   and a button to try a matching exercise. A check's score is saved like
   an exercise's result. Lessons carry no "Draft for review" tag (Robert, 10 Dec). */

/** **bold** in a lesson's words */
function words(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((s, i) => (s.startsWith('**') ? <strong key={i}>{s.slice(2, -2)}</strong> : s));
}

/* done: a quick-check result by this account, after any "Mark not done" (Build 16, Part 6) */
const done = (id: string, me: string | null): boolean => lessonDone(id, me);

/* each topic's simple picture */
const AREA_PICTURE: Record<AreaId, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  ear: Ear, theory: BookOpen, voice: AudioLines, care: HeartPulse, mind: Brain, practice: MicVocal };

/* Learn (Robert, 13 Dec, Build 15, Part 6): on your own. Your level and the XP bar, then the six topics as cards,
   each with "x of y done". */
export function LearnPage() {
  const me = useUser()?.id ?? null;
  return (
    <section className="learn-page" id="learn">
      <h1>{copy.tabs.learn}</h1>
      {/* your level and the XP bar (Build 15, Part 9) */}
      <LevelCard where="learn" />
      <div className="cat-cards" id="learn-cards">
        {AREAS.map((a) => {
          const all = lessonsIn(a.id);
          const n = all.filter((l) => done(l.id, me)).length;
          const Picture = AREA_PICTURE[a.id];
          return (
            <button key={a.id} type="button" className="cat-card" id={'area-' + a.id} data-colour="learn" data-done={n} data-of={all.length}
              onClick={() => navigate(learnAreaRoute(a.id), 'screen')}>
              <Picture size={34} strokeWidth={2} />
              <strong>{a.name}</strong>
              <span className="ex-tags area-done">{fill(copy.learn.doneOf, { n, of: all.length })}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* A topic's lessons (Build 15, Part 6): each with "Done", Start, or "Level N" (with a lock where levels are locked).
   Voice care carries no level: it is open on every plan. Titles only (Build 9). */
export function LearnArea(props: { id: AreaId }) {
  const me = useUser()?.id ?? null;
  const singer = useSingerLevel();
  const area = AREAS.find((a) => a.id === props.id)!;
  return (
    <section className="learn-area" id={'learn-' + area.id}>
      <BackButton label={copy.tabs.learn} onBack={() => back('/learn')} />
      <h1>{area.name}</h1>
      {/* the ones the singer can do first, in teaching order; harder ones below, by the level that opens them (as in a Train group) */}
      {inOrder<Lesson>(lessonsIn(area.id), (l) => lessonLabelOf(l), singer.level).map(({ item: l, opens, harder }) => {
        const locked = !lessonOpen(l, singer.level, singer.kept);
        const isDone = done(l.id, me);
        return (
          <button key={l.id} type="button" className="ex-row" id={'lesson-' + l.id} data-harder={harder ? '1' : '0'} onClick={() => navigate(lessonRoute(l.id), 'screen')}>
            <span className="ex-text">
              <strong>{l.title}</strong>
            </span>
            <span className="ex-side">
              {(harder || locked) && (
                <span className={'ex-level' + (locked ? ' ex-locked' : '')} data-level={opens ?? lessonOpensAt(l)} data-opens={lessonOpensAt(l)}>
                  {locked && <Lock size={16} strokeWidth={2} aria-hidden="true" />}
                  {levelShort((opens ?? lessonOpensAt(l)) as SingerLevel)}
                </span>
              )}
              {isDone ? <span className="ex-tags lesson-done">{copy.learn.done}</span> : !locked && <span className="ex-go">{copy.train.start}</span>}
            </span>
          </button>
        );
      })}
    </section>
  );
}

function BlockView(props: { b: Block }) {
  const b = props.b;
  if (b.k === 'p') return <p>{words(b.t)}</p>;
  if (b.k === 'say') return <p className="lesson-say">{words(b.t)}</p>;
  return (
    <div className="lesson-example">
      {b.t.map((t, i) => <p key={i}>{words(t)}</p>)}
    </div>
  );
}

/** where a "try it" button goes, and its words */
function tryDoor(id: string): { to: string; label: string } {
  if (id === 'free') return { to: '/sing/free', label: copy.learn.toFree };
  /* a routine a lesson names starts itself (the ready-made sessions list came off: Robert, 14 Dec, Build 16) */
  if (id.startsWith('routine:')) {
    const k = id.slice(8) as RoutineId;
    return { to: routineRoute(k, 0), label: copy.routineNames[k] };
  }
  if (id === 'song:line') return { to: '/sing/learn', label: copy.learn.toLine };
  if (id === 'song:part') return { to: '/sing/part', label: copy.learn.toPart };
  return { to: exRoute(id), label: copy.ex[id as keyof typeof copy.ex].name };
}

interface Asked { readonly q: string; readonly options: readonly string[]; readonly answer: number; readonly why: string; readonly sound?: ListenQuestion }

function questionsOf(l: Lesson): Asked[] {
  if (l.listen) return listenRound(l.listen).map((s) => ({ q: copy.learn.listenFirst, options: s.options, answer: s.answer, why: s.why, sound: s }));
  return (l.check ?? []).map((c) => ({ ...c }));
}

function Check(props: { lesson: Lesson }) {
  const l = props.lesson;
  const c = useConductor();
  const snap = useSnapshot();
  const [qs, setQs] = useState(() => questionsOf(l));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [heard, setHeard] = useState(false);
  const [saved, setSaved] = useState<'online' | 'phone' | null>(null);
  const [forCheck, setForCheck] = useState<number | null>(null);
  const owner = 'lesson:' + l.id;
  const finished = at >= qs.length;
  const q = qs[at];

  function play(ev: SyntheticEvent) {
    if (!q?.sound) return;
    if (c.active()) c.stop();
    if (c.start(c.tap(ev.nativeEvent), { owner, steps: [listenStep(q.sound.notes)] })) setHeard(true);
  }
  function choose(i: number) {
    if (picked !== null || (q.sound && !heard)) return;
    setPicked(i);
    const got = right + (i === q.answer ? 1 : 0);
    setRight(got);
    if (at === qs.length - 1) {
      void saveResult({ kind: 'practice', label: l.title, app_ex_id: lessonResultId(l.id), score: got, out_of: qs.length,
        pct: Math.round((100 * got) / qs.length) }).then(setSaved);
      /* a level check waiting on this lesson's check (Big build 8, Part 3) */
      const cn = checkNow();
      if (cn && checkLessonHeard(l.id, got, qs.length, checkFor(cn.to as SingerLevel)?.lesson)) setForCheck(cn.to);
    }
  }
  function next() {
    if (c.active()) c.stop();
    setPicked(null);
    setHeard(false);
    setAt(at + 1);
  }
  function again() {
    setQs(questionsOf(l));
    setAt(0);
    setPicked(null);
    setRight(0);
    setHeard(false);
    setSaved(null);
  }

  return (
    <>
    <section className="lesson-check" id="lesson-check">
      <h2>{copy.learn.check}</h2>
      {!finished && q && (
        <>
          <p className="hint" id="check-of">{fill(copy.learn.of, { n: at + 1, all: qs.length })}</p>
          <p className="lesson-q" id="check-q">{q.q}</p>
          {snap.owner === owner && <SoundTrouble sound={snap.sound} />}
          <div className="lesson-options" role="radiogroup">
            {q.options.map((o, i) => (
              <button key={o} type="button" className="choice" role="radio" data-i={i} aria-checked={picked === i}
                disabled={picked !== null || (!!q.sound && !heard)} onClick={() => choose(i)}
                data-right={picked !== null && i === q.answer ? 'yes' : undefined}>
                {o}
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <p className="lesson-said" id="check-said" role="status">
                <strong>{picked === q.answer ? copy.learn.right : copy.learn.wrong}</strong> {q.why}
              </p>
            </>
          )}
        </>
      )}
      {finished && (
        <>
          <p className="lesson-score" id="check-score">{fill(copy.learn.score, { n: right, all: qs.length })}</p>
          {saved && <p className="hint" id="check-saved">{saved === 'online' ? copy.learn.savedOnline : copy.learn.savedPhone}</p>}
          <button type="button" className="text-link" id="check-again" onClick={again}>{copy.learn.retry}</button>
        </>
      )}
    </section>
    {/* the check's one main button, pinned above Ask Canta and the tab bar so it is on the first screen (Build 18, Part 3):
        Listen before a sound question is answered, Next after an answer, back to the level check when it is done */}
    {(() => {
      const main = !finished && q && q.sound && picked === null
        ? <button type="button" className="btn" id="check-play" onClick={play}>{heard ? copy.learn.again : copy.learn.listen}</button>
        /* Next is there from the start of each question, greyed until an answer is picked, so the pinned bar never
           comes and goes mid-check and nothing jumps under the singer's finger (Build 21) */
        : !finished && q
          ? <button type="button" className="btn" id="check-next" disabled={picked === null} onClick={next}>{copy.learn.next}</button>
          : finished && forCheck != null
            ? <button type="button" className="btn" id="check-back-level" onClick={() => navigate(levelRoute(forCheck), 'screen')}>{copy.singer.backToCheck}</button>
            : null;
      return main && <div className="pin-main" id="pin-main">{main}</div>;
    })()}
    </>
  );
}

export function LessonScreen(props: { id: string }) {
  const l = lessonById(props.id);
  const singer = useSingerLevel();
  const isDone = useSyncExternalStore(onLessonDone, () => lessonDone(props.id));
  if (!l) {
    return (
      <>
        <BackButton label={copy.tabs.learn} onBack={() => back('/learn')} />
        <p className="problem">{copy.learn.missing}</p>
      </>
    );
  }
  const area = AREAS.find((a) => a.id === l.area)!;
  const open = lessonOpen(l, singer.level, singer.kept);
  return (
    <article className="lesson" id={'lesson-page-' + l.id}>
      <BackButton label={area.name} onBack={() => back(learnAreaRoute(area.id))} />
      <div className="lesson-title">
        <h1>{l.title}</h1>
        {/* a lesson's More menu (Build 16, Part 6): Mark not done, when it is done */}
        {isDone && <LessonMore id={l.id} />}
      </div>
      {/* the line check (Build 14): only an Ear lesson's line is the task ("Two notes. Which was higher?"); the others sum up what follows */}
      {l.area === 'ear' && <p className="hint" id="lesson-line">{l.line}</p>}
      {/* no "Draft for review" tag on lessons (Robert, 10 Dec, Build 13) */}
      {!LOCKS_ON && lessonLabelOf(l) != null && <p className="hint lesson-level" data-level={lessonLabelOf(l)!}><LevelTag n={lessonLabelOf(l)!} id="lesson-level" /></p>}
      {/* not open yet at this singer level (Big build 8, Part 3): what opens it, and its check */}
      {!open && (
        <div className="card" id="lesson-locked" data-opens={lessonOpensAt(l)}>
          <p className="line lock-line"><Lock size={16} strokeWidth={2} aria-hidden="true" /><LevelTag n={lessonOpensAt(l)} id="lesson-opens" /></p>
          <p className="hint" id="lesson-get-there">{copy.xp.getThere}</p>
        </div>
      )}
      {open && <>
      <div className="lesson-body" id="lesson-body">
        {l.blocks.map((b, i) => <BlockView key={i} b={b} />)}
      </div>
      {l.sung && (
        <section className="lesson-sung" id="lesson-sung">
          <h2>{copy.learn.sing}</h2>
        </section>
      )}
      {/* its one main button, pinned so it is on the first screen (Build 18, Part 3) */}
      {l.sung && (
        <div className="pin-main" id="pin-main">
          <button type="button" className="btn btn-start" id="lesson-sing" onClick={() => navigate(exRoute(l.sung!), 'screen')}>
            {l.sung === 'match' ? copy.learn.singMatch : copy.learn.singInterval}
          </button>
        </div>
      )}
      {l.scored && !l.sung && <Check lesson={l} />}
      {!l.scored && <p className="hint" id="lesson-no-check">{copy.learn.noCheck}</p>}
      {l.tryEx && l.tryEx.length > 0 && (
        <section className="lesson-try" id="lesson-try">
          <h2>{copy.learn.tryIt}</h2>
          {l.tryEx.map((id) => {
            const d = tryDoor(id);
            return (
              <button key={id} type="button" className="btn btn-quiet btn-link" data-try={id} onClick={() => navigate(d.to, 'screen')}>
                {d.label}
              </button>
            );
          })}
        </section>
      )}
      </>}
    </article>
  );
}

function LessonMore(props: { id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="lesson-more">
      <button type="button" className="round" id="lesson-more" aria-label={copy.takes.more} aria-expanded={open} onClick={() => setOpen(!open)}>
        <MoreHorizontal size={22} aria-hidden="true" />
      </button>
      {open && (
        <span className="take-menu" id="lesson-menu">
          <button type="button" className="btn btn-quiet" id="lesson-not-done" onClick={() => { setOpen(false); markNotDone(props.id); }}>{copy.learn.notDone}</button>
          <button type="button" className="btn btn-quiet" id="lesson-menu-close" onClick={() => setOpen(false)}>{copy.library.done}</button>
        </span>
      )}
    </span>
  );
}
