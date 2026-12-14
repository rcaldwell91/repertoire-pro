import { describe, expect, it } from 'vitest';
import { canPreviewCoachSide, cantaRead, cantaWeek, lineFor, SAMPLE_STUDENTS, weeksOf } from './coachsample';
import { copy } from './copy';
import { lessonById } from './lessons';
import { sampleWav } from './samplewav';

/* The coach-side preview's sample data (Build 16, Part 8) */
describe('coach-side sample data', () => {
  it('has six students with real-sounding names, Maya Ortiz at Level 6, Alto, and never "Student one"', () => {
    expect(SAMPLE_STUDENTS.map((s) => s.name)).toEqual(expect.arrayContaining(['Maya Ortiz', 'Devon Brooks', 'Tasha Reed', 'Luis Medina']));
    expect(SAMPLE_STUDENTS).toHaveLength(6);
    expect(SAMPLE_STUDENTS.every((s) => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(s.name) && !/student/i.test(s.name))).toBe(true);
    const maya = SAMPLE_STUDENTS.find((s) => s.id === 'maya')!;
    expect([maya.level, maya.voice]).toEqual([6, 'Alto']);
  });
  it('uses only the app\'s real exercise, warm-up and lesson names', () => {
    for (const s of SAMPLE_STUDENTS) {
      for (const i of s.work) {
        if (i.kind === 'lesson') expect(lessonById(i.id)?.title, `${s.id} ${i.id}`).toBe(i.name);
        else if (i.kind !== 'part') expect((copy.ex as Record<string, { name: string }>)[i.id]?.name, `${s.id} ${i.id}`).toBe(i.name);
      }
    }
  });
  it('shows each kind of list line: a sent take, no practice, levels up, work done', () => {
    expect(new Set(SAMPLE_STUDENTS.map((s) => lineFor(s).kind))).toEqual(new Set(['take', 'idle', 'up', 'done']));
  });
  it('Canta reads a week in plain words from the numbers, and builds a week from what each student has', () => {
    const maya = SAMPLE_STUDENTS.find((s) => s.id === 'maya')!;
    const [now, last] = weeksOf(maya);
    expect(cantaRead(maya)[0]).toMatch(/^Scores are (up|down): \d+% this week, \d+% last week\.$/);
    expect(now && last).toBeTruthy();
    for (const s of SAMPLE_STUDENTS) expect(cantaWeek(s).length).toBeGreaterThan(0);
  });
  it('opens only for the owner and the test accounts', () => {
    expect(canPreviewCoachSide('rp-coach@example.com', null)).toBe(true);
    expect(canPreviewCoachSide('RP-TEST@example.com', null)).toBe(true);
    expect(canPreviewCoachSide('someone@example.com', 'owner')).toBe(true);
    expect(canPreviewCoachSide('someone@example.com', 'admin')).toBe(false);
    expect(canPreviewCoachSide('someone@example.com', null)).toBe(false);
    expect(canPreviewCoachSide(null, null)).toBe(false);
  });
  it('a sample take is a real, short sound file', () => {
    const w = sampleWav(40, 3);
    expect(String.fromCharCode(...w.slice(0, 4))).toBe('RIFF');
    expect(String.fromCharCode(...w.slice(8, 12))).toBe('WAVE');
    expect(w.length).toBe(44 + 6 * 16000 * 2);
    expect(w.slice(44).some((b) => b !== 0)).toBe(true);
  });
});
