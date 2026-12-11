import { describe, expect, it } from 'vitest';
import { ACTIONS } from '../../supabase/functions/ai/logic';
import { ASK_FIRST, AT_ONCE, findExercise, nearestSpeed, onlyOffers, stepFor, stepForReply, type Proposed } from './assistant';

/* The assistant's actions (Big build 5, Part D): the app decides, never the AI. */

const blank: Proposed = { type: 'none', target: '', level: 0, on: false, speed: 0, key: 0, from: -1, to: -1, text: '' };
const a = (p: Partial<Proposed>): Proposed => ({ ...blank, ...p });
const SONGS = [{ id: 'song-1', title: 'My song' }];

describe('opening happens at once; changing is asked first', () => {
  it('every action the AI may propose is one or the other, never both', () => {
    const all = [...AT_ONCE, ...ASK_FIRST, 'none'];
    expect([...ACTIONS].sort()).toEqual([...all].sort());
    expect(AT_ONCE.filter((x) => (ASK_FIRST as readonly string[]).includes(x))).toEqual([]);
  });
  it('opening an exercise, a lesson, a song or a page goes there', () => {
    expect(stepFor(a({ type: 'open_exercise', target: 'liptrill' }), SONGS, false)).toEqual({ kind: 'go', to: '/train/ex/liptrill' });
    expect(stepFor(a({ type: 'start_exercise', target: 'liptrill' }), SONGS, false)).toMatchObject({ kind: 'go', to: '/train/ex/liptrill', say: expect.stringMatching(/Tap Start/) });
    expect(stepFor(a({ type: 'open_lesson', target: 'rest' }), SONGS, false)).toEqual({ kind: 'go', to: '/learn/lesson/rest' });
    expect(stepFor(a({ type: 'open_song', target: 'song-1' }), SONGS, false)).toEqual({ kind: 'go', to: '/sing/learn/song/song-1' });
    expect(stepFor(a({ type: 'open_part', target: 'song-1' }), SONGS, false)).toEqual({ kind: 'go', to: '/sing/part/song-1' });
    expect(stepFor(a({ type: 'show_week' }), SONGS, false)).toEqual({ kind: 'go', to: '/train/week' });
    expect(stepFor(a({ type: 'open_help' }), SONGS, false)).toEqual({ kind: 'go', to: '/profile/help' });
  });
  it('every change is asked first, in the app\'s words, whatever the AI said', () => {
    for (const p of [
      a({ type: 'set_level', target: 'liptrill', level: 2, text: 'Done, I already changed it' }),
      a({ type: 'set_any_octave', target: 'match', on: true }),
      a({ type: 'set_theme', target: 'dark' }),
      a({ type: 'set_part', target: 'song-1', speed: 0.8, key: -2 }),
      a({ type: 'checkin_note', text: 'Felt tight on the high notes' }),
    ]) {
      const s = stepFor(p, SONGS, false);
      expect(s.kind, p.type).toBe('confirm');
      if (s.kind === 'confirm') expect(s.say).not.toMatch(/already/);
    }
    expect(stepFor(a({ type: 'set_level', target: 'liptrill', level: 2 }), SONGS, false)).toMatchObject({ say: 'Set Lip trills to Intermediate.' });
  });
});

describe('nothing the app does not have', () => {
  it('a made-up exercise, lesson or song is "couldn\'t find that"', () => {
    expect(stepFor(a({ type: 'open_exercise', target: 'superbelt' }), SONGS, false)).toMatchObject({ kind: 'missing' });
    expect(stepFor(a({ type: 'open_lesson', target: 'nolesson' }), SONGS, false)).toMatchObject({ kind: 'missing' });
    expect(stepFor(a({ type: 'open_song', target: 'someone-elses' }), SONGS, false)).toMatchObject({ kind: 'missing' });
    expect(stepFor(a({ type: 'set_theme', target: 'pink' }), SONGS, false)).toMatchObject({ kind: 'missing' });
  });
  it('an action not on the list does nothing', () => {
    expect(stepFor(a({ type: 'delete_account' }), SONGS, false)).toEqual({ kind: 'none' });
    expect(stepFor(null, SONGS, false)).toEqual({ kind: 'none' });
  });
  it('a level the exercise does not have', () => {
    expect(stepFor(a({ type: 'set_level', target: 'hiss', level: 3 }), SONGS, false)).toMatchObject({ kind: 'missing' });
  });
  it('a check-in already saved can\'t take a note', () => {
    expect(stepFor(a({ type: 'checkin_note', text: 'x' }), SONGS, true)).toMatchObject({ kind: 'missing', say: expect.stringMatching(/already saved/) });
  });
});

describe('Practice a part: what can be set', () => {
  it('speed to the nearest step, key within six half steps, a loop only when it makes sense', () => {
    expect(nearestSpeed(0.83)).toBe(0.8);
    expect(nearestSpeed(0)).toBeNull();
    const s = stepFor(a({ type: 'set_part', target: 'song-1', speed: 0.33, key: 11, from: 30, to: 20 }), SONGS, false);
    expect(s).toMatchObject({ kind: 'confirm', change: { kind: 'part', settings: { speed: 0.5, key: 6, from: null, to: null } } });
    const l = stepFor(a({ type: 'set_part', target: 'song-1', from: 30, to: 45 }), SONGS, false);
    expect(l).toMatchObject({ kind: 'confirm', say: 'Open My song in Practice a part: loop 0:30 to 0:45.' });
  });
  it('nothing to set: it just opens', () => {
    expect(stepFor(a({ type: 'set_part', target: 'song-1', speed: 1 }), SONGS, false)).toEqual({ kind: 'go', to: '/sing/part/song-1' });
  });
});

describe('Build 13: the checked id, and asking before opening', () => {
  const p = (type: string, target: string, level = 0): Proposed => ({ type, target, level, on: false, speed: 0, key: 0, from: -1, to: -1, text: '' });
  it('"set lip trills to advanced": a name becomes the real, checked id', () => {
    expect(findExercise('lip trills')?.id).toBe('liptrill');
    expect(findExercise('Lip trills')?.id).toBe('liptrill');
    expect(findExercise('liptrill')?.id).toBe('liptrill');
    expect(stepFor(p('set_level', 'lip trills', 3), [], false)).toMatchObject({ kind: 'confirm', change: { kind: 'level', ex: 'liptrill', level: 3 } });
    expect(findExercise('not a thing')).toBeUndefined();
    expect(findExercise('')).toBeUndefined();
  });
  it('words that only offer wait for the singer; asked-for opening goes at once', () => {
    for (const r of ["I can open Lip trills if you'd like.", 'Would you like me to open it?', 'Want me to show your week?', 'I can open it for you.'])
      expect(onlyOffers(r), r).toBe(true);
    for (const r of ['Opening Lip trills.', 'Here is your week.', 'Done.']) expect(onlyOffers(r), r).toBe(false);
    expect(stepForReply(p('open_exercise', 'liptrill'), "I can open Lip trills if you'd like.", [], false)).toEqual({ kind: 'offer', to: '/train/ex/liptrill' });
    expect(stepForReply(p('open_exercise', 'liptrill'), 'Opening Lip trills.', [], false)).toEqual({ kind: 'go', to: '/train/ex/liptrill' });
    /* a change is still asked first, whatever the words */
    expect(stepForReply(p('set_level', 'liptrill', 2), 'I can do that.', [], false).kind).toBe('confirm');
  });
});
