import { describe, expect, it } from 'vitest';
import { BINS, binOf } from './bins';
import { copy } from './copy';
import { EXERCISES } from './exercises';

/* Robert's list (Big build 6, Part 7), by his names, word for word */
const ROBERT: Record<string, Record<string, string[]>> = {
  'Warm-ups': { 'Warm-ups': ['Posture check', 'Neck and shoulder release', '"Ah" tension check', 'Find your resting note', 'Lip trills', 'Buzzing', 'Raspberry slide',
    'Tongue trill', 'Straw phonation', 'Cheek puffs', 'Chew and hum', 'Humming M N NG', 'Tongue-forward hum', 'Sirens'] },
  Foundations: { Breath: ['Steady hiss', 'Farinelli breath', 'Breath pulses', 'Sustained note', 'Vocal Function Exercises'], 'Clean starts': ['Mum', 'Gee or Kee', 'Staccato'],
    Registers: ['Noo', 'Wah', 'Descending five-tone', 'Goo', 'Guh'], Pitch: ['Match the note', 'Hold the note', 'Three-note steps'], Ear: ['Sing the interval', 'Match the tone'],
    Tone: ['Mee', 'Tongue-out singing', 'Yawn-sigh'], Vowels: ['Five vowels'],
    Words: ['Loo', 'Slack-jaw La-Ga', 'Blah', 'Red leather', 'Unique New York', 'Peter Piper', 'Lips and tongue', 'Consonant pops', 'Tip of the tongue'], Range: ['Range check'] },
  Skills: { 'Runs and riffs': ['Three-note run', 'Five-note run', 'Five-note minor run', 'Pentatonic run', 'Chromatic run', 'Three-note turns', 'Nine-tone scale', 'Note bends'],
    'Range extension': ['Octave leaps', 'Bwoop', 'Octave repeat', 'Octave-and-a-half arpeggio'], Dynamics: ['Messa di voce', 'Tongue-out with a crescendo'],
    'Mix and safe belting': ['Bratty Nay'], 'Twang and brightness': ['Tongue-out bright "a"'], Vibrato: ['Vibrato'] },
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/* Robert's renames of 13 Dec (Build 15): his 6 Dec list above is by the names of that day */
const RENAMED: Record<string, string> = { 'Range check': 'Find your range', '"Ah" tension check': 'Tension check', 'Find your resting note': 'Resting note',
  'Humming M N NG': 'Humming', 'Gee or Kee': 'Gee', 'Match the tone': 'Lose the wobble' };
const name = (id: string) => (copy.ex as Record<string, { name: string }>)[id].name;

describe('bins and sub-groups (Big build 6, Part 7)', () => {
  it('every exercise in the app has exactly one, 14 + 32 + 19 = 65 (Big build 8: two harmony drafts)', () => {
    expect(EXERCISES).toHaveLength(65);
    for (const e of EXERCISES) expect(binOf(e.id), e.id).toBeDefined();
    expect(Object.keys(BINS)).toHaveLength(65);
    const count = (b: string) => Object.values(BINS).filter((x) => x.bin === b).length;
    expect([count('Warm-ups'), count('Foundations'), count('Skills')]).toEqual([14, 32, 19]);
  });
  it("each tag is Robert's, by his name (six of them since renamed, 13 Dec): all word for word", () => {
    const loose: string[] = [];
    for (const [bin, subs] of Object.entries(ROBERT)) {
      for (const [sub, names] of Object.entries(subs)) {
        for (const n of names) {
          const now = RENAMED[n] ?? n;
          const hit = EXERCISES.filter((e) => name(e.id) === now);
          const e = hit.length === 1 ? hit[0] : EXERCISES.find((x) => norm(name(x.id)) === norm(now));
          expect(e, n).toBeDefined();
          if (hit.length !== 1) loose.push(n);
          expect(binOf(e!.id), n).toEqual({ bin, sub });
        }
      }
    }
    expect(loose).toEqual([]);
  });
});
