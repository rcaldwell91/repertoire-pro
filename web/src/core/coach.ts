import { atLevel, exercise, exerciseSecs, STEP_SECS, type Level } from './exercises';
import type { Range } from './notemap';
import { BELT, BIG } from './program-tuning.ts';
import { difficultiesOf } from './levels';

/* "Coach me" (Big build 8, Part 4; decided by Robert 7 Dec): one guided
   session. The app's own rules pick each step and adapt after each take;
   no AI per take. The AI (the existing service) only answers questions
   typed between takes and writes the short closing note, and the session
   works fully without it. All numbers are drafts. The rules in words are
   web/docs/coach.md, checked against COACH_RULES (coach.test.ts). */

export const MINUTES = [10, 20, 30] as const;
export type Minutes = (typeof MINUTES)[number];
export const FEELS = ['good', 'okay', 'tired', 'sore'] as const;
export type Feel = (typeof FEELS)[number];

export const COACH_TUNING = {
  /** a take under this share right: easier, or the same again */
  struggle: 60,
  /** at or over this: a step up */
  wellDone: 85,
  /** how many times one exercise is tried while struggling before moving on */
  maxTries: 2,
  /** a sore throat: the session is gentle and no longer than this */
  soreMins: 10,
  /** a lesson and a song line only in sessions of at least this long */
  extrasFrom: 20,
} as const;

/** quiet, gentle warm-ups for a sore or tired day (all never locked) */
export const GENTLE = ['hum', 'straw', 'liptrill', 'tonguefwd'] as const;
/** the warm-ups a session starts with, in turn */
export const WARMUPS = ['liptrill', 'hum', 'straw', 'siren', 'buzz'] as const;

export type CoachStep =
  | { readonly kind: 'ex'; readonly ex: string; readonly difficulty: Level; readonly role: 'warmup' | 'focus'; readonly tries?: number }
  | { readonly kind: 'lesson'; readonly id: string }
  | { readonly kind: 'part' };

export interface Recent {
  readonly app_ex_id: string;
  readonly level?: number | null;
  readonly pct?: number | null;
}

export interface CoachIn {
  readonly mins: Minutes;
  readonly feel: Feel;
  readonly range: Range;
  /** what is open to the singer (core/levels): never a locked step */
  readonly open: (id: string, d: Level) => boolean;
  readonly lessonOpen: (id: string) => boolean;
  /** today's program focus, when one is under way (already free of locked items) */
  readonly program?: ReadonlyArray<{ readonly id: string; readonly level: Level }>;
  /** the exercises a singer can be scored on at their level, weakest first is picked from these */
  readonly pool: readonly string[];
  /** recent results, for the weakest first */
  readonly recent: readonly Recent[];
  /** yesterday's check-in asked for an easier day */
  readonly easedYesterday?: boolean;
  /** an open lesson not yet done, beside today's focus, if any */
  readonly lesson?: string | null;
  /** a song split into parts, ready for Practice a part */
  readonly hasSong?: boolean;
}

const secsOf = (s: CoachStep, range: Range): number => {
  if (s.kind === 'lesson') return 180;
  if (s.kind === 'part') return 180;
  const e = exercise(s.ex);
  return (e ? exerciseSecs(atLevel(e, s.difficulty), range) : 60) + STEP_SECS;
};
const lowestOpen = (id: string, open: CoachIn['open']): Level | null => {
  const e = exercise(id);
  return e ? (difficultiesOf(e).find((d) => open(id, d)) ?? null) : null;
};
const isQuiet = (id: string) => !!exercise(id)?.quiet;

/** the session, built from the program, yesterday's check-in, recent results and the singer level */
export function buildSession(x: CoachIn): CoachStep[] {
  const T = COACH_TUNING;
  const sore = x.feel === 'sore';
  const tired = x.feel === 'tired';
  const budget = (sore ? Math.min(x.mins, T.soreMins) : x.mins) * 60;
  const out: CoachStep[] = [];
  let used = 0;
  const add = (s: CoachStep) => {
    out.push(s);
    used += secsOf(s, x.range);
  };
  /* a warm-up always first: one, or two in a longer session; gentle ones when sore or tired */
  /* (warm-ups have levels now, so only the open ones: Big build 10) */
  const openOnes = (list: readonly string[]) => list.filter((id) => lowestOpen(id, x.open) != null);
  const warm = openOnes(sore || tired ? GENTLE : WARMUPS);
  const warmN = x.mins >= 20 && !sore ? 2 : 1;
  for (const id of warm.slice(0, warmN)) add({ kind: 'ex', ex: id, difficulty: lowestOpen(id, x.open) ?? 1, role: 'warmup' });
  /* sore: gentle exercises only, then it ends */
  if (sore) {
    for (const id of openOnes(GENTLE).filter((g) => !out.some((o) => o.kind === 'ex' && o.ex === g))) if (used + secsOf({ kind: 'ex', ex: id, difficulty: 1, role: 'focus' }, x.range) <= budget) add({ kind: 'ex', ex: id, difficulty: 1, role: 'focus' });
    return out;
  }
  /* the focus: today's program, or the singer's weakest exercises at their level */
  const eased = tired || !!x.easedYesterday;
  const avg = (id: string) => {
    const v = x.recent.filter((r) => r.app_ex_id === id && typeof r.pct === 'number').map((r) => r.pct as number);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 50;
  };
  const wanted = x.program?.length ? x.program.map((p) => ({ id: p.id, level: p.level }))
    : [...x.pool].sort((a, b) => avg(a) - avg(b)).map((id) => ({ id, level: null as Level | null }));
  for (const w of wanted) {
    if (out.some((s) => s.kind === 'ex' && s.ex === w.id)) continue;
    if (eased && (BIG.includes(w.id) || BELT.includes(w.id))) continue;
    if (tired && !isQuiet(w.id)) continue;
    let d = w.level ?? lowestOpen(w.id, x.open);
    if (d == null) continue;
    if (eased && d > 1 && x.open(w.id, (d - 1) as Level)) d = (d - 1) as Level;
    if (!x.open(w.id, d)) d = lowestOpen(w.id, x.open);
    if (d == null) continue;
    const s: CoachStep = { kind: 'ex', ex: w.id, difficulty: d, role: 'focus' };
    if (used + secsOf(s, x.range) > budget && out.some((o) => o.kind === 'ex' && o.role === 'focus')) break;
    add(s);
  }
  /* one short lesson, and near the end one line of a split song (longer sessions) */
  if (x.mins >= T.extrasFrom && x.lesson && x.lessonOpen(x.lesson)) out.push({ kind: 'lesson', id: x.lesson });
  if (x.mins >= T.extrasFrom && x.hasSong) out.push({ kind: 'part' });
  return out;
}

/** After a take: the queue from the next step on, adapted by the rules.
    pct null: the take wasn't scored (too noisy, too short): the same step
    is offered again, and nothing is counted. */
export function adapt(queue: readonly CoachStep[], at: number, pct: number | null, open: CoachIn['open']): { queue: CoachStep[]; next: number; said: AdaptSaid } {
  const T = COACH_TUNING;
  const q = [...queue];
  const s = q[at];
  if (!s || s.kind !== 'ex') return { queue: q, next: at + 1, said: 'next' };
  if (pct == null) return { queue: q, next: at, said: 'again' };
  if (s.role === 'warmup') return { queue: q, next: at + 1, said: 'next' };
  const tries = (s.tries ?? 1);
  if (pct < T.struggle) {
    if (tries >= T.maxTries) return { queue: q, next: at + 1, said: 'next' };
    const easier = ([1, 2, 3] as Level[]).filter((d) => d < s.difficulty && open(s.ex, d)).pop();
    q.splice(at + 1, 0, { ...s, difficulty: easier ?? s.difficulty, tries: tries + 1 });
    return { queue: q, next: at + 1, said: easier ? 'easier' : 'again' };
  }
  if (pct >= T.wellDone) {
    const harder = ([1, 2, 3] as Level[]).find((d) => d > s.difficulty && open(s.ex, d));
    if (harder && !q.slice(at + 1).some((x) => x.kind === 'ex' && x.ex === s.ex && x.difficulty === harder)) {
      q.splice(at + 1, 0, { ...s, difficulty: harder, tries: 1 });
      return { queue: q, next: at + 1, said: 'harder' };
    }
  }
  return { queue: q, next: at + 1, said: 'next' };
}
export type AdaptSaid = 'next' | 'again' | 'easier' | 'harder';

/** The rules, as Robert reads them: what the session sees, and what it does
    next. web/docs/coach.md holds this same table (coach.test.ts). */
export const COACH_RULES: ReadonlyArray<readonly [string, string]> = [
  ["Today's session started from Home", 'Asks two things: how much time today (10, 20 or 30 minutes), and how the voice feels (good, okay, tired, sore).'],
  ['Any session', 'Starts with a warm-up: one in 10 minutes, two in 20 or 30.'],
  ['A program under way', "Today's program focus, in its order, at its levels."],
  ['No program', "The singer's open exercises at their level, weakest recent scores first."],
  ["Yesterday's check-in was bad, or the throat was sore", 'Each focus one difficulty easier; no big leaps or belting.'],
  ['The voice feels tired today', 'Quiet exercises only, one difficulty easier, gentle warm-ups.'],
  ['The voice feels sore today', 'Gentle, quiet exercises only, 10 minutes at most, and an End button on every step. Never pushes through pain; never diagnoses.'],
  ['A locked exercise or difficulty', 'Never in the session.'],
  ['A take under 60% right', 'The same exercise one difficulty easier, or the same again; after two tries, the next exercise.'],
  ['A take 60% to 84% right', 'The next exercise.'],
  ['A take 85% right or more', 'One difficulty up if it is open; otherwise the next exercise.'],
  ['A take too noisy or too short to score', 'Not scored and not counted; the same step is offered again.'],
  ['A session of 20 or 30 minutes', 'One short lesson after the exercises, if an open one is not yet done.'],
  ['A session of 20 or 30 minutes, and a song split into parts', 'Near the end, offers one line of it in Practice a part of a song, with that day\'s sound.'],
  ['Time picked', 'Steps are added until the time is used; minutes are never counted as a win.'],
  ['Stop tapped', 'Ends at once; every take already sung stays saved.'],
  ['The end', "Wins first (each exercise's best take today), then the check-in, then the streak. Finishing counts as the practice day."],
  ['Close to the next level: every take its check uses reached the pass mark today', "Says so, and offers that level's check."],
  ['A question typed between takes', 'Canta answers it (the existing service, its daily limits). Never while singing; never by voice.'],
  ['The end, Canta available', 'One short closing note from Canta, after the wins. Without Canta the session is the same, with no note.'],
];

/** the rules as a table, for web/docs/coach.md */
export function coachTable(): string {
  return ['| What it sees | What it does next |', '|---|---|', ...COACH_RULES.map(([a, b]) => `| ${a} | ${b} |`)].join('\n') + '\n';
}
