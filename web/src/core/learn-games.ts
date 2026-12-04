import { LISTEN_WORDS as W, type Listen } from './lessons.ts';

/* The Learn tab's listening checks (Robert, 3 Dec, Part C): the app makes
   each question, plays it on the piano, and the singer taps an answer. A tap
   is right or wrong, so the score is one the app is sure of.
   Carried from the old app's games and drills (next.html 10554-10590,
   10750-10850, 8969-8976): every answer is heard, a wrong answer shows the
   right one and moves on, no lives. Easy questions stay on the white notes.
   Written new: Sharp, flat or on; the shape of a phrase; Spot the wrong
   note; Major or minor by ear. */

/** a note to play: midi, start and length in seconds, and cents off */
export interface Played {
  readonly m: number;
  readonly t: number;
  readonly d: number;
  readonly cents?: number;
}

export interface ListenQuestion {
  readonly notes: readonly Played[];
  readonly options: readonly string[];
  readonly answer: number;
  /** said once tapped: what it was */
  readonly why: string;
}

/** questions in a listening check */
export const LISTEN_ROUND = 5;
/** Sharp, flat or on: how far off a sharp or flat note is (the app's
    choice, for Robert to review: a quarter of a step, well past where
    listeners start to notice, 20 to 30 cents, research report part E) */
export const OFF_CENTS = 50;

const WHITE = [0, 2, 4, 5, 7, 9, 11];
export const MAJ = [0, 2, 4, 5, 7, 9, 11, 12];
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const pick = <T,>(xs: readonly T[], rand: () => number): T => xs[Math.floor(rand() * xs.length) % xs.length];
/** a white note from C3 to B4 */
const whiteNote = (rand: () => number) => 48 + 12 * Math.floor(rand() * 2) + pick(WHITE, rand);
export const nameOf = (m: number) => NAMES[((m % 12) + 12) % 12];

export const OPTIONS: Record<Listen, readonly string[]> = W.options;
const fillIn = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

export function listenQuestion(kind: Listen, rand: () => number = Math.random): ListenQuestion {
  const options = OPTIONS[kind];
  if (kind === 'highlow') {
    const a = whiteNote(rand);
    const gap = 1 + Math.floor(rand() * 7);
    const up = rand() < 0.5;
    return { notes: [{ m: a, t: 0, d: 0.9 }, { m: a + (up ? gap : -gap), t: 1.1, d: 0.9 }], options, answer: up ? 0 : 1,
      why: up ? W.higher : W.lower };
  }
  if (kind === 'sharpflat') {
    const a = whiteNote(rand);
    const which = Math.floor(rand() * 3);
    const cents = [-OFF_CENTS, 0, OFF_CENTS][which];
    return { notes: [{ m: a, t: 0, d: 1 }, { m: a, t: 1.3, d: 1, cents }], options, answer: which,
      why: which === 1 ? W.on : which === 0 ? W.flat : W.sharp };
  }
  if (kind === 'contour') {
    const a = whiteNote(rand);
    const which = Math.floor(rand() * 3);
    const shape = [[0, 2, 4], [4, 2, 0], [0, 4, 0]][which];
    return { notes: shape.map((s, i) => ({ m: a + s, t: i * 0.6, d: 0.55 })), options, answer: which,
      why: [W.up, W.down, W.upBack][which] };
  }
  if (kind === 'majorminor') {
    const a = whiteNote(rand);
    const minor = rand() < 0.5;
    const third = a + (minor ? 3 : 4);
    return { notes: [{ m: a, t: 0, d: 0.5 }, { m: third, t: 0.5, d: 0.5 }, { m: a + 7, t: 1, d: 0.5 },
      { m: a, t: 1.6, d: 1.4 }, { m: third, t: 1.6, d: 1.4 }, { m: a + 7, t: 1.6, d: 1.4 }], options, answer: minor ? 1 : 0,
      why: fillIn(minor ? W.minor : W.major, { third: nameOf(third), root: nameOf(a) }) };
  }
  if (kind === 'wrongnote') {
    const a = 48 + pick(WHITE, rand);
    const k = 1 + Math.floor(rand() * 6); /* index 1..6: notes 2 to 7 */
    /* moved off the scale, never onto a neighbour: up where the next step is whole, down where it is half */
    const shift = MAJ[k + 1] - MAJ[k] === 2 ? 1 : -1;
    const notes = MAJ.map((d, i) => ({ m: a + d + (i === k ? shift : 0), t: i * 0.45, d: 0.42 }));
    return { notes, options, answer: k - 1,
      why: fillIn(W.wrong, { n: k + 1, played: nameOf(a + MAJ[k] + shift), right: nameOf(a + MAJ[k]) }) };
  }
  /* steps */
  const a = whiteNote(rand);
  const half = rand() < 0.5;
  return { notes: [{ m: a, t: 0, d: 0.8 }, { m: a + (half ? 1 : 2), t: 1, d: 0.8 }], options, answer: half ? 0 : 1,
    why: half ? W.half : W.whole };
}

export function listenRound(kind: Listen, rand: () => number = Math.random): ListenQuestion[] {
  return Array.from({ length: LISTEN_ROUND }, () => listenQuestion(kind, rand));
}
