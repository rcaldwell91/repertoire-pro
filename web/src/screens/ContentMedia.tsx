/* Goal: add or change an exercise's demo video and sung guide note. */
import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { EXERCISES } from '../core/exercises';
import { mediaFor, setMedia } from '../data/exmedia';
import { back } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/* For the owner and content designers (Big build 8, Part 6): pick an
   exercise, paste a link (https) to its demo video and to its sung guide
   note, Save. Empty clears it. The server refuses anyone else. Draft words. */
export function ContentMedia() {
  const [ex, setEx] = useState<string>(EXERCISES[0].id);
  const [demo, setDemo] = useState('');
  const [guide, setGuide] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void mediaFor(ex).then((m) => {
      if (!live) return;
      setDemo(m?.demo_url ?? '');
      setGuide(m?.guide_url ?? '');
      setSaid(null);
    });
    return () => {
      live = false;
    };
  }, [ex]);
  const ok = (v: string) => !v.trim() || /^https:\/\/\S+$/.test(v.trim());
  return (
    <section className="content-media" id="content-media">
      <BackButton label={copy.profile.settings} onBack={() => back('/profile/settings')} />
      <h1>{copy.media.title}</h1>
      <label className="field">
        <span>{copy.media.exercise}</span>
        <select className="input" id="media-ex" value={ex} onChange={(e) => setEx(e.target.value)}>
          {EXERCISES.map((e) => <option key={e.id} value={e.id}>{copy.ex[e.id].name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{copy.media.demo}</span>
        <input className="input" id="media-demo" type="url" inputMode="url" value={demo} onChange={(e) => setDemo(e.target.value)} />
      </label>
      <label className="field">
        <span>{copy.media.guide}</span>
        <input className="input" id="media-guide" type="url" inputMode="url" value={guide} onChange={(e) => setGuide(e.target.value)} />
      </label>
      {(!ok(demo) || !ok(guide)) && <p className="problem" id="media-bad">{copy.media.https}</p>}
      <button type="button" className="btn" id="media-save" disabled={!ok(demo) || !ok(guide)}
        onClick={() => void setMedia(ex, demo.trim(), guide.trim()).then((y) => setSaid(y ? copy.media.saved : copy.media.notSaved))}>{copy.media.save}</button>
      {said && <p className="hint" id="media-said" role="status">{said}</p>}
    </section>
  );
}
