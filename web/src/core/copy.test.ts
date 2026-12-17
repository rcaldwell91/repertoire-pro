import { describe, expect, it } from 'vitest';
import { allCopy, copy } from './copy';

/* RULEBOOK 2.4, the copy-lint: no "acapella" or "a cappella", no jargon
   ("stem", "separator", "latency", "f0"), and no instruction line over eight
   words. Every string in core/copy is held to the eight-word cap, except
   the old app's explanations under copy.about (Robert, 24 Oct: "More about
   this"), which are prose: their words are checked, not their length. */
export const BANNED = ['acapella', 'a cappella', 'stem', 'stems', 'separator', 'latency', 'f0'];
export const MAX_WORDS = 8;
/** an exercise's How line: one plain sentence, up to 14 words (Robert, 25 Oct);
    its plain one-line description and "You'll need" the same, since the 3 Nov
    spec's descriptions run past eight words ("Sing with your tongue out so
    its root can't pull on your voice.") */
export const MAX_HOW_WORDS = 14;
/** lines Robert gave word for word, held to the 14 words of an exercise's own lines:
    the one sentence of his Find your resting note result over eight (16 Nov), and Canta's read on the coach side */
export const HIS_WORDS = ['copy.train.restNone.0',
  /* Canta's read on the coach side, in Robert's own example words (Build 16, Part 8: "Scores are up: 79% this week, 72% last week") */
  'copy.coachSide.readUp', 'copy.coachSide.readDown'];
/** a line Robert wrote out in full, word for word, that runs past 14: free of the cap only while it is exactly his words
    (Build 17, 15 Dec: the Stop working together confirm) */
export const HIS_EXACT: Record<string, string> = {
  'copy.coaches.stopLine': 'They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime.',
  /* Build 18, Part 1 (15 Dec): the step line and the stopped line, in Robert's words ("Step N of M · [kind] · about N min",
     "N of M steps done. Your takes are saved.") */
  'copy.step.meta': 'Step {n} of {all} · {kind} · about {m} min',
  /* Build 19, Part 1 (16 Dec): only steps sung count as done; skips said apart; the takes line only when a take was kept;
     no mic, one line */
  'copy.step.soFarSkips': '{n} done, {k} skipped, of {all}.',
  'copy.step.takesSaved': 'Your takes are saved.',
  'copy.step.doneNoScore': 'Done, not scored: no microphone.',
  /* Build 18, Part 2, item 7 (15 Dec): under Build my plan while it can't run */
  'copy.perform.needs': 'Pick a date and add a song to build your plan.',
};
export const isHow = (at: string) => /^copy\.ex\.\w+\.(how|goal|need)$/.test(at) || HIS_WORDS.includes(at);

export function problems(lines: Array<{ at: string; text: string; prose?: boolean }>): string[] {
  const out: string[] = [];
  for (const { at, text, prose } of lines) {
    const low = text.toLowerCase();
    for (const w of BANNED) {
      if (new RegExp('(^|[^a-z0-9])' + w.replace(' ', '\\s+') + '([^a-z0-9]|$)').test(low)) out.push(`${at}: "${w}" in "${text}"`);
    }
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const cap = isHow(at) ? MAX_HOW_WORDS : MAX_WORDS;
    if (words > cap && !prose && HIS_EXACT[at] !== text) out.push(`${at}: ${words} words, "${text}"`);
  }
  return out;
}

describe('copy-lint', () => {
  it('every line in core/copy is plain and short', () => {
    expect(problems(allCopy())).toEqual([]);
  });

  it('catches each banned word and a long line (it can fail)', () => {
    const bad = [
      { at: 'a', text: 'Sing the acapella' },
      { at: 'b', text: 'A Cappella mode' },
      { at: 'c', text: 'Mute the stem' },
      { at: 'd', text: 'The separator is busy' },
      { at: 'e', text: 'Latency is high' },
      { at: 'f', text: 'Your f0 is 220' },
      { at: 'g', text: 'one two three four five six seven eight nine' },
    ];
    expect(problems(bad).length).toBe(bad.length);
  });

  it('holds prose to the banned words, not to the eight-word cap (it can fail)', () => {
    const long = 'one two three four five six seven eight nine';
    expect(problems([{ at: 'copy.about.x.why', text: long, prose: true }])).toEqual([]);
    expect(problems([{ at: 'copy.about.x.why', text: long + ' latency', prose: true }])).toHaveLength(1);
    expect(problems([{ at: 'copy.train.x', text: long, prose: false }])).toHaveLength(1);
  });

  it('only Robert\'s own words run past eight outside an exercise\'s own lines: his Find your resting note result (16 Nov) and Canta\'s read on the coach side (14 Dec)', () => {
    expect(HIS_WORDS).toEqual(['copy.train.restNone.0', 'copy.coachSide.readUp', 'copy.coachSide.readDown']);
    expect(copy.train.restNone[0]).toBe("That slide didn't come to rest on a note.");
  });

  it("Robert's full lines are free of the cap only as he wrote them (it can fail)", () => {
    expect(problems([{ at: 'copy.coaches.stopLine', text: HIS_EXACT['copy.coaches.stopLine'] }])).toEqual([]);
    expect(problems([{ at: 'copy.coaches.stopLine', text: HIS_EXACT['copy.coaches.stopLine'] + ' Really.' }])).toHaveLength(1);
    expect(Object.keys(HIS_EXACT)).toEqual(['copy.coaches.stopLine', 'copy.step.meta', 'copy.step.soFarSkips', 'copy.step.takesSaved', 'copy.step.doneNoScore', 'copy.perform.needs']);
    expect(copy.step.soFarSkips).toBe(HIS_EXACT['copy.step.soFarSkips']);
    expect(copy.step.takesSaved).toBe(HIS_EXACT['copy.step.takesSaved']);
    expect(copy.step.doneNoScore).toBe(HIS_EXACT['copy.step.doneNoScore']);
  });

  it('a How line may run to 14 words, and no further (it can fail)', () => {
    const w = (n: number) => Array.from({ length: n }, (_, i) => 'w' + i).join(' ');
    expect(problems([{ at: 'copy.ex.mum.how', text: w(14) }])).toEqual([]);
    expect(problems([{ at: 'copy.ex.mum.how', text: w(15) }])).toHaveLength(1);
    expect(problems([{ at: 'copy.ex.mum.goal', text: w(15) }])).toHaveLength(1);
    expect(problems([{ at: 'copy.ex.mum.cue', text: w(9) }])).toHaveLength(1);
    expect(problems([{ at: 'copy.train.how', text: w(9) }])).toHaveLength(1);
  });

  it('only the explanations under copy.about are prose', () => {
    const prose = allCopy().filter((l) => l.prose);
    expect(prose.length).toBeGreaterThan(50);
    /* and the How of an exercise with numbered steps, which is its first step (Robert, 3 Nov) */
    expect(prose.every((l) => l.at.startsWith('copy.about.') || l.at.startsWith('copy.stepLines.') || (/^copy\.ex\.(\w+)\.how$/.test(l.at) &&
      'steps' in (copy.about as Record<string, object>)[l.at.split('.')[2]]))).toBe(true);
    /* Robert's 4 Nov review: every exercise has its steps, doing it right, watch out and why */
    expect(Object.keys(copy.about).sort()).toEqual(Object.keys(copy.ex).sort());
    for (const [id, a] of Object.entries(copy.about) as Array<[string, Record<string, unknown>]>) {
      expect(['steps', 'right', 'why', 'watch'].filter((f) => !a[f]), id).toEqual([]);
    }
  });

  it('does not flag ordinary words that merely contain a banned one', () => {
    expect(problems([{ at: 'x', text: 'Your system stemmed from here' }])).toEqual([]);
  });

  it('says "practice" the American way on screen, everywhere (Robert, 3 Dec)', () => {
    expect(allCopy().filter((l) => /practis/i.test(l.text)).map((l) => l.at + ': ' + l.text)).toEqual([]);
  });

  it('has a name for every tab', () => {
    /* four tabs (Robert, 13 Dec, Build 15); the profile and Library are pages, each with its name */
    expect(Object.keys(copy.tabs)).toEqual(['home', 'train', 'learn', 'sing']);
    expect(copy.pages).toEqual({ profile: 'Profile', library: 'Library' });
  });
});

/* Robert, 25 Oct: the pattern card already shows the notes and the
   syllable, so How says what to do with the body, breath or mouth, in one
   plain sentence: never which sound, never how many notes. */
const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'twice', 'octave', 'notes'];
export function howProblems(ex: Record<string, { syl: string; syls?: readonly string[]; how: string }>,
  /** exercises with numbered steps: the 3 Nov spec replaces the 25 Oct How rule for steps */
  withSteps: readonly string[] = []): string[] {
  const out: string[] = [];
  for (const [id, e] of Object.entries(ex)) {
    if (withSteps.includes(id)) continue;
    const words = e.how.trim().split(/\s+/).filter(Boolean);
    if (words.length > MAX_HOW_WORDS) out.push(`${id}: ${words.length} words`);
    if ((e.how.match(/[.!?]/g) ?? []).length > 1) out.push(`${id}: more than one sentence`);
    const low = ' ' + e.how.toLowerCase().replace(/[^a-z0-9&' ]+/g, ' ') + ' ';
    /* the one syllable named, or two of a phrase's syllables in a row ("red leather");
       a phrase's single syllables may be everyday words ("and") */
    const bare = e.syl.toLowerCase().replace(/[^a-z]/g, '');
    if (bare.length >= 2 && low.includes(' ' + bare + ' ')) out.push(`${id}: names its sound "${e.syl}"`);
    const syls = (e.syls ?? []).map((x) => x.toLowerCase().replace(/[^a-z]/g, ''));
    for (let i = 0; i + 1 < syls.length; i++) {
      if (low.includes(' ' + syls[i] + ' ' + syls[i + 1] + ' ') || low.includes(' ' + syls[i] + syls[i + 1] + ' ')) out.push(`${id}: names its sound "${syls[i]} ${syls[i + 1]}"`);
    }
    if (/\d/.test(e.how)) out.push(`${id}: a number`);
    for (const n of NUMBERS) if (low.includes(' ' + n + ' ')) out.push(`${id}: counts notes ("${n}")`);
  }
  return out;
}

describe('How lines (Robert, 25 Oct)', () => {
  it('say what to do with the body, breath or mouth, never the sound or how many notes', () => {
    const withSteps = Object.entries(copy.about).filter(([, a]) => 'steps' in a).map(([id]) => id);
    /* every exercise has numbered steps now (Robert, 4 Nov): the 3 Nov spec's rule for steps holds them */
    expect(withSteps.sort()).toEqual(Object.keys(copy.ex).sort());
    expect(howProblems(copy.ex as Record<string, { syl: string; syls?: readonly string[]; how: string }>, withSteps)).toEqual([]);
    /* and the rule still bites where there are no steps (it can fail) */
    expect(howProblems({ zz: { syl: 'mee', how: 'Sing mee on five notes.' } }, withSteps).length).toBeGreaterThan(0);
  });

  it('catches a sound named, a count, two sentences and a long line (it can fail)', () => {
    expect(howProblems({
      a: { syl: 'mum', how: 'Sing mum and keep the lips buzzing.' },
      b: { syl: 'ah', how: 'Up five notes and back.' },
      c: { syl: 'oo', how: 'Round the lips. Keep it light.' },
      d: { syl: 'ee', how: 'w w w w w w w w w w w w w w w' },
      e: { syl: 'xx', syls: ['la', 'ta'], how: 'Flick the tongue on la ta.' },
    }).length).toBe(6);
  });
});

/* Robert, 27 and 28 Oct: no singer jargon a beginner wouldn't know. The
   proper name is the title (Vocal Function Exercises, Messa di voce); where
   it is jargon, a plain name sits as a small line under it (Long soft
   notes). The title is exempt; the plain name, Goal and How are not. */
export const JARGON = ['break', 'phonation', 'staccato', 'legato', 'crescendo', 'messa di voce', 'vocal function', 'farinelli', 'narrow vowel',
  'engaged', 'the line', 'five-tone', 'nine-tone', 'register', 'passaggio', 'glottis', 'glottal', 'larynx', 'vocal folds', 'cords', 'belt',
  'twang', 'resonance', 'onset', 'support', 'diaphragm', 'falsetto', 'head voice', 'chest voice', 'mix', 'pentatonic', 'chromatic', 'arpeggio'];
export function jargonProblems(ex: Record<string, { name: string; plain?: string; goal: string; how: string; need?: string; cue?: string }>,
  /* the numbered steps (Robert, 3 Nov): held to the jargon list too, though not to a length */
  steps: Record<string, { steps?: readonly string[] }> = {}): string[] {
  const out: string[] = [];
  for (const [id, e] of Object.entries(ex)) {
    const fields: Array<[string, string]> = [['goal', e.goal], ['how', e.how]];
    if (e.need) fields.push(['need', e.need]);
    if (e.cue) fields.push(['cue', e.cue]);
    (steps[id]?.steps ?? []).forEach((t, i) => fields.push(['step' + (i + 1), t]));
    /* the title may be the proper name; what a beginner reads to know it is plain */
    fields.unshift(['plain', e.plain ?? e.name]);
    for (const [field, text] of fields) {
      const low = ' ' + text.toLowerCase().replace(/[^a-z\- ]+/g, ' ') + ' ';
      for (const w of JARGON) if (low.includes(' ' + w + ' ')) out.push(`${id}.${field}: "${w}"`);
    }
  }
  return out;
}

describe('plain words (Robert, 27 and 28 Oct)', () => {
  it('no singer jargon in a plain name, goal or How; a jargon title has a plain name under it', () => {
    expect(jargonProblems(copy.ex as Record<string, { name: string; plain?: string; goal: string; how: string }>,
      copy.about as Record<string, { steps?: readonly string[] }>)).toEqual([]);
  });

  it('catches a word a beginner would not know, and a jargon title with no plain name (it can fail)', () => {
    expect(jargonProblems({
      a: { name: 'Messa di voce', goal: 'A legato scale.', how: 'Slide through your break.' },
      b: { name: 'Messa di voce', plain: 'Soft, loud, soft', goal: 'In, hold, out.', how: 'Keep the ribs wide.' },
    })).toEqual(['a.plain: "messa di voce"', 'a.goal: "legato"', 'a.how: "break"']);
    /* the steps and You'll need are held to it too; Why it helps is not (it can fail) */
    expect(jargonProblems({ c: { name: 'C', goal: 'Easy.', how: 'Easy.', need: 'A falsetto.' } },
      { c: { steps: ['Breathe.', 'Find your head voice.'] } })).toEqual(['c.need: "falsetto"', 'c.step2: "head voice"']);
  });

  it('the proper names are the titles again, the plain names under them', () => {
    const want: Record<string, [string, string]> = {
      vfe: ['Vocal Function Exercises', 'Long soft notes'], messa: ['Messa di voce', 'Soft, loud, soft'], penta: ['Pentatonic run', 'Skipping run'],
      chrom: ['Chromatic run', 'Half-step run'], arp19: ['Octave-and-a-half arpeggio', 'Big climb'], staccato: ['Staccato', 'Short bouncy notes'],
      farinelli: ['Farinelli breath', 'Breath counts'], ninetone: ['Nine-tone scale', 'Nine-note scale'], straw: ['Straw phonation', 'Straw singing'],
      tonguecresc: ['Tongue-out with a crescendo', 'Tongue out, getting louder'], descend: ['Descending five-tone', 'Five notes down'],
      turns: ['Three-note turns', 'Little turns'],
    };
    for (const [id, [name, plain]] of Object.entries(want)) {
      const e = copy.ex[id as keyof typeof copy.ex] as { name: string; plain?: string };
      expect([e.name, e.plain], id).toEqual([name, plain]);
    }
  });

  it('no "Also called" lines: the proper name is on the page itself', () => {
    expect('alsoCalled' in copy.train).toBe(false);
    for (const [id, a] of Object.entries(copy.about)) expect('aka' in a, id).toBe(false);
  });
});
