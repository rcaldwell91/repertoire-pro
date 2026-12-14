import { describe, expect, it } from 'vitest';
import { fitDay, type PlannedPart } from './programs';

const ex = (role: 'warmup' | 'focus' | 'cooldown', id: string, mins: number, level: 1 | 2 | 3 = 2, test?: string): PlannedPart =>
  ({ kind: 'ex', role, id, level, mins, key: `${role}:${id}`, ...(test ? { test } : {}) });
const DAY: PlannedPart[] = [
  ex('warmup', 'liptrill', 3), ex('warmup', 'siren', 3), ex('focus', 'match', 4), ex('focus', 'staccato', 4),
  { kind: 'song', role: 'song', to: 'part', mins: 4, key: 'song' }, ex('cooldown', 'hum', 2), { kind: 'lesson', role: 'lesson', id: 'onset', key: 'lesson:onset' },
];
const quiet = (id: string) => id === 'match';
const ids = (f: { parts: readonly PlannedPart[] }) => f.parts.map((x) => (x.kind === 'song' ? 'song' : x.id));

describe('a program day fit to time and voice (Build 16)', () => {
  it('30 minutes, good: the whole day, in its own order', () => {
    const f = fitDay(DAY, 30, 'good', quiet);
    expect(ids(f)).toEqual(['liptrill', 'siren', 'match', 'staccato', 'song', 'hum', 'onset']);
    expect(f.left).toBe(0);
  });
  it('10 minutes: a warm-up, the focus, then what fits, still in order', () => {
    const f = fitDay(DAY, 10, 'okay', quiet);
    expect(ids(f)).toEqual(['liptrill', 'match', 'hum']);
    expect(f.parts.reduce((n, x) => n + (x.kind === 'lesson' ? 3 : x.mins), 0)).toBeLessThanOrEqual(10);
    expect(f.left).toBe(4);
  });
  it('a goal test comes before the other focus', () => {
    const day = [ex('warmup', 'liptrill', 3), ex('focus', 'staccato', 4), ex('focus', 'match', 4, 2, 'g1'), ex('cooldown', 'hum', 2)];
    expect(ids(fitDay(day, 7, 'good', quiet))).toEqual(['liptrill', 'match']);
  });
  it('tired: quiet focus only, a difficulty easier', () => {
    const f = fitDay(DAY, 30, 'tired', quiet);
    expect(ids(f)).toEqual(['liptrill', 'siren', 'match', 'song', 'hum', 'onset']);
    expect(f.parts.find((x) => x.kind === 'ex' && x.id === 'match')).toMatchObject({ level: 1 });
  });
  it('sore: warm-ups, the cool-down and the lesson only, 10 minutes at most', () => {
    const f = fitDay(DAY, 30, 'sore', quiet);
    expect(ids(f)).toEqual(['liptrill', 'siren', 'hum']);
    expect(f.mins).toBe(10);
  });
  it('a body warm-up counts as the first warm-up', () => {
    const day = [{ ...ex('warmup', 'posture', 1), role: 'body' } as PlannedPart, ex('warmup', 'liptrill', 2), ex('focus', 'match', 4)];
    expect(ids(fitDay(day, 5, 'okay', quiet))).toEqual(['posture', 'match']);
    expect(ids(fitDay(day, 30, 'sore', quiet))).toEqual(['posture', 'liptrill']);
  });
  it('the first warm-up stays even when nothing fits', () => {
    expect(ids(fitDay(DAY, 1, 'good', quiet))).toEqual(['liptrill']);
  });
});
