/* Goal: take your Level-up test. */
import { useEffect, useMemo, useState } from 'react';
import { copy, fill } from '../core/copy';
import { exercise } from '../core/exercises';
import { LESSONS } from '../core/lessons';
import { PlanOffer } from '../ui/Locked';
import { CHECK_PASS, checkFor, placementCheck, checkPassed, JUDGED, LEVEL_COUNT, SKILL, skillLine, type SingerLevel } from '../core/levels';
import { tierNow } from '../data/tier';
import { checkNow, missedToday, saveLevelCheck, setCheckNow, useSingerLevel, type CheckNow, type CheckTake, levelLabel } from '../data/levels';
import { draftFor, dropDraft, takeOf } from '../data/take-draft';
import { exerciseKey, saveTake } from '../data/takes';
import { HOP } from '../audio/pitch/core';
import { back, exRoute, lessonRoute, navigate } from '../shell/router';
import { setJumpLevel, setLevelFor } from '../shell/settings';
import { review, toStored } from '../shell/take-review';
import { BackButton } from '../ui/BackButton';
import { LevelCard } from '../ui/LevelCard';
import { useBar } from '../data/xp';
import { useUser } from '../shell/hooks';

/* Singer levels (Big build 8, Part 3). The ladder: each level's name and
   the one skill it proves; yours marked; any check can be taken at any
   time. A check: a few takes and, where one fits, a lesson's check. A take
   the app wasn't sure of isn't counted against you: it's simply sung
   again. Passing gives the level and offers to keep the takes; not
   passing costs nothing and says which part to work on. Draft words. */

const nameOf = (id: string) => (copy.ex as Record<string, { name: string }>)[id]?.name ?? id;

export function LevelCheckPage(props: { n: number }) {
  const n = Math.max(1, Math.min(LEVEL_COUNT, Math.round(props.n))) as SingerLevel;
  const { level } = useSingerLevel();
  /* this level's check under way, or a fresh one */
  const begin = (): CheckNow => {
    const v = checkNow();
    /* one under way, or just finished, is shown as it is; a test missed on an earlier day is behind us: a fresh one */
    if (v && v.to === n && !(v.saved === 'not' && !v.place && !missedToday())) return v;
    const fresh: CheckNow = { to: n, takes: {} };
    setCheckNow(fresh, true);
    return fresh;
  };
  const [now, setNow] = useState<CheckNow>(begin);
  /* the check kept for whoever is signed in (known a moment after the app opens): picked up at the same step */
  const meId = useUser()?.id ?? null;
  const [whose, setWhose] = useState(meId);
  if (whose !== meId) {
    setWhose(meId);
    setNow(begin());
  }
  /* a placement check (set-up): one judged exercise from each level of the band before (Build 13) */
  const place = !!now.place && (n === 5 || n === 9 || n === 13);
  const c = useMemo(() => (place ? placementCheck(n as 5 | 9 | 13) : checkFor(n, JUDGED, tierNow())), [n, place]);
  const [kept, setKept] = useState(false);
  /* Build 15, Part 9 (Robert, 13 Dec): the Level-up test is for the next level, once the XP bar is full; missed
     today, it waits for tomorrow. A placement test (set-up) is its own thing and needs no XP. One already begun, or
     just finished, stays on screen. */
  const bar = useBar();

  const takes: Array<CheckTake | undefined> = c ? c.takes.map((_, i) => now.takes[i]) : [];
  const lessonRight = now.lesson ? now.lesson.right === now.lesson.of : null;
  const doneAll = !!c && takes.every((t) => t && t.pct != null) && (!c.lesson || lessonRight != null);
  const passed = !!c && doneAll && checkPassed(c, takes.map((t) => (t ? { ex: t.ex, pct: t.pct } : undefined)), lessonRight);
  const saved: null | 'passed' | 'not' = doneAll ? (passed ? 'passed' : 'not') : null;
  const canTake = place || !!saved || (n === level + 1 && bar.full && !bar.wait && !bar.locked);
  /* the outcome, saved once (passed or not: not passing costs nothing) */
  useEffect(() => {
    const cur = checkNow();
    if (!c || !saved || !cur || cur.to !== n || cur.saved) return;
    setCheckNow({ ...cur, saved }, true);
    void saveLevelCheck(n, saved === 'passed', takes.filter((t): t is CheckTake => !!t), cur.lesson);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved]);

  const singStep = (i: number) => {
    if (!c) return;
    const s = c.takes[i];
    const e = exercise(s.ex);
    if (e?.engine.kind === 'interval') setJumpLevel(s.difficulty);
    else setLevelFor(s.ex, s.difficulty);
    setCheckNow({ ...now, at: i });
    navigate(exRoute(s.ex), 'screen');
  };
  const again = () => {
    const v: CheckNow = { to: n, takes: {} };
    setCheckNow(v);
    setNow(v);
    setKept(false);
  };
  /* keep the takes sung for the check, from each exercise's kept draft */
  const keep = async () => {
    if (!c) return;
    for (const s of c.takes) {
      const owner = 'ex:' + s.ex;
      const d = await draftFor(owner);
      const rv = d ? review(takeOf(d), null, HOP, false) : null;
      if (d && rv) {
        /* Build 21: the draft stays on the phone unless the take really was saved */
        void saveTake({ ...toStored(rv, exerciseKey(s.ex), nameOf(s.ex)), created: d.created, rightPct: d.ex?.rightPct ?? null, exercise: { id: s.ex, notes: d.ex?.notes ?? [] } })
          .then((ok) => { if (ok) void dropDraft(owner); });
      }
    }
    setKept(true);
  };
  const firstShort = c ? c.takes.findIndex((_, i) => !((takes[i]?.pct ?? 0) >= (c.pass ?? CHECK_PASS) * 100)) : -1;
  const work = !c ? '' : firstShort >= 0 ? nameOf(c.takes[firstShort].ex) : c.lesson ? LESSONS.find((l) => l.id === c.lesson)?.title ?? '' : '';

  return (
    <section className="level-check" id="level-check" data-level={n}>
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{levelLabel(n)}</h1>
      <p className="ex-desc" id="level-skill">{n > 1 ? fill(copy.singer.proves, { skill: SKILL[(n - 1) as SingerLevel] }) : skillLine(n)}</p>
      {n <= level && <p className="hint" id="level-reached">{copy.singer.reached}</p>}
      {!c && <p className="hint" id="level-none">{copy.singer.none}</p>}
      {/* not yet: the bar says how far there is to go */}
      {c && !canTake && n > level && (
        <>
          <p className="line" id="level-not-yet">{bar.full && bar.wait ? copy.xp.tomorrow : copy.xp.notYet}</p>
          <LevelCard where="train" />
        </>
      )}
      {c && canTake && (
        <>
          {/* the result first, with its one main button on the first screen (Build 20); the steps it came from under it */}
          {saved === 'passed' && (
            <>
            <div className="card" id="level-passed" role="status">
              <p className="line"><strong>{fill(copy.singer.passed, { name: levelLabel(n) })}</strong></p>
              {!kept && c.takes.length > 0 && <button type="button" className="btn" id="level-keep" onClick={() => void keep()}>{copy.singer.keep}</button>}
              {kept && <p className="hint" id="level-kept">{copy.singer.kept}</p>}
            </div>
            <FirstCheckOffer />
            </>
          )}
          {saved === 'not' && (
            <div className="card" id="level-not" role="status">
              <p className="line">{fill(copy.singer.notYet, { name: work })}</p>
              {/* a placement test can be tried again; a Level-up test missed waits for tomorrow, and no XP is lost */}
              {place ? <button type="button" className="btn btn-quiet" id="level-again" onClick={again}>{copy.singer.tryAgain}</button>
                : <p className="hint" id="level-tomorrow">{copy.xp.tomorrow}</p>}
            </div>
          )}
          <p className="hint" id="level-each">{fill(copy.singer.each, { pct: Math.round((c.pass ?? CHECK_PASS) * 100) })}</p>
          {c.takes.map((s, i) => {
            const t = takes[i];
            return (
              <div key={i} className="card level-step" id={'level-step-' + i} data-ex={s.ex} data-d={s.difficulty} data-pct={t?.pct ?? ''}>
                <p className="line"><strong>{fill(copy.singer.step, { name: nameOf(s.ex), d: copy.levels[s.difficulty] })}</strong></p>
                {t && t.pct == null && <p className="hint" id={'level-step-said-' + i}>{copy.singer.notScored}</p>}
                {t && t.pct != null && <p className="hint" id={'level-step-said-' + i}>{fill(copy.singer.got, { pct: t.pct })}</p>}
                {!saved && (
                  /* one main button: the next step not sung yet; the others quiet (Build 18, Part 3's button count) */
                  <button type="button" className={i === c.takes.findIndex((_, k) => !takes[k]) ? 'btn' : 'btn btn-quiet'} id={'level-sing-' + i} onClick={() => singStep(i)}>
                    {t ? copy.singer.again : copy.singer.sing}
                  </button>
                )}
              </div>
            );
          })}
          {c.lesson && (
            <div className="card level-step" id="level-lesson" data-lesson={c.lesson}>
              <p className="line"><strong>{LESSONS.find((l) => l.id === c.lesson)?.title}</strong></p>
              <p className="hint">{copy.singer.lessonAll}</p>
              {now.lesson && <p className="hint" id="level-lesson-said">{lessonRight ? copy.singer.allRight : fill(copy.singer.notAll, { n: now.lesson.right, all: now.lesson.of })}</p>}
              {!saved && (
                <button type="button" className="btn btn-quiet" id="level-open-lesson" onClick={() => navigate(lessonRoute(c.lesson as string), 'screen')}>
                  {copy.singer.open}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* a plan offered after the first passed level check only (Build 13): this phone remembers it was offered */
function FirstCheckOffer() {
  const [first] = useState(() => {
    try {
      if (localStorage.getItem('rp.offer.firstCheck')) return false;
      localStorage.setItem('rp.offer.firstCheck', '1');
      return true;
    } catch {
      return false;
    }
  });
  return first ? <PlanOffer moment="afterFirstCheck" /> : null;
}
