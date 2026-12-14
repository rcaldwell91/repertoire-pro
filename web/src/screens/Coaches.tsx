/* Goal: see what each of your coaches gave you, write to them, see what you sent them, and add a coach. */
import { useEffect, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { answerInvite, askCoach, coachAsks, markRead, messagesWith, sendMessage, unreadFrom, type CoachAsk, type Message } from '../data/coach';
import { kindOf, myCoaches, onTakes, takeName, takesOfKind, type Coach, type StoredTake } from '../data/takes';
import { useUser } from '../shell/hooks';
import { back, coachRoute, exRoute, kindRoute, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { CoachFace, useCoachWork } from '../ui/CoachCards';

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

/* Your coaches (Robert, 13 Dec, Build 15, Part 8): one gold card per real coach, then what you sent them, their
   notes, and adding a coach. Everything here is what the coach's own screens already keep on the account; the
   server decides who sees what. Gold is only ever a real person. */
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

  const [email, setEmail] = useState('');
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const asking = useRef(false);
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    const to = email.trim();
    if (asking.current) return;                 /* two quick taps ask once */
    if (!/^\S+@\S+\.\S+$/.test(to)) {
      setSaid({ ok: false, text: copy.coaches.notEmail });
      return;
    }
    asking.current = true;
    setBusy(true);
    const r = await askCoach(to);
    asking.current = false;
    setBusy(false);
    if (r.ok) {
      setEmail('');
      setSaid({ ok: true, text: fill(copy.coaches.asked, { name: r.name }) });
      setTurn((n) => n + 1);
    } else setSaid({ ok: false, text: r.why ?? copy.coaches.notSent });
  };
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
            {w.open.length > 0 && (
              <ul className="coach-work">
                {w.open.map((a) => <li key={a.id} data-assignment={a.id} data-user="coach">{a.title}</li>)}
              </ul>
            )}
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
            {/* the app says, in its own plain words, when what was typed is not an email (not the browser's bubble) */}
            <form className="coach-ask" noValidate onSubmit={(e) => {
              e.preventDefault();
              void ask();
            }}>
              <label className="field">
                <span>{copy.coaches.email}</span>
                <input className="input" id="coach-email" type="email" inputMode="email" autoCapitalize="none" autoComplete="off" value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSaid(null);
                  }} />
              </label>
              <button type="submit" className="btn" id="coach-ask" disabled={busy || !email.trim()}>{copy.coaches.ask}</button>
            </form>
            {said && <p className="line" id="coach-said" role="status" data-ok={said.ok ? '1' : '0'} data-user="coach">{said.text}</p>}
          </>
        )}
      </section>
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
  useEffect(() => {
    let live = true;
    void myCoaches().then((c) => live && setCoach(c ? c.find((x) => x.id === props.id) ?? null : null));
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
  const gone = coach === null;
  return (
    <section id="coach-talk" data-coach={props.id}>
      <BackButton label={copy.coaches.back} onBack={() => back('/profile/coaches')} />
      {gone ? <p className="line" id="no-coach">{copy.coaches.noCoach}</p> : (
        <>
          <h1 className="coach-who">{coach && <><CoachFace name={coach.name} size={40} /> <span data-user="name">{coach.name}</span></>}</h1>
          <ol className="talk" id="talk">
            {(list ?? []).map((m) => (
              <li key={m.id} className="talk-msg" data-mine={m.mine ? '1' : '0'} data-msg={m.id}>
                <p className="talk-body" data-user="message">{m.body}</p>
              </li>
            ))}
          </ol>
          <div ref={end} />
          <form className="talk-write" onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}>
            <label className="field">
              <span>{copy.coaches.write}</span>
              <textarea className="input" id="talk-text" rows={2} maxLength={2000} value={text} onChange={(e) => write(e.target.value)} />
            </label>
            <button type="submit" className="btn" id="talk-send" disabled={busy || !text.trim()}>{copy.coaches.send}</button>
          </form>
          {failed && <p className="line" id="talk-failed" role="status">{copy.coaches.notSent}</p>}
        </>
      )}
    </section>
  );
}
