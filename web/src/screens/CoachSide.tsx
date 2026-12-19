/* Goal: show how the coach side will look and feel (Robert, 14 Dec, Build 16, Part 8), on sample data, for the pitch. */
import { ChevronDown, ChevronRight, Play, Square, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { AREAS, lessonsIn } from '../core/lessons';
import {
  agoText, avg, canPreviewCoachSide, SAMPLE_TEXT, cantaNote, cantaRead, cantaWeek, doneThisWeek, firstName, lineFor, newTakes, sampleStudent, SAMPLE_STUDENTS, weeksOf,
  type SampleItem, type SampleKind, type SampleStudent, type SampleTake,
} from '../core/coachsample';
import { EXERCISES } from '../core/exercises';
import { EXERCISE_GROUPS, WARM_GROUPS } from '../core/traingroups';
import { user } from '../data/auth';
import { myRole } from '../data/roles';
import { back, navigate, swapRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { initials } from '../ui/Avatar';
import { sampleWav } from '../core/samplewav';
import { useHear } from '../ui/hear';
import { Seg } from '../ui/Seg';
import { toTop } from '../shell/pinned';

/* The rules of the preview: every screen shows "Sample data"; nothing here reads or changes any account, and nothing
   is sent to anyone; taps and switches all work; sending or saving shows the result on screen, then resets. */
const S = copy.coachSide;
const pct = (n: number) => fill(S.pct, { n });
const dots = (...parts: Array<string | number>) => parts.join(' · ');
export const CS = '/profile/coach-side';
export const csStudent = (id: string, tab?: Tab) => `${CS}/s/${id}${tab && tab !== 'overview' ? '/' + tab : ''}`;
export type Tab = 'overview' | 'takes' | 'work' | 'stats';

/** only the owner and the test accounts open the preview; anyone else who types its address goes back to Settings */
export function CoachSideGate(props: { children: React.ReactNode }) {
  const email = user()?.email;
  const quick = canPreviewCoachSide(email, null);
  const [role, setRole] = useState<string | null | undefined>(quick ? null : undefined);
  useEffect(() => {
    if (quick) return;
    let live = true;
    void myRole().then((r) => live && setRole(r?.role ?? null));
    return () => {
      live = false;
    };
  }, [quick]);
  const ok = quick || canPreviewCoachSide(email, role);
  useEffect(() => {
    if (!ok && role !== undefined) navigate('/profile/settings', 'screen');
  }, [ok, role]);
  if (ok) return <>{props.children}</>;
  return <p className="hint" id="cs-loading">{S.loading}</p>;
}

function SampleTag() {
  return <p className="sample-line"><span className="tag sample-tag" id="sample-tag">{S.sample}</span></p>;
}

/** a result shown on screen for a moment, then gone; `after` runs when it goes (the preview resets) */
function useFlash(after?: () => void): [string | null, (msg: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const then = useRef(after);
  useEffect(() => {
    then.current = after;
  });
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => {
      setMsg(null);
      then.current?.();
    }, 3000);
    return () => window.clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}
function Flash(props: { msg: string | null }) {
  if (!props.msg) return null;
  return (
    <p className="line cs-flash" id="cs-flash" role="status">
      {props.msg} <span className="tag sample-tag">{S.sample}</span> {S.nothingSent}
    </p>
  );
}

function Face(props: { name: string; size?: number }) {
  const s = props.size ?? 44;
  return (
    <span className="avatar cs-face" style={{ width: s, height: s, fontSize: Math.round(s * 0.4) }} aria-hidden="true">
      {initials({ name: props.name, username: null, email: null } as never)}
    </span>
  );
}

/* Typing with Canta (screen test 11): one box and one Send; a quiet "Write it for me" under it; Canta's draft comes in
   the same box with one line and Undo. */
function CantaBox(props: { id: string; label: string; value: string; onChange: (v: string) => void; draft: () => string; rows?: number }) {
  const [was, setWas] = useState<string | null>(null);
  return (
    <div className="cs-box">
      <label className="field">
        <span>{props.label}</span>
        <textarea className="input" id={props.id} rows={props.rows ?? 3} maxLength={2000} value={props.value}
          onChange={(e) => {
            props.onChange(e.target.value);
            setWas(null);
          }} />
      </label>
      {was === null ? (
        <button type="button" className="cs-textbtn cs-write" id={props.id + '-write'} onClick={() => {
          setWas(props.value);
          props.onChange(props.draft());
        }}>{S.writeForMe}</button>
      ) : (
        <p className="hint cs-written" id={props.id + '-written'}>
          {S.writtenBy}{' '}
          <button type="button" className="cs-textbtn" id={props.id + '-undo'} onClick={() => {
            props.onChange(was);
            setWas(null);
          }}>{S.undo}</button>
        </p>
      )}
    </div>
  );
}

/** play a sample take through the conductor, as any take plays: tap again to stop; leaving the screen stops it */
function PlayButton(props: { take: SampleTake; seed: number }) {
  const hear = useHear('coach-side');
  const id = props.take.id + ':' + props.seed;
  const on = hear.playing === id;
  return (
    <button type="button" className="btn btn-quiet cs-play" data-playing={on ? '1' : '0'} aria-label={on ? S.stop : S.play}
      onClick={(ev) => hear.toggle(ev, id, () => [{ id, url: hear.urlOf(id, new Blob([sampleWav(props.take.seconds, props.seed)], { type: 'audio/wav' })) }])}>
      {on ? <Square size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
      <span>{on ? S.stop : S.play}</span>
    </button>
  );
}

/* ---------------- Your students ---------------- */

export function CoachStudents() {
  return (
    <section id="cs-students">
      <BackButton label={copy.profile.settings} onBack={() => back('/profile/settings')} />
      <div className="cs-head">
        <h1>{S.students}</h1>
        <button type="button" className="btn btn-quiet cs-add" id="cs-add" aria-label={S.addStudent} onClick={() => navigate(CS + '/add', 'screen')}>
          <UserPlus size={22} aria-hidden="true" />
        </button>
      </div>
      <SampleTag />
      <ul className="cs-list">
        {SAMPLE_STUDENTS.map((s) => {
          const l = lineFor(s);
          const text = l.kind === 'take' ? fill(S.sentTake, { ago: agoText(l.ago) }) : l.kind === 'idle' ? fill(S.idle, { n: l.days })
            : l.kind === 'up' ? fill(S.up, { level: l.level, n: l.n }) : fill(S.doneWeek, { done: l.done, of: l.of });
          return (
            <li key={s.id} className="cs-row" data-student={s.id} data-line={l.kind}>
              <button type="button" className="cs-open" onClick={() => navigate(csStudent(s.id), 'screen')}>
                <Face name={s.name} />
                <span className="cs-who">
                  <strong data-user="name">{s.name}</strong>
                  <span className="hint cs-what">{text}</span>
                </span>
                {l.kind === 'take' && <span className="tag cs-new">{fill(S.newN, { n: l.n })}</span>}
              </button>
              {l.kind === 'idle' && (
                <button type="button" className="btn btn-quiet cs-checkin" onClick={() => {
                  sessionStorage.setItem('rp.cs.checkin', s.id);
                  navigate(`${CS}/s/${s.id}/message`, 'screen');
                }}>{S.checkIn}</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CoachAddStudent() {
  const [email, setEmail] = useState('');
  const [msg, flash] = useFlash(() => setEmail(''));
  return (
    <section id="cs-add-student">
      <BackButton label={S.students} onBack={() => back(CS)} />
      <h1>{S.addStudent}</h1>
      <SampleTag />
      <div className="card cs-code">
        <p className="ex-label">{S.yourCode}</p>
        <p className="cs-code-value" id="cs-code" data-user="">{S.sampleCode}</p>
        <p className="hint">{S.shareCode}</p>
      </div>
      <form className="coach-ask" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (/^\S+@\S+\.\S+$/.test(email.trim())) flash(fill(S.invited, { name: email.trim() }));
      }}>
        <label className="field">
          <span>{S.studentEmail}</span>
          <input className="input" id="cs-email" type="email" inputMode="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button type="submit" className="btn" id="cs-invite" disabled={!/^\S+@\S+\.\S+$/.test(email.trim()) || !!msg}>{S.invite}</button>
      </form>
      <Flash msg={msg} />
    </section>
  );
}

/* ---------------- A student's page ---------------- */

export function CoachStudent(props: { id: string; tab: Tab }) {
  const s = sampleStudent(props.id);
  const [tab, setTabState] = useState<Tab>(props.tab);
  const setTab = (t: Tab) => {
    setTabState(t);
    swapRoute(csStudent(props.id, t));
    toTop();
  };
  if (!s) return <Missing />;
  const fresh = newTakes(s).length;
  return (
    <section id="cs-student" data-student={s.id} data-tab={tab}>
      <BackButton label={S.students} onBack={() => back(CS)} />
      <div className="cs-top">
        <Face name={s.name} size={56} />
        <div>
          <h1 data-user="name">{s.name}</h1>
          <p className="hint" id="cs-level">{fill(S.levelVoice, { level: s.level, voice: s.voice })}</p>
        </div>
      </div>
      <SampleTag />
      <Seg id="cs-tabs" label={s.name} value={tab} onPick={setTab}
        options={[{ id: 'overview', label: S.tabs.overview }, { id: 'takes', label: fresh ? fill(S.takesN, { n: fresh }) : S.tabs.takes }, { id: 'work', label: S.tabs.work }, { id: 'stats', label: S.tabs.stats }]} />
      {tab === 'overview' && <Overview s={s} toTakes={() => setTab('takes')} />}
      {tab === 'takes' && <Takes s={s} />}
      {tab === 'work' && <Work s={s} />}
      {tab === 'stats' && <Stats s={s} />}
    </section>
  );
}

function Missing() {
  return (
    <section id="cs-missing">
      <BackButton label={S.students} onBack={() => back(CS)} />
      <SampleTag />
      <p className="line">{copy.coaches.noCoach}</p>
    </section>
  );
}

function Overview({ s, toTakes }: { s: SampleStudent; toTakes: () => void }) {
  const fresh = newTakes(s).length;
  const d = doneThisWeek(s);
  const [now] = weeksOf(s);
  return (
    <div className="cs-pane" id="cs-overview">
      {fresh > 0 ? (
        <button type="button" className="btn cs-main" id="cs-to-hear" onClick={toTakes}>{fill(S.toHear, { n: fresh })}</button>
      ) : (
        <button type="button" className="btn cs-main" id="cs-assign-main" onClick={() => navigate(`${CS}/s/${s.id}/assign`, 'screen')}>{S.assign}</button>
      )}
      <div className="cs-quiet-row">
        <button type="button" className="text-link" id="cs-message" onClick={() => navigate(`${CS}/s/${s.id}/message`, 'screen')}>{S.message}</button>
        {fresh > 0 && <button type="button" className="text-link" id="cs-assign" onClick={() => navigate(`${CS}/s/${s.id}/assign`, 'screen')}>{S.assign}</button>}
      </div>
      <div className="cs-cards">
        <div className="card cs-stat" id="cs-done"><strong>{fill(S.doneOf, { done: d.done, of: d.of })}</strong><span className="hint">{S.doneCard}</span></div>
        <div className="card cs-stat" id="cs-score"><strong>{now ? pct(avg(now)) : '–'}</strong><span className="hint">{S.scoreCard}</span></div>
      </div>
      <div className="card cs-read" id="cs-read">
        <p className="ex-label cs-canta">{S.cantaRead}</p>
        <ul>{cantaRead(s).map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
      <details className="cs-week" id="cs-week">
        <summary>{S.thisWeek} <ChevronDown size={18} aria-hidden="true" /></summary>
        <WorkRows s={s} />
      </details>
    </div>
  );
}

function WorkRows({ s }: { s: SampleStudent }) {
  return (
    <ul className="cs-work">
      {s.work.map((w) => (
        <li key={w.kind + w.id} className="cs-work-row" data-done={w.days.length ? '1' : '0'}>
          <span className="cs-work-name" data-user="">{w.name}</span>
          <span className="cs-days" aria-label={w.days.map((d) => S.dayNames[d]).join(', ')}>
            {S.days.map((l, i) => <span key={i} className="cs-day" data-on={w.days.includes(i) ? '1' : '0'}>{l}</span>)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** the song part with the most takes: its first take and its latest */
function firstAndLatest(s: SampleStudent): [SampleTake, SampleTake] | null {
  const by = new Map<string, SampleTake[]>();
  for (const t of s.takes) if (t.part) by.set(t.part, [...(by.get(t.part) ?? []), t]);
  const best = [...by.values()].filter((l) => l.length > 1).sort((a, b) => b.length - a.length)[0];
  if (!best) return null;
  const sorted = [...best].sort((a, b) => b.ago - a.ago);
  return [sorted[0], sorted[sorted.length - 1]];
}

function Takes({ s }: { s: SampleStudent }) {
  const fl = firstAndLatest(s);
  const list = [...s.takes].sort((a, b) => a.ago - b.ago);
  const groups: Array<[string, SampleTake[]]> = [[S.weekGroup, list.filter((t) => t.ago < 7 * 24)], [S.earlier, list.filter((t) => t.ago >= 7 * 24)]];
  return (
    <div className="cs-pane" id="cs-takes">
      {fl && (
        <div className="card cs-compare" id="cs-compare">
          <p className="ex-label">{S.firstLatest}</p>
          <p className="line" data-user="">{fl[0].part}</p>
          {fl.map((t, i) => (
            <div key={t.id} className="cs-compare-row" data-which={i ? 'latest' : 'first'}>
              <span>{dots(i ? S.latest : S.first, agoText(t.ago))}</span>
              <strong>{pct(t.score)}</strong>
              <PlayButton take={t} seed={i + 1} />
            </div>
          ))}
        </div>
      )}
      {groups.filter(([, l]) => l.length).map(([name, l]) => (
        <section key={name} className="cs-take-group">
          <h2>{name}</h2>
          <ul className="cs-list">
            {l.map((t) => (
              <li key={t.id} className="cs-row cs-take" data-take={t.id} data-heard={t.heard ? '1' : '0'}>
                <button type="button" className="cs-open" onClick={() => navigate(`${CS}/s/${s.id}/take/${t.id}`, 'screen')}>
                  <span className="cs-who">
                    <strong data-user="">{t.title}</strong>
                    <span className="hint">{dots(agoText(t.ago), pct(t.score))}</span>
                  </span>
                  {!t.heard && <span className="tag cs-new">{S.unheard}</span>}
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function CoachTake(props: { id: string; take: string }) {
  const s = sampleStudent(props.id);
  const t = s?.takes.find((x) => x.id === props.take);
  const [note, setNote] = useState(t?.note ?? '');
  const [msg, flash] = useFlash(() => setNote(t?.note ?? ''));
  if (!s || !t) return <Missing />;
  const n = firstName(s);
  const shown = note.trim() || t.note;
  return (
    <section id="cs-take" data-take={t.id}>
      <BackButton label={s.name} onBack={() => back(csStudent(s.id, 'takes'))} />
      <h1 data-user="">{t.title}</h1>
      <p className="hint">{dots(s.name, agoText(t.ago), pct(t.score))}</p>
      <SampleTag />
      <PlayButton take={t} seed={t.id.charCodeAt(1)} />
      <form className="cs-form" onSubmit={(e) => {
        e.preventDefault();
        if (note.trim()) flash(S.saved);
      }}>
        <CantaBox id="cs-take-note" label={S.noteOnTake} value={note} onChange={setNote} draft={() => cantaNote(s, t)} />
        <p className="hint">{fill(S.noteSees, { name: n })}</p>
        <button type="submit" className="btn" id="cs-take-save" disabled={!note.trim() || !!msg}>{S.save}</button>
      </form>
      <Flash msg={msg} />
      {shown && (
        <div className="card cs-they-see" id="cs-they-see">
          <p className="ex-label">{fill(S.theySee, { name: n })}</p>
          <p className="line" data-user="">{t.title}</p>
          <div className="cs-note-under">
            <p className="ex-label cs-coach-note">{S.yourNote}</p>
            <p className="talk-body" data-user="">{shown}</p>
          </div>
          <button type="button" className="btn btn-quiet" id="cs-reply" onClick={() => navigate(`${CS}/s/${s.id}/message`, 'screen')}>{S.reply}</button>
        </div>
      )}
    </section>
  );
}

function Work({ s }: { s: SampleStudent }) {
  const [weekNote, setWeekNote] = useState('');
  const [mine, setMine] = useState('');
  const [msg, flash] = useFlash(() => {
    setWeekNote('');
    setMine('');
  });
  const past = weeksOf(s).slice(1);
  return (
    <div className="cs-pane" id="cs-work">
      <h2>{S.checklist}</h2>
      <WorkRows s={s} />
      {/* pinned above Ask Canta and the tab bar, on the first screen (Build 18, Part 3) */}
      <div className="pin-main" id="pin-main">
        <button type="button" className="btn" id="cs-assign-more" onClick={() => navigate(`${CS}/s/${s.id}/assign`, 'screen')}>{S.assignMore}</button>
      </div>
      <form className="cs-form" onSubmit={(e) => {
        e.preventDefault();
        if (weekNote.trim()) flash(fill(S.sent, { name: firstName(s) }));
      }}>
        <CantaBox id="cs-week-note" label={S.weekNote} value={weekNote} onChange={setWeekNote} draft={() => cantaNote(s)} rows={2} />
        <p className="hint">{fill(S.noteSees, { name: firstName(s) })}</p>
        <button type="submit" className="btn btn-quiet" id="cs-week-send" disabled={!weekNote.trim() || !!msg}>{S.send}</button>
      </form>
      <Flash msg={msg} />
      <h2>{S.pastWeeks}</h2>
      <ul className="cs-past">
        {past.map((w) => (
          <li key={w.ago} className="cs-past-row" data-week={w.ago}>
            <span>{w.ago === 1 ? S.lastWeek : fill(S.weekAgo, { n: w.ago })}</span>
            <span className="hint">{fill(S.weekDone, { done: w.done, of: w.of })}</span>
          </li>
        ))}
      </ul>
      <form className="cs-form" onSubmit={(e) => {
        e.preventDefault();
        if (mine.trim()) flash(S.saved);
      }}>
        <label className="field">
          <span>{S.privateNotes}</span>
          <textarea className="input" id="cs-private" rows={3} maxLength={4000} value={mine} onChange={(e) => setMine(e.target.value)} />
        </label>
        <p className="hint">{S.onlyYou}</p>
        <button type="submit" className="btn btn-quiet" id="cs-private-save" disabled={!mine.trim() || !!msg}>{S.save}</button>
      </form>
    </div>
  );
}

type By = 'score' | 'work' | 'days';
function Stats({ s }: { s: SampleStudent }) {
  const [by, setBy] = useState<By>('score');
  const ws = [...weeksOf(s)].reverse();
  const val = (w: (typeof ws)[number]) => (by === 'score' ? avg(w) : by === 'work' ? Math.round((100 * w.done) / Math.max(1, w.of)) : w.days);
  const max = by === 'days' ? 7 : 100;
  return (
    <div className="cs-pane" id="cs-stats">
      <h2>{S.chart}</h2>
      <Seg id="cs-chart-by" label={S.chart} value={by} onPick={setBy} options={[{ id: 'score', label: S.chartBy.score }, { id: 'work', label: S.chartBy.work }, { id: 'days', label: S.chartBy.days }]} />
      <div className="cs-chart" id="cs-chart" data-by={by} role="img" aria-label={ws.map((w) => `${w.ago === 0 ? S.weekGroup : fill(S.weekAgo, { n: w.ago })}: ${by === 'days' ? val(w) : pct(val(w))}`).join('; ')}>
        {ws.map((w) => (
          <div key={w.ago} className="cs-bar-wrap">
            <span className="cs-bar-value">{by === 'days' ? val(w) : pct(val(w))}</span>
            <span className="cs-bar" style={{ height: `${Math.round((100 * val(w)) / max)}%` }} />
            <span className="cs-bar-label">{w.ago === 0 ? S.weekGroup : fill(S.weekShort, { n: w.ago })}</span>
          </div>
        ))}
      </div>
      <h2>{S.table}</h2>
      <table className="cs-table" id="cs-table">
        <thead><tr><th>{S.week}</th><th>{S.cats.warm}</th><th>{S.cats.ex}</th><th>{S.cats.lesson}</th></tr></thead>
        <tbody>
          {weeksOf(s).map((w) => (
            <tr key={w.ago}><td>{w.ago === 0 ? S.weekGroup : w.ago === 1 ? S.lastWeek : fill(S.weekAgo, { n: w.ago })}</td><td>{pct(w.warm)}</td><td>{pct(w.ex)}</td><td>{pct(w.lesson)}</td></tr>
          ))}
        </tbody>
      </table>
      <h2>{S.gained}</h2>
      <p className="line" id="cs-range-gained">{fill(S.rangeGained, { from: s.rangeFrom, now: s.range })}</p>
      <p className="line" id="cs-level-gained">{fill(S.levelGained, { from: s.levelFrom, now: s.level })}</p>
      <div className="card cs-earn" id="cs-earn">
        <p className="ex-label">{fill(S.earnings, { name: firstName(s) })}</p>
        <p className="line">{fill(S.earnMonth, { n: s.earnMonth })}</p>
        <p className="line">{fill(S.earnAll, { n: s.earnAll })}</p>
      </div>
    </div>
  );
}

/* ---------------- Assign ---------------- */

const key = (i: SampleItem) => i.kind + ':' + i.id;
interface Pick extends SampleItem {
  readonly days: readonly number[] | null;
}

export function CoachAssign(props: { id: string }) {
  const s = sampleStudent(props.id);
  const [side, setSide] = useState<SampleKind>('warm');
  const [open, setOpen] = useState<string | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [step, setStep] = useState<'pick' | 'review'>('pick');
  const [built, setBuilt] = useState(false);
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const [msg, flash] = useFlash(() => {
    setPicks([]);
    setStep('pick');
    setBuilt(false);
    setLink('');
    setNote('');
  });
  const groups = useMemo(() => (s ? groupsFor(s, side) : []), [s, side]);
  if (!s) return <Missing />;
  const has = (i: SampleItem) => picks.some((p) => key(p) === key(i));
  const toggle = (i: SampleItem) => setPicks((ps) => (ps.some((p) => key(p) === key(i)) ? ps.filter((p) => key(p) !== key(i)) : [...ps, { ...i, days: null }]));
  const setDays = (i: SampleItem, days: number[] | null) => setPicks((ps) => ps.map((p) => (key(p) === key(i) ? { ...p, days } : p)));
  return (
    <section id="cs-assign-page" data-step={step}>
      <BackButton label={s.name} onBack={() => (step === 'review' ? setStep('pick') : back(csStudent(s.id)))} />
      <h1>{fill(S.assignTo, { name: firstName(s) })}</h1>
      <SampleTag />
      {step === 'pick' ? (
        <>
          <button type="button" className="btn btn-quiet cs-canta-build" id="cs-build-canta" onClick={() => {
            setPicks(cantaWeek(s).map((i) => ({ ...i, days: null })));
            setBuilt(true);
          }}>{S.buildCanta}</button>
          {built && <p className="hint cs-built" id="cs-built">{S.builtCanta}</p>}
          <Seg id="cs-assign-by" label={S.assign} value={side} onPick={(v) => {
            setSide(v);
            setOpen(null);
          }} options={(['warm', 'ex', 'lesson', 'part'] as const).map((id) => ({ id, label: S.assignBy[id] }))} />
          <ul className="cs-groups">
            {groups.map((g) => (
              <li key={g.id} className="cs-group" data-group={g.id}>
                <button type="button" className="btn btn-quiet btn-row cs-group-open" aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)}>
                  <span>{g.name}</span>
                  <span className="hint">{g.items.filter(has).length || ''}</span>
                  {open === g.id ? <ChevronDown size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
                </button>
                {open === g.id && (
                  <ul className="cs-ticks">
                    {g.items.map((i) => (
                      <li key={key(i)}>
                        <button type="button" className="coach-tick cs-pick" role="checkbox" aria-checked={has(i)} data-item={key(i)} onClick={() => toggle(i)}>
                          <span className="coach-box cs-box-neutral" aria-hidden="true">{has(i) ? '✓' : ''}</span>
                          <span data-user="">{i.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="cs-bottom pin-main">
            <span id="cs-picked">{fill(S.picked, { n: picks.length })}</span>
            <button type="button" className="btn" id="cs-review" disabled={!picks.length} onClick={() => setStep('review')}>{S.review}</button>
          </div>
        </>
      ) : (
        <form className="cs-form" onSubmit={(e) => {
          e.preventDefault();
          if (picks.length) flash(fill(S.sent, { name: firstName(s) }));
        }}>
          <ul className="cs-review">
            {picks.map((p) => (
              <li key={key(p)} className="card cs-review-row" data-item={key(p)}>
                <p className="line"><strong data-user="">{p.name}</strong></p>
                <div className="cs-day-pick">
                  <button type="button" className="tag cs-every" aria-pressed={p.days === null} onClick={() => setDays(p, null)}>{S.everyDay}</button>
                  {S.days.map((l, i) => (
                    <button key={i} type="button" className="cs-day cs-day-btn" data-day={i} aria-label={S.dayNames[i]} aria-pressed={!!p.days?.includes(i)}
                      onClick={() => {
                        const now = p.days ?? [];
                        const next = now.includes(i) ? now.filter((d) => d !== i) : [...now, i].sort();
                        setDays(p, next.length ? next : null);
                      }}>{l}</button>
                  ))}
                </div>
                <button type="button" className="cs-textbtn cs-remove" onClick={() => setPicks((ps) => ps.filter((x) => key(x) !== key(p)))}>{S.remove}</button>
              </li>
            ))}
          </ul>
          <label className="field">
            <span>{S.link}</span>
            <input className="input" id="cs-link" type="url" inputMode="url" autoCapitalize="none" value={link} onChange={(e) => setLink(e.target.value)} />
          </label>
          <CantaBox id="cs-assign-note" label={S.note} value={note} onChange={setNote} draft={() => cantaNote(s)} rows={2} />
          <Flash msg={msg} />
          {/* Send pinned at the bottom, as Review is on the step before: on the first screen without scrolling (Build 20) */}
          <div className="cs-bottom pin-main">
            <span>{fill(S.picked, { n: picks.length })}</span>
            <button type="submit" className="btn" id="cs-send" disabled={!picks.length || !!msg}>{S.send}</button>
          </div>
        </form>
      )}
    </section>
  );
}

function groupsFor(s: SampleStudent, side: SampleKind): Array<{ id: string; name: string; items: SampleItem[] }> {
  if (side === 'warm') return WARM_GROUPS.map((g) => ({ id: g.id, name: copy.train.warmGroups[g.id], items: g.items.map((id) => ({ kind: 'warm' as const, id, name: copy.ex[id].name })) }));
  if (side === 'ex') {
    return EXERCISE_GROUPS.map((g) => ({ id: g, name: copy.cats[g], items: groupItems(g) }));
  }
  if (side === 'lesson') return AREAS.map((a) => ({ id: a.id, name: a.name, items: lessonsIn(a.id).map((l) => ({ kind: 'lesson' as const, id: l.id, name: l.title })) }));
  const songs = new Map<string, SampleItem[]>();
  for (const p of s.songParts) {
    const song = p.name.split(': ')[0];
    songs.set(song, [...(songs.get(song) ?? []), p]);
  }
  return [...songs].map(([song, items]) => ({ id: song.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: song, items }));
}
const groupItems = (g: (typeof EXERCISE_GROUPS)[number]): SampleItem[] => EXERCISES.filter((e) => e.category === g).map((e) => ({ kind: 'ex', id: e.id, name: copy.ex[e.id].name }));

/* ---------------- Message ---------------- */

export function CoachMessage(props: { id: string }) {
  const s = sampleStudent(props.id);
  const [text, setText] = useState(() => {
    const c = sessionStorage.getItem('rp.cs.checkin') === props.id;
    if (c) sessionStorage.removeItem('rp.cs.checkin');
    return c && s ? fill(SAMPLE_TEXT.checkInDraft, { name: firstName(s) }) : '';
  });
  const [sentText, setSentText] = useState<string | null>(null);
  const [msg, flash] = useFlash(() => setSentText(null));
  if (!s) return <Missing />;
  const thread = [
    { mine: false, body: SAMPLE_TEXT.sampleReply },
    { mine: true, body: cantaNote(s) },
  ];
  return (
    <section id="cs-message-page">
      <BackButton label={s.name} onBack={() => back(csStudent(s.id))} />
      <h1>{fill(S.messageTo, { name: firstName(s) })}</h1>
      <SampleTag />
      <ol className="talk" id="cs-thread">
        {thread.map((m, i) => <li key={i} className="talk-msg" data-mine={m.mine ? '1' : '0'}><p className="talk-body" data-user="">{m.body}</p></li>)}
        {sentText && <li className="talk-msg" data-mine="1" id="cs-just-sent"><p className="talk-body" data-user="">{sentText}</p></li>}
      </ol>
      <form className="talk-write" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim() || msg) return;
        setSentText(text.trim());
        setText('');
        flash(fill(S.sent, { name: firstName(s) }));
      }}>
        <CantaBox id="cs-text" label={S.write} value={text} onChange={setText} draft={() => cantaNote(s)} rows={2} />
        <button type="submit" className="btn" id="cs-msg-send" disabled={!text.trim() || !!msg}>{S.send}</button>
      </form>
      <Flash msg={msg} />
    </section>
  );
}
