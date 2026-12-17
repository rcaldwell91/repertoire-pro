import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { EXERCISES } from './exercises';

/* Build 15, Part 2 (Robert, 13 Dec): names and words. */
const words = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v);
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => words(x, out));
  return out;
};
const ALL = words(copy);
const name = (id: string) => (copy.ex as Record<string, { name: string }>)[id].name;

describe('names and words (Build 15, Part 2)', () => {
  it('the app\'s AI is Canta: the bubble reads "Ask Canta", what it built says "Built by Canta"', () => {
    expect(copy.ai.open).toBe('Ask Canta');
    expect(copy.ai.title).toBe('Ask Canta');
    expect(copy.ai.madeTag).toBe('Built by Canta');
    expect(ALL.filter((s) => /ask the app|the app's AI answers|made by AI/i.test(s))).toEqual([]);
    /* anything Canta says to a singer is still marked as an AI's */
    expect(copy.ai.tag).toMatch(/Canta/);
    expect(copy.ai.tag).toMatch(/AI/);
  });
  it('"Coach me" is "Today\'s session", and "level check" is "Level-up test", everywhere a singer reads', () => {
    expect(ALL.filter((s) => /\bcoach me\b/i.test(s))).toEqual([]);
    expect(ALL.filter((s) => /level check/i.test(s))).toEqual([]);
    expect(copy.coachMe.title).toBe("Today's session");
    expect(copy.xp.take).toBe('Take your Level-up test');
  });
  it('"coach" in the app\'s words only ever means a real person', () => {
    /* each line that says coach, read: a person who teaches (sending a take, your coaches, "not a coach", and Your
       coaches' own words: "Coaching you since", "wants to coach you", "That coach is not here."; and Settings' "Preview
       the coach side", the side a real coach sees, Build 16 Part 8) */
    const said = ALL.filter((s) => /coach/i.test(s));
    expect(said.filter((s) => !/a coach|your coach|coaches|^Coach$|^Coaching you since|wants to coach you|^That coach is not here|^Preview the coach side$/i.test(s))).toEqual([]);
  });
  it("the renamed exercises, in Robert's words; every other name kept", () => {
    expect([name('rangecheck'), name('harm3'), name('harm5'), name('gee'), name('hum'), name('tensioncheck'), name('restnote'), name('matchtone')])
      .toEqual(['Find your range', 'Harmony: thirds', 'Harmony: fifths', 'Gee', 'Humming', 'Tension check', 'Resting note', 'Lose the wobble']);
    expect(EXERCISES).toHaveLength(65);
    expect(new Set(EXERCISES.map((e) => name(e.id))).size).toBe(65);
  });
  it('an exercise sung with the tongue out says so in its name', () => {
    /* the ones whose steps have the tongue out past the lip, by their own words */
    const out = EXERCISES.filter((e) => /tongue out|stick your tongue|tongue past|hold your tongue/i.test(JSON.stringify((copy.ex as Record<string, unknown>)[e.id])));
    expect(out.length).toBeGreaterThanOrEqual(3);
    for (const e of out) expect(name(e.id), e.id).toMatch(/tongue-out/i);
  });
  it('each exercise keeps its plain one-line description under its name', () => {
    for (const e of EXERCISES) expect(((copy.ex as Record<string, { goal: string }>)[e.id].goal ?? '').length, e.id).toBeGreaterThan(5);
  });
  it('what Canta is told: its name, that it is the in-app assistant, and never to call itself a coach', () => {
    const rules = readFileSync(new URL('../../supabase/functions/ai/prompts.ts', import.meta.url), 'utf8');
    const know = readFileSync(new URL('../../supabase/functions/ai/knowledge.ts', import.meta.url), 'utf8');
    expect(rules).toMatch(/You are Canta, the AI assistant inside Repertoire/);
    expect(rules).toMatch(/Never call yourself a coach/);
    expect(know).toMatch(/Your name is Canta/);
    expect(know).toMatch(/Today\\?'s session/);
    expect(know).toMatch(/Level-up test/);
    expect(know).toMatch(/1 Breath support \(steady air, loose body\)/);
    expect(know).toMatch(/16 Vibrato \(a natural, even vibrato\)/);
    expect(know).not.toMatch(/Coach me is one guided session/);
  });
});

describe('what Canta knows has no unfilled blanks (Build 19, Part 7)', () => {
  it('no {n}, {all} or any other {name} from the app\'s lines reaches Canta', () => {
    const know = readFileSync(new URL('../../supabase/functions/ai/knowledge.ts', import.meta.url), 'utf8');
    expect(know.match(/\{[a-zA-Z]+\}/g) ?? []).toEqual([]);
  });
});
