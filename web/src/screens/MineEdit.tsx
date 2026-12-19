/* Goal: change one of your own exercises, hear it, and save it. */
import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { ChevronDown, ChevronUp, Minus, Play, Plus, Square } from 'lucide-react';
import { BackButton } from '../ui/BackButton';
import { Seg } from '../ui/Seg';
import { copy, fill } from '../core/copy';
import { back, exRoute, navigate } from '../shell/router';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { pianoStep } from '../shell/piano-step';
import { buildArrangements, type Arrangement } from '../core/arrangement';
import { keyName } from '../core/notemap';
import { rangeNow } from '../data/range';
import { arrangementOf, readMine, removeMine, saveMine, type MineFull } from '../data/mine';
import { notDoubleTap } from '../ui/tap';
import {
  addNote, draftOf, finished, LENGTHS, moveNote, NOTE, problemOf, removeNote, roundsOf, scaleName, setClimb, setGap,
  setKeyFromRange, setKeyNote, setLead, setLength, setSound, setSoundAll, setTempo, STEP, TEMPO, type Draft,
} from '../core/mine-edit';
/** the separator between two parts of a line, as the rest of the app writes it */
const DOT = ' \u00b7 ';

/* Changing one of Your exercises (Build 20, Part 1.3; Robert, 18 Dec). Only its owner gets here with anything to
   change: the server shows nobody else the row, and refuses anybody else's change. Every element of every
   arrangement: the notes (tap one, move it up or down, add or remove), what's sung on each, the start note,
   the climb, the rhythm and the speed. "Hear it" plays it on the app's piano. Save is the one main button;
   Cancel throws the changes away. Until then the changes are kept on this phone, so leaving partway, the phone
   sleeping or no signal loses nothing; Save writes them only over the version they were made from. */

const OWNER = 'mine-edit';
interface Kept { was: string; title: string; list: Draft[] }
const keptKey = (id: string) => 'rp.mine.edit.' + id;
function readKept(id: string): Kept | null {
  try {
    const k = JSON.parse(localStorage.getItem(keptKey(id)) ?? 'null') as Kept | null;
    return k && typeof k.was === 'string' && Array.isArray(k.list) ? k : null;
  } catch {
    return null;
  }
}
const lengthName = (b: number) => (b === 0.5 ? copy.mineEdit.halfBeat : b === 1 ? copy.mineEdit.beat : fill(copy.mineEdit.beats, { n: String(b).replace('.5', '½').replace(/^0/, '') }));

export function MineEdit(props: { rowId: string }) {
  const { rowId } = props;
  const c = useConductor();
  const snap = useSnapshot();
  const [row, setRow] = useState<MineFull | null | 'offline' | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [list, setList] = useState<Draft[]>([]);
  const [part, setPart] = useState(0);
  const [picked, setPicked] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [restored, setRestored] = useState(false);
  const [said, setSaid] = useState<{ text: string; kind: 'ok' | 'problem' } | null>(null);
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const lastTap = useRef(0);

  function open(r: MineFull) {
    const drafts = (Array.isArray(r.arrangements) ? r.arrangements : []).map(arrangementOf).filter((a): a is Arrangement => !!a).map(draftOf);
    const kept = readKept(rowId);
    if (kept && kept.was === r.updated_at && kept.list.length) {
      setTitle(kept.title);
      setList(kept.list);
      setDirty(true);
      setRestored(true);
    } else {
      if (kept) localStorage.removeItem(keptKey(rowId));
      setTitle(r.title);
      setList(drafts);
      setDirty(false);
      setRestored(false);
    }
    setRow(r);
    setPart(0);
    setPicked(0);
    setChanged(false);
  }
  async function load() {
    setRow(undefined);
    const r = await readMine(rowId);
    if (r && r !== 'offline') open(r);
    else setRow(r);
  }
  useEffect(() => {
    /* the first read: the row starts as "loading" already, so nothing is set until the answer is in */
    void readMine(rowId).then((r) => { if (r && r !== 'offline') open(r); else setRow(r); });
    /* nothing plays on after leaving */
    return () => {
      if (c.snapshot().owner === OWNER) c.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowId]);

  /* every change kept on this phone at once, over the version it was made from */
  function change(next: Draft[] | null, nextTitle?: string) {
    if (!row || row === 'offline') return;
    const l = next ?? list, t = nextTitle ?? title;
    if (next) setList(next);
    if (nextTitle != null) setTitle(nextTitle);
    setDirty(true);
    setSaid(null);
    try {
      localStorage.setItem(keptKey(rowId), JSON.stringify({ was: row.updated_at, title: t, list: l } satisfies Kept));
    } catch {
      /* a full phone: the change is still on screen */
    }
  }
  const d = list[part];
  const set = (f: (x: Draft) => Draft) => change(list.map((x, i) => (i === part ? f(x) : x)));

  const hearing = snap.owner === OWNER && c.active();
  const sung = useMemo(() => (list.length ? buildArrangements(list.map(finished), rangeNow()) : null), [list]);
  function hear(ev: SyntheticEvent) {
    if (hearing) {
      c.stop();
      return;
    }
    if (!sung) return;
    c.start(c.tap(ev.nativeEvent), { owner: OWNER, steps: [pianoStep(sung.played)] });
  }

  async function save() {
    if (!notDoubleTap(lastTap) || saving || !row || row === 'offline') return;
    const p = problemOf(title, list);
    if (p) {
      setSaid({ text: p === 'name' ? copy.mineEdit.needName : copy.mineEdit.needSound, kind: 'problem' });
      return;
    }
    if (hearing) c.stop();
    setSaving(true);
    const r = await saveMine(rowId, row.updated_at, { title, arrangements: list.map(finished) });
    setSaving(false);
    if (r.r === 'saved') {
      localStorage.removeItem(keptKey(rowId));
      setDirty(false);
      setRestored(false);
      setRow({ ...row, title: title.trim(), arrangements: list.map(finished), updated_at: r.at! });
      setSaid({ text: copy.mineEdit.saved, kind: 'ok' });
      return;
    }
    if (r.r === 'changed') setChanged(true);
    setSaid({ text: r.r === 'offline' ? copy.mineEdit.offline : r.r === 'changed' ? copy.mineEdit.changed : copy.mineEdit.refused, kind: 'problem' });
  }
  function cancel() {
    if (hearing) c.stop();
    localStorage.removeItem(keptKey(rowId));
    back(exRoute('mine-' + rowId));
  }
  async function del() {
    if (!row || row === 'offline') return;
    if (hearing) c.stop();
    const ok = await removeMine(rowId, row.title);
    if (!ok) {
      setSaid({ text: copy.mineEdit.offline, kind: 'problem' });
      return;
    }
    localStorage.removeItem(keptKey(rowId));
    navigate('/train/mine/list', 'screen');
  }

  const backTo = () => back(exRoute('mine-' + rowId));
  if (row === undefined) return <><BackButton label={copy.mineEdit.back} onBack={backTo} /><h1>{copy.mineEdit.title}</h1><p className="hint" role="status" id="mine-edit-loading">{copy.mineEdit.loading}</p></>;
  if (row === 'offline') {
    return (
      <div className="pin-page" id="mine-edit-offline">
        <BackButton label={copy.mineEdit.back} onBack={backTo} />
        <h1>{copy.mineEdit.title}</h1>
        <p className="problem" role="status">{copy.mineEdit.offlineOpen}</p>
        <div className="pin-main"><button type="button" className="btn btn-start" id="mine-edit-retry" onClick={() => void load()}>{copy.mineEdit.tryAgain}</button></div>
      </div>
    );
  }
  if (row === null || !d) {
    return <><BackButton label={copy.mineEdit.back} onBack={() => back('/train')} /><h1>{copy.mineEdit.title}</h1><p className="line" id="mine-edit-none" role="status">{copy.mineEdit.notFound}</p></>;
  }

  const n = d.pattern.steps.length;
  const i = Math.min(picked, n - 1);
  const fixed = d.key.from === 'fixed';
  const rounds = roundsOf(d);
  return (
    /* Build 21 (Robert, 19 Dec: the Save bar covered Up, Down, Add a note and Remove note as the page scrolled): the
       screen is as tall as the room above Ask Canta; what's above the bar scrolls in its own area that ends where the
       bar starts, so nothing to tap is ever under the bar */
    <div className="pin-own" id="mine-edit" data-dirty={dirty ? '1' : '0'}>
     {/* the top row (Back, and your picture beside it) stays put; only what's under it scrolls */}
     <div className="pin-top"><BackButton label={copy.mineEdit.back} onBack={backTo} /></div>
     <div className="pin-scroll" id="mine-edit-scroll">
      <h1>{copy.mineEdit.title}</h1>
      {restored && (
        <p className="line" id="mine-edit-restored" role="status">{copy.mineEdit.restored}{' '}
          <button type="button" className="text-link" id="mine-edit-drop" onClick={() => {
            localStorage.removeItem(keptKey(rowId));
            open({ ...row });
          }}>{copy.mineEdit.drop}</button>
        </p>
      )}
      <label className="field">
        <span>{copy.mineEdit.name}</span>
        <input className="input" id="mine-name" value={title} maxLength={80} onChange={(e) => change(null, e.target.value)} />
      </label>
      {list.length > 1 && (
        /* the parts as the app's own switch (Build 20, 19 Dec: they were the browser's plain grey buttons) */
        <Seg id="mine-parts" label={copy.parts.parts} value={String(part)}
          options={list.map((_, k) => ({ id: String(k), label: fill(copy.mineEdit.part, { n: k + 1, m: list.length }) }))}
          onPick={(v) => {
            setPart(Number(v));
            setPicked(0);
          }} />
      )}

      <section className="card mine-sec" id="mine-notes">
        <h2>{copy.mineEdit.notes}</h2>
        <p className="hint">{copy.mineEdit.notesHint}</p>
        <div className="note-chips" role="list" id="mine-note-chips">
          {d.pattern.steps.map((s, k) => (
            <button key={k} type="button" role="listitem" className="note-chip" aria-pressed={k === i} id={'mine-note-' + k} data-step={s}
              onClick={() => setPicked(k)}>
              <strong>{scaleName(s)}</strong>
              <span>{d.sound.syls[k]}</span>
            </button>
          ))}
        </div>
        <div className="note-panel" id="mine-note-panel">
          <p className="line"><strong>{fill(copy.mineEdit.noteN, { n: i + 1, m: n })}</strong>{DOT}{scaleName(d.pattern.steps[i])}</p>
          <div className="stepper">
            <button type="button" className="btn btn-quiet btn-small" id="mine-note-down" aria-label={copy.mineEdit.downName}
              disabled={d.pattern.steps[i] <= STEP.lo} onClick={() => set((x) => moveNote(x, i, -1))}>
              <ChevronDown size={20} aria-hidden="true" /> {copy.mineEdit.down}
            </button>
            <button type="button" className="btn btn-quiet btn-small" id="mine-note-up" aria-label={copy.mineEdit.upName}
              disabled={d.pattern.steps[i] >= STEP.hi} onClick={() => set((x) => moveNote(x, i, 1))}>
              <ChevronUp size={20} aria-hidden="true" /> {copy.mineEdit.up}
            </button>
          </div>
          <label className="field">
            <span>{copy.mineEdit.sound}</span>
            <input className="input" id="mine-note-sound" value={d.sound.syls[i]} maxLength={24} onChange={(e) => set((x) => setSound(x, i, e.target.value))} />
          </label>
          <button type="button" className="text-link" id="mine-sound-all" onClick={() => set((x) => setSoundAll(x, x.sound.syls[i]))}>{copy.mineEdit.soundAll}</button>
          <label className="field">
            <span>{copy.mineEdit.length}</span>
            <select className="input" id="mine-note-length" value={d.rhythm.beats[i]} onChange={(e) => set((x) => setLength(x, i, Number(e.target.value)))}>
              {LENGTHS.map((b) => <option key={b} value={b}>{lengthName(b)}</option>)}
            </select>
          </label>
          <div className="pin-links">
            <button type="button" className="text-link" id="mine-note-add" onClick={() => {
              set((x) => addNote(x, i));
              setPicked(i + 1);
            }}><Plus size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> {copy.mineEdit.add}</button>
            <button type="button" className="text-link right problem-link" id="mine-note-remove" disabled={n <= 1} onClick={() => {
              set((x) => removeNote(x, i));
              setPicked(Math.max(0, i - 1));
            }}>{copy.mineEdit.remove}</button>
          </div>
        </div>
      </section>

      <section className="card mine-sec" id="mine-key">
        <h2>{copy.mineEdit.key}</h2>
        <div className="seg" role="tablist" aria-label={copy.mineEdit.key} id="mine-key-from">
          <button type="button" role="tab" className="seg-btn" id="mine-key-fixed" aria-selected={fixed}
            onClick={() => !fixed && set((x) => setKeyNote(x, Math.round((rangeNow().lo + rangeNow().hi) / 2) - 6))}>{copy.mineEdit.keyFixed}</button>
          <button type="button" role="tab" className="seg-btn" id="mine-key-range" aria-selected={!fixed}
            onClick={() => fixed && set(setKeyFromRange)}>{copy.mineEdit.keyRange}</button>
        </div>
        {fixed ? (
          <div className="stepper" id="mine-key-note">
            <button type="button" className="btn btn-quiet btn-small" id="mine-key-lower" disabled={(d.key.note ?? 60) <= NOTE.lo}
              onClick={() => set((x) => setKeyNote(x, (x.key.note ?? 60) - 1))}><Minus size={18} aria-hidden="true" /> {copy.mineEdit.lower}</button>
            <strong className="stepper-value" id="mine-key-name">{keyName(d.key.note ?? 60)}</strong>
            <button type="button" className="btn btn-quiet btn-small" id="mine-key-higher" disabled={(d.key.note ?? 60) >= NOTE.hi}
              onClick={() => set((x) => setKeyNote(x, (x.key.note ?? 60) + 1))}><Plus size={18} aria-hidden="true" /> {copy.mineEdit.higher}</button>
          </div>
        ) : <p className="hint" id="mine-key-hint">{copy.mineEdit.keyRangeHint}</p>}
      </section>

      <section className="card mine-sec" id="mine-climb">
        <h2>{copy.mineEdit.climb}</h2>
        <p className="line">{copy.mineEdit.step}</p>
        <div className="stepper">
          <button type="button" className="btn btn-quiet btn-small" id="mine-step-less" disabled={d.climb.step <= 1}
            onClick={() => set((x) => setClimb(x, { step: x.climb.step - 1 }))}><Minus size={18} aria-label={copy.mineEdit.lower} /></button>
          <strong className="stepper-value" id="mine-step">{d.climb.step === 1 ? copy.mineEdit.halfStep : fill(copy.mineEdit.halfSteps, { n: d.climb.step })}</strong>
          <button type="button" className="btn btn-quiet btn-small" id="mine-step-more" disabled={d.climb.step >= 12}
            onClick={() => set((x) => setClimb(x, { step: x.climb.step + 1 }))}><Plus size={18} aria-label={copy.mineEdit.higher} /></button>
        </div>
        {fixed && (
          <>
            <p className="line">{copy.mineEdit.far}</p>
            <div className="stepper">
              <button type="button" className="btn btn-quiet btn-small" id="mine-far-less" disabled={(d.climb.up ?? 0) <= 0}
                onClick={() => set((x) => setClimb(x, { up: (x.climb.up ?? 0) - 1 }))}><Minus size={18} aria-label={copy.mineEdit.lower} /></button>
              <strong className="stepper-value" id="mine-far">{(d.climb.up ?? 0) === 0 ? copy.mineEdit.farNone : (d.climb.up === 1 ? copy.mineEdit.halfStep : fill(copy.mineEdit.halfSteps, { n: d.climb.up ?? 0 }))}</strong>
              <button type="button" className="btn btn-quiet btn-small" id="mine-far-more" disabled={(d.climb.up ?? 0) >= 24}
                onClick={() => set((x) => setClimb(x, { up: (x.climb.up ?? 0) + 1 }))}><Plus size={18} aria-label={copy.mineEdit.higher} /></button>
            </div>
          </>
        )}
        <label className="switch-row">
          <span>{copy.mineEdit.backDown}</span>
          <input type="checkbox" role="switch" id="mine-back" checked={!!d.climb.back} onChange={(e) => set((x) => setClimb(x, { back: e.target.checked }))} />
        </label>
        {fixed && <p className="hint" id="mine-rounds">{rounds === 1 ? copy.mineEdit.round1 : fill(copy.mineEdit.rounds, { n: rounds })}</p>}
      </section>

      <section className="card mine-sec" id="mine-rhythm">
        <h2>{copy.mineEdit.rhythm}</h2>
        <label className="field">
          <span>{copy.mineEdit.lead}</span>
          <select className="input" id="mine-lead" value={d.rhythm.lead} onChange={(e) => set((x) => setLead(x, Number(e.target.value)))}>
            {LENGTHS.map((b) => <option key={b} value={b}>{lengthName(b)}</option>)}
          </select>
        </label>
        <label className="field">
          <span>{copy.mineEdit.gap}</span>
          <select className="input" id="mine-gap" value={d.rhythm.gap} onChange={(e) => set((x) => setGap(x, Number(e.target.value)))}>
            {[0, ...LENGTHS].map((b) => <option key={b} value={b}>{b === 0 ? copy.mineEdit.noRest : lengthName(b)}</option>)}
          </select>
        </label>
      </section>

      <section className="card mine-sec" id="mine-tempo">
        <h2>{copy.mineEdit.tempo}</h2>
        <div className="stepper">
          <button type="button" className="btn btn-quiet btn-small" id="mine-slower" disabled={d.tempo <= TEMPO.lo}
            onClick={() => set((x) => setTempo(x, x.tempo - TEMPO.step))}><Minus size={18} aria-hidden="true" /> {copy.mineEdit.slower}</button>
          <strong className="stepper-value" id="mine-bpm">{fill(copy.mineEdit.bpm, { n: d.tempo })}</strong>
          <button type="button" className="btn btn-quiet btn-small" id="mine-faster" disabled={d.tempo >= TEMPO.hi}
            onClick={() => set((x) => setTempo(x, x.tempo + TEMPO.step))}><Plus size={18} aria-hidden="true" /> {copy.mineEdit.faster}</button>
        </div>
      </section>

      <button type="button" className="text-link problem-link" id="mine-delete" onClick={() => void del()}>{copy.mineEdit.delete}</button>
     </div>

      <div className="pin-main" id="pin-main">
        {said && <p className={said.kind === 'problem' ? 'line problem' : 'line'} id="mine-edit-said" role="status">{said.text}
          {changed && <>{' '}<button type="button" className="text-link" id="mine-edit-newer" onClick={() => {
            localStorage.removeItem(keptKey(rowId));
            void load();
          }}>{copy.mineEdit.loadNewer}</button></>}
        </p>}
        <button type="button" className="btn btn-start" id="mine-save" disabled={saving} onClick={() => void save()}>
          {saving ? copy.mineEdit.saving : copy.mineEdit.save}
        </button>
        <div className="pin-links">
          <button type="button" className="text-link" id="mine-hear" aria-pressed={hearing} onClick={hear}>
            {hearing ? <Square size={16} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> : <Play size={16} aria-hidden="true" style={{ verticalAlign: '-2px' }} />}{' '}
            {hearing ? copy.mineEdit.stop : copy.mineEdit.hear}
          </button>
          <button type="button" className="text-link right" id="mine-cancel" onClick={cancel}>{copy.mineEdit.cancel}</button>
        </div>
      </div>
    </div>
  );
}
