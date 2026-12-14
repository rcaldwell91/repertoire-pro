/* Drag to reorder (Build 16: the performance set, playlists). Each row has a handle: hold and drag it up or down;
   or, from the keyboard, focus it and press the up or down arrow. The new order is handed back once, on letting go. */
import { GripVertical } from 'lucide-react';
import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';

/** the order after moving item `from` to place `to` */
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  const [x] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(out.length, to)), 0, x);
  return out;
}

export function DragList<T>(props: {
  id: string;
  items: readonly T[];
  keyOf: (t: T) => string;
  row: (t: T, i: number) => ReactNode;
  label: (t: T) => string;
  onOrder: (next: T[]) => void;
}) {
  const box = useRef<HTMLOListElement>(null);
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  /* where it would land: the other rows whose middle is above the finger */
  const at = (y: number, from: number) => {
    const rows = [...(box.current?.querySelectorAll<HTMLElement>(':scope > li') ?? [])];
    return rows.filter((r, i) => i !== from && y > r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2).length;
  };
  return (
    <ol className="drag-list" id={props.id} ref={box}>
      {props.items.map((t, i) => (
        <li key={props.keyOf(t)} className="drag-row" data-key={props.keyOf(t)} data-dragging={drag?.from === i ? 'true' : undefined}
          data-drop={drag && drag.to !== drag.from && i === (drag.to < drag.from ? drag.to : drag.to + 1) ? 'before' : drag && drag.to !== drag.from && drag.to === props.items.length - 1 && i === props.items.length - 1 ? 'after' : undefined}>
          <span className="drag-handle" role="button" tabIndex={0} aria-label={props.label(t)} data-handle={props.keyOf(t)}
            onPointerDown={(e: PointerEvent<HTMLSpanElement>) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              const from = props.items.indexOf(t);
              setDrag({ from, to: from });
            }}
            onPointerMove={(e: PointerEvent<HTMLSpanElement>) => {
              if (drag) setDrag({ ...drag, to: at(e.clientY, drag.from) });
            }}
            onPointerUp={() => {
              if (!drag) return;
              setDrag(null);
              if (drag.to !== drag.from) props.onOrder(moved(props.items, drag.from, drag.to));
            }}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={(e: KeyboardEvent<HTMLSpanElement>) => {
              const from = props.items.indexOf(t);
              const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
              if (!by || from + by < 0 || from + by >= props.items.length) return;
              e.preventDefault();
              props.onOrder(moved(props.items, from, from + by));
            }}>
            <GripVertical size={22} aria-hidden="true" />
          </span>
          {props.row(t, i)}
        </li>
      ))}
    </ol>
  );
}
