import { exercise, measures, type Level } from './exercises';
import { lessonById } from './lessons';

/* The program rules (Robert, Big build 3, 4 Dec; the spec, word for word, is
   web/docs/programs.md). A program is data; every program, preset or later
   built, must pass `programProblems` before the app offers it. Each rule
   below names the line of the spec it holds. */

/** every number the rules tune, in one place (spec: "Put the numbers in one
    setting so they can be tuned"). The move-up numbers are the starting rule
    to test; 90% is the research report's advancement mark (part D:
    "≥90% across 3 sessions on ≥2 separate days"). */
export const PROGRAM_TUNING = {
  /** a move up is offered after this score (%), at the same level ... */
  moveUpPct: 90,
  /** ... on this many sessions ... */
  moveUpSessions: 3,
  /** ... over this many separate days */
  moveUpDays: 2,
  /** three "good" check-ins in a row can bring the offer forward: then this many sessions, on this many days */
  goodDaysToBringForward: 3,
  broughtForwardSessions: 2,
  broughtForwardDays: 1,
  /** a Learn lesson about twice a week */
  lessonsPerWeek: 2,
  /** a day is about 15 minutes */
  dayMins: { min: 13, max: 17 },
  /** each part of the day, about (minutes), and how far from it is still "about" */
  roleMins: { body: 2, warmup: 3, focus: 4, song: 4, cooldown: 2 } as Record<'body' | 'warmup' | 'focus' | 'song' | 'cooldown', number>,
  roleSlack: 1.5,
  /** at most this many blocks in a row before a lighter one */
  blocksBeforeLight: 3,
} as const;

/** the day's parts, in the spec's order */
export const ROLES = ['body', 'warmup', 'focus', 'song', 'cooldown'] as const;
export type Role = (typeof ROLES)[number];

export interface ExPart {
  readonly kind: 'ex';
  readonly role: Role;
  readonly id: string;
  readonly level: Level;
  readonly mins: number;
}
export interface SongPart {
  readonly kind: 'song';
  readonly role: 'song';
  /** Practice a line (hardest line on "mum", then the words), or Practice a part (a longer section) */
  readonly to: 'line' | 'part';
  readonly mins: number;
}
export type Part = ExPart | SongPart;

export interface Block {
  readonly days: number;
  /** a lighter block: less load than the one before */
  readonly light?: boolean;
  /** the one focus of the block, in plain words */
  readonly focus: string;
  /** the small routine repeated each day of the block */
  readonly parts: readonly Part[];
}

/** how a goal is measured, at the start and the end: an exercise at a level, by its score (pitch, %), its time (s) or the range check's top note */
export interface GoalTest {
  readonly ex: string;
  readonly level: Level;
  readonly by: 'pct' | 'seconds' | 'top';
}
export interface Goal {
  readonly id: string;
  /** "By the end, you can ..." (the plan and the program's description only; never on the exercise screen) */
  readonly line: string;
  readonly test: GoalTest;
}

export interface Program {
  readonly id: string;
  readonly name: string;
  readonly line: string;
  /** every preset is a draft for Robert and his singers */
  readonly draft: true;
  readonly days: 30 | 60 | 90;
  readonly goals: readonly Goal[];
  readonly blocks: readonly Block[];
  /** Learn lessons, in the order they come, about twice a week */
  readonly lessons: readonly string[];
  /** a 30-day program ends by offering the next one */
  readonly next?: string;
}

/** semi-occluded sounds: straw, trills and hums (and the "ng" siren): before open sounds in a warm-up */
export const CLOSED = ['straw', 'liptrill', 'buzz', 'raspberry', 'tonguetrill', 'cheekpuffs', 'chewhum', 'hum', 'siren'];
/** body and breath: before the voice */
export const BODY = ['posture', 'neckrelease', 'tensioncheck', 'hiss', 'farinelli', 'pulses'];
/** big leaps and belting: last, never early in a session, never the day after a sore throat */
export const BIG = ['octleap', 'octrep', 'arp19', 'bwoop'];
/** sounds that come down: before those that go up, in a warm-up */
export const DOWNWARD = ['descend', 'wah'];

const measureFor = { pct: 'pitch', seconds: 'time', top: 'range' } as const;

/** the days, from the first (0), that bring a Learn lesson: about twice a week */
export function lessonDays(days: number): number[] {
  const out: number[] = [];
  for (let d = 0; d < days; d++) if (d % 7 === 1 || d % 7 === 4) out.push(d);
  return out;
}

const minsOf = (parts: readonly Part[], role?: Role) => parts.filter((p) => !role || p.role === role).reduce((a, p) => a + p.mins, 0);

/** what is wrong with a program, against the rules; nothing if it may be offered */
export function programProblems(p: Program): string[] {
  const out: string[] = [];
  const T = PROGRAM_TUNING;
  /* "3 to 5 goals, each measurable, each tested at the start and the end" */
  if (p.goals.length < 3 || p.goals.length > 5) out.push(`${p.id}: ${p.goals.length} goals, not 3 to 5`);
  for (const g of p.goals) {
    const e = exercise(g.test.ex);
    if (!e) out.push(`${p.id}: goal ${g.id} is tested by an exercise that does not exist (${g.test.ex})`);
    else if (measures(e) !== measureFor[g.test.by]) out.push(`${p.id}: goal ${g.id} is measured by ${g.test.by}, but ${g.test.ex} measures ${measures(e)}`);
    if (!/^By the end, you can /.test(g.line)) out.push(`${p.id}: goal ${g.id} does not say "By the end, you can ..."`);
  }
  /* "Length: 30, 60 or 90 days"; "A 30-day program ends by offering the next one" */
  if (![30, 60, 90].includes(p.days)) out.push(`${p.id}: ${p.days} days`);
  if (p.days === 30 && !p.next) out.push(`${p.id}: a 30-day program offers no next one`);
  if (!p.draft) out.push(`${p.id}: not marked draft`);
  /* "blocks of 4 to 6 days" */
  const total = p.blocks.reduce((a, b) => a + b.days, 0);
  if (total !== p.days) out.push(`${p.id}: its blocks add up to ${total} days, not ${p.days}`);
  p.blocks.forEach((b, i) => {
    if (b.days < 4 || b.days > 6) out.push(`${p.id}: block ${i + 1} is ${b.days} days, not 4 to 6`);
  });
  /* "Every few blocks, a lighter block" */
  let run = 0;
  for (const [i, b] of p.blocks.entries()) {
    run = b.light ? 0 : run + 1;
    if (run > T.blocksBeforeLight) out.push(`${p.id}: block ${i + 1} is the ${run}th in a row with no lighter block`);
  }
  /* "Load goes up a little each block ..., never in a jump"; a lighter block is lighter */
  for (let i = 1; i < p.blocks.length; i++) {
    const prev = p.blocks[i - 1], b = p.blocks[i];
    for (const x of b.parts) {
      if (x.kind !== 'ex') continue;
      const was = prev.parts.find((y) => y.kind === 'ex' && y.id === x.id) as ExPart | undefined;
      if (was && x.level - was.level > 1) out.push(`${p.id}: block ${i + 1} moves ${x.id} up ${x.level - was.level} levels at once`);
    }
    if (b.light) {
      const heavier = b.parts.some((x) => x.kind === 'ex' && x.role === 'focus' && prev.parts.some((y) => y.kind === 'ex' && y.id === x.id && x.level > y.level));
      if (heavier || b.parts.some((x) => x.kind === 'ex' && BIG.includes(x.id))) out.push(`${p.id}: block ${i + 1} is marked lighter but is not`);
    }
  }
  /* the day: its order, its length, ONE focus, a song the same day */
  p.blocks.forEach((b, i) => {
    const at = `${p.id} block ${i + 1}`;
    const order = b.parts.map((x) => ROLES.indexOf(x.role));
    if (order.some((r, k) => k > 0 && r < order[k - 1])) out.push(`${at}: parts out of order (${b.parts.map((x) => x.role).join(', ')})`);
    for (const r of ROLES) if (!b.parts.some((x) => x.role === r)) out.push(`${at}: no ${r}`);
    const mins = minsOf(b.parts);
    if (mins < T.dayMins.min || mins > T.dayMins.max) out.push(`${at}: ${mins} minutes, not about 15`);
    for (const r of ROLES) {
      const m = minsOf(b.parts, r);
      if (Math.abs(m - T.roleMins[r]) > T.roleSlack) out.push(`${at}: ${r} ${m} minutes, not about ${T.roleMins[r]}`);
    }
    const focus = b.parts.filter((x) => x.role === 'focus');
    if (focus.length > 2) out.push(`${at}: ${focus.length} focus exercises; one focus a day`);
    if (!b.focus.trim()) out.push(`${at}: no focus named`);
    for (const x of b.parts) {
      if (x.kind === 'ex' && !exercise(x.id)) out.push(`${at}: no exercise ${x.id}`);
      if (x.kind === 'ex' && x.role === 'body' && !BODY.includes(x.id)) out.push(`${at}: ${x.id} is not body or breath`);
    }
    out.push(...warmUpProblems(b.parts, at));
  });
  /* "Plus a Learn lesson about twice a week" */
  const want = lessonDays(p.days).length;
  if (p.lessons.length < want) out.push(`${p.id}: ${p.lessons.length} lessons for ${want} lesson days`);
  for (const id of p.lessons) if (!lessonById(id)) out.push(`${p.id}: no lesson ${id}`);
  return out;
}

/** "Warm-up order: body before voice, breath before tone, straw, trills and
    hums before open sounds, middle before the edges, down before up, slow
    before fast, quiet before loud, big leaps and belting last." */
export function warmUpProblems(parts: readonly Part[], at: string): string[] {
  const out: string[] = [];
  const ex = parts.filter((x): x is ExPart => x.kind === 'ex');
  const idx = (f: (x: ExPart) => boolean) => ex.map((x, i) => (f(x) ? i : -1)).filter((i) => i >= 0);
  const firstVoice = idx((x) => !BODY.includes(x.id))[0] ?? Infinity;
  if (idx((x) => BODY.includes(x.id)).some((i) => i > firstVoice)) out.push(`${at}: body or breath after the voice`);
  const warm = ex.filter((x) => x.role === 'warmup');
  const open = warm.map((x, i) => (CLOSED.includes(x.id) ? -1 : i)).filter((i) => i >= 0);
  const closed = warm.map((x, i) => (CLOSED.includes(x.id) ? i : -1)).filter((i) => i >= 0);
  if (open.length && closed.some((i) => i > open[0])) out.push(`${at}: an open sound before straw, trills and hums`);
  const up = warm.map((x, i) => (DOWNWARD.includes(x.id) ? -1 : i)).filter((i) => i >= 0 && !CLOSED.includes(warm[i].id));
  const down = warm.map((x, i) => (DOWNWARD.includes(x.id) ? i : -1)).filter((i) => i >= 0);
  if (up.length && down.some((i) => i > up[0])) out.push(`${at}: up before down in the warm-up`);
  const quietThenLoud = warm.findIndex((x) => !exercise(x.id)?.quiet);
  if (quietThenLoud >= 0 && warm.slice(quietThenLoud).some((x) => exercise(x.id)?.quiet && !CLOSED.includes(x.id))) out.push(`${at}: loud before quiet in the warm-up`);
  /* slow before fast: a warm-up step at a higher level than the one after it */
  if (warm.some((x, i) => i > 0 && x.level < warm[i - 1].level)) out.push(`${at}: fast before slow in the warm-up`);
  /* middle before the edges; big leaps and belting last */
  if (warm.some((x) => BIG.includes(x.id))) out.push(`${at}: big leaps in the warm-up`);
  const big = idx((x) => BIG.includes(x.id));
  const lastFocus = Math.max(-1, ...idx((x) => x.role === 'focus'));
  if (big.some((i) => i < lastFocus)) out.push(`${at}: a big leap before the rest of the focus`);
  return out;
}
