import { describe, expect, it } from 'vitest';
import { askTheRest, EXPERIENCE, GOALS, nextQuestion, signUpProblem, suggestVoice, welcomeStep } from './setup';

const form = { name: 'Sam', username: 'sam_sings', email: 'sam@example.com', phone: '+44 7700 900123', password: 'longenough' };

describe('sign-up and set-up (3 Dec)', () => {
  it('three experience choices, each with a plain line, on the old app scale', () => {
    expect(EXPERIENCE.map((e) => e.name)).toEqual(['Beginner', 'Some experience', 'Experienced']);
    expect(EXPERIENCE.map((e) => e.value)).toEqual([1, 2, 3]);
    for (const e of EXPERIENCE) expect(e.line.length).toBeGreaterThan(10);
  });

  it("reuses the old app's goals", () => {
    expect(GOALS.map((g) => g.id)).toEqual(['high', 'runs', 'vibrato', 'belt', 'flat', 'steady', 'air', 'whistle', 'scream']);
  });

  it('the range test comes first, then experience', () => {
    expect(welcomeStep(false, null)).toBe('range');
    expect(welcomeStep(false, 2)).toBe('range');
    expect(welcomeStep(true, null)).toBe('experience');
    expect(welcomeStep(true, 1)).toBe('done');
  });

  it('suggests the voice type a range covers most', () => {
    expect(suggestVoice({ lo: 41, hi: 62 })).toBe('bass');       // F2-D4
    expect(suggestVoice({ lo: 47, hi: 71 })).toBe('tenor');      // B2-B4
    expect(suggestVoice({ lo: 55, hi: 79 })).toBe('alto');       // G3-G5
    expect(suggestVoice({ lo: 62, hi: 86 })).toBe('soprano');    // D4-D6
    expect(suggestVoice({ lo: 58, hi: 80 })).toBe('mezzo');      // A#3-G#5
  });

  it('the walkthrough points at the next box, past skipped ones', () => {
    expect(nextQuestion({})).toBe('goals');
    expect(nextQuestion({ goals: ['high'] })).toBe('voice');
    expect(nextQuestion({ goals: [], skipped: ['goals', 'voice'] })).toBe('birthday');
    expect(nextQuestion({ goals: ['air'], voice: 'tenor', birthday: '1990-01-02', often: 'daily', reminders: ['18:00'], when: 'after work', where: 'car' })).toBe(null);
  });

  it('the rest is asked only after a first exercise, and not again once closed', () => {
    expect(askTheRest(true, 0, {})).toBe(false);
    expect(askTheRest(true, 1, {})).toBe(true);
    expect(askTheRest(true, 1, { done: true })).toBe(false);
    expect(askTheRest(false, 3, {})).toBe(false);
  });

  it('checks each sign-up box where it is typed', () => {
    expect(signUpProblem(form)).toBe(null);
    expect(signUpProblem({ ...form, name: ' ' })).toBe('name');
    expect(signUpProblem({ ...form, username: 'a b' })).toBe('username');
    expect(signUpProblem({ ...form, email: 'sam@' })).toBe('email');
    expect(signUpProblem({ ...form, phone: '12' })).toBe('phone');
    expect(signUpProblem({ ...form, password: 'short' })).toBe('password');
  });
});
