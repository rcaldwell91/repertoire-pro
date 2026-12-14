/* Goal: get an answer to a question, from the app's AI or a person. */
import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { lessonById } from '../core/lessons';
import { KNOW } from '../core/know';
import { askAi, askPerson, myHelpRequests, withdrawHelp, type AiError, type HelpRequest } from '../data/ai';
import { useUser } from '../shell/hooks';
import { back, lessonRoute, navigate } from '../shell/router';
import { setTour } from '../data/start';
import { BackButton } from '../ui/BackButton';

/* Help (Robert, 2 Dec, and Big build 5, Part C): the AI answers first, from
   the app's own lessons, rulebook and help text only (the server function
   holds those; nothing else is sent to it but the question and this
   screen's last few turns, which are kept nowhere). Every answer is marked
   as the AI's. When it can't answer, or the singer asks for a person, the
   server keeps the question for the owner and admins with "help users", and
   the reply shows here. A pain or voice-problem question gets rest, the
   voice-care lessons and a doctor, never a diagnosis. */

interface Answer {
  readonly answer: string;
  readonly outcome: 'answered' | 'cannot_answer' | 'wants_person' | 'care';
  readonly lessons: readonly string[];
  readonly person: boolean;
}
interface Turn {
  readonly q: string;
  readonly a: Answer | null;
  readonly why?: AiError;
  readonly sent?: boolean;
}

export function Help() {
  const me = useUser();
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<HelpRequest[] | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const withdraw = async (id: string) => {
    const ok = await withdrawHelp(id);
    setFailed(ok ? null : id);
    if (ok) setMine((m) => m && m.map((h) => (h.id === id ? { ...h, status: 'closed' as const } : h)));
  };

  useEffect(() => {
    let live = true;
    void myHelpRequests().then((r) => live && setMine(r));
    return () => {
      live = false;
    };
  }, [me?.id, turns.length]);

  const ask = async () => {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    const history = turns.filter((t) => t.a).slice(-4).map((t) => ({ q: t.q, a: t.a!.answer }));
    const r = await askAi<Answer>({ kind: 'help', question, history });
    setTurns((all) => [...all, r.ok ? { q: question, a: r.data } : { q: question, a: null, why: r.why }]);
    setQ('');
    setBusy(false);
  };
  const toPerson = async (i: number) => {
    const ok = await askPerson(turns[i].q);
    setTurns((all) => all.map((t, k) => (k === i ? { ...t, sent: ok, why: ok ? t.why : 'offline' } : t)));
  };

  return (
    <>
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.profile.help}</h1>
      <p className="line">{copy.ai.helpLine}</p>
      {!me && <p className="line" id="help-signin">{copy.ai.errors.signed_out}</p>}

      {turns.map((t, i) => (
        <div className="card help-turn" key={i} data-outcome={t.a?.outcome ?? 'error'}>
          <p className="line help-q" data-user="question">{t.q}</p>
          {t.a && (
            <>
              <p className="tag help-tag">{copy.ai.tag}</p>
              <p className="line help-a" data-user="ai">{t.a.answer}</p>
              {t.a.outcome === 'care' && <p className="line help-care">{copy.ai.care}</p>}
              {t.a.lessons.filter((l) => lessonById(l)).length > 0 && (
                <div className="help-lessons">
                  <p className="hint">{copy.ai.lessons}</p>
                  {t.a.lessons.map((l) => lessonById(l)).filter((l) => !!l).map((l) => (
                    <button key={l!.id} type="button" className="btn btn-quiet btn-row help-lesson" data-lesson={l!.id} onClick={() => navigate(lessonRoute(l!.id), 'screen')}>
                      {l!.title}
                    </button>
                  ))}
                </div>
              )}
              {t.a.person && <p className="line help-person" role="status">{copy.ai.personWill}</p>}
            </>
          )}
          {t.why && <p className="line help-error" role="status">{copy.ai.errors[t.why]}</p>}
          {!t.a?.person && !t.sent && me && (
            <button type="button" className="btn btn-quiet help-to-person" onClick={() => void toPerson(i)}>{copy.ai.person}</button>
          )}
          {t.sent && <p className="line help-person" role="status">{copy.ai.personSent}</p>}
        </div>
      ))}

      {me && (
        <div className="card" id="help-ask">
          <label className="field">
            <span>{copy.ai.ask}</span>
            <textarea className="input" id="help-question" rows={3} maxLength={1000} value={q} enterKeyHint="send" onChange={(e) => setQ(e.target.value)} />
          </label>
          <button type="button" className="btn" id="help-send" disabled={!q.trim() || busy} onClick={() => void ask()}>{busy ? copy.ai.wait : copy.ai.send}</button>
        </div>
      )}

      {mine && mine.length > 0 && (
        <section id="help-mine">
          <h2>{copy.ai.yours}</h2>
          {mine.map((h) => (
            <div className="card help-mine" key={h.id} data-status={h.status}>
              <p className="line" data-user="question">{h.question}</p>
              {h.reply ? (
                <p className="line help-reply"><span className="hint">{copy.ai.reply} </span><span data-user="reply">{h.reply}</span></p>
              ) : h.status === 'closed' ? (
                <p className="hint help-closed">{copy.ai.closed}</p>
              ) : (
                <p className="hint">{copy.ai.waiting}</p>
              )}
              {/* Withdraw (Build 16, Part 6): only on a question still waiting */}
              {h.status === 'open' && (
                <button type="button" className="btn btn-quiet help-withdraw" onClick={() => void withdraw(h.id)}>{copy.ai.withdraw}</button>
              )}
              {failed === h.id && <p className="line problem" role="status">{copy.ai.withdrawFailed}</p>}
            </div>
          ))}
        </section>
      )}
      {/* lines moved off their screens (Build 14, the line check), behind one tap */}
      <details className="card" id="help-know">
        <summary>{copy.know.title}</summary>
        {KNOW.map((k) => (
          <div key={k.where} className="know" data-where={k.where}>
            <h3>{k.where}</h3>
            {k.lines.map((l) => <p key={l} className="line">{l}</p>)}
          </div>
        ))}
      </details>
      {/* the short tour of the tabs, your picture and Canta, again (Build 15) */}
      <button type="button" className="btn btn-quiet" id="help-tour" onClick={() => {
        setTour(0);
        navigate('/home', 'screen');
      }}>{copy.tour.replay}</button>
    </>
  );
}
