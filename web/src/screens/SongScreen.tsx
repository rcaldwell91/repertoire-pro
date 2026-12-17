/* Goal: learn this song by singing it: hear the voice, sing along, sing over the music. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
import { Repeat, RotateCcw } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { countBeat, gainOf, micLine, monitorOf, repeatPart, songLine, COUNT_BEATS, SONG_TOP } from '../core/song';
import { barFill } from '../core/level';
import { clock } from '../core/time';
import { FIRST_SECONDS } from '../core/limits';
import type { Plan, Take } from '../audio/conductor/conductor';
import { hasOf, keepLevel } from '../data/songs';
import { startSplit, stopSplit } from '../data/split';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { useSingerLine, useSong, useSplit } from '../shell/hooks';
import { readSingerLine } from '../shell/singer-line';
import { useYourLine, yourLine } from '../shell/your-line';
import { review, toStored } from '../shell/take-review';
import { saveTake, takesFor, takeUrl, UNDO_MS, type StoredTake } from '../data/takes';
import { chosenBefore } from '../data/before';
import { beforeOf } from '../core/practise';
import { takeHandoff } from '../shell/handoff';
import { draftFor, dropDraft, keepDraft, takeOf } from '../data/take-draft';
import { TakesList } from './TakesList';
import { localStore, micBlockedBrowser } from '../shell/env';
import { hearOn, hearVolume, setHearOn, setHearVolume } from '../shell/settings';
import { back, lineRoute, navigate, sendRoute, speakRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { Slider } from '../ui/Slider';
import { LevelBar } from '../ui/LevelBar';
import { MapBar, MapHead, MapSlot } from '../ui/MapFrame';
import { NoteMap } from '../ui/NoteMap';
import { SoundTrouble } from '../ui/SoundTrouble';

const HEADPHONES_SEEN = 'rp.hint.headphones';
const ANY_OCTAVE = 'rp.anyOctave';

/* Learn a song, one screen (RULEBOOK 1b): the note map with the singer's
   line and yours, the play bar, back 10 s, Start, repeat this part, and
   one sound card. Start plays the song and, if the mic is allowed, draws
   your line as you sing. The conductor plays and listens; this screen only
   asks and shows. Nothing plays until Start is tapped, and leaving the
   screen or hiding the app means silence and the mic closed (the shell
   tells the conductor). */
export function SongScreen(props: { id: string; top?: ReactNode }) {
  const c = useConductor();
  const snap = useSnapshot();
  const song = useSong(props.id);
  const split = useSplit(props.id);
  const owner = 'song:' + props.id;

  const has = song ? hasOf(song) : null;
  const which: 'full' | 'first30' | null = has?.full ? 'full' : has?.first30 ? 'first30' : null;
  const playing = c.active() && snap.owner === owner;
  /* Pause only once the clock has proved the sound (RULEBOOK 4, Sound, Android 7) */
  const sounding = playing && snap.state === 'running';
  const trouble = snap.owner === owner && !playing ? snap.sound : null;
  const singer = useSingerLine(props.id);
  /* read the singer's line as soon as there is a voice to read it from */
  const voiceParts = has ? (has.full ? 2 : has.first30 ? 1 : 0) : 0;
  useEffect(() => {
    if (voiceParts) readSingerLine(props.id);
  }, [props.id, voiceParts]);

  /* the parts to play, as addresses the engine can load, made once per set
     of parts and given back when the screen is done with them (a sound
     already playing keeps its own copy) */
  const a1 = which === 'full' ? song?.voice : song?.voice30;
  const a2 = which === 'full' ? song?.music : song?.music30;
  const parts = useMemo(
    () => (which && a1 && a2 ? { which, urls: [URL.createObjectURL(a1), URL.createObjectURL(a2)] } : null),
    [which, a1, a2],
  );
  useEffect(() => {
    if (!parts) return;
    return () => {
      c.forget(parts.urls);
      parts.urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [parts, c]);

  const total = parts?.which === 'first30' ? FIRST_SECONDS : song?.seconds ?? 0;
  const [pos, setPos] = useState(0);
  const [voice, setVoice] = useState(100);
  const [music, setMusic] = useState(100);
  const [loop, setLoop] = useState<{ start: number; end: number } | null>(null);
  /* remembered on this phone, as the old app did (rp_any_octave) */
  const [anyOctave, setAnyOctaveNow] = useState(() => localStore().get(ANY_OCTAVE) === '1');
  const setAnyOctave = (on: boolean) => {
    setAnyOctaveNow(on);
    localStore().set(ANY_OCTAVE, on ? '1' : '0');
  };
  /* Hear yourself and its volume, shared with the exercises' sound sheet (shell/settings) */
  const [hear, setHear] = useState(hearOn);
  const [monitorVol, setMonitorVolNow] = useState(hearVolume);
  const setMonitorVol = (v: number) => {
    setMonitorVolNow(v);
    setHearVolume(v);
    if (hear) c.setMonitor(monitorOf(v));
  };
  /* the count-in sound: the conductor's one setting for every count-in (Robert, 24 Oct) */
  const [countSound, setCountSoundNow] = useState(() => c.countSound());
  const setCountSound = (on: boolean) => {
    setCountSoundNow(on);
    c.setCountSound(on);
  };
  /* the song's level: as kept with it, or as measured the first time it
     plays here (and then kept) */
  const [measured, setMeasured] = useState<Partial<Record<'full' | 'first30', number>>>({});
  const songLevel = which ? song?.level?.[which] ?? measured[which] : undefined;
  const onLevel = (lv: number) => {
    if (!which) return;
    setMeasured((m) => ({ ...m, [which]: lv }));
    void keepLevel(props.id, which, lv);
  };
  const [headphones, setHeadphones] = useState(false);
  const [withMic, setWithMic] = useState(true);
  const [takeVol, setTakeVol] = useState(100);
  /* the take being heard: the one just made, or a kept one */
  const [heard, setHeard] = useState<{ key: string; url: string; songAt: number; t: ArrayLike<number>; m: ArrayLike<number> } | null>(null);
  const [, setDecided] = useState(0);
  const shown = total;
  /* a take next to the Before (Robert's song feature, approved 16 Nov): both
     lines on the map; played together over the music where both were sung,
     either one heard, switched on the spot */
  const [compare, setCompare] = useState<{ take: StoredTake; url: string; before: StoredTake; beforeUrl: string } | null>(null);
  const [hearSide, setHearSideNow] = useState<'take' | 'before'>('take');
  const overlap = compare ? { start: Math.max(compare.take.songAt, compare.before.songAt),
    end: Math.min(compare.take.songAt + compare.take.seconds, compare.before.songAt + compare.before.seconds) } : null;
  const together = !!overlap && overlap.end - overlap.start >= 1;

  /* a take just made, waiting for the singer to say what to do with it */
  const rv = review(c.take(owner), singer?.m ?? null, singer?.hop ?? 0.05, anyOctave);
  const decided = () => {
    c.dropTake();
    void dropDraft(props.id);
    setDecided((n) => n + 1);
  };
  /* the take waiting to be decided on, kept on the phone as well (Robert,
     17 Nov: a closed app, a page Chrome threw away while the phone was
     locked, or something else sung in between lost it), and brought back
     when the song opens */
  const keptDraft = useRef<Take | null>(null);
  useEffect(() => {
    if (!rv || playing || keptDraft.current === rv.take) return;
    keptDraft.current = rv.take;
    void keepDraft(props.id, rv.take, yourLine(owner));
  });
  useEffect(() => {
    let live = true;
    if (c.take(owner) || c.active()) return;
    void draftFor(props.id).then((d) => {
      if (!live || !d || c.take(owner) || c.active()) return;
      const t = takeOf(d);
      yourLine(owner).load(d.t, d.m);
      keptDraft.current = t;
      c.restoreTake(t);
      setDecided((n) => n + 1);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.id]);
  /* a take not kept, thrown away by Start or Try again: Undo for a moment */
  const [removed, setRemoved] = useState<Take | null>(null);
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [removed]);
  const discard = () => {
    if (rv) setRemoved(rv.take);
    decided();
  };
  function undoRemove() {
    if (!removed) return;
    if (playing) c.stop();
    c.restoreTake(removed);
    setRemoved(null);
  }


  const listening = playing && snap.mic === 'open';
  const you = useYourLine(c, owner, listening, snap.startedAt);
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!listening) return;
    let raf = 0;
    const tick = () => {
      setLevel(barFill(c.level()));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [listening, c]);

  /* follow the song while it plays; when it ends, back to the start */
  const lastState = useRef(snap.state);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const p = c.position();
      if (p != null) setPos(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, c]);
  useEffect(() => {
    if (lastState.current !== snap.state && snap.owner === owner && snap.state === 'finished') setPos(0);
    lastState.current = snap.state;
  }, [snap.state, snap.owner, owner]);

  /* Start counts in, 3-2-1, as the old app did; back 10 s, repeat this
     part and the play bar carry straight on */
  const plan = (from: number, withLoop = loop, countIn = false): Plan | null =>
    parts ? { owner, ...(countIn ? { countIn: COUNT_BEATS * countBeat(song?.bpm), countBeats: COUNT_BEATS } : {}),
      steps: [{ kind: 'song', urls: parts.urls, from, gains: [gainOf(voice), gainOf(music)], loop: withLoop ?? undefined,
        listen: withMic, record: true, monitor: hear ? monitorOf(monitorVol) : 0, level: songLevel, onLevel }] } : null;

  function startAt(ev: SyntheticEvent, from: number, withLoop = loop, countIn = false) {
    const p = plan(from, withLoop, countIn);
    if (!p) return;
    if (playing) c.stop();
    /* singing again is trying again: the take not kept goes (with Undo) */
    if (rv) discard();
    setHeard(null);
    setCompare(null);
    c.start(c.tap(ev.nativeEvent), p);
  }

  /* a take over the music, from where it was sung, in its place */
  function playTake(ev: SyntheticEvent, t: { key: string; url: string; songAt: number; t: ArrayLike<number>; m: ArrayLike<number> }) {
    if (!parts) return;
    if (playing) c.stop();
    if (playing && heard?.key === t.key) {
      setHeard(null);
      return;
    }
    setHeard(t);
    setPos(t.songAt);
    c.start(c.tap(ev.nativeEvent), { owner, steps: [{ kind: 'song', urls: [...parts.urls, t.url], from: t.songAt,
      gains: [gainOf(voice), gainOf(music), gainOf(takeVol)], starts: [0, 0, t.songAt], level: songLevel, onLevel, songParts: 2 }] });
  }
  function playKept(ev: SyntheticEvent, t: StoredTake, url: string) {
    setCompare(null);
    playTake(ev, { key: t.id, url, songAt: t.songAt, t: t.line.t, m: t.line.m });
  }

  function startCompare(t: StoredTake, url: string, before: StoredTake, beforeUrl: string) {
    if (playing) c.stop();
    setHeard(null);
    setHearSideNow('take');
    setCompare({ take: t, url, before, beforeUrl });
    setPos(Math.max(t.songAt, before.songAt));
    window.scrollTo(0, 0);
  }
  /* Library's "Next to your Before" (2 Dec): opened with a take handed over,
     the song opens with it next to its Before, as from Your takes here */
  const handed = useRef<string[]>([]);
  useEffect(() => () => {
    c.forget(handed.current);
    handed.current.forEach((u) => u.startsWith('blob:') && URL.revokeObjectURL(u));
  }, [c]);
  const songTitle = song?.title;
  useEffect(() => {
    if (!songTitle) return;
    const h = takeHandoff('compare');
    if (!h) return;
    let live = true;
    void (async () => {
      const ts = await takesFor(props.id, songTitle);
      const b = beforeOf(ts, await chosenBefore(songTitle).catch(() => null)), t = ts.find((x) => x.id === h.takeId);
      if (!b || !t || b.id === t.id) return;
      const [u, bu] = await Promise.all([takeUrl(t), takeUrl(b)]);
      if (u) handed.current.push(u);
      if (bu) handed.current.push(bu);
      if (live && u && bu) startCompare(t, u, b, bu);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songTitle, props.id]);
  const sideGain = (side: 'take' | 'before', on: 'take' | 'before') => (side === on ? gainOf(takeVol) : 0);
  function playCompare(ev: SyntheticEvent) {
    if (!parts || !compare || !overlap || !together) return;
    if (playing) {
      c.stop();
      if (heard?.key === 'compare') {
        setHeard(null);
        return;
      }
    }
    setHeard({ key: 'compare', url: compare.url, songAt: compare.take.songAt, t: compare.take.line.t, m: compare.take.line.m });
    setPos(overlap.start);
    c.start(c.tap(ev.nativeEvent), { owner, steps: [{ kind: 'song', urls: [...parts.urls, compare.beforeUrl, compare.url], from: overlap.start,
      gains: [gainOf(voice), gainOf(music), sideGain('before', hearSide), sideGain('take', hearSide)],
      starts: [0, 0, compare.before.songAt, compare.take.songAt], level: songLevel, onLevel, songParts: 2 }] });
  }
  function setHearSide(on: 'take' | 'before') {
    setHearSideNow(on);
    if (playing && heard?.key === 'compare') {
      c.setGain(2, sideGain('before', on));
      c.setGain(3, sideGain('take', on));
    }
  }

  function toggle(ev: SyntheticEvent) {
    if (playing) {
      const p = c.position();
      c.stop();
      if (p != null) setPos(p);
      return;
    }
    startAt(ev, pos >= shown - 0.25 ? 0 : pos, loop, true);
  }

  function back10(ev: SyntheticEvent) {
    const at = Math.max(0, (playing ? c.position() ?? pos : pos) - 10);
    setPos(at);
    if (playing) startAt(ev, at, loop && (at < loop.start || at >= loop.end) ? null : loop);
    if (loop && (at < loop.start || at >= loop.end)) setLoop(null);
  }

  function repeat(ev: SyntheticEvent) {
    const at = playing ? c.position() ?? pos : pos;
    if (loop) {
      setLoop(null);
      if (playing) startAt(ev, at, null);
      return;
    }
    const part = repeatPart(at, shown);
    setLoop(part);
    setPos(part.start);
    if (playing) startAt(ev, part.start, part);
  }

  const [seeking, setSeeking] = useState<number | null>(null);
  function seekEnd(ev: SyntheticEvent) {
    if (seeking == null) return;
    const at = seeking;
    setSeeking(null);
    setPos(at);
    const keep = loop && at >= loop.start && at < loop.end ? loop : null;
    if (!keep) setLoop(null);
    if (playing) startAt(ev, at, keep);
  }

  const line = useMemo(() => (has ? songLine(has, split) : null), [has, split]);
  const problem = !!line?.action && line.action !== 'split' && line.action !== 'finish';
  /* a split under way can be stopped at any moment (Robert, 11 Dec) */
  const splitting = !!split && split.phase !== 'problem' && split.phase !== 'done';
  const reading = singer?.reading ? fill(copy.song.reading, { at: clock(singer.readTo), of: clock(singer.seconds) }) : '';
  const mic = playing && withMic ? micLine(snap.mic, micBlockedBrowser()) : null;
  /* while you sing: "Use headphones." unless the phone lists some (the old
     app; RULEBOOK 4, Mic: warn when headphones can't be confirmed) */
  const [noHeadphones, setNoHeadphones] = useState(false);
  useEffect(() => {
    if (!listening) return;
    let live = true;
    void c.report().then((r) => live && setNoHeadphones(r.headphones.length === 0), () => undefined);
    return () => {
      live = false;
      setNoHeadphones(false);
    };
  }, [listening, c]);

  function hearYourself(on: boolean) {
    setHear(on);
    setHearOn(on);
    c.setMonitor(on ? monitorOf(monitorVol) : 0);
    if (on) {
      const store = localStore();
      if (!store.get(HEADPHONES_SEEN)) {
        store.set(HEADPHONES_SEEN, '1');
        setHeadphones(true);
      }
    }
  }

  /* your line: the take being heard, or the take just made, or as you sing */
  const shownLine = heard ?? (rv && !playing ? rv : null);
  const lines = useMemo(() => ({ singer: singer?.m ?? new Float32Array(0), hop: singer?.hop ?? 0.05,
    /* how far it's read; Infinity once finished, so the map plans its view once more on the whole line */
    readTo: singer ? (singer.reading ? singer.readTo : Infinity) : 0,
    youT: shownLine ? Array.from(shownLine.t) : compare ? Array.from(compare.take.line.t) : you.t,
    youM: shownLine ? Array.from(shownLine.m) : compare ? Array.from(compare.take.line.m) : you.m,
    ...(compare ? { beforeT: compare.before.line.t, beforeM: compare.before.line.m } : {}) }), [singer, you, shownLine, compare]);
  const hearingTake = playing && !!heard;
  const now = () => (playing ? c.position() ?? pos : seeking ?? pos);

  if (song === undefined) return null;
  if (song === null) {
    return (
      <>
        <BackButton label={copy.song.back} onBack={() => back('/sing/learn')} />
        <p className="line">{copy.addSong.noFile}</p>
      </>
    );
  }

  const at = seeking ?? pos;
  /* the one line under the title (Robert, 23 Nov): what is happening, or the singer's line being read; nothing once
     ready; hidden while the song plays, its room kept so nothing moves under a finger; a problem always shown */
  const lineShown = (
      <div className="line" id="song-line" style={playing && !problem ? { visibility: 'hidden' } : undefined}>
        <span className={problem ? 'problem' : ''} role="status">{line?.text}</span>
        {reading && <span className="reading" id="song-reading" role="status">{line?.text ? ' · ' : ''}{reading}</span>}
        {line?.action === 'sign-in' && (
          <div><button type="button" className="btn btn-quiet" id="line-sign-in" onClick={() => navigate('/profile/account', 'screen')}>
            {copy.song.signInButton}</button></div>
        )}
        {line?.action === 'split' && (
          <div><button type="button" className="btn" id="line-split" onClick={() => void startSplit(props.id)}>
            {copy.song.splitNow}</button></div>
        )}
        {line?.action === 'finish' && (
          <div><button type="button" className="btn btn-quiet" id="line-finish" onClick={() => void startSplit(props.id)}>
            {copy.song.finish}</button></div>
        )}
        {splitting && (
          <div><button type="button" className="btn btn-quiet" id="line-stop" onClick={() => void stopSplit(props.id)}>
            {copy.song.stop}</button></div>
        )}
        {line?.action === 'try-again' && (
          <div><button type="button" className="btn btn-quiet" id="line-try-again" onClick={() => void startSplit(props.id)}>
            {copy.song.tryAgain}</button></div>
        )}
      </div>
  );
  return (
    <>
      {/* with the song's voice ready: the one note map, the same as an exercise's (Build 19, Part 2), and Start in the
          bottom row where an exercise's Pause sits, so it is always on the first screen without shrinking the map */}
      {voiceParts > 0 ? (
        <>
          <MapHead>
            <BackButton label={copy.song.back} onBack={() => back('/sing/learn')} />
            <h1 data-user="title">{song.title}</h1>
            {props.top}
          </MapHead>
          <MapSlot top={(line?.text || reading || line?.action || splitting) ? lineShown : undefined} over={
              <div className="playbar">
                <input type="range" id="song-position" aria-label={copy.song.position} min={0} max={Math.max(shown, 0.1)} step={0.1}
                  value={Math.min(at, shown)} disabled={!parts}
                  onChange={(e) => setSeeking(Number(e.target.value))}
                  onPointerUp={seekEnd} onKeyUp={seekEnd} />
                <span className="time" id="song-time">{fill(copy.song.time, { at: clock(at), of: clock(shown) })}</span>
              </div>
          }>
            <NoteMap lines={lines} range={singer?.range ?? null} now={now} live={playing} anyOctave={anyOctave} label={copy.song.map}
              count={playing && snap.state === 'counting-in' ? snap.count : null} />
          </MapSlot>
          <MapBar>
            <button type="button" className="round" id="back-10" aria-label={copy.song.back10} disabled={!parts} onClick={back10}>
              <RotateCcw size={24} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="round play" id="song-play" data-ready={has?.full ? '1' : '0'} disabled={!parts} onClick={toggle}>
              {sounding || (playing && snap.state === 'counting-in') ? copy.song.pause : playing ? copy.song.starting : copy.song.start}
            </button>
            <button type="button" className="round" id="repeat-part" aria-label={copy.song.repeat} aria-pressed={!!loop}
              disabled={!parts} onClick={repeat}>
              <Repeat size={24} strokeWidth={2} aria-hidden="true" />
            </button>
          </MapBar>
        </>
      ) : (
        <>
          <BackButton label={copy.song.back} onBack={() => back('/sing/learn')} />
          <h1 data-user="title">{song.title}</h1>
          {props.top}
          {(line?.text || reading || line?.action || splitting) && lineShown}
          <div className="playbar">
            <input type="range" id="song-position" aria-label={copy.song.position} min={0} max={Math.max(shown, 0.1)} step={0.1}
              value={Math.min(at, shown)} disabled={!parts}
              onChange={(e) => setSeeking(Number(e.target.value))}
              onPointerUp={seekEnd} onKeyUp={seekEnd} />
            <span className="time" id="song-time">{fill(copy.song.time, { at: clock(at), of: clock(shown) })}</span>
          </div>
          <div className="controls">
            <button type="button" className="round" id="back-10" aria-label={copy.song.back10} disabled={!parts} onClick={back10}>
              <RotateCcw size={24} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="round play" id="song-play" data-ready={has?.full ? '1' : '0'} disabled={!parts} onClick={toggle}>
              {sounding || (playing && snap.state === 'counting-in') ? copy.song.pause : playing ? copy.song.starting : copy.song.start}
            </button>
            <button type="button" className="round" id="repeat-part" aria-label={copy.song.repeat} aria-pressed={!!loop}
              disabled={!parts} onClick={repeat}>
              <Repeat size={24} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
      <p className="line" style={{ minHeight: '1.5em', textAlign: 'center' }} id="repeat-line">
        {loop ? fill(copy.song.repeating, { from: clock(loop.start), to: clock(loop.end) }) : ''}
      </p>
      {rv && !(playing && !heard) && (
        <section className="card take-review" id="take-review" aria-label={copy.take.title}>
          <h2>{copy.take.title}</h2>
          <p id="take-summary">
            {rv.rightPct == null
              ? fill(copy.take.unscored, { length: clock(rv.take.seconds) })
              : fill(copy.take.summary, { length: clock(rv.take.seconds), pct: rv.rightPct })}
          </p>
          <div className="take-actions">
            <button type="button" className="btn btn-quiet" id="take-hear"
              onClick={(e) => playTake(e, { key: 'review', url: rv.url, songAt: rv.take.songAt, t: rv.t, m: rv.m })}>
              {hearingTake && heard?.key === 'review' ? copy.take.stop : copy.take.hear}
            </button>
            <button type="button" className="btn" id="take-save"
              onClick={() => { void saveTake(toStored(rv, props.id, song.title)); if (playing) c.stop(); setHeard(null); decided(); }}>
              {copy.take.save}
            </button>
            <button type="button" className="btn btn-quiet" id="take-send" onClick={() => navigate(sendRoute(props.id), 'screen')}>
              {copy.take.send}
            </button>
            <button type="button" className="btn btn-quiet" id="take-again" onClick={() => { if (playing) c.stop(); setHeard(null); discard(); }}>
              {copy.take.again}
            </button>
          </div>
        </section>
      )}

      {compare && (
        <section className="card compare" id="compare" aria-label={copy.takes.compareTitle}>
          <h2>{copy.takes.compareTitle}</h2>
          <p className="hint" id="compare-key">{copy.takes.beforeKey}</p>
          {together ? (
            <>
              <div className="compare-sides" role="group" aria-label={copy.takes.hearing}>
                <span>{copy.takes.hearing}</span>
                <button type="button" className="btn btn-quiet" id="compare-before" aria-pressed={hearSide === 'before'}
                  onClick={() => setHearSide('before')}>{copy.takes.hearBefore}</button>
                <button type="button" className="btn btn-quiet" id="compare-this" aria-pressed={hearSide === 'take'}
                  onClick={() => setHearSide('take')}>{copy.takes.hearThis}</button>
              </div>
              <div className="take-actions">
                <button type="button" className="btn" id="compare-play" disabled={!parts} onClick={playCompare}>
                  {hearingTake && heard?.key === 'compare' ? copy.takes.stop : copy.takes.play}
                </button>
                <button type="button" className="btn btn-quiet" id="compare-done"
                  onClick={() => { if (playing && heard?.key === 'compare') c.stop(); setHeard(null); setCompare(null); }}>{copy.takes.done}</button>
              </div>
            </>
          ) : (
            <>
              <p id="compare-apart">{copy.takes.apart}</p>
              <button type="button" className="btn btn-quiet" id="compare-done" onClick={() => setCompare(null)}>{copy.takes.done}</button>
            </>
          )}
        </section>
      )}

      <div className="undo-line" role="status" id="take-removed-line">
        {removed && !rv && (
          <>
            <span>{copy.take.removed}</span>
            <button type="button" className="btn btn-quiet" id="undo-remove" onClick={undoRemove}>{copy.take.undo}</button>
          </>
        )}
      </div>

      <SoundTrouble sound={trouble} onCheck={() => navigate('/profile/sound-check', 'screen')} />

      <div className="mic-line" id="mic-line">
        {mic && <p className="problem" role="status">{mic}</p>}
        {mic && (
          <button type="button" className="btn btn-quiet" id="carry-on" onClick={() => setWithMic(false)}>
            {copy.song.carryOn}
          </button>
        )}
      </div>

      <section className="card" aria-label={copy.song.sound}>
        <Slider id="voice-volume" label={copy.song.voice} value={voice} max={SONG_TOP}
          onChange={(v) => { setVoice(v); if (playing) c.setGain(0, gainOf(v)); }} />
        <Slider id="music-volume" label={copy.song.music} value={music} max={SONG_TOP}
          onChange={(v) => { setMusic(v); if (playing) c.setGain(1, gainOf(v)); }} />
        {(rv || heard || compare) && (
          <Slider id="take-volume" label={copy.take.volume} value={takeVol}
            onChange={(v) => { setTakeVol(v); if (hearingTake) c.setGain(heard?.key === 'compare' && hearSide === 'take' ? 3 : 2, gainOf(v)); }} />
        )}
        <label className="switch-row">
          <span>{copy.song.hearYourself}</span>
          <input type="checkbox" role="switch" id="hear-yourself" checked={hear} onChange={(e) => hearYourself(e.target.checked)} />
        </label>
        <Slider id="monitor-volume" label={copy.song.hearVolume} value={monitorVol} onChange={setMonitorVol} />
        <label className="switch-row">
          <span>{copy.train.countSound}</span>
          <input type="checkbox" role="switch" id="count-in-sound" checked={countSound} onChange={(e) => setCountSound(e.target.checked)} />
        </label>
        {/* in the sound card, as in Train's gear sheet, so the map has the room
            for Train's spacing (Robert, 22 Nov) */}
        {voiceParts > 0 && (
          <label className="switch-row">
            <span>{copy.song.anyOctave}</span>
            <input type="checkbox" role="switch" id="any-octave" checked={anyOctave} onChange={(e) => setAnyOctave(e.target.checked)} />
          </label>
        )}
        <LevelBar on={listening} fill={listening ? level : 0} label={copy.song.yourLevel} />
        {headphones && <p className="hint" id="headphones">{copy.song.headphones}</p>}
        {listening && noHeadphones && <p className="hint" id="use-headphones">{copy.song.useHeadphones}</p>}
        <button type="button" className="btn btn-quiet sound-check-link" id="song-sound-check"
          onClick={() => navigate('/profile/sound-check', 'screen')}>{copy.song.soundCheck}</button>
      </section>

      {/* one line of the song at a time (Robert's song features, approved 16 Nov) */}
      {voiceParts > 0 && (
        <section className="card line-doors" aria-label={copy.line.title}>
          <button type="button" className="btn btn-quiet" id="open-line" onClick={() => navigate(lineRoute(props.id), 'screen')}>{copy.line.open}</button>
          <button type="button" className="btn btn-quiet" id="open-speak" onClick={() => navigate(speakRoute(props.id), 'screen')}>{copy.speak.open}</button>
        </section>
      )}

      <TakesList songId={props.id} title={song.title} playing={hearingTake ? heard?.key ?? null : null} onPlay={playKept} onCompare={startCompare} />
    </>
  );
}
