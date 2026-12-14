import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { freeCounts } from '../core/levels';
import { adminCall } from '../data/roles';
import { billingOverview } from '../data/billing';
import { PLANS } from '../core/billing';

/* The Team screen's AI parts (Big build 5, Part B and C). The server decides
   who sees what: the owner sees AI use per day (calls, people, estimated
   cost; never content) and sets the limits; the owner and admins with "help
   users" switched on see open help requests and reply. */

interface Day {
  readonly day: string;
  readonly calls: number;
  readonly accounts: number;
  readonly failed: number;
  readonly est_usd: number | string | null;
}
interface Limits {
  readonly enabled: boolean;
  readonly daily_calls: number;
  readonly daily_plans: number;
  readonly burst_per_minute: number;
}

interface Overview {
  readonly signups: { readonly today: number; readonly week: number; readonly month: number };
  readonly practised_week: number;
  readonly ai_usd: { readonly week: number; readonly month: number };
  readonly splits: { readonly today: number; readonly week: number; readonly month: number };
  readonly splits_counted_from: string;
}

/** the owner's overview (Build 6, Part 5; decided 1 Dec): totals only, never names or anyone's data */
export function OwnerOverview() {
  const [o, setO] = useState<Overview | null>(null);
  const [paying, setPaying] = useState<{ planA: number; planB: number; planC: number; in_grace: number; sale?: number; sale_limit?: number } | null>(null);
  useEffect(() => {
    let live = true;
    void adminCall<Overview>('owner_overview', {}).then((r) => live && r.ok && setO(r.data));
    void billingOverview().then((b) => live && setPaying(b));
    return () => {
      live = false;
    };
  }, []);
  if (!o) return null;
  const three = (x: { today: number; week: number; month: number }) => [fill(copy.ai.today, { n: x.today }), fill(copy.ai.week, { n: x.week }), fill(copy.ai.month, { n: x.month })];
  return (
    <section id="team-overview">
      <h2>{copy.ai.overview}</h2>
      <p className="hint">{copy.ai.overviewLine}</p>
      <div className="card">
        <h3>{copy.ai.signups}</h3>
        <ul className="del-list" id="overview-signups">{three(o.signups).map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="line" id="overview-practised">{fill(copy.ai.practised, { n: o.practised_week })}</p>
        <p className="line" id="overview-ai-week">{fill(copy.ai.aiWeek, { usd: Number(o.ai_usd.week).toFixed(2) })}</p>
        <p className="line">{fill(copy.ai.aiMonth, { usd: Number(o.ai_usd.month).toFixed(2) })}</p>
        <h3>{copy.ai.splits}</h3>
        <ul className="del-list" id="overview-splits">{three(o.splits).map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="hint">{fill(copy.ai.splitsFrom, { day: o.splits_counted_from })}</p>
        <h3>{copy.ai.freeTier}</h3>
        <p className="line" id="overview-free">{(() => {
          const f = freeCounts();
          return fill(copy.ai.freeMark, { ex: `${f.exercises.free} of ${f.exercises.all}`, ls: `${f.lessons.free} of ${f.lessons.all}`, rs: `${f.sessions.free} of ${f.sessions.all}` });
        })()}</p>
        <p className="line overview-not-yet" id="overview-paying"><strong>{copy.ai.paying}</strong><br />{paying ? fill(copy.ai.payingCounts, { p1: PLANS.planA.name, p2: PLANS.planB.name, p3: PLANS.planC.name, a: paying.planA, b: paying.planB, c: paying.planC, g: paying.in_grace }) : copy.ai.notYet}
          {paying && typeof paying.sale === 'number' && <><br /><span id="overview-sale">{fill(copy.billing.salePlaces, { n: paying.sale, limit: paying.sale_limit ?? 1000 })}</span></>}</p>
        {[copy.ai.moneyIn, copy.ai.billsOut].map((t) => (
          <p className="line overview-not-yet" key={t}><strong>{t}</strong><br />{copy.ai.notYet}</p>
        ))}
      </div>
    </section>
  );
}

/* Song splits per person per day (Robert, Big build 7, 7 Dec): 5, the
   owner's to change. The separator reads this number and counts each
   person's splits itself, so the limit holds on the server. Owner only. */
export function SplitLimit() {
  const [n, setN] = useState<number | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void adminCall<number>('split_limit', {}).then((r) => live && r.ok && setN(r.data));
    return () => {
      live = false;
    };
  }, []);
  if (n == null) return null;
  const save = async () => {
    const r = await adminCall('set_split_limit', { p_daily: n });
    setSaid(r.ok ? copy.team.saved : r.why || copy.team.offline);
  };
  return (
    <section className="card" id="split-limit">
      <h3>{copy.ai.splits}</h3>
      <label className="field">
        <span>{copy.ai.splitPerDay}</span>
        <input className="input" id="split-daily" type="number" inputMode="numeric" min={0} max={100} value={n}
          onChange={(e) => setN(Math.min(100, Math.max(0, Math.round(Number(e.target.value) || 0))))} />
      </label>
      <p className="hint">{copy.ai.splitLine}</p>
      <button type="button" className="btn btn-quiet" id="split-save" onClick={() => void save()}>{copy.ai.saveLimits}</button>
      {said && <p className="line" role="status" id="split-said">{said}</p>}
    </section>
  );
}

export function AiUsage() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [lim, setLim] = useState<Limits | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  async function load() {
    const d = await adminCall<Day[]>('ai_usage_days', { p_days: 14 });
    setDays(d.ok ? d.data : []);
    const l = await adminCall<Limits>('ai_limits', {});
    if (l.ok) setLim(l.data);
  }
  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, []);
  const save = async () => {
    if (!lim) return;
    const r = await adminCall('set_ai_limits', { p_enabled: lim.enabled, p_daily_calls: lim.daily_calls, p_daily_plans: lim.daily_plans, p_burst: lim.burst_per_minute });
    setSaid(r.ok ? copy.team.saved : r.why || copy.team.offline);
    void load();
  };
  const num = (label: string, id: string, v: number, set: (n: number) => void) => (
    <label className="field">
      <span>{label}</span>
      <input className="input" id={id} type="number" inputMode="numeric" min={0} value={v} onChange={(e) => set(Math.max(0, Math.round(Number(e.target.value) || 0)))} />
    </label>
  );
  return (
    <section id="team-ai">
      <h2>{copy.ai.usage}</h2>
      <p className="hint">{copy.ai.usageLine}</p>
      {days && !days.length && <p className="line" id="ai-usage-none">{copy.ai.usageNone}</p>}
      {days && days.length > 0 && (
        <ul className="del-list" id="ai-usage">
          {days.map((d) => <li key={d.day}>{fill(copy.ai.usageRow, { day: d.day, calls: d.calls, people: d.accounts, usd: Number(d.est_usd ?? 0).toFixed(4) })}</li>)}
        </ul>
      )}
      {lim && (
        <div className="card" id="ai-limits">
          <h3>{copy.ai.limits}</h3>
          <label className="check">
            <input type="checkbox" id="ai-on" checked={lim.enabled} onChange={(e) => setLim({ ...lim, enabled: e.target.checked })} />
            <span>{copy.ai.on}</span>
          </label>
          {num(copy.ai.perDay, 'ai-daily', lim.daily_calls, (n) => setLim({ ...lim, daily_calls: n }))}
          {num(copy.ai.plansPerDay, 'ai-plans', lim.daily_plans, (n) => setLim({ ...lim, daily_plans: n }))}
          {num(copy.ai.perMinute, 'ai-burst', lim.burst_per_minute, (n) => setLim({ ...lim, burst_per_minute: Math.max(1, n) }))}
          <button type="button" className="btn btn-quiet" id="ai-limits-save" onClick={() => void save()}>{copy.ai.saveLimits}</button>
          {said && <p className="line" role="status" id="ai-limits-said">{said}</p>}
        </div>
      )}
    </section>
  );
}

interface Open {
  readonly id: string;
  readonly question: string;
  readonly reason: 'ai_could_not' | 'asked_person';
  readonly created_at: string;
  readonly who: string | null;
}

export function HelpRequests() {
  const [list, setList] = useState<Open[] | null>(null);
  const [text, setText] = useState<Record<string, string>>({});
  const [said, setSaid] = useState<Record<string, string>>({});
  async function load() {
    const r = await adminCall<Open[]>('help_requests_open', {});
    setList(r.ok ? r.data : []);
  }
  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, []);
  const send = async (id: string) => {
    const r = await adminCall('answer_help', { p_id: id, p_reply: (text[id] ?? '').trim() });
    setSaid({ ...said, [id]: r.ok ? copy.team.saved : r.why || copy.team.offline });
    if (r.ok) void load();
  };
  const close = async (id: string) => {
    const r = await adminCall('close_help', { p_id: id });
    setSaid({ ...said, [id]: r.ok ? copy.team.saved : r.why || copy.team.offline });
    if (r.ok) void load();
  };
  return (
    <section id="team-help">
      <h2>{copy.ai.requests}</h2>
      {list && !list.length && <p className="line" id="help-none">{copy.ai.requestsNone}</p>}
      {list?.map((h) => (
        <div className="card help-request" key={h.id} data-id={h.id}>
          <p className="hint">{[new Date(h.created_at).toLocaleString(), h.who ?? copy.team.nobody, h.reason === 'asked_person' ? copy.ai.askedPerson : copy.ai.aiCouldNot].join(' · ')}</p>
          <p className="line" data-user="question">{h.question}</p>
          <label className="field">
            <span>{copy.ai.answer}</span>
            <textarea className="input" rows={3} maxLength={2000} value={text[h.id] ?? ''} onChange={(e) => setText({ ...text, [h.id]: e.target.value })} />
          </label>
          <button type="button" className="btn btn-quiet help-send" disabled={!(text[h.id] ?? '').trim()} onClick={() => void send(h.id)}>{copy.ai.sendReply}</button>
          {/* Close (Build 16, Part 6): staff end a request without a reply; nothing is deleted */}
          <button type="button" className="btn btn-quiet help-close" onClick={() => void close(h.id)}>{copy.ai.closeRequest}</button>
          {said[h.id] && <p className="line" role="status">{said[h.id]}</p>}
        </div>
      ))}
    </section>
  );
}
