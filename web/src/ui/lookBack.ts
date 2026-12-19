import { useEffect, useRef, type RefObject } from 'react';

/* Build 21, Part 2, item 1 (Robert, 19 Dec): while paused, drag the note map sideways to look back at what you sang,
   your line and the notes with it. It only moves the view: Start or Resume snaps the map back to where it stopped and
   the sound carries on from there. While singing the map doesn't drag. */
export function useLookBack(ref: RefObject<HTMLCanvasElement | null>, live: boolean,
  pxPerSec: () => number, latest: () => number, redraw: () => void): { readonly current: number } {
  const back = useRef(0);
  const liveRef = useRef(live);
  const fns = useRef({ pxPerSec, latest, redraw });
  useEffect(() => {
    fns.current = { pxPerSec, latest, redraw };
  });
  /* singing again: the view is where the sound is */
  useEffect(() => {
    liveRef.current = live;
    if (live) back.current = 0;
  }, [live]);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let x0: number | null = null, b0 = 0;
    const down = (e: PointerEvent) => {
      if (liveRef.current) return;
      x0 = e.clientX;
      b0 = back.current;
      try { cv.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ }
    };
    const move = (e: PointerEvent) => {
      if (x0 == null || liveRef.current) return;
      const px = fns.current.pxPerSec();
      if (!(px > 0)) return;
      back.current = Math.min(Math.max(0, b0 + (e.clientX - x0) / px), Math.max(0, fns.current.latest()));
      cv.dataset.back = back.current.toFixed(2);
      fns.current.redraw();
    };
    const up = () => {
      x0 = null;
    };
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    return () => {
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', up);
    };
  }, [ref]);
  return back;
}
