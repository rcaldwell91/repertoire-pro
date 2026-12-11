import { describe, expect, it } from 'vitest';
import { aiPlanProblems, closestPreset, isAiProgram, keepsThePast, toProgram, type AiPlan } from './aiplan';
import type { Program } from './program-rules';
import { addMadeProgram, FOUNDATIONS, PITCH_TOP, programById } from './programs';

/* Plans the app's AI makes (Big build 5, Part E): the presets' own rules check. */

/** a preset, written the way the AI answers */
function asAi(p: Program): AiPlan {
  return {
    name: p.name, line: p.line, days: p.days, next: p.next ?? '',
    goals: p.goals.map((g) => ({ id: g.id, line: g.line, ex: g.test.ex, level: g.test.level, by: g.test.by })),
    blocks: p.blocks.map((b) => ({ days: b.days, focus: b.focus, light: !!b.light,
      parts: b.parts.map((x) => (x.kind === 'song' ? { role: 'song' as const, id: '', level: 1, mins: x.mins, to: x.to } : { role: x.role, id: x.id, level: x.level, mins: x.mins, to: '' })) })),
    lessons: p.lessons, research: [{ id: 'rest', used_for: 'x' }], coach: 'A coach can hear what the app can\'t.',
  };
}

describe('an AI plan goes through the presets\' rules', () => {
  it('a plan shaped like a preset passes, as a draft, under its own id', () => {
    for (const p of [PITCH_TOP, FOUNDATIONS]) {
      const made = toProgram(asAi(p), 'ai-x');
      expect(aiPlanProblems(made)).toEqual([]);
      expect(made).toMatchObject({ id: 'ai-x', draft: true });
      expect(isAiProgram(made.id)).toBe(true);
    }
  });
  it('a plan that breaks the rules does not (it can fail)', () => {
    const bad = asAi(PITCH_TOP);
    const longDay = { ...bad, blocks: bad.blocks.map((b, i) => (i === 0 ? { ...b, parts: b.parts.map((x) => (x.role === 'focus' ? { ...x, mins: 9 } : x)) } : b)) };
    expect(aiPlanProblems(toProgram(longDay, 'ai-x')).join()).toMatch(/minutes/);
    const madeUp = { ...bad, goals: [...bad.goals.slice(0, 2), { ...bad.goals[2], ex: 'superbelt' }] };
    expect(aiPlanProblems(toProgram(madeUp, 'ai-x')).join()).toMatch(/does not exist/);
    expect(aiPlanProblems(toProgram({ ...bad, next: '' }, 'ai-x')).join()).toMatch(/offers no next one/);
    expect(aiPlanProblems(toProgram({ ...bad, goals: bad.goals.slice(0, 2) }, 'ai-x')).join()).toMatch(/not 3 to 5/);
  });
  it('the research it used is kept apart: never part of the program the screens read', () => {
    expect(JSON.stringify(toProgram(asAi(PITCH_TOP), 'ai-x'))).not.toMatch(/research|used_for/);
  });
  it('goal names are kept unique', () => {
    const p = asAi(FOUNDATIONS);
    const same = { ...p, goals: p.goals.map((g) => ({ ...g, id: 'same' })) };
    const ids = toProgram(same, 'ai-x').goals.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('a made plan is found like a preset once added', () => {
    const made = toProgram(asAi(FOUNDATIONS), 'ai-found');
    expect(programById('ai-found')).toBeUndefined();
    addMadeProgram(made);
    expect(programById('ai-found')?.days).toBe(60);
    expect(programById('pitchtop')).toBe(PITCH_TOP);
  });
});

describe('two failed tries: the closest preset', () => {
  it('by the exercises in common', () => {
    expect(closestPreset(toProgram(asAi(PITCH_TOP), 'ai-x')).id).toBe('pitchtop');
    expect(closestPreset(toProgram(asAi(FOUNDATIONS), 'ai-x')).id).toBe('foundations');
    expect(closestPreset(null).id).toBe('pitchtop');
  });
});

describe('the weekly change keeps what was already sung', () => {
  const was = toProgram(asAi(FOUNDATIONS), 'ai-x');
  it('a later block may change', () => {
    const next = { ...was, blocks: was.blocks.map((b, i) => (i === 5 ? { ...b, focus: 'Your gears, gently' } : b)) };
    expect(keepsThePast(was, next, 7)).toEqual([]);
  });
  it('a plan read back from the account, its fields in another order, is still the same', () => {
    const shuffle = (v: unknown): unknown => Array.isArray(v) ? v.map(shuffle) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v as object).reverse().map(([k, x]) => [k, shuffle(x)])) : v;
    expect(keepsThePast(shuffle(was) as Program, was, 7)).toEqual([]);
  });
  it('the block under way, the length and the goals may not', () => {
    const now = { ...was, blocks: was.blocks.map((b, i) => (i === 1 ? { ...b, focus: 'Other' } : b)) };
    expect(keepsThePast(was, now, 7).join()).toMatch(/block 2 was already under way/);
    expect(keepsThePast(was, { ...was, days: 90 as 60 }, 7).join()).toMatch(/90 days/);
    expect(keepsThePast(was, { ...was, goals: was.goals.slice(1) }, 7).join()).toMatch(/goals/);
  });
});
