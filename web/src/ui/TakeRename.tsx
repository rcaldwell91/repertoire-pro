import { useState } from 'react';
import { copy } from '../core/copy';
import { renameTake, takeName, type StoredTake } from '../data/takes';

/* A take's name, changed in its row (Robert, 11 Dec: takes renamed as songs are). Kept when the box is left or Enter
   is pressed; Escape leaves it as it was. */
export function TakeRename(props: { take: StoredTake; onDone: () => void }) {
  const [v, setV] = useState(takeName(props.take));
  const [done, setDone] = useState(false);
  const keep = () => {
    if (done) return;
    setDone(true);
    if (v.trim() !== takeName(props.take)) void renameTake(props.take.id, v.trim() === props.take.songTitle ? '' : v);
    props.onDone();
  };
  return (
    <label className="field take-rename">
      <span>{copy.takes.name}</span>
      <input className="input" id={'take-name-' + props.take.id} value={v} maxLength={120} autoFocus
        onChange={(e) => setV(e.target.value)} onBlur={keep}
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
