/* Goal: tell the app your goals and practice habits, skipping any you like. */
import { useEffect, useRef, useState } from 'react';
import { copy, fill } from '../core/copy';
import { GOALS, goalIds, nextQuestion, OFTEN, suggestVoice, VOICES, type Question, type SetUp } from '../core/setup';
import { keptRange } from '../data/range';
import { keptSetUp, loadSetUp, saveSetUp, tipsOn } from '../data/setup';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { Reminders } from '../ui/Reminders';

/* The rest of the set-up, asked after the first exercise and kept in
   Profile (Robert, 3 Dec). Every question can be skipped and changed later.
   The walkthrough rings the next box to fill. Each answer is saved at once. */
export function SetUpScreen() {
  const [s, setS] = useState<SetUp>(keptSetUp);
  const [where, setWhere] = useState<'online' | 'phone' | null>(null);
  const tips = tipsOn();
  const range = keptRange();
  const suggested = range ? suggestVoice(range) : null;
  const next = tips ? nextQuestion(s) : null;

  /* an answer given before the account's copy arrives is never overwritten by it (Build 13) */
  const touched = useRef(false);
  useEffect(() => {
    let live = true;
    void loadSetUp().then((v) => live && !touched.current && setS(v));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (next) document.getElementById('setup-' + next)?.scrollIntoView?.({ block: 'nearest' });
  }, [next]);

  function change(v: SetUp) {
    touched.current = true;
    setS(v);
    void saveSetUp(v).then(setWhere);
  }
  function skip(q: Question) {
    change({ ...s, skipped: [...(s.skipped ?? []).filter((x) => x !== q), q] });
  }
  const box = (q: Question) => ({
    id: 'setup-' + q,
    className: 'setup-box' + (next === q ? ' next-box' : ''),
    'aria-current': next === q ? ('step' as const) : undefined,
  });
  const skipBtn = (q: Question) => (
    <button type="button" className="btn btn-quiet btn-small" id={'skip-' + q} onClick={() => skip(q)}>{copy.setup.skip}</button>
  );

  /* goals kept before Big build 9 read as the four they were merged into */
  const goals = goalIds(s.goals);
  const reminders = s.reminders ?? [];

  return (
    <>
      <BackButton label={copy.setup.back} onBack={() => back('/profile/settings')} />
      <h1>{copy.setup.title}</h1>

      <section {...box('goals')}>
        <h2>{copy.setup.goals}</h2>
        {GOALS.map((g) => (
          <label className="check" key={g.id}>
            <input type="checkbox" id={'goal-' + g.id} checked={goals.includes(g.id)}
              onChange={(e) => change({ ...s, goals: e.target.checked ? [...goals, g.id] : goals.filter((x) => x !== g.id) })} />
            <span>{g.name}</span>
          </label>
        ))}
        {skipBtn('goals')}
      </section>

      <section {...box('voice')}>
        <h2>{copy.setup.voice}</h2>
        {suggested && <p className="line" id="voice-suggested">{fill(copy.setup.voiceSuggested, { voice: VOICES.find((v) => v.id === suggested)!.name })}</p>}
        <div className="choices" role="radiogroup" aria-label={copy.setup.voice}>
          {VOICES.map((v) => (
            <button key={v.id} type="button" className="choice" role="radio" aria-checked={s.voice === v.id} id={'voice-' + v.id}
              onClick={() => change({ ...s, voice: v.id })}>
              {v.name}{v.id === suggested ? ' · ' + copy.setup.suggested : ''}
            </button>
          ))}
        </div>
        {skipBtn('voice')}
      </section>

      <section {...box('birthday')}>
        <label className="field">
          <span>{copy.setup.birthday}</span>
          <input className="input" id="setup-birthday-input" type="date" value={s.birthday ?? ''}
            onChange={(e) => change({ ...s, birthday: e.target.value || undefined })} />
        </label>
        {skipBtn('birthday')}
      </section>

      <section {...box('often')}>
        <h2>{copy.setup.often}</h2>
        <div className="choices" role="radiogroup" aria-label={copy.setup.often}>
          {OFTEN.map((o) => (
            <button key={o.id} type="button" className="choice" role="radio" aria-checked={s.often === o.id} id={'often-' + o.id}
              onClick={() => change({ ...s, often: o.id })}>
              {o.name}
            </button>
          ))}
        </div>
        {skipBtn('often')}
      </section>

      <section {...box('reminders')}>
        <h2>{copy.setup.reminders}</h2>
        {[0, 1].map((i) => (
          <label className="field" key={i}>
            <span>{i === 0 ? copy.setup.reminderFirst : copy.setup.reminderSecond}</span>
            <input className="input" id={'reminder-' + i} type="time" value={reminders[i] ?? ''}
              onChange={(e) => {
                const r = [...reminders];
                r[i] = e.target.value;
                change({ ...s, reminders: r.filter(Boolean) });
              }} />
          </label>
        ))}
        <Reminders times={reminders} />
        {skipBtn('reminders')}
      </section>

      <section {...box('when')}>
        <label className="field">
          <span>{copy.setup.when}</span>
          <input className="input" id="setup-when-input" value={s.when ?? ''} placeholder={copy.setup.whenHint}
            onChange={(e) => change({ ...s, when: e.target.value || undefined })} />
        </label>
        {skipBtn('when')}
      </section>

      <section {...box('where')}>
        <label className="field">
          <span>{copy.setup.where}</span>
          <input className="input" id="setup-where-input" value={s.where ?? ''} placeholder={copy.setup.whereHint}
            onChange={(e) => change({ ...s, where: e.target.value || undefined })} />
        </label>
        {skipBtn('where')}
      </section>

      {/* a program, picked here or later from Train (Robert, Big build 3) */}
      <section className="card" id="setup-program">
        <button type="button" className="btn btn-quiet" id="setup-go-programs" onClick={() => navigate('/profile/programs', 'screen')}>{copy.program.pick}</button>
      </section>

      {/* pinned above the tab bar: the main button on the first screen (Build 18, Part 3, item 4) */}
      <div className="pin-main" id="pin-main">
        <button type="button" className="btn" id="setup-done" onClick={() => {
          change({ ...s, done: true });
          back('/profile/settings');
        }}>{copy.setup.done}</button>
      </div>
      <p className="line" role="status" id="setup-saved">{where === 'online' ? copy.setup.savedOnline : where === 'phone' ? copy.setup.savedPhone : ''}</p>
    </>
  );
}
