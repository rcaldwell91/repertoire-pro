import { EXERCISES, levelsOf, type Exercise, type Level } from './exercises';
import { LESSONS, type Lesson } from './lessons';
import { LOCKS_ON } from './settings';

/* Singer levels (Big build 8, Part 3: "the skill wall"). Sixteen of them:
   Beginner, Intermediate, Advanced and Expert, each 1 to 4. A level is
   a skill proven by a level check, never points. It is its own thing,
   apart from each exercise's difficulty (Beginner, Intermediate, Advanced)
   and from the experience answered at set-up.

   Everything here is a draft for Robert:
   - which exercises, difficulties and lessons each level opens;
   - each level's check, and what passes it;
   - the names (placeholders, kept in public/levels.json so they can be
     renamed without a rebuild; LEVEL_NAMES below is only the fallback). */

export type SingerLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
export const LEVEL_COUNT = 16;
export const ALL_LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => (i + 1) as SingerLevel);
export type Band = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export const BAND_ORDER: readonly Band[] = ['beginner', 'intermediate', 'advanced', 'expert'];
export const bandOfLevel = (n: SingerLevel): Band => BAND_ORDER[Math.floor((n - 1) / 4)];
export const stepOfLevel = (n: SingerLevel): 1 | 2 | 3 | 4 => (((n - 1) % 4) + 1) as 1 | 2 | 3 | 4;
const BAND_WORD: Record<Band, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', expert: 'Expert' };
/** the fallback names; the ones shown come from public/levels.json (data/levels.ts) */
export const LEVEL_NAMES: readonly string[] = ALL_LEVELS.map((n) => `${BAND_WORD[bandOfLevel(n)]} ${stepOfLevel(n)}`);

/** One setting: a paid plan opens everything. Switched off (no paid plan yet). */
export const PAID_PLAN_OPENS_ALL = false;

/** Never locked (Robert): all 14 warm-ups, every Voice care lesson, Free
    sing, Learn a song, Practice a part of a song, the range test. */
export const NEVER_LOCKED_EX: ReadonlySet<string> = new Set([
  'posture', 'neckrelease', 'tensioncheck', 'restnote', 'liptrill', 'buzz', 'raspberry', 'tonguetrill', 'straw', 'cheekpuffs', 'chewhum', 'hum', 'tonguefwd', 'siren',
  'rangecheck',
]);
export const NEVER_LOCKED_AREAS: ReadonlySet<Lesson['area']> = new Set(['care']);

/** Robert's draft bands, by sub-group, in his order; split in two for
    each band's first two levels */
export const BAND_EXERCISES: Record<Band, readonly [readonly string[], readonly string[]]> = {
  beginner: [
    /* Breath; Clean starts */
    ['hiss', 'farinelli', 'pulses', 'sustain', 'vfe', 'mum', 'gee', 'staccato'],
    /* Pitch; Words (all nine) */
    ['match', 'holdnote', 'loo', 'laga', 'blah', 'redleather', 'uniqueny', 'peterpiper', 'lipstongue', 'pops', 'tonguetip'],
  ],
  intermediate: [
    /* Registers; Pitch */
    ['noo', 'wah', 'descend', 'goo', 'guh', 'threestep'],
    /* Ear; Tone; Vowels */
    ['interval', 'matchtone', 'mee', 'tongueout', 'yawnsigh', 'vowels'],
  ],
  advanced: [
    ['threerun', 'run5', 'turns', 'bends'],
    ['octleap', 'bwoop', 'octrep', 'messa', 'harm3', 'harm5'],
  ],
  expert: [
    ['minor5', 'penta', 'chrom', 'ninetone', 'arp19'],
    ['tonguecresc', 'nay', 'brighta', 'vibrato'],
  ],
};

/** an exercise's difficulties: its levels, or Sing the interval's three jump levels */
export function difficultiesOf(e: Exercise): Level[] {
  return e.engine.kind === 'interval' ? [1, 2, 3] : levelsOf(e).map((l) => l.level);
}

/** The singer level that opens an exercise at a difficulty; 1 for what is
    never locked. In each band: its first level opens the first half at the
    exercise's easiest difficulty, its second level the second half; its
    third level opens Intermediate difficulty, its fourth Advanced. */
export function opensAt(id: string, difficulty: Level): SingerLevel {
  if (NEVER_LOCKED_EX.has(id)) return 1;
  const e = EXERCISES.find((x) => x.id === id);
  for (const [b, band] of BAND_ORDER.entries()) {
    const half = BAND_EXERCISES[band].findIndex((list) => list.includes(id));
    if (half < 0) continue;
    const first = b * 4 + 1 + half;
    const easiest = e ? Math.min(...difficultiesOf(e)) : 1;
    if (difficulty <= easiest) return first as SingerLevel;
    return (b * 4 + 1 + Math.min(3, difficulty)) as SingerLevel;
  }
  return 1;
}

/** Lessons, placed by what each needs the singer to know already (their
    order in each area), beside the exercises they explain. Voice care is
    never locked. */
export const LESSON_LEVEL: Readonly<Record<string, SingerLevel>> = {
  /* Ear: by the order it carries; each beside the exercise it trains */
  highlow: 1, echo: 2, sharpflat: 2, phrase: 5, jumps: 6, onethreefive: 6, majorminor: 7, wrongnote: 8,
  /* Theory: by the order it carries */
  notenames: 1, steps: 1, major: 2, degrees: 2, key: 3, bars: 3, form: 3, third: 4, choosekey: 4,
  movekey: 5, dminor: 6, andof: 6, relative: 7, intervals: 7, keychords: 8,
  function: 9, sevenths: 10, blues: 10, band: 11, harmony: 11, click: 12,
  pentatonic: 13, modes: 13, nashville: 14,
  /* How your voice works: beside Breath, Clean starts, Registers, Vowels, Tone, Messa di voce */
  howsound: 1, support: 1, onset: 1, range: 1, myths: 1, registers: 5, cracks: 5, vowels: 6, tone: 6, vibrato: 10,
  /* The mind: nothing to know first */
  recorded: 1, slow: 1, habit: 1, plan: 1, nerves: 1, heard: 1,
  /* Practice: learning songs from the start; picking and moving a key beside the theory they need; performing later */
  stick: 1, learnsong: 1, coach: 1, tosong: 3, pick: 4, mic: 5, perform: 9,
};
export function lessonOpensAt(l: Pick<Lesson, 'id' | 'area'>): SingerLevel {
  if (NEVER_LOCKED_AREAS.has(l.area)) return 1;
  return LESSON_LEVEL[l.id] ?? 1;
}

/** The level an item is labelled with while nothing is locked: where it opens, or null for what is never locked. */
export function levelLabelOf(id: string, difficulty: Level): SingerLevel | null {
  return NEVER_LOCKED_EX.has(id) ? null : opensAt(id, difficulty);
}
export function lessonLabelOf(l: Pick<Lesson, 'id' | 'area'>): SingerLevel | null {
  return NEVER_LOCKED_AREAS.has(l.area) ? null : lessonOpensAt(l);
}

/** what is already the singer's, whatever their level: anything they have a
    saved result for (an exercise at a difficulty, or a lesson's check).
    Nothing they had is lost (Robert). */
export interface Kept {
  readonly ex: ReadonlyMap<string, ReadonlySet<number>>;
  readonly lessons: ReadonlySet<string>;
}
export const NOTHING_KEPT: Kept = { ex: new Map(), lessons: new Set() };

/** With LOCKS_ON off (the setting, core/settings), nothing is locked for anyone. `locksOn` is a parameter so both ways can be tested. */
export function exerciseOpen(id: string, difficulty: Level, level: SingerLevel, kept: Kept = NOTHING_KEPT, paid = false, locksOn = LOCKS_ON): boolean {
  if (!locksOn) return true;
  if (PAID_PLAN_OPENS_ALL && paid) return true;
  if (opensAt(id, difficulty) <= level) return true;
  return !!kept.ex.get(id)?.has(difficulty);
}
export function lessonOpen(l: Pick<Lesson, 'id' | 'area'>, level: SingerLevel, kept: Kept = NOTHING_KEPT, paid = false, locksOn = LOCKS_ON): boolean {
  if (!locksOn) return true;
  if (PAID_PLAN_OPENS_ALL && paid) return true;
  return lessonOpensAt(l) <= level || kept.lessons.has(l.id);
}

/* ---------------- level checks ---------------- */

/** Exercises Part 2's audit judged accurate enough to judge a level on
    (web/docs/scoring-accuracy.md): only these are used in a check, at
    those difficulties. Filled from the audit's results. */
export const JUDGED: Readonly<Record<string, readonly Level[]>> = {
  arp19: [1, 2, 3],
  brighta: [1, 2, 3],
  buzz: [1, 2, 3],
  bwoop: [1, 2],
  cheekpuffs: [1, 2, 3],
  chrom: [2, 3],
  descend: [1, 2, 3],
  gee: [1, 2, 3],
  goo: [1, 2, 3],
  guh: [1, 2, 3],
  harm3: [1, 2, 3],
  harm5: [1, 2, 3],
  holdnote: [1, 2],
  hum: [1, 2, 3],
  interval: [2, 3],
  laga: [1, 2, 3],
  lipstongue: [1, 2, 3],
  liptrill: [1, 2, 3],
  loo: [1, 2, 3],
  match: [1, 3],
  matchtone: [2, 3],
  mee: [1, 2, 3],
  messa: [1, 2, 3],
  minor5: [1, 2, 3],
  mum: [1, 2, 3],
  nay: [1, 2, 3],
  ninetone: [1, 2, 3],
  noo: [1, 2, 3],
  octleap: [1, 2, 3],
  octrep: [1, 2, 3],
  penta: [1, 2, 3],
  peterpiper: [1, 2, 3],
  pops: [1, 2, 3],
  redleather: [1, 2, 3],
  run5: [1, 2, 3],
  staccato: [1, 2],
  straw: [1, 2, 3],
  sustain: [1, 2, 3],
  threerun: [1, 2, 3],
  threestep: [1, 2, 3],
  tonguecresc: [1, 2, 3],
  tonguefwd: [1, 2, 3],
  tongueout: [1, 2, 3],
  tonguetip: [1, 2, 3],
  tonguetrill: [1, 2, 3],
  turns: [2, 3],
  uniqueny: [1, 2, 3],
  vowels: [1, 2, 3],
  wah: [1, 2, 3],
};

/** draft: a take passes at this share of its notes right */
export const CHECK_PASS = 0.8;
/** draft: at most this many takes in one check */
export const CHECK_TAKES = 3;

export interface CheckStep {
  readonly ex: string;
  readonly difficulty: Level;
}
export interface LevelCheck {
  readonly to: SingerLevel;
  /** the takes: each must reach CHECK_PASS */
  readonly takes: readonly CheckStep[];
  /** a lesson check, where one fits: every answer right */
  readonly lesson?: string;
}

/** the exercises (and difficulties) a level opens, beyond the level before */
export function opensExercises(n: SingerLevel): CheckStep[] {
  const out: CheckStep[] = [];
  for (const e of EXERCISES) for (const d of difficultiesOf(e)) if (!NEVER_LOCKED_EX.has(e.id) && opensAt(e.id, d) === n) out.push({ ex: e.id, difficulty: d });
  return out;
}
export function opensLessons(n: SingerLevel): string[] {
  return LESSONS.filter((l) => !NEVER_LOCKED_AREAS.has(l.area) && lessonOpensAt(l) === n).map((l) => l.id);
}

/** A level's check proves what the level before it trains: takes of what
    that level opened (the judged ones only), and one of its lessons'
    checks. Beginner 1 is where everyone starts: no check. */
export function checkFor(n: SingerLevel, judged: Readonly<Record<string, readonly Level[]>> = JUDGED): LevelCheck | null {
  if (n === 1) return null;
  const prev = (n - 1) as SingerLevel;
  const pool = opensExercises(prev).filter((s) => judged[s.ex]?.includes(s.difficulty));
  /* one of each sub-group, in Robert's order, before a second from any */
  const takes: CheckStep[] = [];
  for (const s of pool) if (takes.length < CHECK_TAKES && !takes.some((x) => x.ex === s.ex)) takes.push(s);
  const lesson = opensLessons(prev).find((id) => (LESSONS.find((l) => l.id === id)?.check?.length ?? 0) > 0);
  if (!takes.length && !lesson) return null;
  return { to: n, takes, ...(lesson ? { lesson } : {}) };
}

/** the one line on what each level proves (draft) */
export const SKILL: Readonly<Record<SingerLevel, string>> = {
  1: 'Where everyone starts.',
  2: 'Steady breath and clean starts, at Beginner difficulty.',
  3: 'Landing notes and clear words, at Beginner difficulty.',
  4: 'The Beginner exercises at Intermediate difficulty.',
  5: 'The Beginner exercises at Advanced difficulty.',
  6: 'Moving between chest and head voice, and three-note steps.',
  7: 'Hearing jumps, matching a tone, and even vowels.',
  8: 'The Intermediate exercises at Intermediate difficulty.',
  9: 'The Intermediate exercises at Advanced difficulty.',
  10: 'Short runs and turns, cleanly.',
  11: 'Leaps across the range, and a swell on one note.',
  12: 'The Advanced exercises at Intermediate difficulty.',
  13: 'The Advanced exercises at Advanced difficulty.',
  14: 'Longer runs in other scales, and wide arpeggios.',
  15: 'Bright tone, twang and vibrato.',
  16: 'The Expert exercises at Advanced difficulty.',
};

/** the singer's level from their saved level checks: the highest passed; 1 with none */
export function levelFrom(passed: readonly number[]): SingerLevel {
  const ok = passed.filter((n) => Number.isInteger(n) && n >= 1 && n <= LEVEL_COUNT);
  return (ok.length ? Math.max(...ok) : 1) as SingerLevel;
}

/** a check passes when every take reached CHECK_PASS and the lesson check (if any) was all right */
export function checkPassed(c: LevelCheck, takes: ReadonlyArray<{ ex: string; pct: number | null } | undefined>, lessonAllRight: boolean | null): boolean {
  const all = c.takes.every((s, i) => takes[i]?.ex === s.ex && takes[i]?.pct != null && (takes[i]?.pct as number) >= CHECK_PASS * 100);
  return all && (!c.lesson || lessonAllRight === true);
}

/** The placement check offered at set-up (Robert: to anyone who didn't
    answer Beginner): the check into the band their answer points to. Some
    experience: Intermediate 1's check; lots: Advanced 1's (draft). */
export function placementFor(experience: number): SingerLevel | null {
  return experience === 2 ? 5 : experience === 3 ? 9 : null;
}

/** The ladder in words, for web/docs/levels.md (checked to match: levels.test.ts) */
export function ladderMarkdown(names: readonly string[], exName: (id: string) => string, judged: Readonly<Record<string, readonly Level[]>> = JUDGED): string {
  const diff = (d: Level) => ['', 'Beginner', 'Intermediate', 'Advanced'][d];
  const out: string[] = [];
  for (const n of ALL_LEVELS) {
    const ex = opensExercises(n);
    const ls = opensLessons(n);
    const c = checkFor(n, judged);
    out.push(`### ${n}. ${names[n - 1]}`, '', `- **Proves:** ${SKILL[n]}`);
    out.push(`- **Opens exercises:** ${ex.length ? ex.map((s) => `${exName(s.ex)} (${diff(s.difficulty)})`).join(', ') : 'none'}`);
    out.push(`- **Opens lessons:** ${ls.length ? ls.map((id) => LESSONS.find((l) => l.id === id)?.title ?? id).join('; ') : 'none'}`);
    out.push(`- **Check:** ${n === 1 ? 'none (where everyone starts)' : !c ? 'none yet: nothing judged accurate enough to check it on' :
      [...c.takes.map((s) => `${exName(s.ex)} at ${diff(s.difficulty)}, ${Math.round(CHECK_PASS * 100)}% right`), ...(c.lesson ? [`the "${LESSONS.find((l) => l.id === c.lesson)?.title}" check, all right`] : [])].join('; ')}`);
    out.push(`- **Thin:** ${ex.length + ls.length <= 3 ? 'yes' : 'no'} (${ex.length} exercise difficulties, ${ls.length} lessons)`, '');
  }
  return out.join('\n');
}
