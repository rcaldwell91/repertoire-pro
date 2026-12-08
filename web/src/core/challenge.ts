import { BINS } from './bins';
import type { Level } from './exercises';
import type { Row } from './weeks';
import { addDays } from './weeks';
import { dayOf } from './streak';

/* Personal records and the weekly challenge (Big build 8, Part 5). Drafts.
   - A record: per exercise and difficulty, never mixed; only from takes the
     app scored (a share right was saved). Shown quietly after a take.
   - One challenge a week, from the singer's weakest area: the sub-group
     whose scored takes in the four weeks before this week averaged lowest.
     Shown on Today and in the weekly wrap-up. Missing it gets no message.
   - No rankings, leaderboards, confetti, mascots or coins. */

export const CHALLENGE_DAYS = 3;
const LOOK_BACK = 28;
const MIN_TAKES = 2;

/** the best share right at one exercise and difficulty, from scored takes only; null with none */
export function recordOf(rows: ReadonlyArray<{ app_ex_id: string; level?: number | null; pct?: number | null }>, id: string, level: Level): number | null {
  const v = rows.filter((r) => r.app_ex_id === id && (r.level ?? level) === level && typeof r.pct === 'number').map((r) => r.pct as number);
  return v.length ? Math.max(...v) : null;
}

/** Monday of the week a day falls in */
export function mondayOf(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return addDays(day, -wd);
}

export interface Challenge {
  readonly ex: string;
  readonly level: Level;
  readonly sub: string;
  readonly days: number;
  readonly from: string;
}

/** This week's challenge, from the four weeks before it (so it never moves mid-week); null when there is too little to go on */
export function challengeFor(rows: readonly Row[], today: string, open: (id: string, d: Level) => boolean): Challenge | null {
  const from = mondayOf(today);
  const since = addDays(from, -LOOK_BACK);
  const before = rows.filter((r) => typeof r.pct === 'number' && dayOf(r.created_at) >= since && dayOf(r.created_at) < from && BINS[r.app_ex_id] && BINS[r.app_ex_id].bin !== 'Warm-ups');
  const bySub = new Map<string, number[]>();
  for (const r of before) (bySub.get(BINS[r.app_ex_id].sub) ?? bySub.set(BINS[r.app_ex_id].sub, []).get(BINS[r.app_ex_id].sub)!).push(r.pct as number);
  const avg = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const subs = [...bySub.entries()].filter(([, v]) => v.length >= MIN_TAKES).sort((a, b) => avg(a[1]) - avg(b[1]) || a[0].localeCompare(b[0]));
  for (const [sub] of subs) {
    /* in it: the exercise sung there with the lowest average, at the level it was mostly sung */
    const ids = [...new Set(before.filter((r) => BINS[r.app_ex_id].sub === sub).map((r) => r.app_ex_id))];
    const exAvg = (id: string) => avg(before.filter((r) => r.app_ex_id === id).map((r) => r.pct as number));
    for (const ex of ids.sort((a, b) => exAvg(a) - exAvg(b) || a.localeCompare(b))) {
      const levels = before.filter((r) => r.app_ex_id === ex).map((r) => (r.level ?? 1) as Level);
      const level = ([1, 2, 3] as Level[]).sort((a, b) => levels.filter((x) => x === b).length - levels.filter((x) => x === a).length)[0];
      if (open(ex, level)) return { ex, level, sub, days: CHALLENGE_DAYS, from };
    }
  }
  return null;
}

/** the days this week the challenge's exercise was sung at its level */
export function challengeDays(rows: readonly Row[], c: Challenge): number {
  const to = addDays(c.from, 7);
  return new Set(rows.filter((r) => r.app_ex_id === c.ex && (r.level ?? 1) === c.level && dayOf(r.created_at) >= c.from && dayOf(r.created_at) < to)
    .map((r) => dayOf(r.created_at))).size;
}
