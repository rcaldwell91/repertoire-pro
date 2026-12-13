import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addEvent, barOf, harderSetting, mergeEvents, needFor, ownLevel, readXpSettings, XP_DEFAULT, xpFor, xpItem, xpKindOf, xpTable, type XpEvent } from './xp';
import { opensAt } from './levels';

/* XP (Robert, 13 Dec, Build 15, Part 9) */
describe('XP', () => {
  it("the numbers are Robert's", () => {
    expect(XP_DEFAULT).toMatchObject({ warmup: 10, exercise: 20, exerciseBonus: 10, bonusAtPct: 80, lesson: 30, lessonBonus: 10, session: 50, harder: 0.5 });
    expect(XP_DEFAULT.band).toEqual({ beginner: 1, intermediate: 1.5, advanced: 2, expert: 2.5 });
    expect(XP_DEFAULT.need).toEqual({ beginner: 500, intermediate: 1500, advanced: 3000, expert: 5000 });
  });
  it('the numbers file beside the app holds the same numbers', () => {
    const file = JSON.parse(readFileSync(new URL('../../public/xp.json', import.meta.url), 'utf8'));
    expect(readXpSettings(file)).toEqual(XP_DEFAULT);
  });
  it('a broken numbers file changes nothing', () => {
    expect(readXpSettings(null)).toBeNull();
    expect(readXpSettings({ ...XP_DEFAULT, warmup: 'ten' })).toBeNull();
    expect(readXpSettings({ ...XP_DEFAULT, need: { beginner: 500 } })).toBeNull();
    expect(readXpSettings({ ...XP_DEFAULT, need: { ...XP_DEFAULT.need, expert: 0 } })).toBeNull();
    expect(readXpSettings({ ...XP_DEFAULT, warmup: 25 })?.warmup).toBe(25);
  });
  it('a warm-up is 10, an exercise 20, and a take at 80% or better adds 10', () => {
    expect(xpKindOf('posture')).toBe('warmup');
    expect(xpKindOf('hiss')).toBe('exercise');
    expect(xpFor({ kind: 'warmup', id: 'posture', difficulty: 1, pct: null })).toBe(10);
    expect(xpFor({ kind: 'exercise', id: 'sustain', difficulty: 1, pct: 79 })).toBe(20);
    expect(xpFor({ kind: 'exercise', id: 'sustain', difficulty: 1, pct: 80 })).toBe(30);
    expect(xpFor({ kind: 'exercise', id: 'sustain', difficulty: 1, pct: null })).toBe(20);
  });
  it('a lesson is 30, and passing its quick check adds 10', () => {
    expect(xpFor({ kind: 'lesson', id: 'howsound', passed: false })).toBe(30);
    expect(xpFor({ kind: 'lesson', id: 'howsound', passed: true })).toBe(40);
  });
  it("finishing Today's session is 50", () => {
    expect(xpFor({ kind: 'session' })).toBe(50);
    expect(xpItem({ kind: 'session' })).toBe('session');
  });
  it("the item's own level multiplies it, bonus included", () => {
    /* noo opens at level 5 (Intermediate), nay at 10 (Advanced), vibrato at 16 (Expert) */
    expect(opensAt('noo', 1)).toBe(5);
    expect(ownLevel({ kind: 'exercise', id: 'noo', difficulty: 1, pct: null })).toBe(5);
    expect(xpFor({ kind: 'exercise', id: 'noo', difficulty: 1, pct: 50 })).toBe(30);
    expect(xpFor({ kind: 'exercise', id: 'noo', difficulty: 1, pct: 90 })).toBe(45);
    expect(xpFor({ kind: 'exercise', id: 'nay', difficulty: 1, pct: 90 })).toBe(60);
    expect(xpFor({ kind: 'exercise', id: 'vibrato', difficulty: 1, pct: null })).toBe(50);
    /* a lesson at level 5 (registers) */
    expect(xpFor({ kind: 'lesson', id: 'registers', passed: true })).toBe(60);
    /* a warm-up at level 5 (straw) */
    expect(xpFor({ kind: 'warmup', id: 'straw', difficulty: 1, pct: null })).toBe(15);
  });
  it('a harder setting adds half, bonus included, and the level stays the item own', () => {
    const easy = { kind: 'exercise', id: 'mum', difficulty: 1, pct: 90 } as const;
    const hard = { kind: 'exercise', id: 'mum', difficulty: 2, pct: 90 } as const;
    expect(harderSetting(easy)).toBe(false);
    expect(harderSetting(hard)).toBe(true);
    expect(ownLevel(hard)).toBe(ownLevel(easy));
    expect(xpFor(easy)).toBe(30);
    expect(xpFor(hard)).toBe(45);
    expect(xpFor({ ...hard, pct: 10 })).toBe(30);
  });
  it('each level needs its band amount; the top level needs none', () => {
    expect([1, 4, 5, 8, 9, 12, 13, 15].map((n) => needFor(n))).toEqual([500, 500, 1500, 1500, 3000, 3000, 5000, 5000]);
    expect(needFor(16)).toBeNull();
  });
  const ev = (day: string, item: string, xp: number, at = day + 'T10:00:00.000Z'): XpEvent => ({ day, item, xp, at });
  it('each item counts once a day: a second go counts only if better, as the better one', () => {
    const one = addEvent([], ev('2026-12-13', 'ex:mum', 20));
    expect(one.changed).toBe(true);
    const same = addEvent(one.list, ev('2026-12-13', 'ex:mum', 20, '2026-12-13T11:00:00.000Z'));
    expect(same.changed).toBe(false);
    expect(same.list).toHaveLength(1);
    const better = addEvent(one.list, ev('2026-12-13', 'ex:mum', 30, '2026-12-13T12:00:00.000Z'));
    expect(better.changed).toBe(true);
    expect(better.list).toEqual([ev('2026-12-13', 'ex:mum', 30)]);
    const next = addEvent(better.list, ev('2026-12-14', 'ex:mum', 20));
    expect(next.list).toHaveLength(2);
    expect(addEvent(better.list, ev('2026-12-13', 'ex:gee', 20)).list).toHaveLength(2);
  });
  it('two phones join: each item once a day, the better go', () => {
    const a = [ev('2026-12-13', 'ex:mum', 20, '2026-12-13T09:00:00.000Z'), ev('2026-12-13', 'session', 50)];
    const b = [ev('2026-12-13', 'ex:mum', 30, '2026-12-13T12:00:00.000Z'), ev('2026-12-12', 'ex:mum', 20)];
    const m = mergeEvents(a, b);
    expect(m).toHaveLength(3);
    expect(m.find((e) => e.day === '2026-12-13' && e.item === 'ex:mum')).toEqual(ev('2026-12-13', 'ex:mum', 30, '2026-12-13T09:00:00.000Z'));
    expect(mergeEvents(m, m)).toHaveLength(3);
  });
  it('the bar: what was earned since the level began, up to what it needs', () => {
    const list = [ev('2026-12-10', 'ex:mum', 200), ev('2026-12-11', 'ex:mum', 200), ev('2026-12-12', 'ex:mum', 150)];
    expect(barOf(list, null, 1)).toEqual({ have: 500, need: 500, full: true, share: 1 });
    expect(barOf(list.slice(0, 2), null, 1)).toEqual({ have: 400, need: 500, full: false, share: 0.8 });
    /* a level reached on the 11th at noon: only what came after counts */
    expect(barOf(list, '2026-12-11T12:00:00.000Z', 2)).toEqual({ have: 150, need: 500, full: false, share: 0.3 });
    expect(barOf(list, null, 5).need).toBe(1500);
    expect(barOf(list, null, 16)).toEqual({ have: 550, need: null, full: false, share: 0 });
    expect(barOf([], null, 1)).toEqual({ have: 0, need: 500, full: false, share: 0 });
  });
  it('"How XP works" lists the numbers in use', () => {
    const t = xpTable({ ...XP_DEFAULT, warmup: 25 });
    expect(t.earn.map((e) => [e.what, e.xp])).toEqual([['warmup', 25], ['exercise', 20], ['exerciseBonus', 10], ['lesson', 30], ['lessonBonus', 10], ['session', 50]]);
    expect(t.bands.map((b) => [b.band, b.times, b.need, b.levels.join(',')])).toEqual([['beginner', 1, 500, '1,2,3,4'], ['intermediate', 1.5, 1500, '5,6,7,8'], ['advanced', 2, 3000, '9,10,11,12'], ['expert', 2.5, 5000, '13,14,15,16']]);
    expect(t.harderPct).toBe(50);
    expect(t.bonusAtPct).toBe(80);
  });
});
