import type { Level } from './exercises';
import { BELT, BIG, lessonDays, PROGRAM_TUNING } from './program-tuning.ts';
import type { Block, ExPart, Part, Program, SongPart } from './program-rules';
import { dayOf } from './streak.ts';

/* Programs in the app (Robert, Big build 3, Part 3; rule-based, no AI). Three
   presets (the 15-day one added Build 13), both DRAFT for Robert and his singers, by the rules in
   core/program-rules (spec: web/docs/programs.md). Every exercise and lesson
   is the app's own, by its real id. The choices made in building them are
   listed in REPORTS/latest.md (Build 3, Part 3). */

const ex = (role: ExPart['role'], id: string, level: Level, mins: number): ExPart => ({ kind: 'ex', role, id, level, mins });
const song = (to: SongPart['to']): SongPart => ({ kind: 'song', role: 'song', to, mins: 4 });

/* ---- "Pitch and top range", 30 days (from Robert's 3 Dec test program, as his brief describes it) ---- */
const PT_BODY = [ex('body', 'posture', 1, 1), ex('body', 'hiss', 1, 1)];
/* warm-up: lip-trill slides, then "mum" five-note (closed before open; quiet; middle of the range) */
const PT_WARM = [ex('warmup', 'liptrill', 1, 1.5), ex('warmup', 'mum', 1, 1.5)];
const PT_COOL = [ex('cooldown', 'hum', 1, 2)];
const pt = (days: number, focus: string, parts: Part[], to: SongPart['to'] = 'line', light = false, warm: Part[] = PT_WARM): Block =>
  ({ days, focus, light, parts: [...PT_BODY, ...warm, ...parts, song(to), ...PT_COOL] });

export const PITCH_TOP: Program = {
  id: 'pitchtop', name: 'Pitch and top range', line: 'Hit more notes, reach a little higher, and hear 1-3-5-8.', draft: true, days: 30, next: 'foundations',
  goals: [
    { id: 'notes', line: 'By the end, you can hit more notes in Match the note, at the same level.', test: { ex: 'match', level: 1, by: 'pct' } },
    { id: 'top', line: 'By the end, you can sing a higher top note in Find your range.', test: { ex: 'rangecheck', level: 1, by: 'top' } },
    { id: 'chord', line: 'By the end, you can sing 1-3-5-8 back in tune in Sing the interval.', test: { ex: 'interval', level: 2, by: 'pct' } },
  ],
  blocks: [
    /* week 1: pitch: falling 5-4-3-2-1 on "oo", and the ear */
    pt(6, 'Pitch', [ex('focus', 'descend', 1, 2), ex('focus', 'match', 1, 2)]),
    /* week 2 adds the 1-3-5-8 arpeggio (on a lip trill) and sings it back */
    pt(6, 'Pitch and 1-3-5-8', [ex('focus', 'liptrill', 2, 2), ex('focus', 'interval', 2, 2)]),
    /* week 3: top range, kept light: lip trill an octave and a half, then "nay" five-note last; the siren in the warm-up */
    pt(5, 'Top range', [ex('focus', 'liptrill', 3, 2), ex('focus', 'nay', 1, 2)], 'line', false,
      [ex('warmup', 'liptrill', 1, 1), ex('warmup', 'siren', 1, 1), ex('warmup', 'mum', 1, 1)]),
    /* a lighter block */
    pt(4, 'Pitch, lighter', [ex('focus', 'descend', 1, 2), ex('focus', 'match', 1, 2)], 'line', true),
    /* week 4 adds a held-note drill and a longer song section */
    pt(5, 'Holding the note', [ex('focus', 'holdnote', 1, 2), ex('focus', 'nay', 1, 2)], 'part'),
    pt(4, 'Holding the note, and 1-3-5-8', [ex('focus', 'holdnote', 2, 2), ex('focus', 'interval', 2, 2)], 'part'),
  ],
  /* theory twice a week, in Robert's order, then the 1-3-5-8, range and key lessons */
  lessons: ['notenames', 'steps', 'major', 'degrees', 'jumps', 'key', 'onethreefive', 'range', 'choosekey'],
};

/* ---- "Foundations", 60 days: breath, clean starts, registers, pitch and words, one focus per block ---- */
const F_BODY = [ex('body', 'posture', 1, 1), ex('body', 'hiss', 1, 1)];
const F_WARM = [ex('warmup', 'liptrill', 1, 1.5), ex('warmup', 'mum', 1, 1.5)];
const F_COOL = [ex('cooldown', 'hum', 1, 2)];
const fb = (focus: string, parts: Part[], light = false, warm: Part[] = F_WARM): Block =>
  ({ days: 5, focus, light, parts: [...F_BODY, ...warm, ...parts, song('line'), ...F_COOL] });

export const FOUNDATIONS: Program = {
  id: 'foundations', name: 'Foundations', line: 'Breath, clean starts, your gears, pitch and words: one at a time.', draft: true, days: 60,
  goals: [
    { id: 'breath', line: 'By the end, you can hold a steady hiss for longer.', test: { ex: 'hiss', level: 1, by: 'seconds' } },
    { id: 'starts', line: 'By the end, you can land more of the notes in Mum, at the same level.', test: { ex: 'mum', level: 1, by: 'pct' } },
    { id: 'notes', line: 'By the end, you can hit more notes in Match the note, at the same level.', test: { ex: 'match', level: 1, by: 'pct' } },
    { id: 'words', line: 'By the end, you can keep the notes while saying the words in Red leather.', test: { ex: 'redleather', level: 1, by: 'pct' } },
  ],
  blocks: [
    fb('Breath', [ex('focus', 'sustain', 1, 4)]),
    fb('Breath', [ex('focus', 'sustain', 2, 4)]),
    fb('Clean starts', [ex('focus', 'wah', 1, 2), ex('focus', 'mum', 2, 2)]),
    fb('Breath and starts, lighter', [ex('focus', 'sustain', 1, 2), ex('focus', 'wah', 1, 2)], true),
    fb('Your gears', [ex('focus', 'descend', 1, 2), ex('focus', 'noo', 1, 2)], false, [ex('warmup', 'liptrill', 1, 1), ex('warmup', 'siren', 1, 1), ex('warmup', 'mum', 1, 1)]),
    fb('Your gears', [ex('focus', 'descend', 2, 2), ex('focus', 'mee', 1, 2)], false, [ex('warmup', 'liptrill', 1, 1), ex('warmup', 'siren', 1, 1), ex('warmup', 'mum', 1, 1)]),
    fb('Pitch', [ex('focus', 'match', 1, 2), ex('focus', 'threestep', 1, 2)]),
    fb('Pitch, lighter', [ex('focus', 'match', 1, 2), ex('focus', 'descend', 1, 2)], true),
    fb('Words', [ex('focus', 'vowels', 1, 2), ex('focus', 'redleather', 1, 2)]),
    fb('Words', [ex('focus', 'vowels', 2, 2), ex('focus', 'peterpiper', 1, 2)]),
    fb('Pitch and words', [ex('focus', 'match', 2, 2), ex('focus', 'redleather', 2, 2)]),
    fb('Pitch and words, lighter', [ex('focus', 'match', 1, 2), ex('focus', 'vowels', 1, 2)], true),
  ],
  lessons: ['howsound', 'support', 'onset', 'registers', 'cracks', 'notenames', 'steps', 'major', 'degrees', 'vowels', 'tone', 'range', 'warmup', 'rest',
    'stick', 'tosong', 'habit'],
};

/* ---- "First steps", 15 days (Robert, 9 Dec, Build 12 Part 8: "a 15-day general program as a draft"):
   something anyone can follow; breath, clean starts, then pitch, kept light; ends by offering Foundations ---- */
const FS_BODY = [ex('body', 'posture', 1, 1), ex('body', 'hiss', 1, 1)];
const FS_WARM = [ex('warmup', 'liptrill', 1, 1.5), ex('warmup', 'mum', 1, 1.5)];
const FS_COOL = [ex('cooldown', 'hum', 1, 2)];
const fs = (focus: string, parts: Part[], light = false): Block =>
  ({ days: 5, focus, light, parts: [...FS_BODY, ...FS_WARM, ...parts, song('line'), ...FS_COOL] });

export const FIRST_STEPS: Program = {
  id: 'firststeps', name: 'First steps', line: 'Two easy weeks: breath, clean starts, pitch.', draft: true, days: 15, next: 'foundations',
  goals: [
    { id: 'breath', line: 'By the end, you can hold a steady hiss for longer.', test: { ex: 'hiss', level: 1, by: 'seconds' } },
    { id: 'starts', line: 'By the end, you can land more of the notes in Mum, at the same level.', test: { ex: 'mum', level: 1, by: 'pct' } },
    { id: 'notes', line: 'By the end, you can hit more notes in Match the note, at the same level.', test: { ex: 'match', level: 1, by: 'pct' } },
  ],
  blocks: [
    fs('Breath', [ex('focus', 'sustain', 1, 4)]),
    fs('Clean starts', [ex('focus', 'gee', 1, 2), ex('focus', 'mum', 1, 2)]),
    fs('Pitch, lighter', [ex('focus', 'match', 1, 2), ex('focus', 'threestep', 1, 2)], true),
  ],
  lessons: ['howsound', 'support', 'onset', 'echo'],
};

export const PROGRAMS: readonly Program[] = [FIRST_STEPS, PITCH_TOP, FOUNDATIONS];
/* plans the app's AI made for this singer (Big build 5, Part E), each only
   once it passed the same rules check as the presets (core/aiplan) */
const made = new Map<string, Program>();
export function addMadeProgram(p: Program): void {
  made.set(p.id, p);
}
export const programById = (id: string | null | undefined) => PROGRAMS.find((p) => p.id === id) ?? (id ? made.get(id) : undefined);
/** "week 3 offers moving up where consistent" (Pitch and top range); Foundations from the start */
export const OFFERS_FROM: Record<string, number> = { firststeps: 0, pitchtop: 14, foundations: 0 };

/* ---------------- a day of a program ---------------- */

export type Felt = 'good' | 'okay' | 'bad';
export type Throat = 'fine' | 'tired' | 'sore';
export interface Checkin {
  readonly day: string;
  readonly felt: Felt;
  readonly throat: Throat;
  readonly note?: string;
}

/** a part of today's plan: its key (to tick), and a goal's start or end test, or the day's lesson */
export type PlannedPart =
  | (ExPart & { readonly key: string; readonly test?: string })
  | (SongPart & { readonly key: string })
  | { readonly kind: 'lesson'; readonly role: 'lesson'; readonly id: string; readonly key: string };

export interface DayPlan {
  /** 1-based day of the program, and how many days */
  readonly day: number;
  readonly of: number;
  readonly block: number;
  readonly focus: string;
  readonly parts: readonly PlannedPart[];
  /** eased after yesterday's check-in, or for the whole week after a hard one (Build 4) */
  readonly eased: boolean;
  /** why: yesterday's check-in, or the week */
  readonly easedFor: 'yesterday' | 'week' | null;
  /** the goals tested today (the first day and the last) */
  readonly tests: readonly string[];
  /** past the last day: the program is done */
  readonly over: boolean;
}

export interface PlanContext {
  /** the check-in from the day before, if any */
  readonly yesterday?: Checkin | null;
  /** levels moved up, by exercise */
  readonly moves?: Readonly<Record<string, Level>>;
  /** goals not met at the last block's end: their exercise comes back in the next block */
  readonly unmet?: readonly string[];
  /** weeks of the program made easier after a hard one (the weekly wrap-up, Build 4), from 1 */
  readonly easyWeeks?: readonly number[];
  /** exercises the singer added to a week after a take (Build 6, Part 6): by week, from 1 */
  readonly extras?: Readonly<Record<string, readonly string[]>>;
  /** singer levels (Big build 8, Part 3): whether an exercise at a difficulty, or a lesson, is open to this singer.
      A program never holds a locked item and never blocks: a locked one is sung at an open difficulty, or
      swapped for an open one from its own group, or left out */
  readonly open?: (id: string, level: Level) => boolean;
  readonly lessonOpen?: (id: string) => boolean;
  /** the exercises in an exercise's own group (core/bins), for a swap */
  readonly sameGroup?: (id: string) => readonly string[];
}

/** a day's parts with nothing locked (see PlanContext.open) */
export function onlyOpen(parts: readonly PlannedPart[], ctx: PlanContext): PlannedPart[] {
  const { open, lessonOpen } = ctx;
  if (!open) return [...parts];
  const out: PlannedPart[] = [];
  for (const x of parts) {
    if (x.kind === 'lesson') {
      if (!lessonOpen || lessonOpen(x.id)) out.push(x);
      continue;
    }
    if (x.kind !== 'ex') {
      out.push(x);
      continue;
    }
    if (open(x.id, x.level)) {
      out.push(x);
      continue;
    }
    const lower = ([3, 2, 1] as Level[]).find((l) => l < x.level && open(x.id, l));
    if (lower) {
      out.push({ ...x, level: lower });
      continue;
    }
    const alt = (ctx.sameGroup?.(x.id) ?? []).find((id) => id !== x.id && !parts.some((p) => p.kind === 'ex' && p.id === id) && !out.some((p) => p.kind === 'ex' && p.id === id) &&
      ([1, 2, 3] as Level[]).some((l) => open(id, l)));
    if (alt) out.push({ ...x, id: alt, level: ([1, 2, 3] as Level[]).find((l) => open(alt, l)) as Level, key: x.key + ':' + alt });
  }
  return out;
}

/** the program's week a day (0-based) falls in, from 1 */
export const weekOfDay = (day: number): number => Math.floor(Math.max(0, day) / 7) + 1;

/** days since the start, on the phone's calendar (the start day is 0) */
export function dayIndex(started: string, today: string = dayOf(Date.now())): number {
  const [a, b] = [started, today].map((d) => {
    const [y, m, dd] = d.split('-').map(Number);
    return Date.UTC(y, m - 1, dd);
  });
  return Math.round((b - a) / 86400e3);
}

/** the block a day (0-based) falls in, and the day it starts */
export function blockAt(p: Program, day: number): { index: number; start: number } {
  let start = 0;
  for (let i = 0; i < p.blocks.length; i++) {
    if (day < start + p.blocks[i].days) return { index: i, start };
    start += p.blocks[i].days;
  }
  return { index: p.blocks.length - 1, start: start - p.blocks[p.blocks.length - 1].days };
}

/** whether a check-in asks for an easier day after it */
export const easesAfter = (c: Checkin | null | undefined) => !!c && (c.felt === 'bad' || c.throat === 'sore');

/** today's plan: the block's routine, in order, with the goal tests on the first and last days, a lesson on lesson days, levels moved up, and eased after a bad or sore check-in */
export function planFor(p: Program, day: number, ctx: PlanContext = {}): DayPlan {
  const over = day >= p.days;
  const d = Math.min(Math.max(day, 0), p.days - 1);
  const { index, start } = blockAt(p, d);
  const b = p.blocks[index];
  const afterYesterday = easesAfter(ctx.yesterday);
  const easyWeek = (ctx.easyWeeks ?? []).includes(weekOfDay(d));
  const eased = afterYesterday || easyWeek;
  const moves = ctx.moves ?? {};
  let parts: PlannedPart[] = b.parts.map((x, k) => {
    if (x.kind !== 'ex') return { ...x, key: 'song' };
    let level = x.role === 'focus' && moves[x.id] && moves[x.id] > x.level ? moves[x.id] : x.level;
    if (eased && x.role === 'focus') level = Math.max(1, level - 1) as Level;
    return { ...x, level, key: `${x.role}:${x.id}:${k}` };
  });
  /* after a bad day or a sore throat: no big leaps or belting, and the focus a level easier */
  if (eased) parts = parts.filter((x) => !(x.kind === 'ex' && (BIG.includes(x.id) || BELT.includes(x.id))));
  /* a goal not met: its exercise comes back, as the block's second focus, from the block's first day */
  const unmet = (ctx.unmet ?? []).map((g) => p.goals.find((x) => x.id === g)).filter((g): g is Program['goals'][number] => !!g && g.test.by === 'pct');
  for (const g of unmet) {
    if (parts.some((x) => x.kind === 'ex' && x.id === g.test.ex && x.role === 'focus')) continue;
    const at = parts.map((x) => x.role).lastIndexOf('focus');
    if (at < 0) continue;
    const focus = parts.filter((x) => x.role === 'focus');
    if (focus.length >= 2) continue;
    parts.splice(at + 1, 0, { kind: 'ex', role: 'focus', id: g.test.ex, level: g.test.level, mins: 2, key: `focus:${g.test.ex}:back` });
  }
  /* the goals tested on the first day and the last, after the warm-up */
  const tests = d === 0 || d === p.days - 1 ? p.goals.map((g) => g.id) : [];
  if (tests.length) {
    const at = parts.map((x) => x.role).lastIndexOf('warmup') + 1;
    const add = p.goals.filter((g) => !parts.some((x) => x.kind === 'ex' && x.id === g.test.ex && x.level === g.test.level && x.role !== 'cooldown'))
      .map((g): PlannedPart => ({ kind: 'ex', role: 'focus', id: g.test.ex, level: g.test.level, mins: 2, key: `test:${g.id}`, test: g.id }));
    parts.splice(at, 0, ...add);
  }
  /* added by the singer after a take (Build 6, Part 6): on every day of that week, before the cool-down, once */
  for (const id of ctx.extras?.[String(weekOfDay(d))] ?? []) {
    if (parts.some((x) => x.kind === 'ex' && x.id === id)) continue;
    if (eased && (BIG.includes(id) || BELT.includes(id))) continue;
    const at = parts.findIndex((x) => x.role === 'cooldown' || x.role === 'lesson');
    parts.splice(at < 0 ? parts.length : at, 0, { kind: 'ex', role: 'focus', id, level: 1, mins: 2, key: 'extra:' + id });
  }
  /* a Learn lesson about twice a week */
  const ld = lessonDays(p.days);
  const li = ld.indexOf(d);
  if (li >= 0 && p.lessons[li]) parts.push({ kind: 'lesson', role: 'lesson', id: p.lessons[li], key: 'lesson:' + p.lessons[li] });
  void start;
  parts = onlyOpen(parts, ctx);
  return { day: d + 1, of: p.days, block: index + 1, focus: b.focus, parts, eased, easedFor: afterYesterday ? 'yesterday' : easyWeek ? 'week' : null, tests, over };
}

/** Day 1 versus now (Big build 4): the exercise whose first take is kept on day 1, the program's first goal scored by pitch */
export function dayOneEx(p: Program): { ex: string; level: Level } {
  const g = p.goals.find((x) => x.test.by === 'pct') ?? p.goals[0];
  return { ex: g.test.ex, level: g.test.level };
}

/* ---------------- moving up: an offer, never a gate ---------------- */

export interface Scored {
  readonly app_ex_id: string;
  readonly level?: Level | null;
  readonly pct?: number | null;
  readonly seconds?: number | null;
  readonly created_at: string;
}

/** whether to offer moving an exercise up from a level: high scores at that level on enough sessions over enough separate days since `since` (brought forward after three good check-ins in a row) */
export function moveUpDue(rows: readonly Scored[], id: string, level: Level, since: string, goodRun = false): boolean {
  if (level >= 3) return false;
  const T = PROGRAM_TUNING;
  const high = rows.filter((r) => r.app_ex_id === id && (r.level ?? 1) === level && (r.pct ?? -1) >= T.moveUpPct && dayOf(r.created_at) >= since);
  const sessions = goodRun ? T.broughtForwardSessions : T.moveUpSessions;
  const days = goodRun ? T.broughtForwardDays : T.moveUpDays;
  return high.length >= sessions && new Set(high.map((r) => dayOf(r.created_at))).size >= days;
}

/** three "good" check-ins in a row, the last first */
export function goodRun(checkins: readonly Checkin[]): boolean {
  const last = [...checkins].sort((a, b) => b.day.localeCompare(a.day)).slice(0, PROGRAM_TUNING.goodDaysToBringForward);
  return last.length === PROGRAM_TUNING.goodDaysToBringForward && last.every((c) => c.felt === 'good');
}

/* ---------------- progress: start and end tests, checkpoints ---------------- */

/** the checkpoints: week 1, day 30, and day 66 for longer programs (1-based days) */
export function checkpoints(p: Program): number[] {
  return [7, 30, ...(p.days > 30 ? [66] : [])].filter((d) => d <= p.days);
}

export interface GoalProgress {
  readonly goal: string;
  /** the first measure since the start, and the latest up to a day; like with like, at the goal's level */
  readonly start: number | null;
  readonly now: number | null;
}

/** a goal's start and latest measure from results (pct or seconds), at the goal's level, from the start day up to `until` (inclusive); the top note comes from the range kept */
export function goalProgress(g: Program['goals'][number], rows: readonly Scored[], started: string, until: string, top?: { start: number | null; now: number | null }): GoalProgress {
  if (g.test.by === 'top') return { goal: g.id, start: top?.start ?? null, now: top?.now ?? null };
  const mine = rows.filter((r) => r.app_ex_id === g.test.ex && (r.level ?? 1) === g.test.level && dayOf(r.created_at) >= started && dayOf(r.created_at) <= until)
    .map((r) => ({ at: r.created_at, v: g.test.by === 'pct' ? r.pct : r.seconds }))
    .filter((r): r is { at: string; v: number } => typeof r.v === 'number')
    .sort((a, b) => a.at.localeCompare(b.at));
  return { goal: g.id, start: mine[0]?.v ?? null, now: mine.length > 1 ? mine[mine.length - 1].v : null };
}

/** whether a goal has moved forward so far (a later measure better than the first) */
export const goalMet = (x: GoalProgress) => x.start != null && x.now != null && x.now > x.start;

/* ---------------- today's time and voice (Robert, 14 Dec, Build 16) ---------------- */

/** how the voice feels today: the same four choices as Today's session (core/coach) */
export type FeelToday = 'good' | 'okay' | 'tired' | 'sore';
/** a lesson's minutes (lessons keep none of their own) */
const LESSON_MINS = 3;
/** a sore throat: no longer than this, as Today's session (core/coach) */
const SORE_MINS = 10;
/* the body warm-ups and the voice warm-ups are both warm-ups */
const warm = (x: PlannedPart): boolean => x.role === 'warmup' || x.role === 'body';
const partMins = (x: PlannedPart): number => (x.kind === 'lesson' ? LESSON_MINS : x.mins);
export interface FitDay {
  readonly parts: readonly PlannedPart[];
  /** how many of the day's parts were left out to fit */
  readonly left: number;
  readonly mins: number;
}
/** In a program, Start asks how much time and how the voice feels, and the day is trimmed to fit (Robert, 14 Dec,
    Build 16). In the day's own order; a warm-up always first; then what the day is for (its goal tests and focus),
    the cool-down, then the rest while there is time. Tired: quiet exercises only, the focus a difficulty easier.
    Sore: warm-ups, the cool-down and the lesson only, 10 minutes at most. Nothing is added that the day didn't hold. */
export function fitDay(parts: readonly PlannedPart[], mins: number, feel: FeelToday, quiet: (id: string) => boolean): FitDay {
  const budget = feel === 'sore' ? Math.min(mins, SORE_MINS) : mins;
  const gentle = feel === 'tired' || feel === 'sore';
  const allowed = parts.map((x, i) => ({ x, i })).filter(({ x }) => {
    if (feel === 'sore') return warm(x) || x.role === 'cooldown' || x.kind === 'lesson';
    if (feel === 'tired' && x.kind === 'ex' && x.role === 'focus') return quiet(x.id);
    return true;
  });
  const rank = (x: PlannedPart, i: number): number => {
    const first = (role: string) => allowed.find((a) => a.x.role === role)?.i === i;
    if (warm(x) && allowed.find((a) => warm(a.x))?.i === i) return 0;
    if (x.kind === 'ex' && x.role === 'focus') return x.test ? 1 : 2;
    if (x.role === 'cooldown' && first('cooldown')) return 3;
    if (warm(x)) return 4;
    if (x.kind === 'song') return 5;
    if (x.kind === 'lesson') return 6;
    return 7;
  };
  const order = [...allowed].sort((a, b) => rank(a.x, a.i) - rank(b.x, b.i) || a.i - b.i);
  const keep = new Set<number>();
  let used = 0;
  for (const { x, i } of order) {
    const m = partMins(x);
    /* the first warm-up always, whatever the time */
    if (keep.size === 0 || used + m <= budget) {
      keep.add(i);
      used += m;
    }
  }
  const kept = parts.flatMap((x, i): PlannedPart[] => {
    if (!keep.has(i)) return [];
    if (gentle && x.kind === 'ex' && x.role === 'focus') return [{ ...x, level: Math.max(1, x.level - 1) as Level }];
    return [x];
  });
  return { parts: kept, left: parts.length - kept.length, mins: budget };
}
