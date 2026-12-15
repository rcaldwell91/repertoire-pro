/* Goal: make or join a duo or family, and share an exercise or a take with someone in it, each time you choose. */
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { EXERCISES } from '../core/exercises';
import { usePlan, loadPlan } from '../data/billing';
import { groupCode, joinGroup, leaveGroup, makeGroup, myGroup, myShares, shareExercise, shareSeen, shareTake, unshare, type Group, type Share } from '../data/groups';
import { takesOfKind, type StoredTake } from '../data/takes';
import { back, exRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/* Test mode, like billing (Build 13): only an account the server lets open billing can make a group while billing is
   off; anyone with a code can join one. Every member keeps their own account, levels, scores and songs. Sharing is one
   item, one person, each time; a song or its split parts are never shared. */

const exName = (id: string) => (copy.ex as Record<string, { name: string }>)[id]?.name ?? id;

const fromLine = (who: string) => ' · ' + who + ' ';

export function GroupPage() {
  const plan = usePlan();
  const [g, setG] = useState<Group | null | undefined>(undefined);
  const [shares, setShares] = useState<Share[]>([]);
  const [code, setCode] = useState('');
  const [sure, setSure] = useState<string | null>(null);
  const [made, setMade] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [to, setTo] = useState('');
  const [ex, setEx] = useState<string>(EXERCISES[0]?.id ?? '');
  const [takes, setTakes] = useState<StoredTake[]>([]);
  const [take, setTake] = useState('');
  const load = async () => {
    const r = await myGroup();
    setG(r.ok && r.data && (r.data as Group).id ? r.data : null);
    const s = await myShares();
    setShares(s.ok ? s.data : []);
  };
  useEffect(() => {
    void loadPlan();
    let live = true;
    void myGroup().then((r) => live && setG(r.ok && r.data && (r.data as Group).id ? r.data : null));
    void myShares().then((s) => live && setShares(s.ok ? s.data : []));
    void Promise.all([takesOfKind('learn'), takesOfKind('free'), takesOfKind('train')]).then((ts) => live && setTakes(ts.flat().filter((t) => !!t.path)), () => undefined);
    return () => {
      live = false;
    };
  }, []);
  const said2 = (r: { ok: boolean; why?: string }, ok: string) => setSaid(r.ok ? ok : r.why === 'not_online' ? copy.billing.notOnline : copy.billing.failed);
  const others = (g?.members ?? []).filter((m) => !m.me);
  const target = to || others[0]?.id || '';

  return (
    <>
      <BackButton label={copy.profile.settings} onBack={() => back('/profile/settings')} />
      <h1>{copy.billing.groupTitle}</h1>
      {g === null && (
        <div className="card" id="group-none">
          {plan?.can_open && (
            <>
              <button type="button" className="btn btn-quiet btn-row" id="make-duo" onClick={() => void makeGroup('duo').then((r) => { said2(r, ''); void load(); })}><span>{copy.billing.makeDuo}</span></button>
              <button type="button" className="btn btn-quiet btn-row" id="make-family" onClick={() => void makeGroup('family').then((r) => { said2(r, ''); void load(); })}><span>{copy.billing.makeFamily}</span></button>
            </>
          )}
          <label className="field">
            <span>{copy.billing.joinCode}</span>
            <input className="input" id="group-code" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" maxLength={12} />
          </label>
          <button type="button" className="btn" id="group-join" disabled={!code.trim()} onClick={() => void joinGroup(code).then((r) => { said2(r, ''); void load(); })}>{copy.billing.join}</button>
        </div>
      )}
      {g && (
        <div className="card" id="group-card" data-kind={g.kind}>
          <p className="line" id="group-line">{fill(copy.billing.groupKind, { kind: g.kind === 'duo' ? 'Duo' : 'Family', n: g.members.length, size: g.size })}</p>
          <ul className="del-list" id="group-members">
            {g.members.map((m) => (
              <li key={m.id} data-member={m.id}>
                {m.name}{m.payer ? ` (${copy.billing.youPay.replace('you ', m.me ? 'you ' : '')})` : ''}
                {g.payer && !m.me && (sure === m.id ? (
                  /* asks first (Build 13) */
                  <span id={'remove-sure-' + m.id}>
                    <button type="button" className="btn btn-quiet btn-danger" id={'remove-yes-' + m.id} onClick={() => { setSure(null); void leaveGroup(m.id).then(() => void load()); }}>{copy.billing.yesRemove}</button>{' '}
                    <button type="button" className="btn btn-quiet" id={'remove-keep-' + m.id} onClick={() => setSure(null)}>{copy.billing.keepIt}</button>
                  </span>
                ) : <button type="button" className="btn btn-quiet" id={'remove-' + m.id} onClick={() => setSure(m.id)}>{copy.billing.removeMember}</button>)}
              </li>
            ))}
          </ul>
          {g.payer && g.members.length < g.size && (
            <button type="button" className="btn btn-quiet btn-row" id="group-make-code" onClick={() => void groupCode().then((r) => r.ok && setMade(r.data))}><span>{copy.billing.makeCode}</span></button>
          )}
          {made && <p className="hint" id="group-made-code">{fill(copy.billing.codeIs, { code: made })}</p>}
          {sure === 'me' ? (
            /* leaving, or ending the group, asks first (Build 13) */
            <p className="line" id="group-leave-sure">{g.payer ? copy.billing.endGroupSure : copy.billing.leaveSure}{' '}
              <button type="button" className="btn btn-quiet btn-danger" id="group-leave-yes" onClick={() => { setSure(null); void leaveGroup().then(() => { void load(); void loadPlan(); }); }}>{g.payer ? copy.billing.endGroup : copy.billing.leave}</button>{' '}
              <button type="button" className="btn btn-quiet" id="group-leave-keep" onClick={() => setSure(null)}>{copy.billing.keepIt}</button>
            </p>
          ) : (
            <button type="button" className="btn btn-quiet" id="group-leave" onClick={() => setSure('me')}>{g.payer ? copy.billing.endGroup : copy.billing.leave}</button>
          )}
        </div>
      )}
      {g && others.length > 0 && (
        <div className="card" id="group-share">
          <label className="field">
            <span>{copy.billing.shareWith}</span>
            <select className="input" id="share-to" value={target} onChange={(e) => setTo(e.target.value)}>
              {others.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{copy.billing.shareEx}</span>
            <select className="input" id="share-ex" value={ex} onChange={(e) => setEx(e.target.value)}>
              {EXERCISES.map((e) => <option key={e.id} value={e.id}>{exName(e.id)}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-quiet" id="share-ex-go" onClick={() => void shareExercise(target, ex, exName(ex)).then((r) => { said2(r, copy.billing.shared); void load(); })}>{copy.billing.share}</button>
          {takes.length > 0 && (
            <>
              <label className="field">
                <span>{copy.billing.shareTake}</span>
                <select className="input" id="share-take" value={take || takes[0].id} onChange={(e) => setTake(e.target.value)}>
                  {takes.map((t) => <option key={t.id} value={t.id}>{t.songTitle || 'Take'}</option>)}
                </select>
              </label>
              <button type="button" className="btn btn-quiet" id="share-take-go" onClick={() => {
                const t = takes.find((x) => x.id === (take || takes[0].id));
                if (t) void shareTake(target, t).then((r) => { said2(r, copy.billing.shared); void load(); });
              }}>{copy.billing.share}</button>
            </>
          )}
        </div>
      )}
      {g && (
        <section id="group-shares">
          <h2>{copy.billing.sharesIn}</h2>
          {shares.filter((s) => !s.mine).length === 0 && <p className="hint">{copy.billing.noShares}</p>}
          {shares.filter((s) => !s.mine).map((s) => (
            <p className="line" key={s.id} data-share={s.id} data-kind={s.kind}>
              <strong>{s.title}</strong>{fromLine(s.from)}
              {s.kind === 'exercise'
                ? <button type="button" className="btn btn-quiet" onClick={() => { void shareSeen(s.id); navigate(exRoute(s.ref), 'screen'); }}>{copy.billing.open}</button>
                : <audio controls preload="none" src={s.ref} onPlay={() => void shareSeen(s.id)} />}
            </p>
          ))}
          <h2>{copy.billing.sharesOut}</h2>
          {shares.filter((s) => s.mine).map((s) => (
            <p className="line" key={s.id} data-mine-share={s.id}>
              <strong>{s.title}</strong>{' '}
              <button type="button" className="btn btn-quiet" onClick={() => void unshare(s.id).then(() => void load())}>{copy.billing.takeBack}</button>
            </p>
          ))}
        </section>
      )}
      {said && <p className="hint" id="group-said" role="status">{said}</p>}
    </>
  );
}
