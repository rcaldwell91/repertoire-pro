/** A double tap is one tap: true for a tap, false for a second one landing within a moment of it. `last` is the
    screen's own ref, holding when the last tap counted. */
export function notDoubleTap(last: { current: number }, within = 600): boolean {
  const now = Date.now();
  if (now - last.current < within) return false;
  last.current = now;
  return true;
}
