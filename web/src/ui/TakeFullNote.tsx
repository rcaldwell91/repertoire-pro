import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { gives, PLAN_IDS, type PlanId } from '../core/billing';
import { LockPrice } from './Locked';

/** the first plan that keeps more takes than this cap (Build 16, the price test) */
const roomier = (cap: number): PlanId | null => PLAN_IDS.find((p) => { const t = gives(p).savedTakes; return t === null || t > cap; }) ?? null;

/* When the plan has no room for another saved take (only where limits apply: billing on, or an owner/test
   account trying a plan), the take isn't kept and this line says so. Draft words. */
export function TakeFullNote() {
  const [cap, setCap] = useState<number | null | undefined>(undefined);
  useEffect(() => {
    const on = (e: Event) => setCap((e as CustomEvent<{ cap: number | null }>).detail.cap);
    window.addEventListener('rp-take-full', on);
    return () => window.removeEventListener('rp-take-full', on);
  }, []);
  if (cap === undefined) return null;
  return (
    <p className="line problem take-full" id="take-full" role="status">
      {cap === 0 ? copy.billing.limitFreeSing : fill(copy.billing.takesFull, { n: cap ?? 0 })}
      {' '}<LockPrice plan={roomier(cap ?? 0)} id="take-full-price" />
      {' '}
      <button type="button" className="btn btn-quiet btn-link" id="take-full-ok" onClick={() => setCap(undefined)}>{copy.billing.ok}</button>
    </p>
  );
}
