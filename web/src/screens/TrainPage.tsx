/* Goal: pick a group of warm-ups or exercises to sing on your own. */
import { useEffect, useState } from 'react';
import { ChevronRight, Ear, Flame, MoveVertical, Music2, PersonStanding, Smile, Speech, Wind } from 'lucide-react';
import type { ComponentType } from 'react';
import { copy, fill } from '../core/copy';
import { groupsOn, isQuiet, type TrainGroupId, type TrainSide } from '../core/traingroups';
import { pullSpots } from '../data/tension';
import { setTrainSide, trainSide } from '../data/trainview';
import { DAILY, routineMins, routineSteps } from '../core/exercises';
import { rangeNow } from '../data/range';
import { tensionEverDone } from '../data/tension';
import { beginRoutine } from '../shell/routine-session';
import { catRoute, exRoute, navigate, routineRoute } from '../shell/router';
import { loadMine, mineList, onMine } from '../data/mine';
import { QuickRun } from '../ui/icons';
import { LevelCard } from '../ui/LevelCard';
import { QuietOnly, useQuietOnly } from '../ui/QuietOnly';
import { Seg } from '../ui/Seg';

/* Train (Robert, 13 Dec, Build 15, Part 5): on your own, and level up. Your level and the XP bar, then a switch:
   Warm-ups (left, opens first) | Exercises. Warm-ups are three groups; exercises the six skill groups, as cards.
   "Quiet only" leaves the groups that have something for hum volume. Nothing from a program, Canta or a coach
   is on this tab: today's session, the sessions, programs and the week's wrap-up live on Home and the profile.
   Nothing plays here. */

/* each group's simple picture; Agility's is a quick run on a staff (Robert, 27 Oct); Pitch's an ear (28 Oct) */
const PICTURE: Record<TrainGroupId, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  body: PersonStanding, lips: Smile, hum: Flame, breath: Wind, tone: Music2, agility: QuickRun, range: MoveVertical, words: Speech, pitch: Ear };

export const groupName = (id: TrainGroupId): string => (id === 'body' || id === 'lips' || id === 'hum' ? copy.train.warmGroups[id] : copy.cats[id]);

export function TrainPage() {
  const [side, setSide] = useState<TrainSide>(trainSide);
  const quiet = useQuietOnly();
  /* Your exercises (Build 19, Part 5): a third side, only for an account the server returns some for */
  const [mine, setMine] = useState(mineList);
  useEffect(() => {
    /* the tension check's ticks, on a new phone, from the account */
    void pullSpots();
    const off = onMine(() => setMine(mineList()));
    void loadMine();
    return off;
  }, []);
  const pick = (s: TrainSide) => {
    setTrainSide(s);
    setSide(s);
  };
  const shown: TrainSide = side === 'mine' && !mine.length ? 'warm' : side;
  const groups = shown === 'mine' ? [] : groupsOn(shown).filter((g) => !quiet || g.items.some(isQuiet));
  /* the daily warm-up's steps: it opens with the tension check for anyone who has never done it (Robert, 4 Nov) */
  const daily = routineSteps(DAILY, tensionEverDone());
  return (
    <>
      <h1>{copy.tabs.train}</h1>
      {/* your level and the XP bar (Build 15, Part 9) */}
      <LevelCard where="train" />
      <Seg id="train-switch" label={copy.tabs.train} value={shown} onPick={pick}
        options={[{ id: 'warm', label: copy.train.warmups }, { id: 'ex', label: copy.train.exercises },
          ...(mine.length ? [{ id: 'mine' as const, label: copy.train.mine }] : [])]} />
      {shown !== 'mine' && <QuietOnly />}
      {shown === 'mine' && (
        <div className="mine-list" id="mine-list" role="list">
          {mine.map((e) => (
            <button key={e.id} type="button" role="listitem" className="btn btn-quiet btn-row" data-mine={e.id} onClick={() => navigate(exRoute(e.id), 'screen')}>
              <span className="row-text">
                <strong>{copy.ex[e.id].name}</strong>
                {e.credit && <span className="hint">{e.credit.label}</span>}
              </span>
              <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
            </button>
          ))}
          <button type="button" className="text-link" id="mine-order" onClick={() => navigate('/train/mine/list', 'screen')}>{copy.mineEdit.order}</button>
        </div>
      )}
      {/* the daily warm-up, open to everyone on every plan (the ready-made sessions list came off: Robert, 14 Dec,
          Build 16; this is where the daily warm-up lives now) */}
      {shown === 'warm' && !quiet && (
        <button type="button" className="btn btn-quiet btn-row" id="train-daily" onClick={() => {
          beginRoutine(DAILY);
          navigate(routineRoute(DAILY, 0), 'screen');
        }}>
          <span className="row-text">
            <strong>{copy.routineNames.daily}</strong>
            <span className="hint">{fill(copy.train.minsSteps, { mins: routineMins(daily, rangeNow(), false), n: daily.length })}</span>
          </span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      <div className="cat-cards" id="cat-cards" data-side={shown}>
        {groups.map((g) => {
          const Picture = PICTURE[g.id];
          return (
            <button key={g.id} type="button" className="cat-card" id={'cat-' + g.id} data-colour={g.colour}
              onClick={() => navigate(catRoute(g.id), 'screen')}>
              <Picture size={34} strokeWidth={2} />
              <strong>{groupName(g.id)}</strong>
            </button>
          );
        })}
      </div>
    </>
  );
}
