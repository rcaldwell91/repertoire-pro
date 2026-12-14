/* Goal: pick a group of warm-ups or exercises to sing on your own. */
import { useEffect, useState } from 'react';
import { Ear, Flame, MoveVertical, Music2, PersonStanding, Smile, Speech, Wind } from 'lucide-react';
import type { ComponentType } from 'react';
import { copy } from '../core/copy';
import { groupsOn, isQuiet, type TrainGroupId, type TrainSide } from '../core/traingroups';
import { pullSpots } from '../data/tension';
import { setTrainSide, trainSide } from '../data/trainview';
import { catRoute, navigate } from '../shell/router';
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
  useEffect(() => {
    /* the tension check's ticks, on a new phone, from the account */
    void pullSpots();
  }, []);
  const pick = (s: TrainSide) => {
    setTrainSide(s);
    setSide(s);
  };
  const groups = groupsOn(side).filter((g) => !quiet || g.items.some(isQuiet));
  return (
    <>
      <h1>{copy.tabs.train}</h1>
      {/* your level and the XP bar (Build 15, Part 9) */}
      <LevelCard where="train" />
      <Seg id="train-switch" label={copy.tabs.train} value={side} onPick={pick}
        options={[{ id: 'warm', label: copy.train.warmups }, { id: 'ex', label: copy.train.exercises }]} />
      <QuietOnly />
      <div className="cat-cards" id="cat-cards" data-side={side}>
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
