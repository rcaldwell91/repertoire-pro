/* Goal: practice one named part of a song until it sits, then the next. */
import { Check, Minus, MoreHorizontal, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { copy, fill } from '../core/copy';
import { suggestParts, type SongPart } from '../core/sections';
import { cleanPartName, moveEdge, nailed, roomForPart } from '../core/songparts';
import { clock } from '../core/time';
import { countBeat, gainOf, micLine, monitorOf, COUNT_BEATS, SONG_TOP } from '../core/song';
import { fitPart, moveLine, songTimeOf } from '../core/part';
import { songSpan, suggestKey } from '../core/keysuggest';
import { keptRange } from '../data/range';
import { handPart, takePart } from '../shell/handoff';
import { rightPct } from '../core/takes';
import { KEY_LIMIT, SPEEDS } from '../core/stretch';
import { readyPart, type ReadyPart } from '../data/part-audio';
import { keepParts, markPartDone, newPartId, useParts } from '../data/songparts';
import { myCoaches, onTakes, saveTake, takesFor, takeUrl, UNDO_MS, type StoredTake } from '../data/takes';
import { keptLyrics, keepLyrics } from '../data/lyrics';
import { markSongUsed } from '../data/songused';
import type { Plan } from '../audio/conductor/conductor';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { micBlockedBrowser } from '../shell/env';
import { useSingerLine, useSong, useUser } from '../shell/hooks';
import { readSingerLine } from '../shell/singer-line';
import { useSongParts } from '../shell/song-parts';
import { review } from '../shell/take-review';
import { useYourLine, yourLine } from '../shell/your-line';
import { hearVolume, setHearVolume } from '../shell/settings';
import { back, navigate, partEditRoute, partPracticeRoute, partRoute, sendRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { LockedNote, LockPrice, useLocked } from '../ui/Locked';
import { MapBar, MapHead, MapSlot } from '../ui/MapFrame';
import { NoteMap } from '../ui/NoteMap';
import { PartStrip } from '../ui/PartStrip';
import { Seg } from '../ui/Seg';
import { Slider } from '../ui/Slider';
import { SoundTrouble } from '../ui/SoundTrouble';

/* Practice a part of a song, by sections (Robert, 14 Dec, Build 16). A separate feature from Learn a song: one named
   part of a song, sung over and over until it sits, then the next, and that part's takes sent to a coach. A song
   has a switch at the top, Whole song (Learn a song, as it is) | Parts. Parts lists the song's sections in order,
   each with its times, its number of takes and Practice; a green check when it's nailed (its best take 80% or
   better, or tapped done). The parts are suggested from the song's sung line once; the singer can always add,
   remove, move and rename them. Plan B and up (a lock with its plan and price, only while the locks are on). */

/** the switch at the top of a song: Whole song | Parts */
export function SongSwitch(props: { id: string; side: 'whole' | 'parts' }) {
  const locked = useLocked('practicePart');
  const [tried, setTried] = useState(false);
  return (
    <div className="song-switch" id="song-switch-wrap">
      <Seg id="song-switch" label={copy.parts.switchLabel} value={props.side}
        options={[{ id: 'whole', label: copy.parts.whole }, { id: 'parts', label: copy.parts.parts }]}
        onPick={(v) => {
          if (v === props.side) return;
          if (v === 'parts' && locked) return setTried(true);
          navigate(v === 'whole' ? songRoute(props.id) : partRoute(props.id), 'screen');
        }} />
      {/* Build 21, Part 5, item 3: once Parts is tried, the note takes the lock's place, so it fits above the map */}
      {tried ? <LockedNote feature="practicePart" id="song-switch-locked" /> : <LockPrice feature="practicePart" id="song-switch-price" />}
    </div>
  );
}

/** each part's takes on this phone: how many, and the best score */
function usePartTakes(songId: string): Map<string, StoredTake[]> {
  const [all, setAll] = useState<StoredTake[]>([]);
  useEffect(() => {
    let live = true;
    const read = () => void takesFor(songId).then((t) => live && setAll(t));
    read();
    const off = onTakes(read);
    return () => {
      live = false;
      off();
    };
  }, [songId]);
  return useMemo(() => {
    const m = new Map<string, StoredTake[]>();
    for (const t of all) if (t.part) m.set(t.part.id, [...(m.get(t.part.id) ?? []), t]);
    return m;
  }, [all]);
}
const bestOf = (takes: readonly StoredTake[] | undefined): number | null =>
  takes?.reduce<number | null>((b, t) => (t.rightPct != null && (b == null || t.rightPct > b) ? t.rightPct : b), null) ?? null;

/** the parts, made once from the song's sung line when there are none yet */
function useSuggested(songId: string, total: number) {
  const kept = useParts(songId);
  const singer = useSingerLine(songId);
  useEffect(() => {
    if (total) readSingerLine(songId);
  }, [songId, total]);
  useEffect(() => {
    if (kept || !singer || singer.reading || !total) return;
    keepParts(songId, { parts: suggestParts(singer.m, singer.hop, total), done: [], suggested: true });
  }, [kept, singer, songId, total]);
  return { kept, singer };
}

/** Parts: the song's sections, in order */
export function PartsList(props: { id: string }) {
  const c = useConductor();
  const song = useSong(props.id);
  const audio = useSongParts(c, props.id, song);
  const total = audio?.total ?? 0;
  const { kept, singer } = useSuggested(props.id, total);
  const takes = usePartTakes(props.id);
  const locked = useLocked('practicePart');
  useEffect(() => {
    if (song) markSongUsed(props.id);
  }, [song, props.id]);
  /* what the singer said yes to with Canta (a stretch of the song, a speed, a key), once: that stretch becomes a part
     (or the part already covering it) and opens, with the speed and key handed on */
  const [asked] = useState(() => takePart(props.id));
  useEffect(() => {
    if (!asked || !kept || !total || locked) return;
    if (asked.from == null || asked.to == null) {
      handPart(asked);
      return;
    }
    const want = fitPart(asked.from, asked.to, total, 'start');
    const has = kept.parts.find((p) => p.start <= want.start + 0.5 && p.end >= want.end - 0.5);
    let id = has?.id;
    if (!id) {
      id = newPartId(kept.parts);
      keepParts(props.id, { ...kept, parts: [...kept.parts, { id, name: fill(copy.parts.newName, { n: kept.parts.length + 1 }), ...want }]
        .sort((a, b) => a.start - b.start) });
    }
    handPart({ ...asked, from: null, to: null });
    navigate(partPracticeRoute(props.id, id), 'screen');
  }, [asked, kept, total]); // eslint-disable-line react-hooks/exhaustive-deps
  if (song === undefined) return null;
  if (song === null) {
    return (
      <>
        <BackButton label={copy.part.back} onBack={() => back('/sing/part')} />
        <p className="line">{copy.addSong.noFile}</p>
      </>
    );
  }
  const parts = kept?.parts ?? [];
  return (
    <>
      <BackButton label={copy.part.back} onBack={() => back('/sing/part')} />
      <h1 data-user="title">{song.title}</h1>
      <SongSwitch id={props.id} side="parts" />
      {locked && <LockedNote feature="practicePart" id="parts-locked" />}
      {!locked && !audio && <p className="line" id="part-needs-split">{copy.part.needsSplit}</p>}
      {!locked && audio && !kept && singer?.reading && (
        <p className="line" role="status" id="parts-reading">{fill(copy.song.reading, { at: clock(singer.readTo), of: clock(singer.seconds) })}</p>
      )}
      {!locked && audio && kept && (
        <>
          {!parts.length && <p className="line" id="parts-none">{copy.parts.none}</p>}
          <ol className="parts-list" id="parts-list">
            {parts.map((p) => {
              const mine = takes.get(p.id);
              const best = bestOf(mine);
              const done = nailed(best, kept.done.includes(p.id));
              return (
                <li key={p.id} className="parts-row" data-part={p.id} data-nailed={done ? 'true' : 'false'}>
                  <span className="parts-check" aria-hidden="true">{done ? <Check size={20} strokeWidth={3} /> : null}</span>
                  <span className="parts-what">
                    <strong data-user="part">{p.name}</strong>
                    <span className="hint">
                      {fill(copy.parts.row, { times: fill(copy.parts.times, { from: clock(p.start), to: clock(p.end) }), takes: fill(mine?.length === 1 ? copy.parts.oneTake : copy.parts.takes, { n: mine?.length ?? 0 }) })}
                    </span>
                    {done && <span className="visually-hidden">{copy.parts.nailed}</span>}
                  </span>
                  <button type="button" className="btn btn-small btn-quiet" data-go={p.id} onClick={() => navigate(partPracticeRoute(props.id, p.id), 'screen')}>{copy.parts.practice}</button>
                </li>
              );
            })}
          </ol>
          <button type="button" className="btn btn-quiet" id="parts-edit" onClick={() => navigate(partEditRoute(props.id), 'screen')}>{copy.parts.edit}</button>
        </>
      )}
    </>
  );
}

/** Edit parts: the song strip with a box for every part; pick one to drag its edges, rename it, or remove it */
export function EditParts(props: { id: string }) {
  const c = useConductor();
  const song = useSong(props.id);
  const audio = useSongParts(c, props.id, song);
  const total = audio?.total ?? 0;
  const { kept, singer } = useSuggested(props.id, total);
  const [picked, setPicked] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [removed, setRemoved] = useState<SongPart | null>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [removed]);
  const parts = kept?.parts ?? [];
  const it = parts.find((p) => p.id === picked) ?? null;
  const save = (next: readonly SongPart[]) => kept && keepParts(props.id, { ...kept, parts: next });
  const pick = (id: string) => {
    setPicked(id);
    setName(parts.find((p) => p.id === id)?.name ?? '');
    setFull(false);
  };
  if (song === undefined) return null;
  if (song === null || !audio || !kept) {
    return (
      <>
        <BackButton label={copy.parts.parts} onBack={() => back(partRoute(props.id))} />
        <h1>{copy.parts.edit}</h1>
        {song && <p className="sub" data-user="title">{song.title}</p>}
        {/* a split song whose parts are still being found shows that, not "split it first" (Build 16, Part 9: the
            screen test caught it saying "split it first" for the ten seconds a full song takes to read) */}
        {song && audio && !kept ? (
          <p className="line" role="status" id="edit-reading">
            {fill(copy.song.reading, { at: clock(singer?.reading ? singer.readTo : 0), of: clock(singer?.reading ? singer.seconds : total) })}
          </p>
        ) : (
          <p className="line" id="edit-needs-split">{song === null ? copy.addSong.noFile : copy.part.needsSplit}</p>
        )}
      </>
    );
  }
  return (
    <>
      <BackButton label={copy.parts.parts} onBack={() => back(partRoute(props.id))} />
      <h1>{copy.parts.edit}</h1>
      <p className="sub" data-user="title">{song.title}</p>
      <PartStrip id="parts-strip" label={copy.parts.strip} parts={parts} total={total} picked={picked} onPick={pick}
        onEdge={(id, which, t) => save(moveEdge(parts, id, which, t, total))} />
      {!it && <p className="hint" id="parts-pick">{copy.parts.pick}</p>}
      {it && (
        <section className="card" id="part-picked" data-part={it.id}>
          <label className="field">
            <span className="hint">{copy.parts.name}</span>
            <input className="input" id="part-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)}
              onBlur={() => save(parts.map((p) => (p.id === it.id ? { ...p, name: cleanPartName(name, p.name) } : p)))} />
          </label>
          <p className="line" id="part-edges">{fill(copy.parts.times, { from: clock(it.start), to: clock(it.end) })}</p>
          <button type="button" className="btn" id="part-name-save" onClick={() => {
            const n = cleanPartName(name, it.name);
            setName(n);
            save(parts.map((p) => (p.id === it.id ? { ...p, name: n } : p)));
          }}>{copy.parts.save}</button>
          <div className="gap" />
          <button type="button" className="text-link text-danger" id="part-remove" onClick={() => {
            setRemoved(it);
            setPicked(null);
            save(parts.filter((p) => p.id !== it.id));
          }}>{copy.parts.remove}</button>
        </section>
      )}
      {removed && (
        <p className="line" role="status" id="part-removed">
          {copy.parts.removed}{' '}
          <button type="button" className="btn btn-quiet btn-link" id="part-undo" onClick={() => {
            save([...parts, removed]);
            setRemoved(null);
          }}>{copy.take.undo}</button>
        </p>
      )}
      {full && <p className="line" role="status" id="parts-full">{copy.parts.noRoom}</p>}
      <button type="button" className="btn btn-quiet" id="part-add" onClick={() => {
        const room = roomForPart(parts, total);
        if (!room) return setFull(true);
        const id = newPartId(parts);
        const n = fill(copy.parts.newName, { n: parts.length + 1 });
        save([...parts, { id, name: n, ...room }]);
        setPicked(id);
        setName(n);
      }}>{copy.parts.add}</button>
      <button type="button" className="btn btn-quiet" id="parts-done" onClick={() => back(partRoute(props.id))}>{copy.parts.done}</button>
    </>
  );
}

/** Practicing one part: the Learn a song screen for that one part */
export function PartPractice(props: { id: string; part: string }) {
  const c = useConductor();
  const snap = useSnapshot();
  const me = useUser();
  const song = useSong(props.id);
  const audio = useSongParts(c, props.id, song);
  const total = audio?.total ?? 0;
  const { kept, singer } = useSuggested(props.id, total);
  const takes = usePartTakes(props.id);
  const locked = useLocked('practicePart');
  const owner = 'songpart:' + props.id + ':' + props.part;
  const playing = c.active() && snap.owner === owner;
  const trouble = snap.owner === owner && !playing ? snap.sound : null;
  const listening = playing && snap.mic === 'open';
  const parts = kept?.parts ?? [];
  const part = parts.find((p) => p.id === props.part) ?? null;
  const [voice, setVoice] = useState(100);
  const [music, setMusic] = useState(100);
  const [mine, setMine] = useState(hearVolume);
  const [mode, setMode] = useState<'sing' | 'repeat' | null>(null);
  /* a speed or key the singer said yes to with Canta, once */
  const [asked] = useState(() => takePart(props.id));
  const [more, setMore] = useState(!!asked && ((asked.speed ?? 1) !== 1 || (asked.key ?? 0) !== 0));
  const [speed, setSpeed] = useState<number>(asked?.speed ?? 1);
  const [key, setKey] = useState(asked?.key ?? 0);
  const [lyrics, setLyrics] = useState(() => keptLyrics(props.id)?.text ?? '');
  const [showTakes, setShowTakes] = useState(false);
  const [keptNow, setKeptNow] = useState(false);
  const [coaches, setCoaches] = useState<number>(0);
  const saving = useRef(false);
  /* the part made slower or in another key (as Practice a part made it before), ready before Play so it starts at once */
  const [making, setMaking] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState<{ key: string; part: ReadyPart } | null>(null);
  useEffect(() => () => {
    if (ready) ready.part.urls.forEach((u) => URL.revokeObjectURL(u));
  }, [ready]);
  const want = !part || (speed === 1 && key === 0) ? null : `${part.start}:${part.end}:${speed}:${key}`;
  const urls = audio?.urls ?? null;
  useEffect(() => {
    if (!urls || !want || !part || ready?.key === want) return;
    let live = true;
    const t = setTimeout(() => {
      setMaking(0);
      setFailed(false);
      readyPart(urls, part.start, part.end, speed, key, (f) => live && setMaking(f)).then((r) => {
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
  /* what is playing now: the song itself, or the part as made (its own time, from 0) */
  /* how the part was last started (made slower or in another key, or the song itself): kept as state so the screen reads it while drawing */
  const [playedAs, setPlayedAs] = useState<{ made: boolean; start: number; speed: number; key: number }>({ made: false, start: 0, speed: 1, key: 0 });
  const songAt = (p: number | null) => (p == null ? null : playedAs.made ? songTimeOf(p, playedAs.start, playedAs.speed) : p);
  const you = useYourLine(c, owner, listening, snap.startedAt, (at) => songAt(c.songTime(at)));
  useEffect(() => {
    let live = true;
    void myCoaches().then((l) => live && setCoaches(l?.length ?? 0), () => undefined);
    return () => {
      live = false;
    };
  }, [me?.id]);
  useEffect(() => {
    if (song) markSongUsed(props.id);
  }, [song, props.id]);
  const mineTakes = takes.get(props.part) ?? [];
  const best = bestOf(mineTakes);

  /* a take just sung, waiting for the singer: kept, or sung again. Scored against the song's line in the key it was
     sung in, at the song's own time (a slower part is scaled back) */
  const take = mode === 'sing' && !playing ? c.take(owner) : null;
  const rv = useMemo(() => {
    const r = review(take, null, singer?.hop ?? 0.05, false);
    if (!r || !part) return null;
    const line = yourLine(owner);
    const keepAt = line.t.map((t, i) => (t >= part.start - 0.5 && t <= part.end + 0.5 ? i : -1)).filter((i) => i >= 0);
    const t = Float32Array.from(keepAt, (i) => line.t[i]);
    const m = Float32Array.from(keepAt, (i) => line.m[i]);
    const sungKey = playedAs.made ? playedAs.key : 0;
    return { r, t, m, pct: singer ? rightPct(t, m, moveLine(singer.m, sungKey), singer.hop, false) : null };
  }, [take, singer, part, owner, playedAs]);

  function begin(ev: SyntheticEvent, how: 'sing' | 'repeat') {
    if (playing) {
      c.stop();
      return;
    }
    if (!audio || !part) return;
    if (want && !made) return;
    const gains = [gainOf(voice), gainOf(music)];
    setPlayedAs({ made: !!made, start: part.start, speed, key });
    setMode(how);
    if (how === 'sing') {
      c.dropTake();
      setKeptNow(false);
      /* one time through the part, counted in, heard and kept as a take (the recorder keeps a take only when the
         part isn't looping: "Play it on repeat" loops it, to learn it by ear) */
      const step = made
        ? { kind: 'song' as const, urls: made.urls, from: 0, starts: [0, 0], gains, lengths: [made.seconds, made.seconds] }
        : { kind: 'song' as const, urls: audio.urls, from: part.start, gains, lengths: [part.end, part.end] };
      const plan: Plan = { owner, countIn: COUNT_BEATS * countBeat(song?.bpm), countBeats: COUNT_BEATS,
        steps: [{ ...step, listen: true, record: true, monitor: monitorOf(mine), level: audio.level, onLevel: audio.onLevel, songParts: 2 }] };
      c.start(c.tap(ev.nativeEvent), plan);
      return;
    }
    const step = made
      ? { kind: 'song' as const, urls: made.urls, from: 0, starts: [0, 0], gains, loop: { start: 0, end: made.seconds } }
      : { kind: 'song' as const, urls: audio.urls, from: part.start, gains, loop: { start: part.start, end: part.end } };
    c.start(c.tap(ev.nativeEvent), { owner, steps: [{ ...step, level: audio.level, onLevel: audio.onLevel, songParts: 2 }] });
  }
  async function keep() {
    if (!rv || !song || !part || saving.current) return;
    saving.current = true;
    await saveTake({ id: crypto.randomUUID(), songId: props.id, songTitle: song.title, created: Date.now(), audio: rv.r.audio, seconds: rv.r.take.seconds,
      songAt: part.start, line: { t: rv.t, m: rv.m }, anyOctave: false, rightPct: rv.pct, part: { id: part.id, name: part.name } })
      /* Build 21: dropped and "kept" only once it really was saved (a full takes room keeps nothing) */
      .then((ok) => { if (ok) { c.dropTake(); setKeptNow(true); } });
    saving.current = false;
  }

  const lineView = useMemo(() => ({ singer: moveLine(singer?.m ?? new Float32Array(0), key), hop: singer?.hop ?? 0.05,
    readTo: singer ? (singer.reading ? singer.readTo : Infinity) : 0, youT: you.t, youM: you.m }), [singer, key, you, snap.state]); // eslint-disable-line react-hooks/exhaustive-deps
  const range = singer?.range ? { lo: singer.range.lo + key, hi: singer.range.hi + key } : null;
  /* the key that fits the singer's measured range, offered under "..." */
  const myRange = keptRange();
  const suggested = useMemo(() => suggestKey(singer ? songSpan(singer.m, singer.hop, singer.reading) : null, myRange && myRange.by === 'test' ? myRange : null, KEY_LIMIT),
    [singer, myRange]);
  const now = () => (playing ? songAt(c.position()) ?? part?.start ?? 0 : part?.start ?? 0);
  const mic = playing && mode === 'sing' ? micLine(snap.mic, micBlockedBrowser()) : null;

  if (song === undefined) return null;
  if (song === null || !audio || !kept || !part) {
    return (
      <>
        <BackButton label={copy.parts.parts} onBack={() => back(partRoute(props.id))} />
        <p className="line" id="part-missing">{song === null ? copy.addSong.noFile : !audio ? copy.part.needsSplit : copy.parts.gone}</p>
      </>
    );
  }
  if (locked) {
    return (
      <>
        <BackButton label={copy.parts.parts} onBack={() => back(partRoute(props.id))} />
        <h1 data-user="part">{part.name}</h1>
        <LockedNote feature="practicePart" id="part-practice-locked" />
      </>
    );
  }
  const byHand = kept.done.includes(part.id);
  const stopFirst = () => {
    if (playing) c.stop();
  };
  return (
    <>
      {/* the one note map, the same as an exercise's (Build 19, Part 2); Sing in the bottom row, where Pause sits */}
      <MapHead>
        <BackButton label={copy.parts.parts} onBack={() => back(partRoute(props.id))} />
        <div className="part-head">
          <h1 data-user="part">{part.name}</h1>
          <button type="button" className="round" id="part-more" aria-label={copy.parts.more} aria-expanded={more} onClick={() => setMore(!more)}>
            <MoreHorizontal size={22} aria-hidden="true" />
          </button>
        </div>
        <p className="sub" data-user="title">{song.title}</p>
      </MapHead>
      <MapSlot over={
        <>
            {making != null && <p className="line" role="status" id="part-making">{fill(copy.part.making, { n: Math.round(making * 100) })}</p>}
            {failed && <p className="line problem" role="status" id="part-failed">{copy.part.failed}</p>}
          {mic && <p className="problem" role="status" id="part-mic">{mic}</p>}
        </>
      }>
        <NoteMap lines={lineView} range={range} now={now} live={playing} anyOctave={false} label={copy.song.map}
          count={playing && snap.state === 'counting-in' ? snap.count : null} />
      </MapSlot>
      <MapBar>
        <button type="button" className="btn btn-start" id="part-sing" disabled={(playing && mode !== 'sing') || (!playing && !!want && !made)} onClick={(ev) => begin(ev, 'sing')}>
          {playing && mode === 'sing' ? copy.part.stop : fill(copy.parts.sing, { name: part.name })}
        </button>
      </MapBar>
      {more && (
        <section className="card" id="part-more-panel">
          <p className="hint">{copy.part.speed}</p>
          <div className="choices choices-row" role="radiogroup" aria-label={copy.part.speed}>
            {SPEEDS.map((s) => (
              <button key={s} type="button" className="choice" role="radio" aria-checked={speed === s} id={'speed-' + Math.round(s * 100)}
                onClick={() => {
                  setSpeed(s);
                  stopFirst();
                }}>{fill(copy.part.percent, { n: Math.round(s * 100) })}</button>
            ))}
          </div>
          <p className="hint">{copy.part.key}</p>
          <div className="part-key">
            <button type="button" className="round" id="key-down" aria-label={copy.part.keyDown} disabled={key <= -KEY_LIMIT} onClick={() => {
              setKey(key - 1);
              stopFirst();
            }}><Minus size={22} aria-hidden="true" /></button>
            <span id="key-now">{key === 0 ? copy.part.keyOriginal : fill(key > 0 ? copy.part.keyUp : copy.part.keyDownBy, { n: Math.abs(key) })}</span>
            <button type="button" className="round" id="key-up" aria-label={copy.part.keyUpLabel} disabled={key >= KEY_LIMIT} onClick={() => {
              setKey(key + 1);
              stopFirst();
            }}><Plus size={22} aria-hidden="true" /></button>
          </div>
          {suggested != null && suggested !== key && (
            <div className="part-suggest" id="key-suggest" data-key={suggested}>
              <p className="hint">{Math.abs(suggested) === 1 ? (suggested < 0 ? copy.part.suggestDownOne : copy.part.suggestUpOne) : fill(suggested < 0 ? copy.part.suggestDown : copy.part.suggestUp, { n: Math.abs(suggested) })}</p>
              <button type="button" className="btn btn-quiet btn-small" id="key-suggest-use" onClick={() => {
                setKey(suggested);
                stopFirst();
              }}>{copy.part.suggestUse}</button>
            </div>
          )}
          <label className="field part-lyrics">
            <span>{copy.part.lyrics}</span>
            <textarea className="input" id="part-lyrics" rows={5} value={lyrics} placeholder={copy.part.lyricsHint}
              onChange={(e) => {
                setLyrics(e.target.value);
                keepLyrics(props.id, e.target.value);
              }} />
          </label>
          <button type="button" className="btn btn-quiet" id="part-mark-done" onClick={() => markPartDone(props.id, part.id, !byHand)}>
            {byHand ? copy.parts.markNotDone : copy.parts.markDone}
          </button>
        </section>
      )}
      <PartStrip id="part-strip" label={copy.parts.strip} parts={[part]} total={total} picked={part.id} now={playing ? songAt(c.position()) : null}
        onEdge={(id, which, t) => {
          stopFirst();
          keepParts(props.id, { ...kept, parts: moveEdge(parts, id, which, t, total) });
        }} />
      <p className="hint" id="part-edges">{fill(copy.parts.times, { from: clock(part.start), to: clock(part.end) })}</p>
      <section className="card" aria-label={copy.song.sound}>
        <Slider id="part-voice" label={copy.parts.songVoice} value={voice} max={SONG_TOP} onChange={(v) => {
          setVoice(v);
          if (playing) c.setGain(0, gainOf(v));
        }} />
        <Slider id="part-music" label={copy.song.music} value={music} max={SONG_TOP} onChange={(v) => {
          setMusic(v);
          if (playing) c.setGain(1, gainOf(v));
        }} />
        <Slider id="part-mine" label={copy.parts.yourVoice} value={mine} onChange={(v) => {
          setMine(v);
          setHearVolume(v);
          if (playing && mode === 'sing') c.setMonitor(monitorOf(v));
        }} />
      </section>
      <button type="button" className="btn btn-quiet" id="part-repeat" disabled={(playing && mode !== 'repeat') || (!playing && !!want && !made)} onClick={(ev) => begin(ev, 'repeat')}>
        {playing && mode === 'repeat' ? copy.part.stop : copy.parts.repeat}
      </button>
      <SoundTrouble sound={trouble} />
      {rv && !keptNow && (
        <section className="card" id="part-take" data-pct={rv.pct ?? ''}>
          <p className="line" id="part-score">{rv.pct == null ? copy.parts.unscored : fill(copy.parts.score, { pct: rv.pct })}</p>
          <button type="button" className="btn btn-quiet" id="part-keep" onClick={() => void keep()}>{copy.parts.keep}</button>
        </section>
      )}
      {keptNow && <p className="hint" role="status" id="part-kept">{copy.parts.kept}</p>}
      <button type="button" className="btn btn-quiet btn-row" id="part-takes" aria-expanded={showTakes} onClick={() => setShowTakes(!showTakes)}>
        <span>
          <strong>{copy.parts.yourTakes}</strong>
          <span className="hint" id="part-takes-line">{best == null ? fill(mineTakes.length === 1 ? copy.parts.oneTake : copy.parts.takes, { n: mineTakes.length })
            : fill(copy.parts.takesBest, { n: mineTakes.length, pct: best })}</span>
        </span>
      </button>
      {showTakes && <PartTakes songId={props.id} takes={mineTakes} coaches={coaches} />}
    </>
  );
}

/** a part's takes: play each; send the best to your coach (only with a coach) */
function PartTakes(props: { songId: string; takes: readonly StoredTake[]; coaches: number }) {
  const [url, setUrl] = useState<{ id: string; el: HTMLAudioElement } | null>(null);
  useEffect(() => () => url?.el.pause(), [url]);
  const best = props.takes.reduce<StoredTake | null>((b, t) => (t.rightPct != null && (!b || (b.rightPct ?? -1) < t.rightPct) ? t : b), null);
  const play = async (t: StoredTake) => {
    if (url?.id === t.id) {
      url.el.pause();
      setUrl(null);
      return;
    }
    url?.el.pause();
    const u = await takeUrl(t);
    if (!u) return;
    const el = new Audio(u);
    el.onended = () => setUrl(null);
    void el.play();
    setUrl({ id: t.id, el });
  };
  return (
    <section className="card" id="part-takes-list">
      {!props.takes.length && <p className="line">{copy.parts.noTakes}</p>}
      {props.takes.map((t) => (
        <div key={t.id} className="lib-row" data-take={t.id}>
          <button type="button" className="btn btn-quiet btn-small lib-play" data-playing={url?.id === t.id ? 'true' : 'false'} onClick={() => void play(t)}>
            {url?.id === t.id ? copy.take.stop : copy.take.hear}
          </button>
          <span className="hint">{t.rightPct == null ? fill(copy.take.unscored, { length: clock(t.seconds) }) : fill(copy.take.summary, { length: clock(t.seconds), pct: t.rightPct })}</span>
        </div>
      ))}
      {best && props.coaches > 0 && (
        <button type="button" className="btn btn-quiet" id="part-send-best" onClick={() => navigate(sendRoute(props.songId, best.id), 'screen')}>{copy.parts.sendBest}</button>
      )}
    </section>
  );
}
