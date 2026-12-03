/* Practise a part of a song (Robert, 3 Dec, Part 8), as data: the part's
   edges, what the key reads as, and where in the song a moment of the
   slowed part is. Tested in part.test.ts. */

/** the shortest part, in seconds */
export const MIN_PART = 2;

/** A part kept inside the song and at least MIN_PART long; the end moves if
    the start is set past it, and the start moves if the end is set before it. */
export function fitPart(start: number, end: number, total: number, moved: 'start' | 'end'): { start: number; end: number } {
  const len = Math.min(MIN_PART, total);
  let s = Math.min(Math.max(0, start), Math.max(0, total - len));
  let e = Math.max(Math.min(total, end), len);
  if (e - s < len) {
    if (moved === 'start') e = Math.min(total, s + len);
    else s = Math.max(0, e - len);
  }
  return { start: Math.round(s * 10) / 10, end: Math.round(e * 10) / 10 };
}

/** where in the song a moment of the part as it plays is (it plays at `speed`) */
export function songTimeOf(played: number, start: number, speed: number): number {
  return start + played * speed;
}

/** the singer's line moved into the chosen key */
export function moveLine(m: Float32Array, semitones: number): Float32Array {
  if (!semitones) return m;
  return m.map((x) => (Number.isFinite(x) ? x + semitones : x));
}
