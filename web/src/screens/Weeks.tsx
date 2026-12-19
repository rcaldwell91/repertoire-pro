/* Goal: see the week just finished, wins first, and say how it felt. */
import { NotKept, useScoresHidden } from '../ui/NotKept';
import { Challenge } from '../ui/Challenge';
import { useEffect, useMemo, useState } from 'react';
import { copy, fill } from '../core/copy';
import { exercise } from '../core/exercises';
import { programById } from '../core/programs';
import { dayOf } from '../core/streak';
import { addDays, daysBetween, hardWeek, wrapUpOffered, rangeRetestDue, showedUpIn, weekSpan, weeksDone, winsOf, wrapUpDue, type Rating, type Span, type Win } from '../core/weeks';
import { changeRun, keptCheckins, pullCheckins, pullRun, type Run } from '../data/programs';
import type { Checkin } from '../core/programs';
import { keptRange } from '../data/range';
import { keptResults } from '../data/results';
import {
  anchorDay, byOf, isExercise, keptRatings, lastRangeOffer, markRangeOffered, markSeen, myRows, onWeeks, pullRatings, rangesFound, saveRating, seenWeeks, type Mine,
} from '../data/weeks';
import { useUser } from '../shell/hooks';
import { back, exRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { useRun } from './Programs';
import { isAiProgram } from '../core/aiplan';
import { AiWeek } from '../ui/AiWeek';
import { toTop } from '../shell/pinned';

/* The weekly wrap-up (Robert, Big build 4, Part 2; the Path Map decisions,
   30 Nov to 3 Dec). Offered at the end of each week (7 days from the
   program's first day, or from sign-up with no program) as a card on Train,
   and optional: Open it or Not now. One place to see the week:
   1. wins first: personal bests and improvements, same exercise, same level;
   2. how they showed up: days practiced against days planned (a missed day
      is a rest day), exercises and lessons done, days the whole plan was done;
   3. their own rating: comfort and confidence, 1 to 5, and a note; a low
      rating with low scores eases next week ("By itself") or offers it
      ("Ask me first");
   4. a range retest, about once a month, never forced.
   Never: other singers, shame, money, minutes as a goal. */

/** a day as "Dec 1" */
export const shortDay = (d: string): string => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd, 12).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
export const exName = (id: string, level: number | null | undefined): string => {
  const name = (copy.ex as Record<string, { name: string } | undefined>)[id]?.name ?? id;
  return level && exercise(id) ? fill(copy.week.exLevel, { name, level: copy.levels[level as 1 | 2 | 3] }) : name;
};
const measure = (v: number, by: 'pct' | 'seconds') => fill(by === 'pct' ? copy.week.pct : copy.week.secs, { v });

/** the days the program planned in a week (it plans every day it runs); null with no program */
function plannedIn(run: Run | null, w: Span): number | null {
  const p = run ? programById(run.program) : null;
  if (!run || !p) return null;
  const last = addDays(run.started_on, p.days - 1);
  const from = w.from > run.started_on ? w.from : run.started_on;
  const to = w.to < last ? w.to : last;
  return to < from ? 0 : daysBetween(from, to) + 1;
}

/** the card on Train when a wrap-up is ready: optional, Open it or Not now */
export function WrapUpReady() {
  const run = useRun();
  const me = useUser();
  const [, bump] = useState(0);
  useEffect(() => onWeeks(() => bump((n) => n + 1)), []);
  const [today] = useState(() => dayOf(Date.now()));
  const phone = useMemo(() => keptResults().filter((r) => (r.by ?? null) === (me?.id ?? null)), [me]);
  const anchor = anchorDay(run, phone);
  const due = anchor ? wrapUpDue(anchor, today, seenWeeks()) : null;
  /* only after a week with at least one practice day, from the account and this phone (Build 6) */
  const [rows, setRows] = useState<Mine['rows'] | null>(null);
  const dueFrom = due?.from ?? null;
  useEffect(() => {
    if (!dueFrom) return;
    let live = true;
    void myRows(dueFrom).then((m) => live && setRows(m.rows));
    return () => {
      live = false;
    };
  }, [dueFrom, me?.id]);
  if (!due || !rows || !wrapUpOffered(due, rows)) return null;
  return (
    <section className="card wrapup-ready" id="wrapup-ready">
      <h2>{copy.home.weekReady}</h2>
      <button type="button" className="btn btn-quiet" id="wrapup-open" onClick={() => navigate('/home/week', 'screen')}>{copy.week.open}</button>
      <div className="gap" />
      <button type="button" className="btn btn-quiet" id="wrapup-later" onClick={() => markSeen(due.from)}>{copy.week.later}</button>
    </section>
  );
}

function WinRow(props: { w: Win }) {
  const { w } = props;
  return (
    <li className="win" data-ex={w.id} data-kind={w.kind}>
      <p><strong>{exName(w.id, w.level)}</strong></p>
      <p className="win-now">{fill(w.kind === 'best' ? copy.week.best : copy.week.better, { v: measure(w.now, w.by) })}</p>
      <p className="hint win-was">{fill(w.kind === 'best' ? copy.week.before : copy.week.lastWeek, { v: measure(w.was, w.by) })}</p>
    </li>
  );
}

function Rate(props: { week: Span; had: Rating | null; onSaved: (r: Rating, where: 'online' | 'phone' | 'unsent') => void }) {
  const [comfort, setComfort] = useState<number | null>(props.had?.comfort ?? null);
  const [confidence, setConfidence] = useState<number | null>(props.had?.confidence ?? null);
  const [note, setNote] = useState(props.had?.note ?? '');
  const [busy, setBusy] = useState(false);
  /* saved as it stands: Save is quiet again, nothing left to do here (Build 19, Part 3's button count: the saved
     wrap-up had its gradient Save below the first screen) */
  const saved = !!props.had && props.had.comfort === comfort && props.had.confidence === confidence && (props.had.note ?? '') === note;
  const save = async () => {
    if (!comfort || !confidence) return;
    setBusy(true);
    const r: Rating = { week: props.week.from, comfort, confidence, ...(note.trim() ? { note: note.trim().slice(0, 500) } : {}) };
    const where = await saveRating(r);
    setBusy(false);
    props.onSaved(r, where);
  };
  const scale = (id: string, label: string, value: number | null, set: (v: number) => void) => (
    <fieldset className="checkin-group" id={id}>
      <legend>{label}</legend>
      <div className="fx-choices rate-scale" role="radiogroup">
        {[1, 2, 3, 4, 5].map((v) => (
          <button key={v} type="button" className="choice" role="radio" data-val={v} aria-checked={value === v} onClick={() => set(v)}>{v}</button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="card" id="week-rate">
      <h2>{copy.week.rate}</h2>
      <p className="hint">{copy.week.scale}</p>
      {scale('rate-comfort', copy.week.comfort, comfort, setComfort)}
      {scale('rate-confidence', copy.week.confidence, confidence, setConfidence)}
      <label className="checkin-note">
        <span className="hint">{copy.week.note}</span>
        <textarea className="input" id="rate-note" maxLength={500} rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} />
      </label>
      {(!comfort || !confidence) && <p className="hint" id="rate-pick">{copy.week.pickBoth}</p>}
      {/* quiet until both are picked: until then nothing on the wrap-up is the next step (Build 18, Part 3's button count) */}
      <button type="button" className={!comfort || !confidence || saved ? 'btn btn-quiet' : 'btn'} id="rate-save" disabled={!comfort || !confidence || busy} onClick={() => void save()}>{copy.week.save}</button>
    </div>
  );
}

export function WeekWrapUp() {
  const scoresHidden = useScoresHidden();
  const run = useRun();
  const me = useUser();
  const [today] = useState(() => dayOf(Date.now()));
  const [mine, setMine] = useState<Mine | null>(null);
  const [ratings, setRatings] = useState<Rating[]>(keptRatings);
  const [said, setSaid] = useState<string | null>(null);
  const [offerEase, setOfferEase] = useState(false);
  const [eased, setEased] = useState<string | null>(null);
  /* the program under way must be known first: the weeks count from it, and a hard week eases it
     (Build 4: rated before it was known, nothing eased, and the week shown was sign-up's) */
  const [runKnown, setRunKnown] = useState(false);
  useEffect(() => {
    let live = true;
    void pullRun().finally(() => live && setRunKnown(true));
    void myRows(addDays(today, -400)).then((m) => live && setMine(m));
    void pullRatings().then((r) => live && setRatings(r));
    return () => {
      live = false;
    };
  }, [today, me]);
  const rows = useMemo(() => mine?.rows ?? [], [mine]);
  const anchor = mine && runKnown ? anchorDay(run, rows) : null;
  const n = anchor ? weeksDone(anchor, today) : 0;
  const w = anchor && n >= 1 ? weekSpan(anchor, n) : null;
  /* opened: the card on Train goes for this week */
  useEffect(() => {
    if (w) markSeen(w.from);
  }, [w?.from]); // eslint-disable-line react-hooks/exhaustive-deps
  /* the range retest: about once a month, kept on screen for the week it was offered in */
  const [rangeOffer] = useState(() => {
    const last = lastRangeOffer();
    return last;
  });
  const lastTest = useMemo(() => {
    const found = rangesFound(rows).map((f) => dayOf(f.at)).sort().at(-1) ?? null;
    const k = keptRange();
    const kept = k && k.by === 'test' && k.at ? dayOf(k.at) : null;
    return [found, kept].filter((x): x is string => !!x).sort().at(-1) ?? null;
  }, [rows]);
  const showRange = !!w && (rangeOffer === today || rangeRetestDue(lastTest, rangeOffer, today));
  useEffect(() => {
    if (showRange && rangeOffer !== today) markRangeOffered(today);
  }, [showRange, rangeOffer, today]);

  if (!mine || !runKnown) return <section className="week-wrapup" id="week-wrapup"><BackButton label={copy.tabs.home} onBack={() => back('/home')} /></section>;
  if (!w) {
    return (
      <section className="week-wrapup" id="week-wrapup">
        <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
        <h1>{copy.week.heading}</h1>
        <p id="week-none">{copy.week.none}</p>
        <button type="button" className="btn btn-quiet btn-link" id="go-months" onClick={() => navigate('/profile/progress', 'screen')}>{copy.week.months}</button>
      </section>
    );
  }
  const wins = winsOf(rows, w, byOf);
  const planned = plannedIn(run, w);
  const s = showedUpIn(rows, w, planned, isExercise);
  const of = planned ?? 7;
  const had = ratings.find((r) => r.week === w.from) ?? null;
  const onSaved = async (r: Rating, where: 'online' | 'phone' | 'unsent') => {
    setRatings((all) => [r, ...all.filter((x) => x.week !== r.week)]);
    setSaid(where === 'online' ? copy.week.savedOnline : where === 'unsent' ? copy.week.notSent : copy.week.savedPhone);
    /* a hard week (a low rating of their own, and low scores): next week easier, by itself or asked */
    if (run && hardWeek(r, rows, w, byOf) && !(run.baseline.easyWeeks ?? []).includes(w.n + 1)) {
      if (run.adjust === 'auto') {
        await changeRun({ baseline: { ...run.baseline, easyWeeks: [...(run.baseline.easyWeeks ?? []), w.n + 1] } });
        setEased(copy.week.eased);
      } else {
        setOfferEase(true);
        toTop();
      }
    }
  };
  if (scoresHidden) return (
    <section className="week-wrapup" id="week-wrapup">
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{copy.week.heading}</h1>
      <NotKept />
    </section>
  );
  return (
    <section className="week-wrapup" id="week-wrapup" data-week={w.n} data-from={w.from}>
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{fill(copy.week.title, { n: w.n })}</h1>
      <NotKept />
      <p className="hint" id="week-dates">{fill(copy.week.dates, { from: shortDay(w.from), to: shortDay(w.to) })}</p>
      {mine.from === 'unreached' && <p className="hint" id="week-unreached">{copy.week.unreached}</p>}
      {/* a hard week's question, the next step, on top: the page goes back up to it (Build 20) */}
      {offerEase && !eased && (
        <div className="card" id="week-ease">
          <p>{copy.week.easeQ}</p>
          <button type="button" className="btn" id="ease-yes" onClick={() => void (async () => {
            if (!run) return;
            await changeRun({ baseline: { ...run.baseline, easyWeeks: [...(run.baseline.easyWeeks ?? []), w.n + 1] } });
            setEased(copy.week.eased);
          })()}>{copy.week.easeYes}</button>
          <div className="gap" />
          <button type="button" className="text-link" id="ease-no" onClick={() => setEased(copy.week.kept)}>{copy.week.easeNo}</button>
        </div>
      )}

      <div className="card" id="week-wins">
        <h2>{copy.week.wins}</h2>
        {wins.length ? <ul className="wins">{wins.map((x) => <WinRow key={x.id + ':' + x.level} w={x} />)}</ul> : <><p id="week-no-wins">{copy.week.noWins}</p><p className="hint">{copy.week.noWinsHow}</p></>}
      </div>

      {/* the weekly challenge, after the wins (Big build 8, Part 5) */}
      <Challenge />
      <div className="card" id="week-showed">
        <h2>{copy.week.showed}</h2>
        <p id="week-days">{fill(copy.week.days, { n: s.practiced, of })}</p>
        <p id="week-done">{fill(copy.week.done, { n: s.exercises, m: s.lessons })}</p>
        {planned != null && <p id="week-plan">{fill(copy.week.plan, { n: s.planDays, of })}</p>}
      </div>

      <Rate key={w.from + (had ? ':had' : '')} week={w} had={had} onSaved={(r, where) => void onSaved(r, where)} />
      {said && <p className="hint" role="status" id="rate-saved">{said}</p>}
      {eased && <p role="status" id="week-eased">{eased}</p>}
      {/* a plan the AI made changes for next week once the week is rated (Big build 5) */}
      {run && had && isAiProgram(run.program) && <AiWeek key={w.from} run={run} w={w} rows={rows} rating={had} />}

      {showRange && (
        <div className="card" id="week-range">
          <p>{copy.week.range}</p>
          <button type="button" className="btn btn-quiet" id="week-range-go" onClick={() => navigate(exRoute('rangecheck'), 'screen')}>{copy.week.rangeGo}</button>
        </div>
      )}
      <button type="button" className="btn btn-quiet btn-link" id="go-months" onClick={() => navigate('/profile/progress', 'screen')}>{copy.week.months}</button>
    </section>
  );
}

/* Your progress > Past weeks (Build 16, Part 6): every week that has ended, newest first, each with what its
   wrap-up showed (wins, days practiced, the singer's own rating and note) and that week's check-ins. */
export function PastWeeks() {
  const scoresHidden = useScoresHidden();
  const run = useRun();
  const me = useUser();
  const [today] = useState(() => dayOf(Date.now()));
  const [mine, setMine] = useState<Mine | null>(null);
  const [ratings, setRatings] = useState<Rating[]>(keptRatings);
  const [checks, setChecks] = useState<Checkin[]>(keptCheckins);
  const [runKnown, setRunKnown] = useState(false);
  useEffect(() => {
    let live = true;
    void pullRun().finally(() => live && setRunKnown(true));
    void myRows(addDays(today, -400)).then((m) => live && setMine(m));
    void pullRatings().then((r) => live && setRatings(r));
    void pullCheckins().then((c) => live && setChecks(c));
    return () => {
      live = false;
    };
  }, [today, me]);
  const rows = useMemo(() => mine?.rows ?? [], [mine]);
  const head = (
    <>
      <BackButton label={copy.month.title} onBack={() => back('/profile/progress')} />
      <h1>{copy.week.pastWeeks}</h1>
    </>
  );
  if (scoresHidden) return <section id="past-weeks">{head}<NotKept /></section>;
  if (!mine || !runKnown) return <section id="past-weeks">{head}<p className="hint" id="past-weeks-loading">{copy.week.loading}</p></section>;
  const anchor = anchorDay(run, rows);
  const n = anchor ? weeksDone(anchor, today) : 0;
  const weeks = anchor ? Array.from({ length: n }, (_, i) => weekSpan(anchor, n - i)) : [];
  return (
    <section id="past-weeks">
      {head}
      {mine.from === 'unreached' && <p className="hint" id="past-weeks-unreached">{copy.week.unreached}</p>}
      {!weeks.length && <p id="past-weeks-none">{copy.week.none}</p>}
      {weeks.map((w) => {
        const wins = winsOf(rows, w, byOf);
        const planned = plannedIn(run, w);
        const s = showedUpIn(rows, w, planned, isExercise);
        const r = ratings.find((x) => x.week === w.from);
        const cs = checks.filter((c) => c.day >= w.from && c.day <= w.to).sort((a, b) => a.day.localeCompare(b.day));
        return (
          <details key={w.from} className="card past-week" data-week={w.n} data-from={w.from}>
            <summary>
              <strong>{fill(copy.week.title, { n: w.n })}</strong>
              <span className="hint"> {fill(copy.week.dates, { from: shortDay(w.from), to: shortDay(w.to) })}</span>
            </summary>
            <p className="past-week-days">{fill(copy.week.days, { n: s.practiced, of: planned ?? 7 })}</p>
            {wins.length > 0 && <ul className="wins">{wins.map((x) => <WinRow key={x.id + ':' + x.level} w={x} />)}</ul>}
            {r && <p className="past-week-rating">{fill(copy.month.feelV, { c: r.comfort, f: r.confidence })}</p>}
            {r?.note && <p className="hint past-week-note" data-user="">{r.note}</p>}
            {cs.length > 0 && (
              <ul className="past-week-checkins">
                {cs.map((c) => (
                  <li key={c.day} data-day={c.day}>
                    {[shortDay(c.day), copy.checkin[c.felt], copy.checkin[c.throat]].join(' · ')}
                    {c.note && <span className="hint" data-user="">{[' ', c.note].join('· ')}</span>}
                  </li>
                ))}
              </ul>
            )}
          </details>
        );
      })}
    </section>
  );
}
