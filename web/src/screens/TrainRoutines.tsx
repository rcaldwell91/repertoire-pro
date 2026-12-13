/* Goal: start one of the other routines. */
import { ChevronRight } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { DAILY, PLANNED, ROUTINES, routineMins, routineSteps, type RoutineId } from '../core/exercises';
import { routineLabelOf, routineOpen, routineOpensAt } from '../core/levels';
import { LOCKS_ON } from '../core/settings';
import { useSingerLevel, levelShort } from '../data/levels';
import { levelRoute } from '../shell/router';
import { rangeNow } from '../data/range';
import { tensionEverDone } from '../data/tension';
import { beginRoutine } from '../shell/routine-session';
import { back, navigate, routineRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/* The routines other than the daily warm-up, and the cool-down (Robert,
   24 Oct): each a row with its length, opening its first step paused. */
export function TrainRoutines() {
  const singer = useSingerLevel();
  /* every ready-made session, the daily warm-up first (it was Train's Today card until Build 15) */
  const all = (Object.keys(ROUTINES) as RoutineId[]).filter((k) => !PLANNED.includes(k));
  const more = [...all.filter((k) => k === DAILY), ...all.filter((k) => k !== DAILY)];
  /* each one's length worked out from its exercises, for your range (Robert, 4 Nov) */
  const range = rangeNow();
  const stepsOf = (k: RoutineId) => routineSteps(k, tensionEverDone());
  return (
    <>
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{copy.home.sessions}</h1>
      <section className="train-more" id="more-routines-list">
        {more.map((k) => (
          <button key={k} type="button" className="btn btn-quiet btn-row" id={'routine-' + k} data-opens={routineOpensAt(k)} onClick={() => {
              /* not open yet (LOCKS_ON on): its level's check */
              if (!routineOpen(k, singer.level)) return navigate(levelRoute(routineOpensAt(k)), 'screen');
              beginRoutine(k);
              navigate(routineRoute(k, 0), 'screen');
            }}>
            <span>
              <strong>{copy.routineNames[k]}</strong>
              <span className="hint">{fill(copy.train.minsSteps, { mins: routineMins(stepsOf(k), range, !!ROUTINES[k].down), n: stepsOf(k).length })}</span>
              {!LOCKS_ON && routineLabelOf(k) != null && <span className="hint ex-level" data-level={routineLabelOf(k)!}>{levelShort(routineLabelOf(k)!)}</span>}
              {!routineOpen(k, singer.level) && <span className="hint ex-locked" data-opens={routineOpensAt(k)}>{levelShort(routineOpensAt(k))}</span>}
            </span>
            <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        ))}
      </section>
    </>
  );
}
