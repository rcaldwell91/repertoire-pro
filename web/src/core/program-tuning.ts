/* The program rules' numbers and lists (Robert, Big build 3; the rules are
   core/program-rules, the spec web/docs/programs.md), kept apart with no
   imports so the browser checks can read them as they are. */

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

/** semi-occluded sounds: straw, trills and hums (and the "ng" siren): before open sounds in a warm-up */
export const CLOSED = ['straw', 'liptrill', 'buzz', 'raspberry', 'tonguetrill', 'cheekpuffs', 'chewhum', 'hum', 'siren'];
/** body and breath: before the voice */
export const BODY = ['posture', 'neckrelease', 'tensioncheck', 'hiss', 'farinelli', 'pulses'];
/** big leaps and belting: last, never early in a session, never the day after a sore throat */
export const BIG = ['octleap', 'octrep', 'arp19', 'bwoop'];
/** belting: the bright "nay" (research report part B: "safe belting"); last in the focus, never the day after a sore throat */
export const BELT = ['nay'];
/** sounds that come down: before those that go up, in a warm-up */
export const DOWNWARD = ['descend', 'wah'];

/** the days, from the first (0), that bring a Learn lesson: about twice a week */
export function lessonDays(days: number): number[] {
  const out: number[] = [];
  for (let d = 0; d < days; d++) if (d % 7 === 1 || d % 7 === 4) out.push(d);
  return out;
}


/** the weekly wrap-up's and the monthly page's numbers (Big build 4), in one
    place to tune; none of them was measured on real singers yet */
export const WEEK_TUNING = {
  /** a rating this low or lower (of 5), comfort or confidence, is a low one */
  lowRating: 2,
  /** with the week's average score (%) under this ... */
  lowScorePct: 60,
  /** ... over at least this many scored sessions, so it is sure */
  lowScoreMin: 3,
  /** "better than last week": this many sessions in each week, at least */
  betterMinEach: 2,
  /** a range retest is offered from the wrap-up once this many days have passed since the last test, and since the last offer */
  rangeEveryDays: 28,
  /** a month's average is shown only with this many sessions behind it */
  minPerMonth: 3,
  /** months shown on the monthly page */
  monthsShown: 6,
  /** a month's days-a-week counts only with this many days of it to count */
  minDaysForWeekRate: 7,
} as const;
