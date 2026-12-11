import { describe, expect, it } from 'vitest';
import { askTheRest, EXPERIENCE, GOALS, goalIds, nextQuestion, OLD_GOALS, signUpProblem, suggestVoice, welcomeStep } from './setup';

const form = { name: 'Sam', username: 'sam_sings', email: 'sam@example.com', password: 'longenough' };

describe('sign-up and set-up (3 Dec)', () => {
  it('three experience choices, each with a plain line, on the old app scale', () => {
    expect(EXPERIENCE.map((e) => e.name)).toEqual(['Beginner', 'Some experience', 'Experienced']);
    expect(EXPERIENCE.map((e) => e.value)).toEqual([1, 2, 3]);
    for (const e of EXPERIENCE) expect(e.line.length).toBeGreaterThan(10);
  });

  it('four goals (the four-choices rule), the old nine merged into them, none lost', () => {
    expect(GOALS.map((g) => g.id)).toEqual(['high', 'loud', 'steady', 'runs']);
    expect(Object.keys(OLD_GOALS).sort()).toEqual(['air', 'belt', 'flat', 'high', 'runs', 'scream', 'steady', 'vibrato', 'whistle']);
    for (const now of Object.values(OLD_GOALS)) expect(GOALS.map((g) => g.id)).toContain(now);
  });
  it("a singer's old picks read as the merged goals: each once, in order, unknown ones dropped", () => {
    expect(goalIds(['whistle', 'high', 'air', 'flat', 'vibrato', 'nonsense'])).toEqual(['high', 'steady', 'runs']);
    expect(goalIds(['scream'])).toEqual(['loud']);
    expect(goalIds(undefined)).toEqual([]);
    expect(goalIds(goalIds(['belt', 'runs']))).toEqual(['loud', 'runs']);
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
    expect(nextQuestion({ goals: ['steady'], voice: 'tenor', birthday: '1990-01-02', often: 'daily', reminders: ['18:00'], when: 'after work', where: 'car' })).toBe(null);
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
    /* no phone number is asked (Robert, 10 Dec, Build 13) */
    expect(signUpProblem({ ...form, phone: '' } as typeof form)).toBe(null);
    expect(signUpProblem({ ...form, password: 'short' })).toBe('password');
  });
});


describe('a new singer is asked their experience, and "Next" after the range check goes back to the welcome (Big build 11)', () => {
  it("the database's 2 for a new account counts as not answered until the person answers", async () => {
    const { experienceGiven } = await import('./setup');
    expect(experienceGiven(2, true)).toBeNull();
    expect(experienceGiven(1, true)).toBeNull();
    expect(experienceGiven(2, false)).toBe(2);
    expect(experienceGiven(3, false)).toBe(3);
    expect(experienceGiven(null, false)).toBeNull();
    expect(experienceGiven(0, false)).toBeNull();
  });
  it('Next after the range check: the welcome while it is unfinished, otherwise Train; never the next exercise in Range', async () => {
    const { afterRangeRoute } = await import('./setup');
    expect(afterRangeRoute(true, null)).toBe('/profile/welcome');
    expect(afterRangeRoute(true, undefined)).toBe('/profile/welcome');
    expect(afterRangeRoute(true, 1)).toBe('/train');
    expect(afterRangeRoute(false, null)).toBe('/train');
  });
});
