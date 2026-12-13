/* Goal: start what to sing today in one tap. */
import { LevelCard } from '../ui/LevelCard';
import { useEffect, useState } from 'react';
import { Ear, Flame, MoveVertical, Music2, Speech, Wind } from 'lucide-react';
import type { ComponentType } from 'react';
import { copy, fill } from '../core/copy';
import { CATEGORIES, type CategoryId } from '../core/exercises';
import type { TodayItem } from '../core/today';
import { pullSpots } from '../data/tension';
import { ownToday, today } from '../data/today';
import { beginRoutine } from '../shell/routine-session';
import { catRoute, exRoute, navigate, routineRoute } from '../shell/router';
import { QuickRun } from '../ui/icons';
import { ProgramToday } from '../ui/ProgramToday';
import { useRun } from './Programs';
import { WrapUpReady } from './Weeks';

/* Train (RULEBOOK 1b, 3; Robert, 24 and 27 Oct). Tier one: the Today card
   (what to sing next, its length and Start, with one line to the other
   routines), then the six groups as cards in their colours. Nothing else.
   What Today shows comes from one source (data/today), asked in order: a
   coach's assignment, a program's day, the singer's own plan, which falls
   back to the daily warm-up. This screen only shows what it picks. A
   group's list, the other routines and the range check are each one tap
   away. Nothing plays here. */

/* each group's simple picture; Agility's is a quick run on a staff (Robert,
   27 Oct); Pitch's an ear: hearing a note, then landing on it (28 Oct) */
const PICTURE: Record<CategoryId, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  warmup: Flame, breath: Wind, tone: Music2, agility: QuickRun, range: MoveVertical, words: Speech, pitch: Ear };

export function TrainPage() {
  /* the singer's own plan, known on the phone, until the sources answer */
  const [t, setT] = useState<TodayItem>(ownToday);
  /* a program under way: its day is today's card (Robert, Big build 3) */
  const run = useRun();
  useEffect(() => {
    let live = true;
    void today().then((got) => live && setT(got));
    /* the tension check's ticks, on a new phone, from the account */
    void pullSpots();
    return () => {
      live = false;
    };
  }, []);
  const start = () => {
    /* a routine's steps are fixed as it starts (Robert, 4 Nov) */
    if (t.start.kind === 'routine') beginRoutine(t.start.key);
    navigate(t.start.kind === 'routine' ? routineRoute(t.start.key, 0) : exRoute(t.start.id), 'screen');
  };
  return (
    <>
      <h1>{copy.tabs.train}</h1>
      {/* your level and the XP bar (Build 15, Part 9) */}
      <LevelCard where="train" />

      {run ? <ProgramToday run={run} /> : (
      <section className="card routine" id="today" data-from={t.from}>
        <p className="ex-label">{copy.train.today}</p>
        <h2 id="today-name">{t.name}</h2>
        <p className="hint" id="today-length">{fill(copy.train.minsSteps, { mins: t.mins, n: t.count })}</p>
        <button type="button" className="btn btn-start" id="today-start" onClick={start}>
          {copy.train.start}
        </button>
        <button type="button" className="btn btn-quiet btn-link" id="more-routines" onClick={() => navigate('/home/sessions', 'screen')}>
          {copy.train.routines}
        </button>
      </section>
      )}
      {/* the week's wrap-up, when one is ready (Big build 4): optional */}
      <WrapUpReady />
      <button type="button" className="btn btn-quiet btn-link" id="go-programs" onClick={() => navigate('/profile/programs', 'screen')}>
        {copy.program.door}
      </button>

      <div className="cat-cards" id="cat-cards">
        {CATEGORIES.map((c) => {
          const Picture = PICTURE[c.id];
          return (
            <button key={c.id} type="button" className="cat-card" id={'cat-' + c.id} data-colour={c.colour}
              onClick={() => navigate(catRoute(c.id), 'screen')}>
              <Picture size={34} strokeWidth={2} />
              <strong>{copy.cats[c.id]}</strong>
            </button>
          );
        })}
      </div>
    </>
  );
}
