/* Goal: as owner or admin, do only what your role allows, each step logged. */
import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { POWERS, toolsFor, type MyRole, type Power } from '../core/roles';
import { adminCall, myRole } from '../data/roles';
import { back } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { AiUsage, HelpRequests, OwnerOverview, SplitLimit } from '../ui/TeamAi';

/* The simplest screens for roles (Robert, 3 Dec, Part 9). The server decides
   everything: who may see this, who may do what, and it logs every step.
   The owner sees the team, switches each admin power on or off, and reads
   the log; an admin sees only the tools for the powers switched on. */

interface Member {
  readonly id: string;
  readonly role: string;
  readonly name: string | null;
  readonly powers: readonly Power[];
}
interface LogRow {
  readonly at: string;
  readonly action: string;
  readonly who: string | null;
  readonly target: string | null;
}

export function Team() {
  const [me, setMe] = useState<MyRole | null | undefined>(undefined);
  const [team, setTeam] = useState<Member[]>([]);
  const [log, setLog] = useState<LogRow[]>([]);
  const [email, setEmail] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const [looked, setLooked] = useState<Record<string, unknown> | null>(null);
  const [sure, setSure] = useState(false);

  async function load() {
    const r = await myRole();
    setMe(r);
    if (r?.role === 'owner') {
      const t = await adminCall<Member[]>('team', {});
      if (t.ok) setTeam(t.data);
      const l = await adminCall<LogRow[]>('admin_log_recent', { p_limit: 50 });
      if (l.ok) setLog(l.data);
    }
  }
  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, []);

  async function act(fn: string, args: Record<string, unknown>, done: string) {
    setSaid(null);
    setLooked(null);
    setSure(false);
    const r = await adminCall<unknown>(fn, args);
    setSaid(r.ok ? done : r.why || copy.team.offline);
    if (r.ok && fn === 'admin_look') setLooked(r.data as Record<string, unknown>);
    void load();
  }
  const dash = copy.team.nobody;

  if (me === undefined) return null;
  const tools = toolsFor(me);
  /* Build 21: closing an account asks on a screen of its own, so "Keep it" (the safe one) is the one main button and
     sits on the first screen; "Yes, close it" is a small red link */
  if (sure && tools.includes('close_accounts')) {
    return (
      <>
        <BackButton label={copy.team.back} onBack={() => setSure(false)} />
        <h1>{copy.team.title}</h1>
        <div className="card" id="team-close-sure">
          <p className="line">{copy.team.closeSure}</p>
          <p className="hint">{email}</p>
          <button type="button" className="btn btn-start" id="team-keep" onClick={() => setSure(false)}>{copy.team.keep}</button>
          <button type="button" className="text-link text-danger" id="team-close-yes" onClick={() => void act('admin_close', { p_email: email }, copy.team.saved).then(() => setSure(false))}>
            {copy.team.closeYes}
          </button>
        </div>
        {said && <p className="line" role="status" id="team-said">{said}</p>}
      </>
    );
  }
  return (
    <>
      <BackButton label={copy.team.back} onBack={() => back('/profile')} />
      <h1>{copy.team.title}</h1>
      {!tools.length && <p className="line" id="team-none">{copy.team.none}</p>}

      {me?.role === 'owner' && (
        <section id="team-list">
          {team.map((m) => (
            <div className="card team-member" key={m.id}>
              <p className="line"><strong>{m.name ?? dash}</strong> {copy.team.roles[m.role as keyof typeof copy.team.roles] ?? m.role}</p>
              {m.role === 'admin' && POWERS.map((p) => (
                <label className="check" key={p}>
                  <input type="checkbox" checked={m.powers.includes(p)}
                    onChange={(e) => void act('set_power', { p_user: m.id, p_power: p, p_on: e.target.checked }, copy.team.saved)} />
                  <span>{copy.team.powers[p]}</span>
                </label>
              ))}
              {m.role !== 'owner' && (
                <button type="button" className="btn btn-quiet btn-danger" onClick={() => void act('take_role', { p_user: m.id }, copy.team.saved)}>
                  {copy.team.letGo}
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {tools.length > 0 && (
        <section id="team-tools">
          <label className="field">
            <span>{copy.team.email}</span>
            <input className="input" id="team-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {tools.includes('manage_helpers') && (
            <button type="button" className="btn btn-quiet" id="team-bring-on" onClick={() => void act('give_role', { p_email: email, p_role: 'admin' }, copy.team.saved)}>
              {copy.team.bringOn}
            </button>
          )}
          {me?.role === 'owner' && (
            <button type="button" className="btn btn-quiet" id="team-designer" onClick={() => void act('give_role', { p_email: email, p_role: 'content_designer' }, copy.team.saved)}>
              {copy.team.designer}
            </button>
          )}
          {tools.includes('help_users') && (
            <button type="button" className="btn btn-quiet" id="team-look" onClick={() => void act('admin_look', { p_email: email }, copy.team.looked)}>
              {copy.team.look}
            </button>
          )}
          {tools.includes('remove_users') && (
            <button type="button" className="btn btn-quiet" id="team-stop" onClick={() => void act('admin_stop', { p_email: email, p_stop: true }, copy.team.saved)}>
              {copy.team.stop}
            </button>
          )}
          {/* a stopped account (Build 16, Part 6): Let back in, for whoever can stop one */}
          {tools.includes('remove_users') && looked?.stopped === true && (
            <button type="button" className="btn btn-quiet" id="team-let-in" onClick={() => void act('admin_stop', { p_email: email, p_stop: false }, copy.team.saved)}>
              {copy.team.letIn}
            </button>
          )}
          {tools.includes('close_accounts') && !sure && (
            <button type="button" className="btn btn-quiet btn-danger" id="team-close" onClick={() => setSure(true)}>
              {copy.team.close}
            </button>
          )}
          {looked && (
            <ul className="del-list" id="team-looked">
              {Object.entries(looked).map(([k, v]) => <li key={k}>{[k, JSON.stringify(v)].join(': ')}</li>)}
            </ul>
          )}
          {said && <p className="line" role="status" id="team-said">{said}</p>}
        </section>
      )}

      {/* the app's AI (Big build 5): help requests for the owner and "help users"; use and limits for the owner only */}
      {(me?.role === 'owner' || tools.includes('help_users')) && <HelpRequests />}
      {me?.role === 'owner' && <OwnerOverview />}
      {me?.role === 'owner' && <AiUsage />}
      {me?.role === 'owner' && <SplitLimit />}

      {me?.role === 'owner' && log.length > 0 && (
        <section id="team-log">
          <h2>{copy.team.log}</h2>
          <ul className="del-list">
            {log.map((l, i) => (
              <li key={i}>{[new Date(l.at).toLocaleString(), l.who ?? dash, l.action, l.target ?? dash].join(' · ')}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
