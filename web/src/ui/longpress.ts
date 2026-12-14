import { useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

/* A long press on a row opens its menu (Robert, 13 Dec, Build 15). The row also has a visible More button for the
   same menu, so nothing depends on knowing to press and hold. The tap that ends a long press does nothing else. */
export function useLongPress(onLong: (key: string) => void, ms = 500) {
  const timer = useRef<number | undefined>(undefined);
  const fired = useRef(false);
  const at = useRef<{ x: number; y: number } | null>(null);
  const clear = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };
  return (key: string) => ({
    onPointerDown: (e: PointerEvent) => {
      fired.current = false;
      at.current = { x: e.clientX, y: e.clientY };
      clear();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        onLong(key);
      }, ms);
    },
    /* a finger that moves is scrolling, not pressing */
    onPointerMove: (e: PointerEvent) => {
      if (at.current && Math.hypot(e.clientX - at.current.x, e.clientY - at.current.y) > 10) clear();
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    /* the phone's own long-press menu stays out of the way */
    onContextMenu: (e: MouseEvent) => {
      e.preventDefault();
      clear();
      if (!fired.current) {
        fired.current = true;
        onLong(key);
      }
    },
    onClickCapture: (e: MouseEvent) => {
      if (!fired.current) return;
      fired.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  });
}
