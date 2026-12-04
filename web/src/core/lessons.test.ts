import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { AREAS, LESSONS, NEVER_CLAIM, NEVER_PROMISE, NOT_CARRIED, lessonsIn, type Lesson } from './lessons';

/* Robert, 3 Dec, Part C: the Learn tab's lessons. The copy-lint's banned words (copy.test.ts) */
const BANNED = ['acapella', 'a cappella', 'stem', 'stems', 'separator', 'latency', 'f0'];
const text = (l: Lesson) => [l.title, l.line, l.coach ?? '', ...l.blocks.flatMap((b) => (b.k === 'example' ? b.t : [b.t])),
  ...(l.check ?? []).flatMap((q) => [q.q, ...q.options, q.why])];
const readWords = (l: Lesson) => l.blocks.flatMap((b) => (b.k === 'example' ? b.t : [b.t])).join(' ').split(/\s+/).filter(Boolean).length;

/** the lessons Robert listed, in his order, each area's first */
const LISTED: Record<string, string[]> = {
  ear: ['High or low', 'Echo a note', 'Sharp, flat or on', 'Echo a short phrase', 'Jumps inside a key', '1-3-5-8', 'Major or minor', 'Spot the wrong note'],
  theory: ['Note names', 'Half steps and whole steps', 'The major scale', 'Numbers 1 to 7', 'What "this song is in C" means', 'Counting in and bars',
    'Parts of a song', '"Sing the third"', 'Choosing a key that fits your voice', 'Moving a key'],
  voice: ['How your voice makes sound', 'Chest voice and head voice', 'Why notes crack', 'Breath: what "support" really means', 'How a note starts',
    'Why vowels change on high notes', 'Tone', 'Vibrato', 'Your range versus where your voice is comfortable', 'Things you\'ll hear that aren\'t true'],
  care: ['Why warm up', 'Rest and recovery', 'How much is too much', 'Signs to stop for today', 'When to see a doctor', 'Water and everyday habits',
    'Singing with a cold', 'Cooling down'],
  mind: ['Why your recorded voice sounds strange', 'Why progress feels slow', 'Building the habit', 'A when-and-where plan',
    'Nerves before singing in front of people', 'Being heard at home'], /* 'Judging yourself' dropped (Robert, 4 Dec): folded into Sharp, flat or on and Working with a coach */
  practice: ['How to practice so it sticks', 'How to learn a song', 'Picking a song that fits your voice', 'From exercise to song',
    'Getting ready for a performance', 'Using a mic and hearing yourself', 'Working with a coach'],
};

describe('the Learn tab (Robert, 3 Dec)', () => {
  it('has six areas, in his order', () => {
    expect(AREAS.map((a) => a.name)).toEqual(['Ear', 'Music theory', 'Your voice', 'Voice care', 'The mind', 'Practicing and performing']);
  });

  it('has every lesson he listed, in his order, first in its area', () => {
    for (const [area, titles] of Object.entries(LISTED)) {
      expect(lessonsIn(area as Lesson['area']).slice(0, titles.length).map((l) => l.title), area).toEqual(titles);
    }
  });

  it('each lesson is a short read with a worked example before any question', () => {
    for (const l of LESSONS) {
      expect(l.blocks.some((b) => b.k === 'example'), l.id).toBe(true);
      expect(readWords(l), l.id).toBeLessThanOrEqual(360);
      expect(readWords(l), l.id).toBeGreaterThanOrEqual(35);
    }
  });

  it('each lesson ends in a check: a tap check, a played one, or a sung one; only Counting in and bars is explain only', () => {
    expect(LESSONS.filter((l) => !l.scored).map((l) => l.title)).toEqual(['Counting in and bars']);
    for (const l of LESSONS.filter((x) => x.scored)) {
      expect(!!(l.check?.length || l.listen || l.sung), l.id).toBe(true);
      for (const q of l.check ?? []) {
        expect(q.options.length, l.id + ': ' + q.q).toBeGreaterThanOrEqual(2);
        expect(q.options.length, l.id + ': ' + q.q).toBeLessThanOrEqual(4);
        expect(q.answer >= 0 && q.answer < q.options.length, l.id + ': ' + q.q).toBe(true);
        expect(q.why.length, l.id).toBeGreaterThan(5);
        expect(new Set(q.options).size, l.id + ': ' + q.q).toBe(q.options.length);
      }
    }
  });

  it('an ear lesson with an engine in the app ends with it, sung and scored by pitch', () => {
    expect(Object.fromEntries(LESSONS.filter((l) => l.sung).map((l) => [l.id, l.sung]))).toEqual({ echo: 'match', jumps: 'interval', onethreefive: 'interval' });
    for (const l of LESSONS.filter((x) => x.sung)) expect(l.area).toBe('ear');
  });

  it('every "try it" opens something that exists', () => {
    const special = ['free', 'routine:daily', 'routine:quiet', 'song:line', 'song:part'];
    for (const l of LESSONS) for (const id of l.tryEx ?? []) expect(special.includes(id) || id in copy.ex, l.id + ': ' + id).toBe(true);
  });

  it('never repeats the seven claims, except to say they are not true, in Things you\'ll hear', () => {
    for (const l of LESSONS) {
      for (const line of text(l)) {
        if (!NEVER_CLAIM.some((r) => r.test(line))) continue;
        const myth = l.id === 'myths' && (/^You may hear "/.test(line) && /\*\*Not (true|shown)/.test(line));
        const wrongOption = l.id === 'myths' && (l.check ?? []).some((q) => q.options.indexOf(line) >= 0 && q.options.indexOf(line) !== q.answer);
        expect(myth || wrongOption, l.id + ': ' + line).toBe(true);
      }
    }
    /* all seven are named there */
    const myths = LESSONS.find((l) => l.id === 'myths')!;
    for (const r of NEVER_CLAIM) expect(text(myths).some((t) => r.test(t)), String(r)).toBe(true);
  });

  it('never promises better singing or perfect pitch, and no banned words', () => {
    for (const l of LESSONS) {
      for (const line of text(l)) {
        for (const r of NEVER_PROMISE) expect(r.test(line), l.id + ': ' + line).toBe(false);
        for (const w of BANNED) expect(new RegExp('(^|[^a-z0-9])' + w + '([^a-z0-9]|$)', 'i').test(line), l.id + ': ' + line).toBe(false);
        expect(/practis/i.test(line), l.id + ': American "practice" (Robert, 3 Dec): ' + line).toBe(false);
      }
    }
  });

  it('the doctor lesson says what Robert asked (US NIDCD), and the nerves lesson too', () => {
    const doc = text(LESSONS.find((l) => l.id === 'doctor')!).join(' ');
    expect(doc).toMatch(/hoarseness for \*\*more than three weeks\*\*/i);
    expect(doc).toMatch(/\*\*pain\*\* when speaking or swallowing/i);
    expect(doc).toMatch(/\*\*losing your voice\*\* for more than a few days/i);
    expect(doc).toMatch(/National Institute on Deafness/);
    const nerves = text(LESSONS.find((l) => l.id === 'nerves')!).join(' ');
    expect(nerves).toMatch(/normal and very common/);
    expect(nerves).toMatch(/severe.*see a professional/);
  });

  it('voice care and the mind are information only: never a diagnosis', () => {
    for (const l of LESSONS.filter((x) => x.area === 'care' || x.area === 'mind')) {
      for (const line of text(l)) expect(/\byou have (a|an) \w+ (condition|disorder|injury)|diagnos(e|is) (you|yourself)\b/i.test(line), l.id + ': ' + line).toBe(false);
    }
    for (const id of ['stop', 'doctor']) expect(text(LESSONS.find((l) => l.id === id)!).join(' '), id).toMatch(/information, not a diagnosis/);
  });

  it('carries every one of the old app\'s 48 lessons, and every game and drill or says why not', () => {
    const from = new Set(LESSONS.flatMap((l) => l.from.map((f) => f.split(' ')[0])));
    for (let n = 1; n <= 48; n++) expect(from.has('old:' + n), 'old lesson ' + n).toBe(true);
    for (const g of ['steps', 'major', 'minor', 'inkey', 'degree', 'third', 'interval', 'playnote', 'playint']) {
      expect(from.has('old-game:' + g) || 'old-game:' + g in NOT_CARRIED, g).toBe(true);
    }
    for (const d of ['tonic', 'degree', 'singdeg', 'hilo']) expect(from.has('old-drill:' + d) || 'old-drill:' + d in NOT_CARRIED, d).toBe(true);
  });

  it('a lesson with no source in the repo says so (the report lists them)', () => {
    for (const l of LESSONS) {
      if (!l.from.length) expect(l.needsSource, l.id).toBeTruthy();
    }
    expect(LESSONS.filter((l) => l.needsSource).map((l) => l.id)).toEqual(['howsound', 'cracks', 'vowels', 'stop', 'doctor', 'habits', 'cold', 'recorded',
      'learnsong', 'perform', 'mic']);
  });

  it('spells notes by the key, as the old app learned to (B♭ in D minor and F major, never A♯)', () => {
    const all = LESSONS.flatMap(text).join(' ');
    expect(all).not.toMatch(/A♯/);
    expect(text(LESSONS.find((l) => l.id === 'dminor')!).join(' ')).toMatch(/D E F G A B♭ C/);
    expect(text(LESSONS.find((l) => l.id === 'relative')!).join(' ')).toMatch(/F G A B♭ C D E/);
  });

  it('Judging yourself is folded into Sharp, flat or on and Working with a coach, its paper kept with each (Robert, 4 Dec)', () => {
    expect(LESSONS.some((x) => x.id === 'judging' || x.title === 'Judging yourself')).toBe(false);
    for (const id of ['sharpflat', 'coach']) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(l.from.some((f) => /^paper:Larrouy-Maestri.*2021.*Are you your own best judge.*Journal of Voice/.test(f))).toBe(true);
      const all = text(l).join(' ').replace(/\*\*/g, '');
      expect(all).toMatch(/trained singers misjudge (their own|their own) tuning/);
      expect(all).toMatch(/note map/);
      expect(all).toMatch(/coach/);
    }
  });

  it('ids are unique and fit the address', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) expect(l.id).toMatch(/^[a-z0-9]+$/);
  });

  it('can fail: a claim, a promise and a missing example are caught', () => {
    expect(NEVER_CLAIM.some((r) => r.test('Always sing from the diaphragm.'))).toBe(true);
    expect(NEVER_PROMISE.some((r) => r.test('This will make you sing better.'))).toBe(true);
    expect(NEVER_PROMISE.some((r) => r.test('Get perfect pitch in a week.'))).toBe(true);
  });
});
