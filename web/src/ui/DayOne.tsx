/* Goal: keep a first take on day 1, and hear it next to a new one later. */
import { useEffect, useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { copy, fill } from '../core/copy';
import { checkpoints, dayOneEx } from '../core/programs';
import type { Program } from '../core/program-rules';
import { dayOf } from '../core/streak';
import { addDays } from '../core/weeks';
import type { Run } from '../data/programs';
import { exerciseKey, onTakes, takesFor, takeUrl, type StoredTake } from '../data/takes';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { pianoStep } from '../shell/piano-step';
import { exRoute, navigate } from '../shell/router';

/* Day 1 versus now (Robert, Big build 4, Part 4). When a program starts, the
   Today card asks the singer to keep a first take of one exercise (the first
   goal scored by pitch: Match the note in Pitch and top range, Mum in
   Foundations), so they can compare later. A take is kept only when they tap
   Save take; nothing here keeps one. At each checkpoint (week 1, day 30, day
   66), if a first take was kept, it offers a new take of the same exercise
   and then both, one after the other, with both scores.
   Reused from Library: an exercise's take is heard as Library hears it, over
   its own piano notes (pianoStep with the take), from the same stored take
   and its score (rightPct); two recordings one after the other, as Library
   plays a Speak it, then sing it pair. Not reused: the song page's "Next to
   your Before" (it lines a take up against a song, in Learn a song, which
   this build does not touch). */

const notesOf = (t: StoredTake) => (t.exercise?.notes ?? []).map(([m, at, d]) => ({ m, t: at, d }));
const score = (t: StoredTake) => (t.rightPct == null ? copy.dayone.noScore : fill(copy.dayone.pct, { v: t.rightPct }));

/** the takes of the program's day-1 exercise, oldest first, kept since the program began */
function useDayOneTakes(run: Run, p: Program) {
  const ex = dayOneEx(p);
  const [takes, setTakes] = useState<StoredTake[] | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => void takesFor(exerciseKey(ex.ex)).then((t) => live && setTakes(t.filter((x) => dayOf(x.created) >= run.started_on).sort((a, b) => a.created - b.created)), () => live && setTakes([]));
    load();
    const off = onTakes(load);
    return () => {
      live = false;
      off();
    };
  }, [ex.ex, run.started_on]);
  return { ex, takes };
}

/** the take sung for a checkpoint: the first kept on or after its day, before the next checkpoint's */
export function takeForMark(takes: readonly StoredTake[], first: StoredTake, run: Run, p: Program, mark: number): StoredTake | null {
  const marks = checkpoints(p);
  const from = addDays(run.started_on, mark - 1);
  const next = marks.find((m) => m > mark);
  const until = next ? addDays(run.started_on, next - 2) : '9999-12-31';
  return takes.find((t) => t.id !== first.id && dayOf(t.created) >= from && dayOf(t.created) <= until) ?? null;
}

/** both takes, one after the other, with both scores */
function BothTakes(props: { a: StoredTake; b: StoredTake; owner: string }) {
  const c = useConductor();
  const snap = useSnapshot();
  const playing = c.active() && snap.owner === props.owner;
  const [urls, setUrls] = useState<[string, string] | null>(null);
  const [cant, setCant] = useState(false);
  useEffect(() => {
    let live = true;
    const made: string[] = [];
    void Promise.all([takeUrl(props.a), takeUrl(props.b)]).then(([x, y]) => {
      if (x?.startsWith('blob:')) made.push(x);
      if (y?.startsWith('blob:')) made.push(y);
      if (live) {
        if (x && y) setUrls([x, y]);
        else setCant(true);
      }
    });
    return () => {
      live = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
    /* by the takes themselves, not each reload of the list (a take sent online is reloaded,
       and new addresses made then would leave the ones being played gone) */
  }, [props.a.id, props.b.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const hear = (ev: SyntheticEvent) => {
    if (playing) {
      c.stop();
      return;
    }
    if (!urls) return;
    c.start(c.tap(ev.nativeEvent), {
      owner: props.owner,
      steps: [pianoStep(notesOf(props.a), { take: { url: urls[0], songAt: props.a.songAt } }), pianoStep(notesOf(props.b), { take: { url: urls[1], songAt: props.b.songAt } })],
    });
  };
  return (
    <div className="day1-both">
      <p className="day1-first">{fill(copy.dayone.first, { v: score(props.a) })}</p>
      <p className="day1-now">{fill(copy.dayone.now, { v: score(props.b) })}</p>
      <button type="button" className="btn btn-quiet" id={'day1-hear-' + props.owner.replace(/\W/g, '')} data-playing={playing} disabled={!urls} onClick={hear}>
        {playing ? copy.dayone.stop : copy.dayone.hear}
      </button>
      {cant && <p className="hint" role="status">{copy.dayone.cant}</p>}
    </div>
  );
}

/** on the Today card: keep a first take (week 1, until one is kept); at a checkpoint, the new take and then both */
export function DayOneCard(props: { run: Run; p: Program; index: number }) {
  const { run, p, index } = props;
  const { ex, takes } = useDayOneTakes(run, p);
  const name = copy.ex[ex.ex as keyof typeof copy.ex].name;
  const day = index + 1;
  const mark = useMemo(() => (checkpoints(p).includes(day) ? day : null), [p, day]);
  if (!takes) return null;
  const first = takes[0] ?? null;
  const sing = (
    <button type="button" className="btn btn-quiet" id="day1-sing" onClick={() => navigate(exRoute(ex.ex), 'screen')}>{fill(copy.dayone.go, { ex: name })}</button>
  );
  if (!first && day <= 7) {
    return (
      <div className="card day1" id="day1-save">
        <p>{fill(copy.dayone.save, { ex: name })}</p>
        <p className="hint">{fill(copy.dayone.saveHow, { save: copy.train.saveTake })}</p>
        {sing}
      </div>
    );
  }
  if (!first || !mark) return first && day <= 6 ? <p className="hint" id="day1-kept">{copy.dayone.kept}</p> : null;
  const now = takeForMark(takes, first, run, p, mark);
  return (
    <div className="card day1" id="day1-now">
      <h3>{copy.dayone.title}</h3>
      {now ? <BothTakes a={first} b={now} owner={'day1:' + mark} /> : (
        <>
          <p>{fill(copy.dayone.again, { ex: name })}</p>
          <p className="hint">{fill(copy.dayone.saveHow, { save: copy.train.saveTake })}</p>
          {sing}
        </>
      )}
    </div>
  );
}

/** on the progress page: at each checkpoint reached, both takes when there are both */
export function DayOneAtMark(props: { run: Run; p: Program; mark: number; label: string }) {
  const { takes } = useDayOneTakes(props.run, props.p);
  const first = takes?.[0] ?? null;
  const now = first && takes ? takeForMark(takes, first, props.run, props.p, props.mark) : null;
  if (!first || !now) return null;
  return (
    <div className="card day1-mark" data-mark={props.mark}>
      <h3>{copy.dayone.title}</h3>
      <p className="hint">{props.label}</p>
      <BothTakes a={first} b={now} owner={'day1mark:' + props.mark} />
    </div>
  );
}
