/* Goal: get a set ready for a performance date. */
import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { FEELS, MINUTES, type Feel } from '../core/coach';
import { daysBetween, MAX_DAYS_AHEAD, minutesFor, perfDay, workKey, type PerfDay, type Performance, type Work } from '../core/performance';
import { dayOf } from '../core/streak';
import { holdPicked, onList } from '../data/songs';
import { clearFit, doneToday, keepFit, keepPerformance, keptFit, markDoneToday, onPerformance, usePerfSet, usePerformance } from '../data/performance';
import { onTakes, takesFor } from '../data/takes';
import { useSongs } from '../shell/hooks';
import { back, navigate, partPracticeRoute, routineRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { DragList } from '../ui/DragList';
import { LockedNote, useLocked } from '../ui/Locked';

/* Prepare for a performance (Robert, 14 Dec, Build 16, Part 4; Plan C). In Change today's session: one screen, "When
   is it?" (a date, and how many days away), "Your set, in order" (songs from Library, dragged into order), and "Build
   my plan", built by Canta (plain rules, core/performance). Until the date it takes over Today's session on Home, with
   a countdown and that day's work; Start still asks the time and how the voice feels. After the date, Today's session
   is the program's or Canta's again. Locked, with its plan and price, on Plans A and B (only while the locks are on). */

const addDays = (day: string, n: number) => dayOf(new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10) + n, 12)));

/** a picked date in words, on the date box ("Sat, Jan 9") */
const dateWords = (day: string) => new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), 12))
  .toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** a performance still ahead (or today) */
export function activePerformance(p: Performance | null, today = dayOf(Date.now())): Performance | null {
  return p && daysBetween(today, p.date) >= 0 ? p : null;
}

export function PreparePerformance() {
  const locked = useLocked('performancePrep');
  const kept = usePerformance();
  const songs = useSongs();
  const [today] = useState(() => dayOf(Date.now()));
  const active = activePerformance(kept, today);
  const [date, setDate] = useState(active?.date ?? '');
  const [set, setSet] = useState<string[]>(() => [...(active?.songs ?? [])]);
  const [adding, setAdding] = useState(false);
  const list = songs ? onList(songs) : [];
  const titleOf = (id: string) => list.find((s) => s.id === id)?.title ?? '';
  const inSet = set.filter((id) => list.some((s) => s.id === id));
  const away = date ? daysBetween(today, date) : null;
  const okDate = away != null && away >= 1 && away <= MAX_DAYS_AHEAD;
  const back2 = () => back('/home/change');
  const pick = useRef<HTMLInputElement>(null);
  if (locked) {
    return (
      <>
        <BackButton label={copy.home.change} onBack={back2} />
        <h1>{copy.perform.title}</h1>
        {/* one line carries the plan and its price (screen test 5: one message, not a chip and a line saying the same) */}
        <LockedNote feature="performancePrep" id="perform-locked" />
      </>
    );
  }
  return (
    <>
      <BackButton label={copy.home.change} onBack={back2} />
      <h1>{copy.perform.title}</h1>
      <label className="field">
        <span className="line">{copy.perform.when}</span>
        {/* the app's own box, reading "Pick a date" until one is picked, never the browser's "mm/dd/yyyy"; the phone's
            own date picker opens from it (Build 18, Part 2, item 7) */}
        <span className="input date-box" id="perform-date-box" data-empty={date ? undefined : 'true'}>
          {date ? dateWords(date) : copy.perform.pickDate}
          <input className="input" type="date" id="perform-date" value={date} min={addDays(today, 1)} max={addDays(today, MAX_DAYS_AHEAD)}
            aria-label={copy.perform.when} onChange={(e) => setDate(e.target.value)} />
        </span>
      </label>
      {away != null && away >= 1 && <p className="hint" id="perform-away">{away === 1 ? copy.perform.tomorrow : fill(copy.perform.daysAway, { n: away })}</p>}
      {away != null && away < 1 && <p className="line problem" id="perform-past">{copy.perform.pickLater}</p>}
      <h2>{copy.perform.set}</h2>
      {songs !== null && !list.length && (
        <>
          <p className="line" id="perform-no-songs">{copy.perform.noSongs}</p>
          {/* the way to fix it, right here (Build 18, Part 2, item 7) */}
          <button type="button" className="btn btn-quiet" id="perform-add-song" onClick={() => pick.current?.click()}>{copy.perform.addSong}</button>
          <input ref={pick} type="file" accept="audio/*" id="perform-pick-song" hidden onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            e.target.value = '';
            if (!f) return;
            holdPicked(f);
            navigate('/sing/learn/add', 'screen');
          }} />
        </>
      )}
      <DragList id="perform-set" items={inSet} keyOf={(id) => id} label={(id) => fill(copy.perform.move, { title: titleOf(id) })} onOrder={setSet}
        row={(id, i) => (
          <>
            <span className="drag-what"><span className="hint">{i + 1}</span> <strong data-user="title">{titleOf(id)}</strong></span>
            <button type="button" className="round" data-out={id} aria-label={fill(copy.perform.takeOut, { title: titleOf(id) })} onClick={() => setSet(set.filter((x) => x !== id))}>
              <X size={20} aria-hidden="true" />
            </button>
          </>
        )} />
      {list.some((s) => !inSet.includes(s.id)) && (
        <button type="button" className="text-link" id="perform-add" aria-expanded={adding} onClick={() => setAdding(!adding)}>{copy.perform.add}</button>
      )}
      {adding && (
        <ul className="choices plain-list" id="perform-pick">
          {list.filter((s) => !inSet.includes(s.id)).map((s) => (
            <li key={s.id}><button type="button" className="btn btn-quiet btn-row" data-pick={s.id} onClick={() => {
              setSet([...inSet, s.id]);
              setAdding(false);
            }}><span data-user="title">{s.title}</span></button></li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn-start" id="perform-build" disabled={!okDate || !inSet.length} onClick={() => {
        keepPerformance({ date, songs: inSet, built: today });
        clearFit();
        navigate('/home', 'screen');
      }}>{copy.perform.build}</button>
      {/* while Build my plan can't run: what it needs, in one line (Build 18, Part 2, item 7) */}
      {(!okDate || !inSet.length) && <p className="hint" id="perform-needs">{copy.perform.needs}</p>}
      {active && (
        <button type="button" className="btn btn-quiet" id="perform-stop" onClick={() => {
          keepPerformance(null);
          clearFit();
          navigate('/home', 'screen');
        }}>{copy.perform.stop}</button>
      )}
    </>
  );
}

/** a work item's words */
function workLine(w: Work, titleOf: (id: string) => string): string {
  if (w.kind === 'warmup') return copy.perform.warmup;
  if (w.kind === 'part') return fill(copy.perform.workPart, { part: w.name, title: w.title });
  if (w.kind === 'song') return fill(copy.perform.workSong, { title: w.title });
  return w.songs.length === 1 ? fill(copy.perform.workSetOne, { first: titleOf(w.songs[0] ?? '') }) : fill(copy.perform.workSet, { n: w.songs.length, first: titleOf(w.songs[0] ?? '') });
}
/** the day's one line on Home: its main work */
function headline(d: PerfDay, titleOf: (id: string) => string): string {
  if (d.phase === 'show') return copy.perform.showDay;
  if (d.phase === 'light') return copy.perform.lightRun;
  const main = d.work.find((w) => w.kind !== 'warmup');
  return main ? workLine(main, titleOf) : copy.perform.warmup;
}

/** Today's session on Home while a performance is ahead: the countdown, the day's work, Start (time and voice first) */
export function PerformanceToday(props: { perf: Performance; foot?: React.ReactNode }) {
  const [today] = useState(() => dayOf(Date.now()));
  const set = usePerfSet(props.perf.songs);
  const songs = useSongs();
  const [fit, setFit] = useState(keptFit);
  const [asking, setAsking] = useState<number | 'time' | null>(null);
  const [done, setDone] = useState(doneToday);
  const [taken, setTaken] = useState<string[]>([]);
  useEffect(() => onPerformance(() => {
    setFit(keptFit());
    setDone(doneToday());
  }), []);
  /* a part counts as done today when a take of it was kept today */
  useEffect(() => {
    let live = true;
    const read = async () => {
      const out: string[] = [];
      for (const id of props.perf.songs) for (const t of await takesFor(id)) if (t.part && dayOf(t.created) === today) out.push('part:' + id + ':' + t.part.id);
      if (live) setTaken(out);
    };
    void read();
    const off = onTakes(() => void read());
    return () => {
      live = false;
      off();
    };
  }, [props.perf.songs.join(','), today]); // eslint-disable-line react-hooks/exhaustive-deps
  const titleOf = (id: string) => (songs ? songs.find((s) => s.id === id)?.title : '') ?? '';
  const feel = fit ? (fit.feel === 'okay' || fit.feel === 'good' ? 'good' : fit.feel) : null;
  const day = useMemo(() => (set ? perfDay(props.perf, today, set, fit?.mins ?? null, feel) : null), [set, props.perf, today, fit, feel]);
  const left = daysBetween(today, props.perf.date);
  const isDone = (w: Work) => done.includes(workKey(w)) || taken.includes(workKey(w));
  const open = (w: Work) => {
    markDoneToday(workKey(w));
    if (w.kind === 'warmup') navigate(routineRoute('daily', 0), 'screen');
    else if (w.kind === 'part') navigate(partPracticeRoute(w.song, w.part), 'screen');
    else if (w.kind === 'song') navigate(songRoute(w.song), 'screen');
    else if (w.songs[0]) navigate(songRoute(w.songs[0]), 'screen');
  };
  const answered = (mins: number, f: Feel) => {
    keepFit(mins, f);
    setAsking(null);
  };
  return (
    <section className="card home-session" id="home-session" data-by="performance">
      <h2>{copy.home.session}</h2>
      <p className="line" id="perform-countdown">{left === 0 ? copy.perform.today : left === 1 ? copy.perform.inOne : fill(copy.perform.inDays, { n: left })}</p>
      {day && <p className="hint" id="perform-headline">{headline(day, titleOf)}</p>}
      {fit && day && (
        <>
          <ol className="perform-work" id="perform-work">
            {day.work.map((w) => (
              <li key={workKey(w)} data-work={workKey(w)} data-done={isDone(w) ? 'true' : 'false'}>
                <span>{workLine(w, titleOf)}</span>
                {/* the next one to do is the one main button; the rest are quiet (Build 20) */}
                <button type="button" className={w === day.work.find((x) => !isDone(x)) ? 'btn btn-small' : 'btn btn-quiet btn-small'} onClick={() => open(w)}>{isDone(w) ? copy.perform.again : copy.home.start}</button>
              </li>
            ))}
          </ol>
          <p className="hint" id="perform-fit">{fill(day.minutes < minutesFor(fit.mins, feel) ? copy.perform.allOf : copy.perform.fitted, { n: day.minutes })}{' '}
            <button type="button" className="btn btn-quiet btn-link" id="perform-fit-change" onClick={() => setAsking('time')}>{copy.program.fitChange}</button>
          </p>
        </>
      )}
      {!fit && asking === null && <button type="button" className="btn btn-start" id="perform-start" onClick={() => setAsking('time')}>{copy.home.start}</button>}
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
      {props.foot}
    </section>
  );
}
