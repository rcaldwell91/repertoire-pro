import { LockPrice, levelingPlan } from './Locked';
import type { ReactNode } from 'react';
import { copy, fill } from '../core/copy';
import type { SingerLevel } from '../core/levels';
import { levelShort } from '../data/levels';
import { useBar } from '../data/xp';
import { levelRoute, navigate } from '../shell/router';
import { LevelTag } from './LevelTag';

const num = (n: number) => n.toLocaleString('en-US');

/* The level card (Robert, 13 Dec, Build 15): your level and the XP bar. On Home (with the streak), Train and Learn
   it is the bar only, no numbers; on the profile it has the level's name, the numbers and "How XP works". When the
   bar is full it becomes "Take your Level-up test". A test missed today: the bar stays full and it can be tried
   again tomorrow. The free plan does not level (only where limits apply): the bar shows with a lock and one line. */
export function LevelCard(props: { where: 'home' | 'train' | 'learn' | 'profile'; children?: ReactNode }) {
  const bar = useBar();
  const level = bar.level as SingerLevel;
  const ready = bar.full && !bar.wait && !bar.locked;
  return (
    <div className="card level-card" id="level-card" data-where={props.where} data-level={level} data-full={bar.full ? '1' : '0'} data-have={bar.have} data-need={bar.need ?? ''}>
      <div className="level-card-top">
        {props.where === 'profile' ? <LevelTag n={level} id="level-card-name" /> : <strong className="level-card-name" id="level-card-name">{levelShort(level)}</strong>}
        {bar.locked && <LockPrice plan={levelingPlan()} id="level-lock-price" />}
      </div>
      {bar.need != null && (
        <div className="xp-bar" id="xp-bar" role="progressbar" aria-label={copy.xp.bar} aria-valuemin={0} aria-valuemax={bar.need} aria-valuenow={bar.have}>
          <span style={{ width: Math.round(bar.share * 100) + '%' }} />
        </div>
      )}
      {props.where === 'profile' && bar.need != null && <p className="xp-numbers" id="xp-numbers">{fill(copy.xp.numbers, { have: num(bar.have), need: num(bar.need) })}</p>}
      {ready && (
        /* quiet (Build 17, the look): Home's one main button stays Start, and Train and Learn have none */
        <button type="button" className="btn btn-quiet btn-start" id="level-up-go" onClick={() => navigate(levelRoute(level + 1), 'screen')}>{copy.xp.take}</button>
      )}
      {bar.full && bar.wait && !bar.locked && <p className="hint" id="level-wait">{copy.xp.tomorrow}</p>}
      {bar.locked && (
        <p className="hint locked-note" id="level-locked">
          {copy.xp.locked}{' '}
          <button type="button" className="btn btn-quiet btn-link" id="level-locked-plans" onClick={() => navigate('/profile/billing', 'screen')}>{copy.billing.seePlans}</button>
        </p>
      )}
      {props.where === 'profile' && (
        <button type="button" className="btn btn-quiet btn-link" id="go-xp" onClick={() => navigate('/profile/xp', 'screen')}>{copy.xp.how}</button>
      )}
      {props.children}
    </div>
  );
}
