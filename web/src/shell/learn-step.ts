import type { Plan } from '../audio/conductor/conductor';
import type { Played } from '../core/learn-games';
import { pianoFor } from '../core/piano';
import { PIANO_GAIN } from './piano-step';

/** A listening question's notes as one step the conductor plays together,
    as an exercise's piano notes are played (pianoStep); a note a few cents
    off is the same sample at a rate that many cents higher or lower. Nothing
    listens. */
export function listenStep(notes: readonly Played[]): Plan['steps'][number] {
  const keys = notes.map((n) => {
    const k = pianoFor(n.m);
    return { file: k.file, rate: k.rate * Math.pow(2, (n.cents ?? 0) / 1200) };
  });
  return { kind: 'song', urls: keys.map((k) => k.file), from: 0, gains: notes.map(() => PIANO_GAIN), starts: notes.map((n) => n.t),
    rates: keys.map((k) => k.rate), lengths: notes.map((n) => n.d), untilLast: true, listen: false, record: false, level: 1, monitor: 0 };
}
