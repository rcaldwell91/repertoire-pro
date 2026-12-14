import { useState } from 'react';

/* A name typed in place (a song's, a playlist's): kept when the box is left or Enter is pressed; Escape leaves it
   as it was. An empty name keeps nothing. A tap on a choice beside it marked data-keeps-name (a playlist's kind)
   leaves it open. */
export function NameField(props: { id: string; label: string; value: string; max?: number; onKeep: (v: string) => void; onDone: () => void }) {
  const [v, setV] = useState(props.value);
  const [done, setDone] = useState(false);
  const keep = () => {
    if (done) return;
    setDone(true);
    const next = v.trim();
    if (next && next !== props.value) props.onKeep(next);
    props.onDone();
  };
  return (
    <label className="field name-field">
      <span>{props.label}</span>
      <input className="input" id={props.id} value={v} maxLength={props.max ?? 120} autoFocus
        onChange={(e) => setV(e.target.value)} onBlur={(e) => {
          if ((e.relatedTarget as HTMLElement | null)?.closest('[data-keeps-name]')) return;
          keep();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') keep();
          if (e.key === 'Escape') {
            setDone(true);
            props.onDone();
          }
        }} />
    </label>
  );
}
