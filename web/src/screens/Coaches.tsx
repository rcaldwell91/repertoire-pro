/* Goal: see what each of your coaches gave you, write to them, see what you sent them, and add a coach. */
import { useEffect, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { COACH_LINK_TOOLS_LIVE } from '../core/settings';
import { answerInvite, askCoach, coachAsks, deleteMessage, editMessage, joinWithCode, markRead, messagesWith, pauseCoach, pausedWith, sendMessage, stopCoach, unreadFrom, type CoachAsk, type Message } from '../data/coach';
import { kindOf, myCoaches, onTakes, takeName, takesOfKind, type Coach, type StoredTake } from '../data/takes';
import { useUser } from '../shell/hooks';
import { back, coachActRoute, coachRoute, exRoute, kindRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { CoachFace, useCoachWork, WorkList } from '../ui/CoachCards';
import { useLongPress } from '../ui/longpress';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const names = (list: readonly Coach[]) => list.map((c) => c.name).join(', ');

/* the takes on this phone that went, or are going, to a coach: newest first */
function useSent(): StoredTake[] {
  const me = useUser();
  const [list, setList] = useState<StoredTake[]>([]);
  useEffect(() => {
    let live = true;
    const load = () => void Promise.all([takesOfKind('learn'), takesOfKind('free'), takesOfKind('train')])
      .then((all) => live && setList(all.flat().filter((t) => t.sent.length + t.sendTo.length > 0).sort((a, b) => b.created - a.created)));
    load();
    const off = onTakes(load);
    return () => {
      live = false;
      off();
    };
  }, [me?.id]);
  return list;
}

/* Your coaches (Robert, 13 Dec, Build 15, Part 8; Build 16, Part 7: blue, with ticks): one card per real coach, then what you sent them, their
   notes, and adding a coach. Everything here is what the coach's own screens already keep on the account; the
   server decides who sees what. Blue is only ever a real person. */
export function YourCoaches() {
  const me = useUser();
  const work = useCoachWork();
  const sent = useSent();
  const [asks, setAsks] = useState<CoachAsk[] | null>(null);
  const [unread, setUnread] = useState<Map<string, number>>(new Map());
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!me) return;
    let live = true;
    void coachAsks().then((a) => live && setAsks(a));
    void unreadFrom().then((u) => live && setUnread(u));
    return () => {
      live = false;
    };
  }, [me, turn]);

  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const answering = useRef(false);
  const answer = async (id: string, yes: boolean) => {
    if (answering.current) return;
    answering.current = true;
    const ok = await answerInvite(id, yes);
    answering.current = false;
    if (!ok) setSaid({ ok: false, text: copy.coaches.notSent });
    else if (yes) location.reload();              /* the new coach's card, with what they gave, from a fresh read */
    else setTurn((n) => n + 1);
  };

  const noted = (work ?? []).flatMap((w) => w.noted.map((a) => ({ a, coach: w.coach })));
  return (
    <section id="coaches">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.profile.coaches}</h1>
      {(work ?? []).map((w) => {
        const first = w.open.find((a) => a.ex);
        const n = unread.get(w.coach.id) ?? 0;
        return (
          <section key={w.coach.id} className="card coach-card" data-coach={w.coach.id}>
            <p className="coach-who"><CoachFace name={w.coach.name} size={48} /> <strong data-user="name">{w.coach.name}</strong></p>
            {w.since && <p className="hint coach-since">{fill(copy.coaches.since, { date: day(w.since) })}</p>}
            {w.items.length > 0 && <WorkList items={w.items} />}
            <div className="coach-acts">
              {first && <button type="button" className="btn btn-coach" data-go="coach-start" onClick={() => navigate(exRoute(first.ex!), 'screen')}>{copy.coaches.start}</button>}
              <button type="button" className="btn btn-quiet coach-message" data-go="coach-message" data-unread={n} onClick={() => navigate(coachRoute(w.coach.id), 'screen')}>
                {copy.coaches.message}{n > 0 && <span className="tag coach-unread">{fill(copy.coaches.unread, { n })}</span>}
              </button>
            </div>
          </section>
        );
      })}

      {sent.length > 0 && (
        <section id="coach-sent">
          <h2>{copy.coaches.sent}</h2>
          <ul className="lib-list">
            {sent.map((t) => (
              <li key={t.id} className="lib-row" data-take={t.id}>
                <button type="button" className="lib-open" onClick={() => navigate(kindRoute(kindOf(t)), 'screen')}>
                  <span className="lib-name" data-user="take">{takeName(t)}</span>
                  <span className="hint" data-user="coach">{t.sent.length ? fill(copy.coaches.sentTo, { names: names(t.sent) }) : fill(copy.coaches.sending, { names: names(t.sendTo) })}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {noted.length > 0 && (
        <section id="coach-notes">
          <h2>{copy.coaches.notes}</h2>
          {noted.map(({ a, coach }) => (
            <div key={a.id} className="card coach-note" data-note={a.id}>
              <p className="coach-who"><CoachFace name={coach.name} size={32} /> <strong data-user="coach">{a.title}</strong></p>
              <p className="talk-body" data-user="coach">{a.note}</p>
            </div>
          ))}
        </section>
      )}

      <section id="coach-add">
        <h2>{copy.coaches.add}</h2>
        {!me ? (
          <>
            <p className="line" id="coach-sign-in">{copy.coaches.signIn}</p>
            <button type="button" className="btn" id="coach-sign-in-go" onClick={() => navigate('/profile/account', 'screen')}>{copy.coaches.signInButton}</button>
          </>
        ) : (
          <>
            {(asks ?? []).map((a) => a.invite ? (
              <div key={a.id} className="card coach-card coach-invite" data-invite={a.id}>
                <p className="line" data-user="coach">{fill(copy.coaches.invite, { name: a.name })}</p>
                <div className="coach-acts">
                  <button type="button" className="btn btn-coach" data-go="invite-yes" onClick={() => void answer(a.id, true)}>{copy.coaches.yes}</button>
                  <button type="button" className="btn btn-quiet" data-go="invite-no" onClick={() => void answer(a.id, false)}>{copy.coaches.no}</button>
                </div>
              </div>
            ) : (
              <p key={a.id} className="line coach-waiting" data-asked={a.id} data-user="coach">{fill(copy.coaches.waiting, { name: a.name })}</p>
            ))}
            <button type="button" className="btn btn-quiet btn-row" id="go-add-coach" onClick={() => navigate('/profile/coaches/add', 'screen')}>{copy.coaches.add}</button>
            {said && <p className="line" id="coach-said" role="status" data-ok={said.ok ? '1' : '0'} data-user="coach">{said.text}</p>}
          </>
        )}
      </section>
    </section>
  );
}

/* Add a coach, its own screen (Build 16, Part 7): the coach's code (links at once: the coach gave it out), or their
   email (asks them; they say yes in their own screens). The boxes sit at the top, so the phone's keyboard never
   covers them. Two quick taps connect once. */
export function AddCoach() {
  const me = useUser();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const going = useRef(false);
  const connect = async () => {
    if (going.current) return;
    const c = code.trim().toUpperCase();
    const e = email.trim();
    if (c && e) return setSaid({ ok: false, text: copy.coaches.oneWay });
    if (c && !/^[A-Z0-9]{6}$/.test(c)) return setSaid({ ok: false, text: copy.coaches.notCode });
    if (!c && !/^\S+@\S+\.\S+$/.test(e)) return setSaid({ ok: false, text: copy.coaches.notEmail });
    going.current = true;
    setBusy(true);
    const r = c ? await joinWithCode(c) : await askCoach(e);
    going.current = false;
    setBusy(false);
    if (!r.ok) return setSaid({ ok: false, text: r.why ?? copy.coaches.notSent });
    setCode('');
    setEmail('');
    setSaid({ ok: true, text: fill(c ? copy.coaches.connected : copy.coaches.asked, { name: r.name }) });
  };
  return (
    <section id="add-coach">
      <BackButton label={copy.coaches.back} onBack={() => back('/profile/coaches')} />
      <h1>{copy.coaches.addTitle}</h1>
      {!me ? (
        <>
          <p className="line" id="coach-sign-in">{copy.coaches.signIn}</p>
          <button type="button" className="btn" id="coach-sign-in-go" onClick={() => navigate('/profile/account', 'screen')}>{copy.coaches.signInButton}</button>
        </>
      ) : (
        <form className="coach-ask" noValidate onSubmit={(ev) => {
          ev.preventDefault();
          void connect();
        }}>
          <label className="field">
            <span>{copy.coaches.code}</span>
            <input className="input coach-code" id="coach-code" autoCapitalize="characters" autoComplete="off" maxLength={6} value={code}
              onChange={(ev) => {
                setCode(ev.target.value.toUpperCase());
                setSaid(null);
              }} />
          </label>
          <label className="field">
            <span>{copy.coaches.orEmail}</span>
            <input className="input" id="coach-email" type="email" inputMode="email" autoCapitalize="none" autoComplete="off" value={email}
              onChange={(ev) => {
                setEmail(ev.target.value);
                setSaid(null);
              }} />
          </label>
          <button type="submit" className="btn" id="coach-connect" disabled={busy || !(code.trim() || email.trim())}>{copy.coaches.connect}</button>
          {said && <p className="line" id="coach-said" role="status" data-ok={said.ok ? '1' : '0'} data-user="coach">{said.text}</p>}
        </form>
      )}
    </section>
  );
}

const draftKey = (me: string, coach: string) => `rp.coach-draft.${me}.${coach}`;

/* Messages with one coach (Build 15, Part 8): the same messages the coach reads and writes in their own screens.
   What is being written is kept on this phone until it is sent, so leaving partway loses nothing; a message shows
   as sent only once the server has it. */
export function CoachTalk(props: { id: string }) {
  const me = useUser();
  if (!me) {
    return (
      <section id="coach-talk" data-coach={props.id}>
        <BackButton label={copy.coaches.back} onBack={() => back('/profile/coaches')} />
        <p className="line" id="no-coach">{copy.coaches.noCoach}</p>
      </section>
    );
  }
  return <Talk key={me.id + props.id} me={me.id} id={props.id} />;
}

const draftOf = (me: string, coach: string): string => {
  try {
    return localStorage.getItem(draftKey(me, coach)) ?? '';
  } catch {
    return '';
  }
};

function Talk(props: { me: string; id: string }) {
  const me = props.me;
  const [coach, setCoach] = useState<Coach | null | undefined>(undefined);
  const [list, setList] = useState<Message[] | null>(null);
  const [text, setText] = useState(() => draftOf(me, props.id));
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  /* your own message: long-press it to Edit or Delete (Build 16, Part 7) */
  const [menu, setMenu] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  /* a preview's result shows, then resets (settings: COACH_LINK_TOOLS_LIVE) */
  const [shown, setShown] = useState<{ id: string; body: string | null } | null>(null);
  const [previewLine, setPreviewLine] = useState(false);
  const [paused, setPaused] = useState(false);
  /* only your own messages get the long press (below), so only they open this menu */
  const press = useLongPress((id) => setMenu(id));
  useEffect(() => {
    if (!shown) return;
    const t = window.setTimeout(() => {
      setShown(null);
      setPreviewLine(false);
    }, 3000);
    return () => window.clearTimeout(t);
  }, [shown]);
  useEffect(() => {
    let live = true;
    void myCoaches().then((c) => live && setCoach(c ? c.find((x) => x.id === props.id) ?? null : null));
    if (COACH_LINK_TOOLS_LIVE) void pausedWith(props.id).then((p) => live && setPaused(!!p));
    const load = () => void messagesWith(props.id).then((m) => {
      if (!live || !m) return;
      setList(m);
      /* the coach's messages are read once this page has shown them */
      if (m.some((x) => !x.mine && !x.read)) void markRead(props.id);
    });
    load();
    /* a reply shows when the singer comes back to the app */
    const seen = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', seen);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', seen);
    };
  }, [props.id]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [list?.length]);
  const write = (v: string) => {
    setText(v);
    setFailed(false);
    try {
      if (v) localStorage.setItem(draftKey(me, props.id), v);
      else localStorage.removeItem(draftKey(me, props.id));
    } catch {
      /* still on screen */
    }
  };
  const send = async () => {
    const body = text.trim();
    if (!body || sending.current) return;        /* two quick taps send once */
    if (editing) return void saveEdit(editing, body);
    sending.current = true;
    setBusy(true);
    const ok = await sendMessage(props.id, body);
    sending.current = false;
    setBusy(false);
    if (!ok) {
      setFailed(true);                            /* the words stay in the box, to send again */
      return;
    }
    write('');
    const m = await messagesWith(props.id);
    if (m) setList(m);
  };
  const reload = async () => {
    const m = await messagesWith(props.id);
    if (m) setList(m);
  };
  const saveEdit = async (id: string, body: string) => {
    sending.current = true;
    setBusy(true);
    if (COACH_LINK_TOOLS_LIVE) {
      const ok = await editMessage(id, body);
      sending.current = false;
      setBusy(false);
      if (!ok) return setFailed(true);
      await reload();
    } else {
      sending.current = false;
      setBusy(false);
      setShown({ id, body });
      setPreviewLine(true);
    }
    setEditing(null);
    write('');
  };
  const remove = async (id: string) => {
    setSure(null);
    if (COACH_LINK_TOOLS_LIVE) {
      if (!(await deleteMessage(id))) return setFailed(true);
      await reload();
    } else {
      setShown({ id, body: null });
      setPreviewLine(true);
    }
  };
  const gone = coach === null;
  const editingMsg = editing ? list?.find((m) => m.id === editing) : null;
  return (
    <section id="coach-talk" data-coach={props.id}>
      <BackButton label={copy.coaches.back} onBack={() => back('/profile/coaches')} />
      {gone ? <p className="line" id="no-coach">{copy.coaches.noCoach}</p> : (
        <>
          <h1 className="coach-who">{coach && <><CoachFace name={coach.name} size={40} /> <span data-user="name">{coach.name}</span></>}</h1>
          <ol className="talk" id="talk">
            {(list ?? []).map((m) => {
              const p = shown?.id === m.id ? shown : null;
              return (
                <li key={m.id} className="talk-msg" data-mine={m.mine ? '1' : '0'} data-msg={m.id} {...(m.mine ? press(m.id) : {})}>
                  {p && p.body === null ? <p className="talk-body talk-deleted">{copy.coaches.deleted}</p> : (
                    <p className="talk-body" data-user="message">{p ? p.body : m.body}</p>
                  )}
                  {p && p.body !== null && <p className="hint talk-edited">{copy.coaches.edited}</p>}
                  {menu === m.id && (
                    <div className="talk-menu" role="menu">
                      <button type="button" className="btn btn-quiet talk-edit" role="menuitem" onClick={() => {
                        setMenu(null);
                        setEditing(m.id);
                        setText(m.body);
                        setFailed(false);
                      }}>{copy.coaches.edit}</button>
                      <button type="button" className="btn btn-quiet talk-delete" role="menuitem" onClick={() => {
                        setMenu(null);
                        setSure(m.id);
                      }}>{copy.coaches.delete}</button>
                      <button type="button" className="btn btn-quiet talk-menu-close" role="menuitem" onClick={() => setMenu(null)}>{copy.coaches.cancel}</button>
                      {!COACH_LINK_TOOLS_LIVE && <span className="tag preview-tag">{copy.coaches.preview}</span>}
                    </div>
                  )}
                  {sure === m.id && (
                    <div className="talk-menu talk-sure" role="alertdialog">
                      <p className="line">{copy.coaches.deleteSure}</p>
                      <button type="button" className="btn btn-quiet talk-sure-no" onClick={() => setSure(null)}>{copy.coaches.cancel}</button>
                      <button type="button" className="btn btn-danger talk-sure-yes" onClick={() => void remove(m.id)}>{copy.coaches.delete}</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div ref={end} />
          {previewLine && <p className="line" id="talk-preview" role="status"><span className="tag preview-tag">{copy.coaches.preview}</span> {copy.coaches.previewDone}</p>}
          {!paused && <form className="talk-write" onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}>
            <label className="field">
              <span>{copy.coaches.write}</span>
              <textarea className="input" id="talk-text" rows={2} maxLength={2000} value={text} onChange={(e) => write(e.target.value)} />
            </label>
            {editingMsg ? (
              <div className="talk-edit-acts">
                <button type="button" className="btn btn-quiet" id="talk-edit-cancel" onClick={() => {
                  setEditing(null);
                  write('');
                }}>{copy.coaches.cancel}</button>
                <button type="submit" className="btn" id="talk-save" disabled={busy || !text.trim()}>{copy.coaches.save}</button>
              </div>
            ) : (
              <button type="submit" className="btn" id="talk-send" disabled={busy || !text.trim()}>{copy.coaches.send}</button>
            )}
          </form>}
          {failed && <p className="line" id="talk-failed" role="status">{copy.coaches.notSent}</p>}
          {paused && <p className="line" id="talk-paused">{copy.coaches.paused}</p>}
          <div className="coach-leave">
            <button type="button" className="btn btn-quiet" id="coach-pause" onClick={() => {
              if (paused) void pauseCoach(props.id, false).then((ok) => ok && setPaused(false));
              else navigate(coachActRoute(props.id, 'pause'), 'screen');
            }}>{paused ? copy.coaches.resume : copy.coaches.pause}</button>
            <button type="button" className="btn btn-quiet" id="coach-stop" onClick={() => navigate(coachActRoute(props.id, 'stop'), 'screen')}>{copy.coaches.stop}</button>
          </div>
        </>
      )}
    </section>
  );
}

/* Pause, or Stop working together: each its own confirm, one thing per screen (Build 16, Part 7). Until the
   database has them (settings: COACH_LINK_TOOLS_LIVE) this is a labelled preview: the result shows, nothing
   changes, and it goes back to the coach's page. */
export function CoachAct(props: { id: string; act: 'pause' | 'stop' }) {
  const [coach, setCoach] = useState<Coach | null | undefined>(undefined);
  const [done, setDone] = useState<'ok' | 'failed' | null>(null);
  const going = useRef(false);
  useEffect(() => {
    let live = true;
    void myCoaches().then((c) => live && setCoach(c ? c.find((x) => x.id === props.id) ?? null : null));
    return () => {
      live = false;
    };
  }, [props.id]);
  useEffect(() => {
    if (done !== 'ok') return;
    const t = window.setTimeout(() => navigate(props.act === 'stop' && COACH_LINK_TOOLS_LIVE ? '/profile/coaches' : coachRoute(props.id), 'screen'), COACH_LINK_TOOLS_LIVE ? 1200 : 3000);
    return () => window.clearTimeout(t);
  }, [done, props.act, props.id]);
  const name = coach?.name ?? '';
  const pause = props.act === 'pause';
  const yes = async () => {
    if (going.current || done === 'ok') return;   /* two quick taps do it once */
    going.current = true;
    const ok = !COACH_LINK_TOOLS_LIVE || (pause ? await pauseCoach(props.id, true) : await stopCoach(props.id));
    going.current = false;
    setDone(ok ? 'ok' : 'failed');
  };
  return (
    <section id="coach-act" data-act={props.act} data-coach={props.id}>
      <BackButton label={name || copy.coaches.back} onBack={() => back(coachRoute(props.id))} />
      {coach === null ? <p className="line" id="no-coach">{copy.coaches.noCoach}</p> : (
        <>
          <h1 className="coach-who">{coach && <><CoachFace name={name} size={40} /> <span data-user="name">{fill(pause ? copy.coaches.pauseTitle : copy.coaches.stopTitle, { name })}</span></>}</h1>
          {done === 'ok' ? (
            <p className="line" id="coach-act-done" role="status">
              {pause ? copy.coaches.paused : copy.coaches.stopped}
              {!COACH_LINK_TOOLS_LIVE && <> <span className="tag preview-tag">{copy.coaches.preview}</span> {copy.coaches.previewDone}</>}
            </p>
          ) : (
            <>
              <p className="line">{pause ? copy.coaches.pauseLine : copy.coaches.stopLine}</p>
              <button type="button" className={'btn' + (pause ? '' : ' btn-danger')} id="coach-act-yes" onClick={() => void yes()}>{pause ? copy.coaches.pause : copy.coaches.stop}</button>
              <button type="button" className="btn btn-quiet" id="coach-act-no" onClick={() => back(coachRoute(props.id))}>{copy.coaches.keep}</button>
              {!COACH_LINK_TOOLS_LIVE && <p className="hint"><span className="tag preview-tag">{copy.coaches.preview}</span></p>}
              {done === 'failed' && <p className="line" id="coach-act-failed" role="status">{copy.coaches.notSent}</p>}
            </>
          )}
        </>
      )}
    </section>
  );
}
