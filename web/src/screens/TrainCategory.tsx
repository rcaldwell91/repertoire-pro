/* Goal: start one warm-up or exercise from this group. */
import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { levelsOf, type Exercise } from '../core/exercises';
import { keyName } from '../core/notemap';
import { inOrder, isQuiet, trainGroup } from '../core/traingroups';
import { keptRange, onRange, pullRange } from '../data/range';
import { difficultiesOf, exerciseOpen, levelLabelOf, type SingerLevel } from '../core/levels';
import { useSingerLevel, levelShort } from '../data/levels';
import { back, exRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { QuietOnly, useQuietOnly } from '../ui/QuietOnly';
import { groupName } from './TrainPage';

/* One group of warm-ups or exercises (Robert, 13 Dec, Build 15, Part 5): its name in its colour, then its items,
   each with Start: the ones the singer can do first; harder ones below, with "Level N" (the level that opens
   them), and a lock where levels are locked. A quiet one carries a small "Quiet" mark; "Quiet only" leaves
   just those. Each row keeps its one plain line and its difficulty line (Build 9). In Range, "Find your range"
   shows your range, or "Not measured yet". */

export function TrainCategory(props: { id: string }) {
  const group = trainGroup(props.id);
  const singer = useSingerLevel();
  const quiet = useQuietOnly();
  const [range, setRange] = useState(keptRange);
  useEffect(() => onRange(() => setRange(keptRange())), []);
  useEffect(() => {
    if (group?.id === 'range') void pullRange();
  }, [group]);
  if (!group) {
    return (
      <>
        <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
        <p className="problem">{copy.train.missing}</p>
      </>
    );
  }
  const first = (e: Exercise) => Math.min(...difficultiesOf(e)) as 1 | 2 | 3;
  const rows = inOrder<Exercise>(group.items.filter((e) => !quiet || isQuiet(e)), (e) => levelLabelOf(e.id, first(e)), singer.level);
  const tags = (e: Exercise) => {
    if (e.engine.kind === 'range') {
      return <span className="ex-tags" id="range-value">{range ? fill(copy.train.rangeIs, { lo: keyName(range.lo), hi: keyName(range.hi) }) : copy.train.notMeasured}</span>;
    }
    /* an exercise with levels inside it shows their span (Robert, 3 Nov), else its one level; and Quiet */
    const lv = levelsOf(e);
    const level = lv.length > 1 ? fill(copy.train.levelSpan, { from: copy.levels[lv[0].level], to: copy.levels[lv[lv.length - 1].level] }) : copy.levels[e.own];
    return <span className="ex-tags">{fill(isQuiet(e) ? copy.train.tagLineQuiet : copy.train.tagLine, { level })}</span>;
  };
  return (
    <section className="cat-page" id={'cat-' + group.id} data-colour={group.colour} data-side={group.side}>
      <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
      <h1>{groupName(group.id)}</h1>
      <QuietOnly />
      {rows.map(({ item: e, opens, harder }) => {
        /* locked only where levels are locked (LOCKS_ON); otherwise "Level N" is a plain label and Start still starts */
        const locked = !exerciseOpen(e.id, first(e), singer.level, singer.kept);
        return (
          <button key={e.id} type="button" className="ex-row" id={'ex-' + e.id} data-colour={group.colour} data-harder={harder ? '1' : '0'} data-quiet={isQuiet(e) ? '1' : '0'}
            onClick={() => navigate(exRoute(e.id), 'screen')}>
            <span className="ex-text">
              <strong>{copy.ex[e.id].name}</strong>
              {'plain' in copy.ex[e.id] && <span className="ex-plain">{(copy.ex[e.id] as { plain: string }).plain}</span>}
              {tags(e)}
            </span>
            <span className="ex-side">
              {(harder || locked) && opens != null && (
                <span className={'ex-level' + (locked ? ' ex-locked' : '')} data-level={opens} data-opens={opens}>
                  {locked && <Lock size={16} strokeWidth={2} aria-hidden="true" />}
                  {levelShort(opens as SingerLevel)}
                </span>
              )}
              {!locked && <span className="ex-go">{copy.train.start}</span>}
            </span>
          </button>
        );
      })}
    </section>
  );
}
