import { EXERCISES, levelsOf, ROUTINES, type Exercise, type Level } from './exercises';
import { LESSONS, type Lesson } from './lessons';
import { BINS } from './bins';
import { FREE_CHECK_PASS, LOCKS_ON } from './settings';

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
export const BAND_WORD: Record<Band, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', expert: 'Expert' };
/** Each level's name (Robert, 13 Dec, Build 15): shown as "Level N · Name", with the level's plain line (its skill,
    below) shown when tapped. Beginner, Intermediate, Advanced and Expert stay as the plan bands of four levels.
    These are the fallback; the ones shown come from public/levels.json (data/levels.ts), kept the same. */
export const LEVEL_NAMES: readonly string[] = ['Breath support', 'Onset', 'Pitch accuracy', 'Diction', 'Mixed voice', 'Ear training', 'Resonance', 'Staccato and stamina',
  'Runs', 'Upper range', 'Dynamics', 'Leaps', 'Advanced runs', 'Harmony', 'Agility', 'Vibrato'];
/** a level's band and step, as the plans count them ("Beginner 2") */
export const bandStep = (n: SingerLevel): string => `${BAND_WORD[bandOfLevel(n)]} ${stepOfLevel(n)}`;

/** One setting: Plan C opens every level with no checks (Robert, 9 Dec). It only matters with LOCKS_ON on and billing on. */
export const PAID_PLAN_OPENS_ALL = true;
/** who has every level open right now (Plan C): the billing layer says (data/billing); nobody, until it does */
/** the free plan's weekly set (Big build 12): asked as (kind, id); true when it is in this week's set. Always true until the billing layer says. */
/** true: nothing restricts it; false: not in the set; a number: in the set, open as far as that singer level (the band's top) */
let inFreeSet: (kind: 'exercise' | 'lesson', id: string) => boolean | number = () => true;
export const readFreeSetFrom = (f: (kind: 'exercise' | 'lesson', id: string) => boolean | number): void => {
  inFreeSet = f;
};
let everyLevelOpen: () => boolean = () => false;
export const readEveryLevelOpenFrom = (f: () => boolean): void => {
  everyLevelOpen = f;
};

/* ---------------- the ladder (Robert, 8 Dec: replaces Big build 8's mechanical split) ----------------
   Every level has one clear skill, in the order a voice develops, and
   something new. Each exercise OPENS at the level below, at its easiest
   difficulty; its next difficulty opens 2 levels later, its third 4 levels
   later, capped at level 16. Warm-ups follow the same rule, except Lip
   trills' octave level (Intermediate 3) and octave-and-a-half level
   (Advanced 3). */
export interface LadderRow {
  /** the one skill this level is about, in plain words (Robert's) */
  readonly skill: string;
  readonly exercises: readonly string[];
  /** a session on Train's "More sessions" page */
  readonly routines: readonly string[];
  readonly lessons: readonly string[];
}
export const LADDER: Readonly<Record<SingerLevel, LadderRow>> = {
  1: { skill: 'steady air, loose body', exercises: ['hiss', 'farinelli', 'pulses', 'sustain', 'holdnote', 'posture', 'neckrelease', 'liptrill', 'siren'], routines: [],
    lessons: ['howsound', 'support', 'habit', 'plan', 'heard', 'stick'] },
  2: { skill: 'start a note cleanly and land on it', exercises: ['mum', 'gee', 'match', 'threestep', 'hum', 'tensioncheck'], routines: ['quiet'],
    lessons: ['onset', 'echo', 'highlow', 'notenames', 'steps'] },
  3: { skill: 'move between notes in tune', exercises: ['loo', 'laga', 'blah', 'tonguetip', 'buzz', 'raspberry'], routines: ['cooldown'],
    lessons: ['major', 'degrees', 'sharpflat', 'range'] },
  4: { skill: 'clear words on the notes', exercises: ['redleather', 'uniqueny', 'peterpiper', 'lipstongue', 'pops', 'chewhum', 'restnote'], routines: [],
    lessons: ['bars', 'form', 'learnsong', 'tosong', 'coach'] },
  5: { skill: 'chest to head without a crack', exercises: ['noo', 'wah', 'descend', 'goo', 'straw'], routines: [],
    lessons: ['registers', 'cracks', 'phrase', 'key', 'recorded'] },
  6: { skill: 'hear it, then sing it', exercises: ['interval', 'matchtone', 'mee', 'tongueout', 'tonguetrill'], routines: [],
    lessons: ['jumps', 'onethreefive', 'intervals', 'third', 'slow'] },
  7: { skill: 'open sound, even vowels', exercises: ['yawnsigh', 'guh', 'vowels', 'cheekpuffs'], routines: ['intermediate'],
    lessons: ['vowels', 'tone', 'majorminor', 'dminor'] },
  8: { skill: 'short notes, and lasting longer', exercises: ['staccato', 'vfe', 'tonguefwd'], routines: [],
    lessons: ['andof', 'movekey', 'choosekey', 'pick', 'mic'] },
  9: { skill: 'short runs, clean', exercises: ['threerun', 'run5', 'turns'], routines: [],
    lessons: ['pentatonic', 'relative', 'keychords'] },
  10: { skill: 'up to the top without pushing', exercises: ['nay', 'bwoop', 'octrep'], routines: [],
    lessons: ['myths', 'function', 'wrongnote'] },
  11: { skill: 'loud and soft on one note', exercises: ['messa', 'tonguecresc'], routines: ['advanced'],
    lessons: ['perform', 'sevenths', 'nerves'] },
  12: { skill: 'wide jumps between notes', exercises: ['octleap', 'arp19'], routines: [],
    lessons: ['blues', 'click'] },
  13: { skill: 'longer runs in other scales', exercises: ['minor5', 'penta', 'ninetone'], routines: [],
    lessons: ['modes', 'band'] },
  14: { skill: 'hold your own part', exercises: ['harm3', 'harm5'], routines: [],
    lessons: ['harmony'] },
  15: { skill: 'bright, quick, exact', exercises: ['chrom', 'bends', 'brighta'], routines: [],
    lessons: ['nashville'] },
  16: { skill: 'a natural, even vibrato', exercises: ['vibrato'], routines: [],
    lessons: ['vibrato'] },
};

/** Never locked (Robert, 8 Dec): the range check, the daily warm-up (and Today's plan and cool-down: every step in
    them plays for everyone, even steps from higher levels), every Voice care lesson, Free sing, Learn a song, Practice a part. */
export const NEVER_LOCKED_EX: ReadonlySet<string> = new Set(['rangecheck']);
export const NEVER_LOCKED_ROUTINES: ReadonlySet<string> = new Set(['daily', 'today', 'todaycool']);
export const NEVER_LOCKED_AREAS: ReadonlySet<Lesson['area']> = new Set(['care']);

/** Lip trills' own rule (Robert): its octave level opens at Intermediate 3, its octave-and-a-half level at Advanced 3 */
const OPENS_OWN: Readonly<Record<string, readonly number[]>> = { liptrill: [1, 7, 11] };

const EX_FIRST = new Map<string, SingerLevel>();
const ROUTINE_FIRST = new Map<string, SingerLevel>();
export const LESSON_LEVEL: Readonly<Record<string, SingerLevel>> = (() => {
  const out: Record<string, SingerLevel> = {};
  for (const n of ALL_LEVELS) {
    for (const id of LADDER[n].exercises) EX_FIRST.set(id, n);
    for (const id of LADDER[n].routines) ROUTINE_FIRST.set(id, n);
    for (const id of LADDER[n].lessons) out[id] = n;
  }
  return out;
})();

/** an exercise's difficulties: its levels, or Sing the interval's three jump levels */
export function difficultiesOf(e: Exercise): Level[] {
  return e.engine.kind === 'interval' ? [1, 2, 3] : levelsOf(e).map((l) => l.level);
}

/** The singer level that opens an exercise at a difficulty; 1 for what is never locked. Its easiest difficulty opens at its
    place in the ladder, the next 2 levels later, the third 4 later, capped at 16. */
export function opensAt(id: string, difficulty: Level): SingerLevel {
  if (NEVER_LOCKED_EX.has(id)) return 1;
  const first = EX_FIRST.get(id);
  if (!first) return 1;
  const e = EXERCISES.find((x) => x.id === id);
  const ds = e ? [...difficultiesOf(e)].sort((a, b) => a - b) : [1];
  const rank = Math.max(0, ds.filter((d) => d <= difficulty).length - 1);
  const own = OPENS_OWN[id];
  if (own) return Math.min(LEVEL_COUNT, own[Math.min(rank, own.length - 1)]) as SingerLevel;
  return Math.min(LEVEL_COUNT, first + 2 * rank) as SingerLevel;
}

export function lessonOpensAt(l: Pick<Lesson, 'id' | 'area'>): SingerLevel {
  if (NEVER_LOCKED_AREAS.has(l.area)) return 1;
  return LESSON_LEVEL[l.id] ?? 1;
}
/** a session on Train's "More sessions" page */
export function routineOpensAt(key: string): SingerLevel {
  if (NEVER_LOCKED_ROUTINES.has(key)) return 1;
  return ROUTINE_FIRST.get(key) ?? 1;
}

/** What a lesson needs known first (the lessons it builds on), read from the lessons' own words (Big build 10).
    Every one opens at the same level or earlier (levels.test.ts). */
export const LESSON_NEEDS: Readonly<Record<string, readonly string[]>> = {
  echo: ['highlow'], sharpflat: ['echo'], phrase: ['echo'], jumps: ['key'], onethreefive: ['degrees', 'key'], wrongnote: ['jumps', 'phrase'],
  steps: ['notenames'], major: ['steps'], degrees: ['major'], key: ['major', 'degrees'], third: ['steps'], dminor: ['major'],
  intervals: ['steps', 'key'], relative: ['major', 'key'], keychords: ['degrees', 'key'], function: ['keychords'], sevenths: ['keychords', 'third'],
  blues: ['keychords', 'function'], band: ['form', 'bars', 'keychords'], nashville: ['keychords', 'degrees'], harmony: ['third', 'intervals', 'function'],
  modes: ['major', 'pentatonic'], pentatonic: ['major'], andof: ['bars'], click: ['bars'], choosekey: ['key', 'range'], movekey: ['key', 'steps'], pick: ['range'],
  support: ['howsound'], onset: ['support'], cracks: ['registers'], vowels: ['registers'], tone: ['vowels'], vibrato: ['tone', 'support'], myths: ['howsound'],
  learnsong: ['stick'], tosong: ['learnsong'],
};

/** The free tier (Robert, 8 Dec): free singers get Beginner 1 and 2 and Intermediate 1 and 2, and everything never locked. Only a mark, in
    the data and the owner overview: it locks nothing, and singers are not shown it. */
export const FREE_LEVELS: readonly SingerLevel[] = [1, 2, 5, 6];
export const isFreeLevel = (n: number): boolean => (FREE_LEVELS as readonly number[]).includes(n);
export const freeExercise = (id: string, difficulty: Level): boolean => NEVER_LOCKED_EX.has(id) || isFreeLevel(opensAt(id, difficulty));
export const freeLesson = (l: Pick<Lesson, 'id' | 'area'>): boolean => NEVER_LOCKED_AREAS.has(l.area) || isFreeLevel(lessonOpensAt(l));
export const freeRoutine = (key: string): boolean => NEVER_LOCKED_ROUTINES.has(key) || isFreeLevel(routineOpensAt(key));

/** how much of the app carries the free mark (the owner overview) */
export function freeCounts(): { exercises: { free: number; all: number }; lessons: { free: number; all: number }; sessions: { free: number; all: number } } {
  const ex = EXERCISES.flatMap((e) => difficultiesOf(e).map((d) => freeExercise(e.id, d)));
  const ls = LESSONS.map((l) => freeLesson(l));
  const rs = Object.keys(ROUTINES).map(freeRoutine);
  const c = (a: boolean[]) => ({ free: a.filter(Boolean).length, all: a.length });
  return { exercises: c(ex), lessons: c(ls), sessions: c(rs) };
}

/** The level an item is labelled with while nothing is locked: where it opens, or null for what is never locked. */
/* a person's own exercise (Your exercises, Build 19, Part 5) is theirs: never locked, no level tag */
const own = (id: string): boolean => id.startsWith('mine-');
export function levelLabelOf(id: string, difficulty: Level): SingerLevel | null {
  return NEVER_LOCKED_EX.has(id) || own(id) ? null : opensAt(id, difficulty);
}
export function lessonLabelOf(l: Pick<Lesson, 'id' | 'area'>): SingerLevel | null {
  return NEVER_LOCKED_AREAS.has(l.area) ? null : lessonOpensAt(l);
}
export function routineLabelOf(key: string): SingerLevel | null {
  return NEVER_LOCKED_ROUTINES.has(key) ? null : routineOpensAt(key);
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
export function exerciseOpen(id: string, difficulty: Level, level: SingerLevel, kept: Kept = NOTHING_KEPT, paid = everyLevelOpen(), locksOn = LOCKS_ON): boolean {
  if (!locksOn || own(id)) return true;
  if (PAID_PLAN_OPENS_ALL && paid) return true;
  if (!NEVER_LOCKED_EX.has(id)) {
    const free = inFreeSet('exercise', id);
    if (free === false) return false;
    if (typeof free === 'number') return opensAt(id, difficulty) <= free;
  }
  if (opensAt(id, difficulty) <= level) return true;
  return !!kept.ex.get(id)?.has(difficulty);
}
export function lessonOpen(l: Pick<Lesson, 'id' | 'area'>, level: SingerLevel, kept: Kept = NOTHING_KEPT, paid = everyLevelOpen(), locksOn = LOCKS_ON): boolean {
  if (!locksOn) return true;
  if (PAID_PLAN_OPENS_ALL && paid) return true;
  if (!NEVER_LOCKED_AREAS.has(l.area)) {
    const free = inFreeSet('lesson', l.id);
    if (free === false) return false;
    if (typeof free === 'number') return true;
  }
  return lessonOpensAt(l) <= level || kept.lessons.has(l.id);
}

/** a session on "More sessions": open to everyone with LOCKS_ON off; with it on, from its level */
export function routineOpen(key: string, level: SingerLevel, locksOn = LOCKS_ON): boolean {
  return !locksOn || routineOpensAt(key) <= level;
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
  /** the share each take must reach, where it isn't CHECK_PASS (the free tier's check) */
  readonly pass?: number;
}

/** the exercises (and difficulties) a level opens */
export function opensExercises(n: SingerLevel): CheckStep[] {
  const out: CheckStep[] = [];
  for (const e of EXERCISES) for (const d of difficultiesOf(e)) if (!NEVER_LOCKED_EX.has(e.id) && opensAt(e.id, d) === n) out.push({ ex: e.id, difficulty: d });
  return out;
}
export function opensLessons(n: SingerLevel): string[] {
  return LESSONS.filter((l) => !NEVER_LOCKED_AREAS.has(l.area) && lessonOpensAt(l) === n).map((l) => l.id);
}
export function opensRoutines(n: SingerLevel): string[] {
  return Object.keys(ROUTINES).filter((k) => !NEVER_LOCKED_ROUTINES.has(k) && routineOpensAt(k) === n);
}

/** A level's check proves what the level before it trains: takes of what
    that level opened (the judged ones only), and one of its lessons'
    checks. Beginner 1 is where everyone starts: no check. */
export function checkFor(n: SingerLevel, judged: Readonly<Record<string, readonly Level[]>> = JUDGED, tier: Tier = 'all'): LevelCheck | null {
  if (n === 1) return null;
  /* the free tier's second way into Intermediate 1 (Robert, 8 Dec): Beginner 1 and 2 exercises, at Intermediate difficulty, 90% right */
  if (n === FREE_ENTRY_LEVEL && tier === 'free') return freeEntryCheck(judged);
  const prev = (n - 1) as SingerLevel;
  /* the level's own skill first: its own exercises at their easiest difficulty, in the ladder's order; then a harder difficulty of an earlier one */
  const own = LADDER[prev].exercises;
  const rank = (s: CheckStep) => (own.includes(s.ex) && opensAt(s.ex, s.difficulty) === prev && s.difficulty === Math.min(...difficultiesOf(EXERCISES.find((e) => e.id === s.ex)!)) ? own.indexOf(s.ex) : 100);
  const pool = opensExercises(prev).filter((s) => judged[s.ex]?.includes(s.difficulty)).sort((a, b) => rank(a) - rank(b));
  /* one of each exercise before a second from any */
  const takes: CheckStep[] = [];
  for (const s of pool) if (takes.length < CHECK_TAKES && !takes.some((x) => x.ex === s.ex)) takes.push(s);
  const lesson = opensLessons(prev).find((id) => (LESSONS.find((l) => l.id === id)?.check?.length ?? 0) > 0);
  if (!takes.length && !lesson) return null;
  return { to: n, takes, ...(lesson ? { lesson } : {}) };
}

/** which plan a singer is on, for the one rule that differs: 'free' (the free tier) or anyone else ('all') */
export type Tier = 'free' | 'all';
/** Intermediate 1: the level free singers, who can't practice Beginner 3 and 4, reach by the other check */
export const FREE_ENTRY_LEVEL: SingerLevel = 5;
/** the takes of the free tier's check: exercises that open at Beginner 1 and 2 (their first difficulty), at Intermediate difficulty, judged */
export function freeEntryCheck(judged: Readonly<Record<string, readonly Level[]>> = JUDGED): LevelCheck | null {
  const takes: CheckStep[] = [];
  for (const n of [1, 2] as const) {
    for (const e of EXERCISES) {
      if (takes.length >= CHECK_TAKES) break;
      if (!LADDER[n].exercises.includes(e.id) || NEVER_LOCKED_EX.has(e.id) || takes.some((x) => x.ex === e.id)) continue;
      if (difficultiesOf(e).includes(2) && judged[e.id]?.includes(2)) takes.push({ ex: e.id, difficulty: 2 });
    }
  }
  return takes.length ? { to: FREE_ENTRY_LEVEL, takes, pass: FREE_CHECK_PASS } : null;
}

/** the one skill each level is about (Robert's words), as lines for screens */
export const SKILL: Readonly<Record<SingerLevel, string>> = Object.fromEntries(ALL_LEVELS.map((n) => [n, LADDER[n].skill])) as Record<SingerLevel, string>;
/** a skill as a sentence: capital, full stop */
export const skillLine = (n: SingerLevel): string => SKILL[n].charAt(0).toUpperCase() + SKILL[n].slice(1) + '.';

/** the singer's level from their saved level checks: the highest passed; 1 with none */
export function levelFrom(passed: readonly number[]): SingerLevel {
  const ok = passed.filter((n) => Number.isInteger(n) && n >= 1 && n <= LEVEL_COUNT);
  return (ok.length ? Math.max(...ok) : 1) as SingerLevel;
}

/** a check passes when every take reached CHECK_PASS and the lesson check (if any) was all right */
export function checkPassed(c: LevelCheck, takes: ReadonlyArray<{ ex: string; pct: number | null } | undefined>, lessonAllRight: boolean | null): boolean {
  const all = c.takes.every((s, i) => takes[i]?.ex === s.ex && takes[i]?.pct != null && (takes[i]?.pct as number) >= (c.pass ?? CHECK_PASS) * 100);
  return all && (!c.lesson || lessonAllRight === true);
}

/** The placement checks (Robert, 9 Dec; Build 13): one judged exercise from each level of the band before, at its
    easiest judged difficulty; 80% each, and a take the app wasn't sure of never counts against the singer.
    Into Intermediate 1 (from "some experience"), not the three tongue twisters any more:
      Beginner 1, steady air: Sustain (a held note, steady from start to end)
      Beginner 2, start cleanly and land: Match the note (land on a note you are given)
      Beginner 3, move between notes in tune: Loo (a scale, every step in tune)
      Beginner 4, clear words on the notes: Lips and tongue (clear consonants on the notes, without a tongue twister)
    Into Advanced 1 and into Expert 1 (from "lots of experience"), the same way:
      Intermediate 1-4: Noo (chest to head), Intervals (hear it, then sing it), Vowels (even vowels), Staccato (short notes)
      Advanced 1-4: Five-note run (short runs), Nay (up to the top), Messa di voce (loud and soft), Octave leaps (wide leaps) */
export const PLACEMENT: Readonly<Record<5 | 9 | 13, readonly CheckStep[]>> = {
  5: [{ ex: 'sustain', difficulty: 1 }, { ex: 'match', difficulty: 1 }, { ex: 'loo', difficulty: 1 }, { ex: 'lipstongue', difficulty: 1 }],
  9: [{ ex: 'noo', difficulty: 1 }, { ex: 'interval', difficulty: 2 }, { ex: 'vowels', difficulty: 1 }, { ex: 'staccato', difficulty: 1 }],
  13: [{ ex: 'run5', difficulty: 1 }, { ex: 'nay', difficulty: 1 }, { ex: 'messa', difficulty: 1 }, { ex: 'octleap', difficulty: 1 }],
};
/** the placement check into a band's first level */
export function placementCheck(to: 5 | 9 | 13): LevelCheck {
  return { to, takes: PLACEMENT[to] };
}
/** The placement checks offered at set-up, by the experience answered: some, Intermediate 1; lots, Advanced 1 and
    Expert 1; a beginner, none. */
export function placementsFor(experience: number | null | undefined): Array<5 | 9 | 13> {
  return experience === 2 ? [5] : experience === 3 ? [9, 13] : [];
}
/** the first one (kept for older callers) */
export function placementFor(experience: number): SingerLevel | null {
  return placementsFor(experience)[0] ?? null;
}

/** The ladder in words, for web/docs/levels.md (checked to match: levels.test.ts) */
export function ladderMarkdown(names: readonly string[], exName: (id: string) => string, judged: Readonly<Record<string, readonly Level[]>> = JUDGED,
  routineName: (key: string) => string = (k) => k): string {
  const diff = (d: Level) => ['', 'Beginner', 'Intermediate', 'Advanced'][d];
  const out: string[] = [];
  for (const n of ALL_LEVELS) {
    const ex = opensExercises(n);
    const ls = opensLessons(n);
    const rs = opensRoutines(n);
    const c = checkFor(n, judged);
    const fresh = LADDER[n].exercises.filter((id) => !NEVER_LOCKED_EX.has(id));
    const warm = fresh.filter((id) => BINS[id]?.bin === 'Warm-ups').length;
    out.push(`### Level ${n} · ${names[n - 1]} (${bandStep(n)})`, '', `- **Skill:** ${skillLine(n)}`);
    out.push(`- **Proves:** ${n === 1 ? 'Where everyone starts. No check.' : skillLine((n - 1) as SingerLevel)}`);
    out.push(`- **Opens exercises:** ${ex.length ? ex.map((s) => `${exName(s.ex)} (${diff(s.difficulty)})`).join(', ') : 'none'}`);
    out.push(`- **Opens sessions:** ${rs.length ? rs.map(routineName).join(', ') : 'none'}`);
    out.push(`- **Opens lessons:** ${ls.length ? ls.map((id) => LESSONS.find((l) => l.id === id)?.title ?? id).join('; ') : 'none'}`);
    out.push(`- **New here:** ${fresh.length - warm} exercises, ${warm} warm-ups, ${rs.length} sessions, ${ls.length} lessons. In all, ${ex.length} exercise difficulties open.`);
    out.push(`- **Free tier:** ${isFreeLevel(n) ? 'yes' : 'no'}`);
    out.push(`- **Check:** ${n === 1 ? 'none (where everyone starts)' : !c ? 'none yet: nothing judged accurate enough to check it on' :
      [...c.takes.map((s) => `${exName(s.ex)} at ${diff(s.difficulty)}, ${Math.round(CHECK_PASS * 100)}% right`), ...(c.lesson ? [`the "${LESSONS.find((l) => l.id === c.lesson)?.title}" check, all right`] : [])].join('; ')}`);
    if (n === FREE_ENTRY_LEVEL) {
      const f = freeEntryCheck(judged);
      out.push(`- **Free tier's other check:** ${f ? f.takes.map((s) => `${exName(s.ex)} at ${diff(s.difficulty)}, ${Math.round(FREE_CHECK_PASS * 100)}% right`).join('; ') : 'none'}`);
    }
    out.push(`- **Thin:** ${fresh.length - warm <= 2 ? 'yes (2 or fewer new exercises)' : 'no'}`, '');
  }
  return out.join('\n');
}
