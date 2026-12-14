import { useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { SongPart } from '../core/sections';
import { clock } from '../core/time';
import { copy, fill } from '../core/copy';

/* The song strip (Robert, 14 Dec, Build 16): the whole song, left to right, with a box for every part. Tap a box to
   pick it; drag a picked box's edges to get it exact (or use the arrow keys: half a second a press). Only the edges
   of the box being changed are handles. */
export function PartStrip(props: {
  id: string;
  label: string;
  parts: readonly SongPart[];
  total: number;
  /** the box being changed (its edges are handles) */
  picked: string | null;
  onPick?: (id: string) => void;
  onEdge?: (id: string, which: 'start' | 'end', t: number) => void;
  /** where the song is now, while it plays */
  now?: number | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const total = Math.max(1, props.total);
  const pct = (t: number) => `${(100 * Math.min(total, Math.max(0, t))) / total}%`;
  const timeAt = (x: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return 0;
    return (Math.min(r.width, Math.max(0, x - r.left)) / r.width) * total;
  };
  const drag = (id: string, which: 'start' | 'end') => ({
    onPointerDown: (e: PointerEvent<HTMLSpanElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLSpanElement>) => {
      if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) return;
      props.onEdge?.(id, which, timeAt(e.clientX));
    },
    onKeyDown: (e: KeyboardEvent<HTMLSpanElement>) => {
      const p = props.parts.find((x) => x.id === id);
      if (!p) return;
      const at = which === 'start' ? p.start : p.end;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') props.onEdge?.(id, which, at - 0.5);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') props.onEdge?.(id, which, at + 0.5);
      else return;
      e.preventDefault();
    },
  });
  return (
    <div className="part-strip" id={props.id} ref={ref} aria-label={props.label} role="group">
      {props.parts.map((p) => {
        const on = p.id === props.picked;
        return (
          <div key={p.id} className="part-box" data-part={p.id} data-picked={on ? 'true' : 'false'} style={{ left: pct(p.start), width: `calc(${pct(p.end)} - ${pct(p.start)})` }}
            onClick={() => props.onPick?.(p.id)} role={props.onPick ? 'button' : undefined} aria-label={`${p.name}, ${fill(copy.parts.times, { from: clock(p.start), to: clock(p.end) })}`}>
            <span className="part-box-name">{p.name}</span>
            {on && props.onEdge && (
              <>
                <span className="part-edge part-edge-start" role="slider" tabIndex={0} aria-label={`${p.name}: ${copy.part.start}`} aria-valuemin={0} aria-valuemax={Math.round(total)}
                  aria-valuenow={p.start} aria-valuetext={clock(p.start)} data-edge="start" {...drag(p.id, 'start')} />
                <span className="part-edge part-edge-end" role="slider" tabIndex={0} aria-label={`${p.name}: ${copy.part.end}`} aria-valuemin={0} aria-valuemax={Math.round(total)}
                  aria-valuenow={p.end} aria-valuetext={clock(p.end)} data-edge="end" {...drag(p.id, 'end')} />
              </>
            )}
          </div>
        );
      })}
      {props.now != null && <span className="part-now" style={{ left: pct(props.now) }} />}
    </div>
  );
}
