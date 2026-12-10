import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';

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
      {' '}
      <button type="button" className="btn btn-quiet btn-link" id="take-full-ok" onClick={() => setCap(undefined)}>{copy.billing.ok}</button>
    </p>
  );
}
