import { describe, expect, it } from 'vitest';
import { exercise } from './exercises';
import { LESSONS } from './lessons';
import { bandOfSingerLevel, bandPools, inWeeklySet, weekNumber, weeklySet } from './weekly';

describe("the free plan's weekly set (Robert, 9 Dec, Big build 12)", () => {
  it('is two exercises, two warm-ups and two lessons from the band, all real', () => {
    for (const band of ['beginner', 'intermediate'] as const) {
      const s = weeklySet(band, '2026-12-07');
      expect([s.exercises.length, s.warmups.length, s.lessons.length]).toEqual([2, 2, 2]);
      for (const id of [...s.exercises, ...s.warmups]) expect(exercise(id), id).toBeTruthy();
      for (const id of s.lessons) expect(LESSONS.some((l) => l.id === id), id).toBe(true);
      const p = bandPools(band);
      for (const id of s.exercises) expect(p.exercises).toContain(id);
      for (const id of s.warmups) expect(p.warmups).toContain(id);
    }
  });
  it('is the same for everyone in a band and every time it is asked: a fixed rule, never random', () => {
    expect(weeklySet('beginner', '2026-12-07')).toEqual(weeklySet('beginner', '2026-12-07'));
    expect(weeklySet('beginner', '2026-12-07')).not.toEqual(weeklySet('intermediate', '2026-12-07'));
  });
  it('changes every week, and every item in the band comes round', () => {
    expect(weeklySet('beginner', '2026-12-07')).not.toEqual(weeklySet('beginner', '2026-12-14'));
    for (const band of ['beginner', 'intermediate'] as const) {
      const p = bandPools(band);
      const seen = new Set<string>();
      for (let w = 0; w < 40; w++) {
        const key = new Date(Date.UTC(2026, 11, 7) + w * 7 * 86400e3).toISOString().slice(0, 10);
        const s = weeklySet(band, key);
        [...s.exercises, ...s.warmups, ...s.lessons].forEach((id) => seen.add(id));
      }
      for (const id of [...p.exercises, ...p.warmups, ...p.lessons]) expect(seen.has(id), id).toBe(true);
    }
  });
  it('counts weeks from a fixed Monday, and sorts levels into the two free bands', () => {
    expect(weekNumber('2021-01-04')).toBe(0);
    expect(weekNumber('2021-01-11')).toBe(1);
    expect([1, 4, 5, 8].map(bandOfSingerLevel)).toEqual(['beginner', 'beginner', 'intermediate', 'intermediate']);
  });
  it('knows what is in the set and what is not; Voice care lessons are never in the pools (they are always open)', () => {
    const s = weeklySet('beginner', '2026-12-07');
    expect(inWeeklySet('exercise', s.exercises[0], 'beginner', '2026-12-07')).toBe(true);
    expect(inWeeklySet('exercise', s.warmups[1], 'beginner', '2026-12-07')).toBe(true);
    expect(inWeeklySet('lesson', s.lessons[0], 'beginner', '2026-12-07')).toBe(true);
    expect(inWeeklySet('exercise', 'vibrato', 'beginner', '2026-12-07')).toBe(false);
    const care = new Set(LESSONS.filter((l) => l.area === 'care').map((l) => l.id as string));
    for (const band of ['beginner', 'intermediate'] as const) for (const id of bandPools(band).lessons) expect(care.has(id)).toBe(false);
  });
});
