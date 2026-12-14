import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { onQuietOnly, quietOnly, setQuietOnly } from '../data/trainview';

/* "Quiet only" (Robert, 13 Dec): Train and its groups show only what works at hum volume. */
export function useQuietOnly(): boolean {
  const [on, setOn] = useState(quietOnly);
  useEffect(() => onQuietOnly(() => setOn(quietOnly())), []);
  return on;
}
export function QuietOnly() {
  const on = useQuietOnly();
  return (
    <label className="switch-row" id="quiet-only-row">
      <span>{copy.train.quietOnly}</span>
      <input type="checkbox" role="switch" id="quiet-only" checked={on} onChange={(ev) => setQuietOnly(ev.target.checked)} />
    </label>
  );
}
