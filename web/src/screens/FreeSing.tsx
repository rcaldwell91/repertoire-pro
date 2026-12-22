/* Goal: sing anything and see if you're on the note. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { copy, fill } from '../core/copy';
import { givesNow, usePlan } from '../data/billing';
import { planWith } from '../core/billing';
import { LockPrice } from '../ui/Locked';
import { clock } from '../core/time';
import { keyName } from '../core/notemap';
import { closeness, cleanName, freeName, inView, readout, Follow, FREE_KEY, type Readout } from '../core/freesing';
import { gainOf, micLine, monitorOf, SONG_TOP } from '../core/song';
import { fxFrom, fxNow, COMP_HELD, COMP_IDS, ECHO_IDS, EQ_IDS, VERB_IDS, FX_KEY, type Fx } from '../core/effects';
import { localStore } from '../shell/env';
import type { Plan, Take } from '../audio/conductor/conductor';
import { saveTake, takesFor, takeUrl, UNDO_MS, type StoredTake } from '../data/takes';
import { takeHandoff } from '../shell/handoff';
import { draftFor, dropDraft, keepDraft, takeOf } from '../data/take-draft';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { useTakes } from '../shell/hooks';
import { micBlockedBrowser } from '../shell/env';

import { hearOn, hearVolume, setHearOn, setHearVolume } from '../shell/settings';
import { review, toStored } from '../shell/take-review';
import { useYourLine, yourLine } from '../shell/your-line';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { NoteMap } from '../ui/NoteMap';
import { Slider } from '../ui/Slider';
import { SoundTrouble } from '../ui/SoundTrouble';
import { MapBar, MapHead, MapSlot } from '../ui/MapFrame';
import { WirelessNote } from '../ui/WirelessNote';
import { TakesList } from './TakesList';

/* Free sing (Robert, 1 Dec; the old app's Pitch Tracker). The singer sings
   anything; the app listens and draws what they sing on the one note map
   (Learn a song's and Train's: the same spacing, sliding, never zooming),
   which follows their voice wherever it is (core/freesing Follow), and
   names the note they are on and how close they are to it. Start, Stop,
   the map and the note are the screen. One tap away: keeping the take
   (with a name; kept on the phone the moment it is sung, until kept or
   thrown away, as Learn a song's takes are), their takes, and singing over
   one of them (its line dashed, as "Next to your Before"), and the sound.
   The conductor plays, listens and records; this screen asks and shows. */
const OWNER = 'free';
const NO_LINE = new Float32Array(0);

type Mode = 'sing' | 'hear';

export function FreeSing() {
  usePlan();
  /* the free plan: Free sing is usable, but takes can't be saved, loaded or sung over (Big build 10, Part 4; only where limits apply) */
  const noTakes = givesNow()?.singOver === false;
  const c = useConductor();
  const snap = useSnapshot();
  const playing = c.active() && snap.owner === OWNER;
  const trouble = snap.owner === OWNER && !playing ? snap.sound : null;
  /* what the session now is: singing (listening, recording), or hearing a take */
  const [mode, setMode] = useState<Mode>('sing');
  /* a kept take to sing over, and how loud it plays */
  const [over, setOver] = useState<{ take: StoredTake; url: string } | null>(null);
  const [overVol, setOverVol] = useState(100);
  /* a kept take being heard, its line shown dashed */
  const [heard, setHeard] = useState<StoredTake | null>(null);
  const [hear, setHear] = useState(hearOn);
  /* the old app's effects (2 Dec): on what you hear of yourself, and on takes played back */
  const [fx, setFxNow] = useState<Fx>(() => fxFrom(localStore().get(FX_KEY)));
  const setFx = (next: Fx) => {
    setFxNow(next);
    localStore().set(FX_KEY, JSON.stringify(next));
    c.setEffects(fxNow(next));
  };
  const [monitorVol, setMonitorVolNow] = useState(hearVolume);
  const [showTakes, setShowTakes] = useState(false);
  const [showSound, setShowSound] = useState(false);
  const takes = useTakes(FREE_KEY);

  const singing = playing && mode === 'sing';
  const listening = singing && snap.mic === 'open';
  /* with nothing to sing over, a point is placed by the time since Start (as the recording is) */
  const overNow = useRef(over);
  useEffect(() => {
    overNow.current = over;
  });
  const placeFree = (at: number) => {
    const s = c.snapshot().startedAt;
    if (s == null) return null;
    const d = at - s;
    return d < -0.001 ? null : Math.max(0, d);
  };
  const you = useYourLine(c, OWNER, listening, snap.startedAt, (at) => (overNow.current ? c.songTime(at) : placeFree(at)));

  /* where the map is: the voice now while singing, the take's place while hearing one */
  const lastAt = useRef(0);
  const now = () => {
    if (playing) {
      const t = singing && !overNow.current ? c.sinceStart() : c.position();
      if (t != null) lastAt.current = t;
    }
    return lastAt.current;
  };
  const follow = useRef(new Follow());
  useEffect(() => {
    if (playing) follow.current.restart();
  }, [playing, snap.startedAt]);
  const ahead = heard?.line ?? over?.take.line ?? null;
  const view = (at: number, span: number) => {
    const [lo, hi] = inView(at, span, you.t, you.m, ahead?.t, ahead?.m);
    return follow.current.at(at, span, lo, hi);
  };
  const lines = useMemo(() => ({ singer: NO_LINE, hop: 0.05, youT: you.t, youM: you.m,
    ...(ahead ? { beforeT: ahead.t, beforeM: ahead.m } : {}) }), [you, ahead]);

  /* the note, a few times a second while singing */
  const [read, setRead] = useState<Readout | null>(null);
  useEffect(() => {
    if (!listening) return;
    const id = window.setInterval(() => {
      const t = overNow.current ? c.position() : c.sinceStart();
      setRead(t == null ? null : readout(you.t, you.m, t));
    }, 100);
    return () => {
      window.clearInterval(id);
      setRead(null);
    };
  }, [listening, c, you]);
  const close = closeness(read?.d ?? null);

  /* the take just sung, waiting to be kept or thrown away: kept on the
     phone too the moment it ends, however it ends (Stop, leaving, the
     phone locking: Robert, 17 Nov), and brought back when Free sing opens */
  const [, setDecided] = useState(0);
  const rv = review(c.take(OWNER), null, 0.05, false);
  const modeNow = useRef(mode);
  useEffect(() => {
    modeNow.current = mode;
  });
  useEffect(() => {
    let was = c.active() && c.snapshot().owner === OWNER;
    return c.subscribe((sn) => {
      const is = c.active() && sn.owner === OWNER;
      if (was && !is && modeNow.current === 'sing') {
        const t = c.take(OWNER);
        if (t) void keepDraft(FREE_KEY, t, yourLine(OWNER));
      }
      was = is;
    });
  }, [c]);
  useEffect(() => {
    let live = true;
    if (c.take(OWNER) || c.active()) return;
    void draftFor(FREE_KEY).then((d) => {
      if (!live || !d || c.take(OWNER) || c.active()) return;
      yourLine(OWNER).load(d.t, d.m);
      c.restoreTake(takeOf(d));
      setDecided((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [c]);

  const [naming, setNaming] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Take | null>(null);
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [removed]);
  const decided = () => {
    c.dropTake();
    void dropDraft(FREE_KEY);
    setNaming(null);
    setDecided((n) => n + 1);
  };
  const throwAway = () => {
    if (!rv) return;
    if (playing) c.stop();
    setRemoved(rv.take);
    setStatus(copy.free.thrown);
    decided();
  };
  const undoThrow = () => {
    if (!removed) return;
    if (playing) c.stop();
    c.restoreTake(removed);
    void keepDraft(FREE_KEY, removed, yourLine(OWNER));
    setRemoved(null);
    setStatus(null);
  };
  async function keep() {
    if (!rv || naming == null) return;
    const name = cleanName(naming, freeName(new Date()));
    if (playing) c.stop();
    /* kept dry, as sung, with the effects as they were set beside it (the old app's way) */
    /* Build 21: "Kept" only once it really was (a full takes room keeps nothing: its own note says so) */
    if (!(await saveTake({ ...toStored(rv, FREE_KEY, name), free: true, fx }))) return;
    setStatus(fill(copy.free.kept, { name }));
    decided();
  }

  function start(ev: SyntheticEvent) {
    if (playing) {
      c.stop();
      return;
    }
    /* singing again is trying again: a take not kept goes (with Undo) */
    if (rv) throwAway();
    else setStatus(null);
    setHeard(null);
    const monitor = hear ? monitorOf(monitorVol) : 0;
    const plan: Plan = over
      ? { owner: OWNER, steps: [{ kind: 'song', urls: [over.url], from: over.take.songAt, gains: [gainOf(overVol)], starts: [over.take.songAt],
          listen: true, record: true, monitor, effects: true }] }
      : { owner: OWNER, steps: [{ kind: 'listen', record: true, monitor, effects: true }] };
    setMode('sing');
    c.setEffects(fxNow(fx));
    c.start(c.tap(ev.nativeEvent), plan);
  }

  /* a take heard, in its own time: the one just sung, or a kept one */
  function hearTake(ev: SyntheticEvent, url: string, songAt: number, kept: StoredTake | null) {
    if (playing) {
      /* the one playing, tapped again: stop it */
      const same = mode === 'hear' && (heard?.id ?? null) === (kept?.id ?? null);
      c.stop();
      if (same) {
        setHeard(null);
        return;
      }
    }
    setHeard(kept);
    setMode('hear');
    lastAt.current = songAt;
    c.setEffects(fxNow(fx));
    c.start(c.tap(ev.nativeEvent), { owner: OWNER, steps: [{ kind: 'song', urls: [url], from: songAt, gains: [1], starts: [songAt], effects: true }] });
  }

  /* the take to sing over gets an address of its own: the list's go when
     the list closes */
  function singOver(_ev: SyntheticEvent | null, t: StoredTake) {
    if (playing) c.stop();
    setHeard(null);
    setShowTakes(false);
    lastAt.current = t.songAt;
    void takeUrl(t).then((url) => {
      if (url) setOver({ take: t, url });
    });
  }
  useEffect(() => {
    if (!over) return;
    return () => {
      c.forget([over.url]);
      if (over.url.startsWith('blob:')) URL.revokeObjectURL(over.url);
    };
  }, [over, c]);
  /* Library's "Sing over" (2 Dec): opened with a take handed over, it is
     ready to sing over that take, as "Sing over" in Your takes here */
  useEffect(() => {
    const h = takeHandoff('over');
    if (!h) return;
    let live = true;
    void takesFor(FREE_KEY).then((ts) => {
      const t = ts.find((x) => x.id === h.takeId);
      if (live && t && !noTakes) singOver(null, t);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function hearYourself(on: boolean) {
    setHear(on);
    setHearOn(on);
    c.setMonitor(on ? monitorOf(monitorVol) : 0);
  }
  const setMonitorVol = (v: number) => {
    setMonitorVolNow(v);
    setHearVolume(v);
    if (hear) c.setMonitor(monitorOf(v));
  };

  /* the mic, said while singing and after: refused, missing or held */
  const said = snap.owner === OWNER && mode === 'sing' ? micLine(snap.mic, micBlockedBrowser()) : null;
  const mic = said === copy.song.micRefused ? copy.free.micRefused : said === copy.song.micMissing ? copy.free.micMissing : said;
  const hearingThis = playing && mode === 'hear' && !heard;

  return (
    <>
      <MapHead>
        <BackButton label={copy.free.back} onBack={() => back('/sing')} />
        <h1>{copy.free.title}</h1>
        <WirelessNote />
      </MapHead>

      {/* the one note map, the same as an exercise's (Build 19, Part 2): your note reads on its lower edge */}
      <MapSlot over={
        <>
          <div className="free-read" id="free-read" data-note={read?.note ?? ''} data-d={read?.d != null ? read.d.toFixed(3) : ''} data-close={close ?? ''}>
            <span className="sub">{copy.free.yourNote}</span>
            <strong id="free-note">{read ? keyName(read.note) : copy.free.noNote}</strong>
            <span id="free-close" className={close ? 'free-close' : 'free-close none'}>
              {read ? (close === 'on' ? copy.train.readOn : close === 'high' ? copy.train.readHigh : close === 'low' ? copy.train.readLow : '')
                : listening ? copy.free.readNone : ''}
            </span>
            <div className="free-meter" aria-hidden="true">
              <i data-on={close === 'on'} style={{ left: `${50 + Math.max(-50, Math.min(50, (read?.d ?? 0) * 100))}%`, opacity: read?.d != null ? 1 : 0 }} />
            </div>
          </div>
          <div className="mic-line" id="mic-line">
            {mic && <p className="problem" role="status">{mic}</p>}
          </div>
        </>
      }>
        <NoteMap lines={lines} range={null} now={now} live={playing} anyOctave={false} label={copy.song.map} view={view} />
      </MapSlot>

      {/* Start in the bottom row, where an exercise's Pause sits: on the first screen (Build 18, Part 2, item 2; Build 19, Part 2) */}
      <MapBar>
        <button type="button" className="btn btn-start" id="free-start" onClick={start}>
          {singing ? copy.free.stop : copy.free.start}
        </button>
      </MapBar>
      {over && (
        <div className="free-over" id="free-over">
          <p className="line">{fill(copy.free.overNow, { name: over.take.songTitle })}</p>
          <p className="hint" id="free-over-key">{copy.free.overKey}</p>
          <button type="button" className="btn btn-quiet" id="over-stop" onClick={() => { if (playing) c.stop(); setOver(null); }}>
            {copy.free.overStop}
          </button>
        </div>
      )}

      <SoundTrouble sound={trouble} onCheck={() => navigate('/profile/sound-check', 'screen')} />

      <div className="undo-line" role="status" id="free-status">
        {status && <span>{status}</span>}
        {removed && (
          <button type="button" className="btn btn-quiet" id="free-undo" onClick={undoThrow}>{copy.take.undo}</button>
        )}
      </div>

      {rv && !singing && (
        <section className="card take-review" id="free-take" aria-label={copy.take.title}>
          <h2>{copy.take.title}</h2>
          <p id="free-take-length">{fill(copy.free.takeLength, { length: clock(rv.take.seconds) })}</p>
          {naming == null ? (
            <div className="take-actions">
              <button type="button" className="btn btn-quiet" id="free-hear" onClick={(e) => hearTake(e, rv.url, rv.take.songAt, null)}>
                {hearingThis ? copy.take.stop : copy.take.hear}
              </button>
              {!noTakes && <button type="button" className="btn btn-quiet" id="free-keep" onClick={() => setNaming(freeName(new Date()))}>{copy.free.keep}</button>}
              {noTakes && <p className="hint" id="free-limit">{copy.billing.limitFreeSing} <LockPrice plan={planWith('singOver')} id="free-limit-price" /></p>}
              <button type="button" className="btn btn-quiet" id="free-throw" onClick={throwAway}>{copy.free.throwAway}</button>
            </div>
          ) : (
            <form className="free-name" onSubmit={(e) => { e.preventDefault(); void keep(); }}>
              <label className="field">
                <span>{copy.free.name}</span>
                <input type="text" className="input" id="free-name" value={naming} maxLength={80} autoComplete="off" onChange={(e) => setNaming(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-quiet" id="free-save">{copy.free.save}</button>
            </form>
          )}
        </section>
      )}

      <div className="free-more">
        {!noTakes && (
          <button type="button" className="btn btn-quiet" id="free-open-takes" aria-expanded={showTakes} onClick={() => setShowTakes(!showTakes)}>
            {showTakes ? copy.free.hideTakes : copy.free.takes}
          </button>
        )}
        <button type="button" className="btn btn-quiet" id="free-open-sound" aria-expanded={showSound} onClick={() => setShowSound(!showSound)}>
          {showSound ? copy.free.hideSound : copy.free.sound}
        </button>
      </div>

      {showSound && (
        <section className="card" id="free-sound" aria-label={copy.free.sound}>
          {over && (
            <Slider id="over-volume" label={copy.free.takeVolume} value={overVol} max={SONG_TOP}
              onChange={(v) => { setOverVol(v); if (singing) c.setGain(0, gainOf(v)); }} />
          )}
          <label className="switch-row">
            <span>{copy.song.hearYourself}</span>
            <input type="checkbox" role="switch" id="hear-yourself" checked={hear} onChange={(e) => hearYourself(e.target.checked)} />
          </label>
          <Slider id="monitor-volume" label={copy.song.hearVolume} value={monitorVol} onChange={setMonitorVol} />
          <h3 className="fx-title">{copy.free.effects}</h3>
          <p className="hint">{copy.free.effectsWhen}</p>
          {([...(COMP_HELD ? [] : [['comp', COMP_IDS, copy.free.comp, copy.free.compLine]] as const),
            ['eq', EQ_IDS, copy.free.eq, copy.free.eqLine], ['echo', ECHO_IDS, copy.free.echo, copy.free.echoLine],
            ['verb', VERB_IDS, copy.free.verb, copy.free.verbLine]] as const).map(([key, ids, name, line]) => (
            <div className="fx-group" key={key} role="radiogroup" aria-label={name} data-fx={key}>
              <strong>{name}</strong>
              <p className="hint">{line}</p>
              <div className="fx-choices">
                {(ids as readonly string[]).map((id) => (
                  <button key={id} type="button" className="choice" role="radio" aria-checked={fx[key] === id} data-val={id}
                    onClick={() => setFx({ ...fx, [key]: id })}>
                    {copy.free.fx[id as keyof typeof copy.free.fx]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {showTakes && !noTakes && (
        <section className="free-takes" id="free-takes" aria-label={copy.free.takes}>
          {takes && !takes.length && <p className="line" id="free-no-takes">{copy.free.noTakes}</p>}
          <TakesList songId={FREE_KEY} playing={playing && mode === 'hear' ? heard?.id ?? null : null}
            onPlay={(e, t, url) => hearTake(e, url, t.songAt, t)} onSingOver={singOver} />
        </section>
      )}
    </>
  );
}
