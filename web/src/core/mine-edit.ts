import type { Arrangement } from './arrangement';

/* Editing one of Your exercises (Build 20, Part 1.3): every element of every arrangement, changed one tap at a time.
   Plain functions on a copy, so the screen's Cancel simply drops the copy, and each change is checked here. */

type Mutable<T> = { -readonly [K in keyof T]: T[K] extends object ? Mutable<T[K]> : T[K] };
export type Draft = Mutable<Arrangement> & { pattern: { steps: number[]; scale?: string }; sound: { syls: string[]; by: 'note' | 'round' }; rhythm: { beats: number[] } };

/** the lengths a note can be, in beats: a half beat to four beats */
export const LENGTHS = [0.5, 1, 1.5, 2, 3, 4] as const;
export const TEMPO = { lo: 40, hi: 240, step: 4 } as const;
export const NOTE = { lo: 36, hi: 84 } as const;
/** a note's step from the key: at most an octave and a half either way */
export const STEP = { lo: -12, hi: 19 } as const;
export const MOST_NOTES = 40;

const NAMES = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
/** a half step from the key as a scale number, for people: 0 is 1, 7 is 5, 12 is 8; below the key, "5 low" */
export function scaleName(step: number): string {
  if (step >= 12 && step < 24) {
    const n = NAMES[step - 12];
    return /^\d$/.test(n) ? String(Number(n) + 7) : n.replace(/\d/, (d) => String(Number(d) + 7));
  }
  if (step < 0) return NAMES[((step % 12) + 12) % 12] + ' low';
  return NAMES[step % 12];
}

/** a copy to change, each note with its own sound and length */
export function draftOf(a: Arrangement): Draft {
  const d = JSON.parse(JSON.stringify(a)) as Draft;
  const n = d.pattern.steps.length;
  if (d.sound.by !== 'note' || d.sound.syls.length !== n) {
    const syls = a.sound.syls;
    d.sound.syls = Array.from({ length: n }, (_, i) => (a.sound.by === 'note' ? syls[i % syls.length] : syls[0]));
    d.sound.by = 'note';
  }
  return named(d);
}
function named(d: Draft): Draft {
  d.pattern.scale = d.pattern.steps.map(scaleName).join(' ');
  return d;
}
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const edit = (d: Draft, f: (c: Draft) => void): Draft => {
  const c = JSON.parse(JSON.stringify(d)) as Draft;
  f(c);
  return named(c);
};

/** a note a half step up (+1) or down (-1) */
export const moveNote = (d: Draft, i: number, by: 1 | -1) => edit(d, (c) => {
  c.pattern.steps[i] = clamp(c.pattern.steps[i] + by, STEP.lo, STEP.hi);
});
/** a new note after note i: the same note, sound and length, to move from there */
export const addNote = (d: Draft, i: number) => (d.pattern.steps.length >= MOST_NOTES ? d : edit(d, (c) => {
  c.pattern.steps.splice(i + 1, 0, c.pattern.steps[i]);
  c.sound.syls.splice(i + 1, 0, c.sound.syls[i]);
  c.rhythm.beats.splice(i + 1, 0, c.rhythm.beats[i]);
}));
/** take note i away; the last note stays */
export const removeNote = (d: Draft, i: number) => (d.pattern.steps.length <= 1 ? d : edit(d, (c) => {
  c.pattern.steps.splice(i, 1);
  c.sound.syls.splice(i, 1);
  c.rhythm.beats.splice(i, 1);
}));
/** what is sung on note i: a sound, a syllable or a word */
export const setSound = (d: Draft, i: number, s: string) => edit(d, (c) => {
  c.sound.syls[i] = s.slice(0, 24);
});
/** the same sound on every note */
export const setSoundAll = (d: Draft, s: string) => edit(d, (c) => {
  c.sound.syls = c.sound.syls.map(() => s.slice(0, 24));
});
export const setLength = (d: Draft, i: number, beats: number) => edit(d, (c) => {
  c.rhythm.beats[i] = (LENGTHS as readonly number[]).includes(beats) ? beats : c.rhythm.beats[i];
});
/** the start note: always the same note, or from the singer's range */
export const setKeyNote = (d: Draft, note: number) => edit(d, (c) => {
  c.key = { ...c.key, from: 'fixed', note: clamp(Math.round(note), NOTE.lo, NOTE.hi) };
});
export const setKeyFromRange = (d: Draft) => edit(d, (c) => {
  c.key = { from: 'bottom', above: c.key.above ?? 0 };
  c.climb.below = c.climb.below ?? Math.max(0, ...c.pattern.steps);
});
/** the climb: half steps a round, how far up (0: every round on the same key), and back down again */
export const setClimb = (d: Draft, change: { step?: number; up?: number; back?: boolean }) => edit(d, (c) => {
  if (change.step != null) c.climb.step = clamp(Math.round(change.step), 1, 12);
  if (change.up != null) c.climb.up = clamp(Math.round(change.up), 0, 24);
  if (change.back != null) c.climb.back = change.back;
  if (c.climb.backBy != null && c.climb.up != null) c.climb.backBy = Math.min(c.climb.backBy, c.climb.up);
});
/** the lead note's length and the quiet gap before each round, in beats */
export const setLead = (d: Draft, beats: number) => edit(d, (c) => {
  c.rhythm.lead = clamp(beats, 0.5, 4);
});
export const setGap = (d: Draft, beats: number) => edit(d, (c) => {
  c.rhythm.gap = clamp(beats, 0, 8);
});
export const setTempo = (d: Draft, bpm: number) => edit(d, (c) => {
  c.tempo = clamp(Math.round(bpm), TEMPO.lo, TEMPO.hi);
});

/** the rounds a fixed-key climb sings: its keys, a fresh count after each change */
export function roundsOf(d: Draft): number {
  if (d.key.from !== 'fixed') return 0;
  const step = Math.max(1, d.climb.step), up = d.climb.up ?? 0;
  const ups = Math.floor(up / step) + 1;
  return ups + (d.climb.back ? Math.min(ups - 1, d.climb.backBy ?? ups) : 0);
}

/** what's missing before it can be saved: every note needs a sound, and the name can't be empty */
export function problemOf(title: string, list: readonly Draft[]): 'name' | 'sound' | null {
  if (!title.trim()) return 'name';
  if (list.some((d) => d.sound.syls.some((s) => !s.trim()))) return 'sound';
  return null;
}
/** ready to save: each sound trimmed */
export function finished(d: Draft): Arrangement {
  const c = JSON.parse(JSON.stringify(d)) as Draft;
  c.sound.syls = c.sound.syls.map((s) => s.trim());
  return named(c) as Arrangement;
}
