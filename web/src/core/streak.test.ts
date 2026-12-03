import { describe, expect, it } from 'vitest';
import { dayOf, streakDays } from './streak';

const days = (...d: string[]) => new Set(d);

describe('the streak (3 Dec)', () => {
  it('counts days practised in a row', () => {
    expect(streakDays(days('2026-12-01', '2026-12-02', '2026-12-03'), '2026-12-03')).toBe(3);
  });
  it('today not yet practised is not a miss', () => {
    expect(streakDays(days('2026-12-01', '2026-12-02'), '2026-12-03')).toBe(2);
  });
  it('one missed day is a rest day: the streak goes on', () => {
    expect(streakDays(days('2026-11-29', '2026-11-30', '2026-12-02', '2026-12-03'), '2026-12-03')).toBe(4);
    expect(streakDays(days('2026-11-30', '2026-12-02'), '2026-12-03')).toBe(2);
  });
  it('two missed days in a row end it; the next practice starts fresh', () => {
    expect(streakDays(days('2026-11-28', '2026-11-29', '2026-12-02', '2026-12-03'), '2026-12-03')).toBe(2);
    expect(streakDays(days('2026-11-28', '2026-11-29'), '2026-12-03')).toBe(0);
    expect(streakDays(days('2026-12-01'), '2026-12-03')).toBe(1);
    expect(streakDays(days('2026-11-30'), '2026-12-03')).toBe(0);
  });
  it('across a month and a year', () => {
    expect(streakDays(days('2025-12-31', '2026-01-01'), '2026-01-01')).toBe(2);
  });
  it('days are the phone\'s own', () => {
    expect(dayOf(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
  });
});
