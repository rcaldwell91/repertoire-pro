import { SING_LAG } from './exercises';

/* Too much other sound to judge (Big build 6, Part 9): music, a TV or
   another voice in the room. Before every round after the first, the app
   plays nothing for a beat (the quiet before the round's lead note). Your
   voice from the round before has stopped by then; anything the mic still
   reads as a note there is other sound. Read from your line only: the mic
   and the sound set-up are not touched.
   The quiet stretch read: from the round's last piano note's end, plus the
   voice's own lag (SING_LAG) and 0.2 s for the voice to stop, to the next
   lead note. A take with at least QUIET_MIN readings there, and at least
   QUIET_SHARE of them notes, is not scored (draft numbers, from the 6 Dec
   real-recording measurement: tests/lab-noise.mjs). */

export const QUIET_TAIL = 0.2;
export const QUIET_MIN = 6;
export const QUIET_SHARE = 0.5;

interface P {
  readonly t: number;
  readonly d: number;
  readonly lead?: boolean;
}

/** the quiet stretches before each round's lead note, after the first */
export function quietSpans(played: readonly P[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  played.forEach((n, i) => {
    if (!n.lead || i === 0) return;
    const prev = played[i - 1];
    const from = prev.t + prev.d + SING_LAG + QUIET_TAIL;
    if (n.t - from >= 0.1) out.push([from, n.t]);
  });
  return out;
}

/** readings in the quiet stretches, and how many of them were notes */
export function quietReadings(played: readonly P[], t: ArrayLike<number>, m: ArrayLike<number>): { n: number; notes: number } {
  const spans = quietSpans(played);
  let n = 0, notes = 0;
  for (let i = 0; i < t.length; i++) {
    if (!spans.some(([a, b]) => t[i] >= a && t[i] < b)) continue;
    n++;
    if (Number.isFinite(m[i])) notes++;
  }
  return { n, notes };
}

/** too much other sound to score this take */
export function tooNoisy(q: { n: number; notes: number }): boolean {
  return q.n >= QUIET_MIN && q.notes / q.n >= QUIET_SHARE;
}

/* Too quiet to judge (Big build 8, Part 2): a correct singer the mic barely
   heard was scored 0% (the accuracy audit: a real voice 30 dB under a
   normal take was read on only a fifth of its notes' time, every reading on
   the note). Now a take where fewer than QUIET_HEARD of the counted notes
   were heard for the time a note needs is not scored, and it says so; it
   can be sung again. A loud wrong note is still heard, so it still scores
   low. Read from your line only: the mic and the sound set-up are not
   touched. Draft number. */
export const QUIET_HEARD = 0.4;

interface Sung {
  readonly t: number;
  readonly d: number;
  readonly need?: number;
}

/** the voice was heard for the time this note needs */
export function heardFor(n: Sung, t: ArrayLike<number>, m: ArrayLike<number>, hop: number): boolean {
  let got = 0;
  for (let i = 0; i < t.length; i++) if (t[i] >= n.t && t[i] < n.t + n.d && Number.isFinite(m[i])) got += hop;
  return got >= (n.need ?? n.d * 0.5) - 1e-9;
}

/** too little of the notes heard to score this take */
export function tooQuiet(notes: readonly Sung[], counted: readonly boolean[], t: ArrayLike<number>, m: ArrayLike<number>, hop: number): boolean {
  return tooQuietParts(notes.flatMap((n, k) => (counted[k] ? [heardFor(n, t, m, hop)] : [])));
}

/* The same for exercises sung a note at a time, each with its own line
   (Hold the note, Match the tone, Match the note at Beginner): each
   counted note, heard for its needed time or not. */
export function tooQuietParts(heard: readonly boolean[]): boolean {
  return heard.length > 0 && heard.filter(Boolean).length / heard.length < QUIET_HEARD;
}
