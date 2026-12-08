/* Suggest a key in Practice a part of a song (Big build 8, Part 7): the
   smallest move, in half steps, that puts the song's sung notes inside
   the singer's range. Nothing is suggested unless both are known well
   enough: a range the singer measured with the range test, and the song's
   line read to the end with enough singing in it. Nothing either when the
   song already fits, or no move within the key limit makes it fit. All
   numbers are drafts. Learn a song is unchanged. */

export const KEY_SUGGEST = {
  /** at least this much singing read in the song's line */
  minVoicedSecs: 20,
  /** the song's notes: from the 5th to the 95th in every hundred (a stray note doesn't count) */
  low: 0.05,
  high: 0.95,
} as const;

/** the song's sung notes, low and high; null when not known well enough */
export function songSpan(m: ArrayLike<number>, hop: number, reading: boolean): { lo: number; hi: number } | null {
  if (reading) return null;
  const v: number[] = [];
  for (let i = 0; i < m.length; i++) if (Number.isFinite(m[i])) v.push(m[i]);
  if (v.length * hop < KEY_SUGGEST.minVoicedSecs) return null;
  v.sort((a, b) => a - b);
  return { lo: v[Math.floor(KEY_SUGGEST.low * (v.length - 1))], hi: v[Math.ceil(KEY_SUGGEST.high * (v.length - 1))] };
}

/** the smallest move that fits (down first when two are as small); null for none */
export function suggestKey(span: { lo: number; hi: number } | null, range: { lo: number; hi: number } | null, limit: number): number | null {
  if (!span || !range) return null;
  const fits = (k: number) => span.lo + k >= range.lo - 0.5 && span.hi + k <= range.hi + 0.5;
  if (fits(0)) return null;
  for (let d = 1; d <= limit; d++) {
    if (fits(-d)) return -d;
    if (fits(d)) return d;
  }
  return null;
}
