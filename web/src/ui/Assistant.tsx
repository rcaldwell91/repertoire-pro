import { MessageCircle, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { stepForReply, type Change, type Proposed, type Step } from '../core/assistant';
import { copy } from '../core/copy';
import { lessonById } from '../core/lessons';
import { askAi, type AiError } from '../data/ai';
import { checkinSavedToday, setCheckinDraft } from '../data/programs';
import { useSnapshot } from '../shell/conductor-context';
import { handPart } from '../shell/handoff';
import { useSongs, useUser } from '../shell/hooks';
import { lessonRoute, navigate, partRoute } from '../shell/router';
import { setAnyOctaveFor, setLevelFor } from '../shell/settings';
import { setTheme } from '../shell/theme';

/* The assistant (Robert, 2 Dec; Big build 5, Part D): one button, on every
   main screen, never while singing. Typing, or the phone keyboard's own
   voice typing: the app adds no mic use of its own. It can do what the
   singer can: opening something happens at once; a change is shown first,
   in the app's words, with Do it and Cancel (core/assistant decides which,
   never the AI). A singing question is answered like Help, by the same
   rules. While the singer sings it is hidden and sends nothing. */

interface Reply {
  readonly reply: string;
  readonly outcome: 'answered' | 'cannot_answer' | 'wants_person' | 'care';
  readonly lessons: readonly string[];
  readonly action: Proposed;
  readonly person: boolean;
  readonly silent?: boolean;
}
interface Turn {
  readonly q: string;
  readonly r: Reply | null;
  readonly why?: AiError;
  readonly step: Step;
  readonly settled?: 'done' | 'cancelled';
}

/** singing, or anything sounding or listening: the conductor's own state */
export function isSinging(s: { state: string; mic: string }): boolean {
  return s.state === 'armed' || s.state === 'counting-in' || s.state === 'running' || s.mic === 'open' || s.mic === 'opening';
}

/** the singing screen is up (singing, counting in, or paused mid-exercise): its controls fill the screen */
const singScreen = () => !!document.querySelector('.sing');
function onDom(fn: () => void): () => void {
  const o = new MutationObserver(fn);
  o.observe(document.body, { childList: true, subtree: true });
  return () => o.disconnect();
}

function apply(c: Change): void {
  switch (c.kind) {
    case 'level':
      setLevelFor(c.ex, c.level);
      return;
    case 'anyOctave':
      setAnyOctaveFor(c.ex, c.on);
      return;
    case 'theme':
      setTheme(c.theme);
      return;
    case 'part':
      handPart({ song: c.song, ...c.settings });
      navigate(partRoute(c.song), 'screen');
      return;
    case 'note':
      setCheckinDraft(c.text);
      navigate('/train', 'screen');
      return;
  }
}

export function Assistant(props: { route: string }) {
  const snap = useSnapshot();
  const me = useUser();
  const songs = useSongs();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const onSingScreen = useSyncExternalStore(onDom, singScreen);
  const singing = isSinging(snap) || onSingScreen;

  const mine = (songs || []).map((s) => ({ id: s.id, title: s.title }));
  const send = async () => {
    const message = text.trim();
    /* silent while singing: nothing is sent */
    if (!message || busy || singing) return;
    setBusy(true);
    const history = turns.filter((t) => t.r).slice(-4).map((t) => ({ q: t.q, a: t.r!.reply }));
    const r = await askAi<Reply>({ kind: 'assistant', message, screen: props.route, singing, songs: mine, history });
    setBusy(false);
    setText('');
    if (r.ok && r.data.silent) return;
    const step = r.ok ? stepForReply(r.data.action, r.data.reply, mine, checkinSavedToday()) : ({ kind: 'none' } as Step);
    setTurns((all) => [...all, r.ok ? { q: message, r: r.data, step } : { q: message, r: null, why: r.why, step }]);
    /* opening or playing: at once */
    if (step.kind === 'go') navigate(step.to, 'screen');
  };
  const settle = (i: number, how: 'done' | 'cancelled') => {
    const t = turns[i];
    if (t.settled || (t.step.kind !== 'confirm' && t.step.kind !== 'offer')) return;
    if (how === 'done' && t.step.kind === 'confirm') apply(t.step.change);
    if (how === 'done' && t.step.kind === 'offer') navigate(t.step.to, 'screen');
    setTurns((all) => all.map((x, k) => (k === i ? { ...x, settled: how } : x)));
  };

  /* never shown while singing, or on the singing screen at all (a pause too: Build 5, the Train checks); what was said stays for afterwards */
  if (singing) return null;
  if (!open) {
    return (
      /* its own strip above the tab bar (Build 18, Part 2, item 1): nothing on a page ever sits under it */
      <div className="canta-dock" id="canta-dock">
        <button type="button" className="assistant-btn" id="assistant-open" onClick={() => setOpen(true)}>
          <MessageCircle size={22} strokeWidth={2} aria-hidden="true" />
          {/* the bubble reads "Ask Canta" (Robert, 13 Dec) */}
          <span className="assistant-btn-name">{copy.ai.open}</span>
        </button>
      </div>
    );
  }
  return (
    <section className="assistant-sheet card" id="assistant" role="dialog" aria-label={copy.ai.title}>
      <div className="assistant-top">
        <h2>{copy.ai.title}</h2>
        <button type="button" className="btn btn-quiet assistant-close" id="assistant-close" aria-label={copy.ai.close} onClick={() => setOpen(false)}>
          <X size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <div className="assistant-turns">
        {turns.map((t, i) => (
          <div className="assistant-turn" key={i} data-step={t.step.kind} data-settled={t.settled ?? ''}>
            <p className="line assistant-q" data-user="message">{t.q}</p>
            {t.r && (
              <>
                <p className="tag">{copy.ai.tag}</p>
                <p className="line assistant-a" data-user="ai">{t.r.reply}</p>
                {t.r.outcome === 'care' && <p className="line assistant-care">{copy.ai.care}</p>}
                {t.r.lessons.map((l) => lessonById(l)).filter((l) => !!l).map((l) => (
                  <button key={l!.id} type="button" className="btn btn-quiet btn-row assistant-lesson" onClick={() => navigate(lessonRoute(l!.id), 'screen')}>{l!.title}</button>
                ))}
                {t.r.person && <p className="line" role="status">{copy.ai.personWill}</p>}
              </>
            )}
            {t.why && <p className="line assistant-error" role="status">{copy.ai.errors[t.why]}</p>}
            {t.step.kind === 'missing' && <p className="line assistant-missing">{t.step.say}</p>}
            {t.step.kind === 'go' && t.step.say && <p className="line">{t.step.say}</p>}
            {t.step.kind === 'confirm' && !t.settled && (
              <div className="card assistant-confirm">
                <p className="line assistant-will" data-user="ai">{t.step.say}</p>
                <button type="button" className="btn assistant-do" onClick={() => settle(i, 'done')}>{copy.ai.doIt}</button>
                <div className="gap" />
                <button type="button" className="btn btn-quiet assistant-cancel" onClick={() => settle(i, 'cancelled')}>{copy.ai.cancel}</button>
              </div>
            )}
            {t.step.kind === 'offer' && !t.settled && (
              <div className="card assistant-offer">
                {t.step.say && <p className="line">{t.step.say}</p>}
                <button type="button" className="btn assistant-open-it" onClick={() => settle(i, 'done')}>{copy.ai.openIt}</button>
                <div className="gap" />
                <button type="button" className="btn btn-quiet assistant-no" onClick={() => settle(i, 'cancelled')}>{copy.ai.noThanks}</button>
              </div>
            )}
            {t.settled && t.step.kind === 'confirm' && <p className="line assistant-settled" role="status">{t.settled === 'done' ? copy.ai.done : copy.ai.cancelled}</p>}
          </div>
        ))}
      </div>
      {/* signed out: what to do, and the button that does it (Build 18, Part 2, item 8) */}
      {!me && (
        <>
          <p className="line" id="assistant-signed-out">{copy.ai.signInToAsk}</p>
          <button type="button" className="btn btn-quiet" id="assistant-sign-in" onClick={() => {
            setOpen(false);
            navigate('/profile/account', 'screen');
          }}>{copy.account.signIn}</button>
        </>
      )}
      {me && (
        <>
          <label className="field">
            <span className="hint">{copy.ai.say}</span>
            <textarea className="input" id="assistant-text" rows={2} maxLength={500} value={text} enterKeyHint="send" onChange={(e) => setText(e.target.value)} />
          </label>
          <button type="button" className="btn" id="assistant-send" disabled={!text.trim() || busy} onClick={() => void send()}>{busy ? copy.ai.wait : copy.ai.go}</button>
        </>
      )}
    </section>
  );
}
