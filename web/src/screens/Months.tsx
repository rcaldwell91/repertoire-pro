/* Goal: see how things changed, month to month. */
import { NotKept, useScoresHidden } from '../ui/NotKept';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { copy, fill } from '../core/copy';
import { keyName } from '../core/notemap';
import { lessonById } from '../core/lessons';
import { WEEK_TUNING } from '../core/program-tuning';
import { dayOf } from '../core/streak';
import {
  averageByMonth, daysAWeekByMonth, feelByMonth, longestByMonth, monthsTo, pitchByMonth, rangeByMonth, type MonthValue, type Rating, type Row,
} from '../core/weeks';
import { byOf, keptRatings, myRows, pullRatings, rangesFound, type Mine } from '../data/weeks';
import { useUser } from '../shell/hooks';
import { back, navigate } from '../shell/router';
import { ChevronRight } from 'lucide-react';
import { BackButton } from '../ui/BackButton';
import { exName } from './Weeks';

/* Month by month (Robert, Big build 4, Part 3): one page, reached from the
   weekly wrap-up and from the program's progress page, showing change month
   to month, never day to day. Each measure only where there is data, and
   only a number the app is sure of: an average needs enough sessions behind
   it (WEEK_TUNING.minPerMonth); pitch is like with like (one exercise, one
   level); range is from range tests; breath is the longest timed hold; days
   a week counts only months with a full week to count. When there is not
   enough yet, it says so plainly. */

/** a month as "Nov 2026" */
export const monthName = (mo: string): string => {
  const [y, m] = mo.split('-').map(Number);
  return new Date(y, m - 1, 15).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

function Metric(props: { id: string; title: string; line?: string; months: number; need: string; children: ReactNode }) {
  return (
    <section className="card month-metric" id={props.id} data-months={props.months}>
      <h2>{props.title}</h2>
      {/* only where it is needed to read the numbers (Build 14 line check: "out of 5") */}
      {props.line && <p className="hint">{props.line}</p>}
      {props.months === 0 ? (
        <>
          <p className="month-not-yet">{copy.month.notYet}</p>
          <p className="hint">{props.need}</p>
        </>
      ) : (
        <>
          {props.children}
          {props.months === 1 && <p className="hint month-one">{copy.month.oneMonth}</p>}
        </>
      )}
    </section>
  );
}

const Rows = (props: { values: ReadonlyArray<{ month: string; v: string }> }) => (
  <ul className="month-rows">
    {props.values.map((x) => <li key={x.month} className="month-row" data-month={x.month}>{fill(copy.month.row, { month: monthName(x.month), v: x.v })}</li>)}
  </ul>
);
const pct = (m: readonly MonthValue[]) => m.map((x) => ({ month: x.month, v: fill(copy.month.pct, { v: x.value }) }));

export function MonthByMonth() {
  const scoresHidden = useScoresHidden();
  const me = useUser();
  const [today] = useState(() => dayOf(Date.now()));
  /* the three main numbers show; the rest sit behind "More" (Big build 9) */
  const [more, setMore] = useState(false);
  const months = useMemo(() => monthsTo(today), [today]);
  const [mine, setMine] = useState<Mine | null>(null);
  const [ratings, setRatings] = useState<Rating[]>(keptRatings);
  useEffect(() => {
    let live = true;
    void myRows(months[0] + '-01').then((m) => live && setMine(m));
    void pullRatings().then((r) => live && setRatings(r));
    return () => {
      live = false;
    };
  }, [months, me]);
  const rows: Row[] = useMemo(() => mine?.rows ?? [], [mine]);
  /* never a blank screen while the account answers (Build 16, screen test 10) */
  if (!mine) return <section className="months" id="months"><BackButton label={copy.pages.profile} onBack={() => back('/profile')} /><h1>{copy.month.title}</h1><p className="hint" id="months-loading">{copy.week.loading}</p></section>;

  const pitch = pitchByMonth(rows, byOf, months);
  const range = rangeByMonth(rangesFound(rows), months);
  const breathIds = [...new Set(rows.filter((r) => byOf(r.app_ex_id) === 'seconds').map((r) => r.app_ex_id))].sort();
  const breath = breathIds.map((id) => ({ id, months: longestByMonth(rows.filter((r) => r.app_ex_id === id), months) })).filter((b) => b.months.length);
  const days = new Set(rows.map((r) => dayOf(r.created_at)));
  const first = [me?.since ? dayOf(me.since) : null, [...days].sort()[0] ?? null].filter((x): x is string => !!x).sort()[0] ?? today;
  const perWeek = daysAWeekByMonth(days, first, today, months);
  const learn = averageByMonth(rows.filter((r) => r.app_ex_id.startsWith('lesson-') && ['ear', 'theory'].includes(lessonById(r.app_ex_id.slice(7))?.area ?? '')), 'pct', months);
  const song = averageByMonth(rows.filter((r) => r.app_ex_id === 'practise-line'), 'pct', months);
  const feel = feelByMonth(ratings, months);
  const most = (xs: ReadonlyArray<{ months: readonly unknown[] }>) => Math.max(0, ...xs.map((x) => x.months.length));
  const need = fill(copy.month.needSessions, { n: WEEK_TUNING.minPerMonth });

  if (scoresHidden) return (
    <section className="months" id="months">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.month.title}</h1>
      <NotKept />
    </section>
  );
  return (
    <section className="months" id="months">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.month.title}</h1>
      <NotKept />
      <button type="button" className="btn btn-quiet btn-row" id="go-past-weeks" onClick={() => navigate('/profile/progress/weeks', 'screen')}>
        <span>{copy.week.pastWeeks}</span>
        <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
      </button>
      {mine.from === 'unreached' && <p className="hint" id="months-unreached">{copy.month.unreached}</p>}

      <Metric id="m-pitch" title={copy.month.pitch} months={most(pitch)} need={need}>
        {pitch.map((g) => (
          <div key={g.id + ':' + g.level} className="month-group" data-ex={g.id} data-level={g.level ?? ''}>
            <p><strong>{exName(g.id, g.level)}</strong></p>
            <Rows values={pct(g.months)} />
          </div>
        ))}
      </Metric>
      <Metric id="m-range" title={copy.month.range} months={range.length} need={copy.month.needRange}>
        <Rows values={range.map((x) => ({ month: x.month, v: fill(copy.month.rangeV, { lo: keyName(x.lo), hi: keyName(x.hi) }) }))} />
      </Metric>
      <Metric id="m-days" title={copy.month.days} months={perWeek.length} need={copy.month.needWeek}>
        <Rows values={perWeek.map((x) => ({ month: x.month, v: fill(copy.month.perWeek, { v: x.value }) }))} />
      </Metric>
      <button type="button" className="btn btn-quiet btn-link" id="months-more" aria-expanded={more} onClick={() => setMore((m) => !m)}>
        {copy.month.more}
      </button>
      {more && (
        <div id="months-rest">
      <Metric id="m-breath" title={copy.month.breath} months={most(breath)} need={copy.month.needBreath}>
        {breath.map((b) => (
          <div key={b.id} className="month-group" data-ex={b.id}>
            <p><strong>{exName(b.id, null)}</strong></p>
            <Rows values={b.months.map((x) => ({ month: x.month, v: fill(copy.month.secs, { v: x.value }) }))} />
          </div>
        ))}
      </Metric>
      <Metric id="m-learn" title={copy.month.learn} months={learn.length} need={need}>
        <Rows values={pct(learn)} />
      </Metric>
      <Metric id="m-song" title={copy.month.song} months={song.length} need={need}>
        <Rows values={pct(song)} />
      </Metric>
      <Metric id="m-feel" title={copy.month.feel} line={copy.month.feelLine} months={feel.length} need={copy.month.needRating}>
        <Rows values={feel.map((x) => ({ month: x.month, v: fill(copy.month.feelV, { c: x.comfort, f: x.confidence }) }))} />
      </Metric>
        </div>
      )}
    </section>
  );
}
