/* Goal: learn one thing a singer needs to know, then check it. */
import { useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { AREAS, lessonById, lessonResultId, lessonsIn, type AreaId, type Block, type Lesson } from '../core/lessons';
import { listenRound, type ListenQuestion } from '../core/learn-games';
import { keptResults, saveResult } from '../data/results';
import { checkFor, lessonLabelOf, lessonOpen, lessonOpensAt, type SingerLevel } from '../core/levels';
import { LOCKS_ON } from '../core/settings';
import { checkLessonHeard, checkNow, useSingerLevel, levelShort } from '../data/levels';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { useUser } from '../shell/hooks';
import { listenStep } from '../shell/learn-step';
import { back, exRoute, learnAreaRoute, lessonRoute, levelRoute, navigate } from '../shell/router';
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

function done(id: string, me: string | null): boolean {
  return keptResults().some((r) => r.app_ex_id === lessonResultId(id) && (r.by ?? null) === me);
}

export function LearnPage() {
  return (
    <section className="learn-page" id="learn">
      <h1>{copy.tabs.learn}</h1>
      {AREAS.map((a) => (
        <button key={a.id} type="button" className="ex-row" id={'area-' + a.id} onClick={() => navigate(learnAreaRoute(a.id), 'screen')}>
          <span className="ex-text">
            <strong>{a.name}</strong>
            <span className="ex-plain">{a.line}</span>
            <span className="ex-tags">{fill(copy.learn.lessons, { n: lessonsIn(a.id).length })}</span>
          </span>
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
    </section>
  );
}

export function LearnArea(props: { id: AreaId }) {
  const me = useUser()?.id ?? null;
  const singer = useSingerLevel();
  const area = AREAS.find((a) => a.id === props.id)!;
  return (
    <section className="learn-area" id={'learn-' + area.id}>
      <BackButton label={copy.tabs.learn} onBack={() => back('/learn')} />
      <h1>{area.name}</h1>
      {lessonsIn(area.id).map((l) => (
        <button key={l.id} type="button" className="ex-row" id={'lesson-' + l.id} onClick={() => navigate(lessonRoute(l.id), 'screen')}>
          <span className="ex-text">
            <strong>{l.title}</strong>
            {done(l.id, me) && <span className="ex-tags lesson-done">{copy.learn.done}</span>}
            {!LOCKS_ON && lessonLabelOf(l) != null && <span className="ex-tags ex-level" data-level={lessonLabelOf(l)!}>{levelShort(lessonLabelOf(l)!)}</span>}
            {!lessonOpen(l, singer.level, singer.kept) && <span className="ex-tags ex-locked" data-opens={lessonOpensAt(l)}>{levelShort(lessonOpensAt(l))}</span>}
          </span>
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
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
  if (id.startsWith('routine:')) return { to: '/train/routines', label: copy.learn.toRoutines };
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
    <section className="lesson-check" id="lesson-check">
      <h2>{copy.learn.check}</h2>
      {!finished && q && (
        <>
          <p className="hint" id="check-of">{fill(copy.learn.of, { n: at + 1, all: qs.length })}</p>
          <p className="lesson-q" id="check-q">{q.q}</p>
          {q.sound && (
            <button type="button" className="btn" id="check-play" onClick={play}>
              {heard ? copy.learn.again : copy.learn.listen}
            </button>
          )}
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
              <button type="button" className="btn" id="check-next" onClick={next}>{copy.learn.next}</button>
            </>
          )}
        </>
      )}
      {finished && (
        <>
          <p className="lesson-score" id="check-score">{fill(copy.learn.score, { n: right, all: qs.length })}</p>
          {saved && <p className="hint" id="check-saved">{saved === 'online' ? copy.learn.savedOnline : copy.learn.savedPhone}</p>}
          {forCheck != null && <button type="button" className="btn" id="check-back-level" onClick={() => navigate(levelRoute(forCheck), 'screen')}>{copy.singer.backToCheck}</button>}
          <button type="button" className="btn btn-quiet" id="check-again" onClick={again}>{copy.learn.retry}</button>
        </>
      )}
    </section>
  );
}

export function LessonScreen(props: { id: string }) {
  const l = lessonById(props.id);
  const singer = useSingerLevel();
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
      <h1>{l.title}</h1>
      {/* the line check (Build 14): only an Ear lesson's line is the task ("Two notes. Which was higher?"); the others sum up what follows */}
      {l.area === 'ear' && <p className="hint" id="lesson-line">{l.line}</p>}
      {/* no "Draft for review" tag on lessons (Robert, 10 Dec, Build 13) */}
      {!LOCKS_ON && lessonLabelOf(l) != null && <p className="hint lesson-level" data-level={lessonLabelOf(l)!}><LevelTag n={lessonLabelOf(l)!} id="lesson-level" /></p>}
      {/* not open yet at this singer level (Big build 8, Part 3): what opens it, and its check */}
      {!open && (
        <div className="card" id="lesson-locked" data-opens={lessonOpensAt(l)}>
          <p className="line"><LevelTag n={lessonOpensAt(l)} id="lesson-opens" /></p>
          <button type="button" className="btn" id="lesson-locked-check" onClick={() => navigate(levelRoute(lessonOpensAt(l)), 'screen')}>{copy.singer.takeCheck}</button>
        </div>
      )}
      {open && <>
      <div className="lesson-body" id="lesson-body">
        {l.blocks.map((b, i) => <BlockView key={i} b={b} />)}
      </div>
      {l.sung && (
        <section className="lesson-sung" id="lesson-sung">
          <h2>{copy.learn.sing}</h2>
          <button type="button" className="btn btn-start" id="lesson-sing" onClick={() => navigate(exRoute(l.sung!), 'screen')}>
            {l.sung === 'match' ? copy.learn.singMatch : copy.learn.singInterval}
          </button>
        </section>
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
