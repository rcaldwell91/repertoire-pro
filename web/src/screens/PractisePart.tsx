/* Goal: loop one part of a song, slower or in another key, with your own lyrics. */
import { songSpan, suggestKey } from '../core/keysuggest';
import { keptRange } from '../data/range';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { copy, fill } from '../core/copy';
import { clock } from '../core/time';
import { gainOf, repeatPart, SONG_TOP } from '../core/song';
import { fitPart, moveLine, songTimeOf } from '../core/part';
import { KEY_LIMIT, SPEEDS } from '../core/stretch';
import { readyPart, type ReadyPart } from '../data/part-audio';
import { keptLyrics, keepLyrics } from '../data/lyrics';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { useSingerLine, useSong, useSongs } from '../shell/hooks';
import { readSingerLine } from '../shell/singer-line';
import { useSongParts } from '../shell/song-parts';
import { takePart } from '../shell/handoff';
import { back, navigate, partRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { NoteMap } from '../ui/NoteMap';
import { Slider } from '../ui/Slider';
import { SoundTrouble } from '../ui/SoundTrouble';

/* Practise a part of a song (Robert, 3 Dec). A new screen: Learn a song is
   unchanged. Copied from it and built on: its split parts and their level,
   its voice and music sliders, its note map and "Repeat this part" (ten
   seconds back from where you are, as the first part); Practise a line's
   way of playing one stretch in a loop. On top: the part's start and end,
   marked by time on the bar under the note map; slower without the pitch
   changing; another key, the note map moving with it; your own lyrics,
   typed or pasted by you (never fetched); and the whole song, start to
   finish, as it is. No mic: nothing is recorded or scored here. */

/** the songs that can be practised: Sing > Practise a part */
export function PartSongs() {
  const songs = useSongs();
  const ready = songs ? songs.filter((s) => (s.voice && s.music) || (s.voice30 && s.music30)) : [];
  return (
    <>
      <BackButton label={copy.part.backSing} onBack={() => back('/sing')} />
      <h1>{copy.part.title}</h1>
      {songs && !ready.length && <p className="line" id="part-none">{copy.part.none}</p>}
      {ready.map((s) => (
        <button key={s.id} type="button" className="btn btn-quiet btn-row part-song" onClick={() => navigate(partRoute(s.id), 'screen')}>
          <span data-user="title">{s.title}</span>
        </button>
      ))}
    </>
  );
}

export function PractisePart(props: { id: string }) {
  const c = useConductor();
  const snap = useSnapshot();
  const song = useSong(props.id);
  const singer = useSingerLine(props.id);
  const parts = useSongParts(c, props.id, song);
  const owner = 'part:' + props.id;
  const playing = c.active() && snap.owner === owner;
  const trouble = snap.owner === owner && !playing ? snap.sound : null;
  const total = parts?.total ?? 0;

  useEffect(() => {
    if (parts) readSingerLine(props.id);
  }, [props.id, parts]);

  /* the first part: Learn a song's "Repeat this part", ten seconds from the top */
  const [part, setPart] = useState<{ start: number; end: number } | null>(null);
  /* what the singer said yes to in the assistant (Big build 5), if anything: set once, nothing played */
  const [asked] = useState(() => takePart(props.id));
  const askedPart = total && asked?.from != null && asked.to != null ? fitPart(asked.from, asked.to, total, 'start') : null;
  const shown = part ?? askedPart ?? (total ? repeatPart(Math.min(10, total), total) : { start: 0, end: 0 });
  const [speed, setSpeed] = useState<number>(asked?.speed ?? 1);
  const [key, setKey] = useState(asked?.key ?? 0);
  const [voice, setVoice] = useState(100);
  const [music, setMusic] = useState(100);
  const [mode, setMode] = useState<'part' | 'whole' | null>(null);
  const [making, setMaking] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState<{ key: string; part: ReadyPart } | null>(null);
  /* a part made earlier is let go when another replaces it, and on leaving */
  useEffect(() => () => {
    if (ready) ready.part.urls.forEach((u) => URL.revokeObjectURL(u));
  }, [ready]);

  const [lyrics, setLyrics] = useState(() => keptLyrics(props.id)?.text ?? '');

  function set(start: number, end: number, moved: 'start' | 'end') {
    const p = fitPart(start, end, total, moved);
    setPart(p);
    if (playing) c.stop();
  }

  /* made ready as soon as the speed, key or edges change, so Play starts at
     once, on its own tap (the phone lets sound start only on a tap) */
  const want = speed === 1 && key === 0 ? null : `${shown.start}:${shown.end}:${speed}:${key}`;
  const urls = parts?.urls ?? null;
  useEffect(() => {
    if (!urls || !want || ready?.key === want) return;
    let live = true;
    const t = setTimeout(() => {
      setMaking(0);
      setFailed(false);
      readyPart(urls, shown.start, shown.end, speed, key, (f) => live && setMaking(f)).then((r) => {
        if (!live) {
          r.urls.forEach((u) => URL.revokeObjectURL(u));
          return;
        }
        setReady({ key: want, part: r });
        setMaking(null);
      }, () => {
        if (!live) return;
        setMaking(null);
        setFailed(true);
      });
    }, 300);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [urls, want]); // eslint-disable-line react-hooks/exhaustive-deps
  const made = want && ready?.key === want ? ready.part : null;

  function playPart(ev: SyntheticEvent) {
    if (!parts) return;
    if (playing) {
      c.stop();
      return;
    }
    const gains = [gainOf(voice), gainOf(music)];
    if (!want) {
      setMode('part');
      c.start(c.tap(ev.nativeEvent), { owner, steps: [{ kind: 'song', urls: parts.urls, from: shown.start, gains, loop: shown, level: parts.level, onLevel: parts.onLevel, songParts: 2 }] });
      return;
    }
    if (!made) return;
    setMode('part');
    /* the part as made: its own time, from 0, looping until Stop */
    c.start(c.tap(ev.nativeEvent), { owner, steps: [{ kind: 'song', urls: made.urls, from: 0, gains, starts: [0, 0], loop: { start: 0, end: made.seconds },
      level: parts.level, songParts: 2 }] });
  }

  function playWhole(ev: SyntheticEvent) {
    if (!parts) return;
    if (playing) c.stop();
    setMode('whole');
    c.start(c.tap(ev.nativeEvent), { owner, steps: [{ kind: 'song', urls: parts.urls, from: 0, gains: [gainOf(voice), gainOf(music)], level: parts.level,
      onLevel: parts.onLevel, songParts: 2 }] });
  }

  /* where in the song the note map is: the part plays slower, so its own time is scaled back */
  const slowed = mode === 'part' && (speed !== 1 || key !== 0);
  const songNow = () => {
    const p = c.position();
    if (!playing || p == null) return shown.start;
    return slowed ? songTimeOf(p, shown.start, speed) : p;
  };
  const lineKey = mode === 'whole' ? 0 : key;
  const lineView = useMemo(() => ({ singer: moveLine(singer?.m ?? new Float32Array(0), lineKey), hop: singer?.hop ?? 0.05,
    readTo: singer ? (singer.reading ? singer.readTo : Infinity) : 0, youT: [] as number[], youM: [] as number[] }), [singer, lineKey]);
  const range = singer?.range ? { lo: singer.range.lo + lineKey, hi: singer.range.hi + lineKey } : null;
  /* only a range the singer measured, and the song's line read to the end */
  const mine = keptRange();
  const suggested = useMemo(() => suggestKey(singer ? songSpan(singer.m, singer.hop, singer.reading) : null, mine && mine.by === 'test' ? mine : null, KEY_LIMIT),
    [singer, mine]);

  if (song === undefined) return null;
  if (song === null) {
    return (
      <>
        <BackButton label={copy.part.back} onBack={() => back('/sing/part')} />
        <p className="line">{copy.addSong.noFile}</p>
      </>
    );
  }
  const at = playing ? songNow() : null;
  const mark = (which: 'start' | 'end') => {
    const t = at ?? (which === 'start' ? shown.start : shown.end);
    if (which === 'start') set(t, shown.end, 'start');
    else set(shown.start, t, 'end');
  };

  return (
    <>
      <BackButton label={copy.part.back} onBack={() => back('/sing/part')} />
      <h1>{copy.part.title}</h1>
      <p className="sub" data-user="title">{song.title}</p>
      {!parts && <p className="line" id="part-needs-split">{copy.part.needsSplit}</p>}
      {parts && (
        <>
          <NoteMap lines={lineView} range={range} now={songNow} live={playing} anyOctave={false} label={copy.song.map} />
          {/* the part, marked by time under the note map */}
          <div className="part-bar" id="part-bar" aria-hidden="true">
            <span className="part-span" style={{ left: `${(100 * shown.start) / Math.max(1, total)}%`, width: `${(100 * (shown.end - shown.start)) / Math.max(1, total)}%` }} />
            {at != null && <span className="part-now" style={{ left: `${(100 * at) / Math.max(1, total)}%` }} />}
          </div>
          <p className="line" id="part-edges">{fill(copy.part.edges, { from: clock(shown.start), to: clock(shown.end) })}</p>
          <label className="slider">
            <span>{copy.part.start}</span>
            <input type="range" id="part-start" min={0} max={Math.max(0, total)} step={0.5} value={shown.start} aria-valuetext={clock(shown.start)}
              onChange={(e) => set(Number(e.target.value), shown.end, 'start')} />
            <span>{clock(shown.start)}</span>
          </label>
          <label className="slider">
            <span>{copy.part.end}</span>
            <input type="range" id="part-end" min={0} max={Math.max(0, total)} step={0.5} value={shown.end} aria-valuetext={clock(shown.end)}
              onChange={(e) => set(shown.start, Number(e.target.value), 'end')} />
            <span>{clock(shown.end)}</span>
          </label>
          {playing && mode === 'whole' && (
            <div className="part-marks">
              <button type="button" className="btn btn-quiet" id="part-mark-start" onClick={() => mark('start')}>{copy.part.markStart}</button>
              <button type="button" className="btn btn-quiet" id="part-mark-end" onClick={() => mark('end')}>{copy.part.markEnd}</button>
            </div>
          )}

          <h2>{copy.part.speed}</h2>
          <div className="choices choices-row" role="radiogroup" aria-label={copy.part.speed}>
            {SPEEDS.map((s) => (
              <button key={s} type="button" className="choice" role="radio" aria-checked={speed === s} id={'speed-' + Math.round(s * 100)}
                onClick={() => {
                  setSpeed(s);
                  if (playing) c.stop();
                }}>
                {fill(copy.part.percent, { n: Math.round(s * 100) })}
              </button>
            ))}
          </div>
          <h2>{copy.part.key}</h2>
          <div className="part-key">
            <button type="button" className="round" id="key-down" aria-label={copy.part.keyDown} disabled={key <= -KEY_LIMIT}
              onClick={() => {
                setKey(key - 1);
                if (playing) c.stop();
              }}><Minus size={22} aria-hidden="true" /></button>
            <span id="key-now">{key === 0 ? copy.part.keyOriginal : fill(key > 0 ? copy.part.keyUp : copy.part.keyDownBy, { n: Math.abs(key) })}</span>
            <button type="button" className="round" id="key-up" aria-label={copy.part.keyUpLabel} disabled={key >= KEY_LIMIT}
              onClick={() => {
                setKey(key + 1);
                if (playing) c.stop();
              }}><Plus size={22} aria-hidden="true" /></button>
          </div>
          {/* a key that fits your range, when both are known well enough (Big build 8, Part 7) */}
          {suggested != null && suggested !== key && (
            <div className="part-suggest" id="key-suggest" data-key={suggested}>
              <p className="hint">{fill(suggested < 0 ? copy.part.suggestDown : copy.part.suggestUp, { n: Math.abs(suggested) })}</p>
              <button type="button" className="btn btn-quiet" id="key-use" onClick={() => {
                setKey(suggested);
                if (playing) c.stop();
              }}>{copy.part.suggestUse}</button>
            </div>
          )}

          <Slider id="part-voice" label={copy.song.voice} value={voice} max={SONG_TOP} onChange={(v) => {
            setVoice(v);
            c.setGain(0, gainOf(v));
          }} />
          <Slider id="part-music" label={copy.song.music} value={music} max={SONG_TOP} onChange={(v) => {
            setMusic(v);
            c.setGain(1, gainOf(v));
          }} />

          {making != null && <p className="line" role="status" id="part-making">{fill(copy.part.making, { n: Math.round(making * 100) })}</p>}
          {failed && <p className="line problem" role="status" id="part-failed">{copy.part.failed}</p>}
          <button type="button" className="btn" id="part-play" disabled={!playing && !!want && !made} onClick={playPart}>
            {playing && mode === 'part' ? copy.part.stop : copy.part.play}
          </button>
          <div className="gap" />
          <button type="button" className="btn btn-quiet" id="part-whole" onClick={(ev) => (playing && mode === 'whole' ? c.stop() : playWhole(ev))}>
            {playing && mode === 'whole' ? copy.part.stop : copy.part.whole}
          </button>
          <SoundTrouble sound={trouble} />

          <label className="field part-lyrics">
            <span>{copy.part.lyrics}</span>
            <textarea className="input" id="part-lyrics" rows={6} value={lyrics} placeholder={copy.part.lyricsHint}
              onChange={(e) => {
                setLyrics(e.target.value);
                keepLyrics(props.id, e.target.value);
              }} />
          </label>
          {lyrics.trim() && <p className="sub" id="part-lyrics-yours">{copy.part.lyricsYours}</p>}
        </>
      )}
    </>
  );
}
