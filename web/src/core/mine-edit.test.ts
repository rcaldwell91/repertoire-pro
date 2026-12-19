import { describe, expect, it } from 'vitest';
import { addNote, draftOf, finished, moveNote, problemOf, removeNote, roundsOf, scaleName, setClimb, setKeyNote, setLength, setSound, setTempo, STEP, TEMPO } from './mine-edit';
import type { Arrangement } from './arrangement';

const A: Arrangement = { id: 't', pattern: { steps: [0, 2, 4] }, sound: { syls: ['ma'], by: 'round' }, key: { from: 'fixed', above: 0, note: 57 },
  climb: { step: 1, below: 0, up: 2, back: true }, rhythm: { beats: [1, 1, 2], lead: 1, gap: 1 }, tempo: 120 };

describe('changing one of Your exercises (Build 20, Part 1.3)', () => {
  it('names notes by scale number, by the key', () => {
    expect([0, 2, 4, 5, 7, 9, 11, 12, 14, 3, -5].map(scaleName)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '♭3', '5 low']);
  });
  it('gives each note its own sound, and keeps the original untouched', () => {
    const d = draftOf(A);
    expect(d.sound).toEqual({ syls: ['ma', 'ma', 'ma'], by: 'note' });
    setSound(d, 1, 'ee');
    expect(d.sound.syls[1]).toBe('ma');
    expect(setSound(d, 1, 'ee').sound.syls).toEqual(['ma', 'ee', 'ma']);
    expect(A.sound.by).toBe('round');
  });
  it('moves, adds and removes notes, keeping sound and length beside each, never below one note', () => {
    let d = draftOf(A);
    d = moveNote(d, 2, 1);
    expect(d.pattern.steps).toEqual([0, 2, 5]);
    expect(d.pattern.scale).toBe('1 2 4');
    d = setLength(addNote(d, 0), 1, 0.5);
    expect(d.pattern.steps).toEqual([0, 0, 2, 5]);
    expect(d.rhythm.beats).toEqual([1, 0.5, 1, 2]);
    expect(d.sound.syls.length).toBe(4);
    d = removeNote(removeNote(removeNote(removeNote(d, 0), 0), 0), 0);
    expect(d.pattern.steps).toEqual([5]);
    let top = draftOf(A);
    for (let k = 0; k < 40; k++) top = moveNote(top, 0, 1);
    expect(top.pattern.steps[0]).toBe(STEP.hi);
  });
  it('keeps the key, climb and speed in bounds, and counts the rounds', () => {
    let d = draftOf(A);
    expect(roundsOf(d)).toBe(5);
    d = setClimb(d, { back: false });
    expect(roundsOf(d)).toBe(3);
    d = setClimb(d, { step: 2, up: 4 });
    expect(roundsOf(d)).toBe(3);
    expect(setKeyNote(d, 200).key.note).toBe(84);
    expect(setTempo(d, 999).tempo).toBe(TEMPO.hi);
    expect(setLength(d, 0, 7).rhythm.beats[0]).toBe(1);
  });
  it('asks for a name and a sound on every note before saving', () => {
    const d = draftOf(A);
    expect(problemOf(' ', [d])).toBe('name');
    expect(problemOf('Run', [setSound(d, 0, ' ')])).toBe('sound');
    expect(problemOf('Run', [d])).toBeNull();
    expect(finished(setSound(d, 0, ' ah ')).sound.syls[0]).toBe('ah');
  });
});
