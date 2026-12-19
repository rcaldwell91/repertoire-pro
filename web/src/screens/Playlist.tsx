/* Goal: play a playlist straight through, or put it in order. */
import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { AudioLines, Dumbbell, ListMusic, Music, Play, Plus, Scissors, Square, Sun, X } from 'lucide-react';
import type { Feature } from '../core/billing';
import { copy, fill } from '../core/copy';
import { EXERCISES } from '../core/exercises';
import { HOLDS, matching, type ItemKind, type Playlist, type PlaylistItem, type PlaylistKind } from '../core/playlists';
import { WARM_GROUPS } from '../core/traingroups';
import { endRun, keepRun, keptRun } from '../data/playlistrun';
import { addToPlaylist, onPlaylists, playlistById, removeFromPlaylist, reorderPlaylist } from '../data/playlists';
import { keptParts } from '../data/songparts';
import { myCoaches, onTakes, sendTake, takeName, takesOfKind, takeUrl, type Coach, type StoredTake } from '../data/takes';
import type { Song } from '../data/songs';
import { useSongs, useUser } from '../shell/hooks';
import { back, exRoute, navigate, partPracticeRoute, playlistPlayRoute, playlistRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { DragList } from '../ui/DragList';
import { useHear } from '../ui/hear';
import { LockedNote, LockPrice, useLocked } from '../ui/Locked';
import { SearchBox } from '../ui/Search';
import { Seg } from '../ui/Seg';

/* One playlist (Build 15; Build 16, Part 5, Robert, 14 Dec): it can mix warm-ups, exercises, song parts, whole
   songs and takes, by its kind. "Play all" runs straight through, one item after the next: songs and takes back to
   back; on a practice playlist, each item's own screen, then the next. Drag to reorder; search once there are more
   than 8. A takes playlist can be sent to a coach whole. Playlists stay on this phone. */

/** the feature each kind needs (songs to listen to: every plan) */
export const KIND_FEATURE: Readonly<Record<PlaylistKind, Feature | null>> = { listen: null, takes: 'takesPlaylists', practice: 'practicePlaylists' };
export const KIND_ICON = { listen: ListMusic, takes: AudioLines, practice: Dumbbell } as const;
const ITEM_ICON: Record<ItemKind, typeof Music> = { song: Music, take: AudioLines, warmup: Sun, exercise: Dumbbell, part: Scissors };
const WARM_IDS = new Set<string>(WARM_GROUPS.flatMap((g) => g.items));
const exName = (id: string) => (copy.ex as Record<string, { name: string } | undefined>)[id]?.name ?? null;

export interface Shown {
  readonly item: PlaylistItem;
  readonly key: string;
  readonly name: string;
  readonly song?: Song;
  readonly take?: StoredTake;
}
const keyOf = (i: PlaylistItem) => i.kind + ':' + i.id;

/** the takes on this phone, by id (null while reading) */
function useTakes(): ReadonlyMap<string, StoredTake> | null {
  const [takes, setTakes] = useState<ReadonlyMap<string, StoredTake> | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => void Promise.all((['free', 'learn', 'train'] as const).map((k) => takesOfKind(k).catch(() => [] as StoredTake[])))
      .then((got) => live && setTakes(new Map(got.flat().map((t) => [t.id, t]))));
    load();
    const off = onTakes(load);
    return () => {
      live = false;
      off();
    };
  }, []);
  return takes;
}

/** a playlist's items that are still here, with their names; a song or take gone from the phone is left out (it
    stays on the list in case it comes back) */
function shownItems(p: Playlist, songs: readonly Song[], takes: ReadonlyMap<string, StoredTake>): Shown[] {
  const songById = new Map(songs.map((s) => [s.id, s]));
  const out: Shown[] = [];
  for (const item of p.items) {
    const key = keyOf(item);
    if (item.kind === 'song') {
      const song = songById.get(item.id);
      if (song) out.push({ item, key, name: song.title, song });
    } else if (item.kind === 'take') {
      const take = takes.get(item.id);
      if (take) out.push({ item, key, name: takeName(take), take });
    } else if (item.kind === 'part') {
      const [songId, partId] = item.id.split('/');
      const song = songById.get(songId);
      const part = song ? keptParts(songId)?.parts.find((x) => x.id === partId) : undefined;
      if (song && part) out.push({ item, key, name: part.name + ' · ' + song.title, song });
    } else {
      const name = exName(item.id);
      if (name) out.push({ item, key, name });
    }
  }
  return out;
}

function usePlaylist(id: string): Playlist | null {
  const [p, setP] = useState(() => playlistById(id));
  useEffect(() => onPlaylists(() => setP(playlistById(id))), [id]);
  return p;
}

export function PlaylistPage(props: { id: string }) {
  const p = usePlaylist(props.id);
  const songs = useSongs();
  const takes = useTakes();
  const me = useUser();
  const hear = useHear('library:playlist');
  const locked = useLocked(KIND_FEATURE[p?.kind ?? 'listen'] ?? 'remembers');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [sent, setSent] = useState<number | null>(null);
  const [urls, setUrls] = useState<ReadonlyMap<string, string>>(new Map());
  useEffect(() => {
    if (!me || p?.kind !== 'takes') return;
    let live = true;
    myCoaches().then((c) => live && setCoaches(c ?? []), () => undefined);
    return () => {
      live = false;
    };
  }, [me, p?.kind]);
  /* where each take on the list can be heard from, ready before it is tapped */
  useEffect(() => {
    if (!p || !takes) return;
    const missing = p.items.filter((i) => i.kind === 'take' && !urls.has(i.id)).map((i) => takes.get(i.id)).filter((t): t is StoredTake => !!t && !!(t.audio || t.path));
    if (!missing.length) return;
    let live = true;
    void Promise.all(missing.map(async (t) => [t.id, await takeUrl(t)] as const)).then((got) => {
      const ok = got.filter((x): x is readonly [string, string] => !!x[1]);
      if (live && ok.length) setUrls((was) => new Map([...was, ...ok]));
    });
    return () => {
      live = false;
    };
  }, [p, takes, urls]);
  if (!p) {
    return (
      <>
        <BackButton label={copy.pages.library} onBack={() => back('/library')} />
        <p className="line problem" id="no-playlist">{copy.library.noPlaylist}</p>
      </>
    );
  }
  const ready = !!songs && !!takes;
  const here = ready ? shownItems(p, songs, takes) : [];
  const found = matching(here, q, (x) => x.name);
  const lockedKind = p.kind !== 'listen' && !!locked;
  const urlOf = (x: Shown): string | null => (x.item.kind === 'song' && x.song ? hear.urlOf(x.song.id, x.song.file) : x.item.kind === 'take' ? urls.get(x.item.id) ?? null : null);
  const audible = here.filter((x) => x.item.kind === 'song' || x.item.kind === 'take');
  /* from this one on, back to back */
  const play = (ev: SyntheticEvent, from: Shown) =>
    hear.toggle(ev, from.key, () => audible.slice(audible.indexOf(from)).map((x) => ({ id: x.key, url: urlOf(x) })).filter((x): x is { id: string; url: string } => !!x.url));
  const playAll = (ev: SyntheticEvent) => {
    if (hear.playing) hear.stop();
    else if (p.kind === 'practice') {
      hear.stop();
      keepRun(p.id, 0, false);
      navigate(playlistPlayRoute(p.id), 'screen');
    } else if (audible.length) play(ev, audible[0]);
  };
  const playingAll = !!hear.playing;
  const drop = (i: PlaylistItem) => {
    hear.stop();
    removeFromPlaylist(p.id, i);
  };
  const row = (x: Shown) => {
    const Icon = ITEM_ICON[x.item.kind];
    const sounds = x.item.kind === 'song' || x.item.kind === 'take';
    const mark = x.item.kind === 'song' ? { 'data-song': x.item.id } : x.item.kind === 'take' ? { 'data-take': x.item.id } : { 'data-item': x.key };
    return (
      <span className="lib-row playlist-item" {...mark} data-playing={hear.playing === x.key}>
        {sounds ? (
          <button type="button" className="round lib-play" aria-label={hear.playing === x.key ? copy.library.stop : copy.library.play} aria-pressed={hear.playing === x.key}
            disabled={!urlOf(x)} onClick={(ev) => play(ev, x)}>
            {hear.playing === x.key ? <Square size={18} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>
        ) : <Icon size={20} aria-hidden="true" className="playlist-kind-icon" />}
        <span className="lib-name"><strong data-user="title">{x.name}</strong></span>
        {x.item.kind === 'song' && <button type="button" className="btn btn-quiet lib-learn" onClick={() => navigate(songRoute(x.item.id), 'screen')}>{copy.library.learn}</button>}
        <button type="button" className="round lib-out" aria-label={copy.library.removeFrom} onClick={() => drop(x.item)}>
          <X size={20} aria-hidden="true" />
        </button>
      </span>
    );
  };
  return (
    <section id="playlist" data-playlist={p.id} data-kind={p.kind}>
      <BackButton label={copy.pages.library} onBack={() => back('/library')} />
      <h1 data-user="playlist">{p.name}</h1>
      {lockedKind && KIND_FEATURE[p.kind] && <LockedNote feature={KIND_FEATURE[p.kind]!} id="playlist-locked" />}
      {ready && here.length > 0 && !lockedKind && (
        <button type="button" className="btn btn-start" id="playlist-play-all" onClick={playAll}>
          {playingAll ? copy.library.stopAll : copy.library.playAll}
        </button>
      )}
      {ready && here.length === 0 && <p className="line" id="playlist-empty">{copy.library.emptyPlaylist}</p>}
      <SearchBox id="playlist-search" count={here.length} value={q} onChange={setQ} />
      {q && !found.length && <p className="line" id="playlist-no-match">{copy.library.noMatch}</p>}
      {q ? (
        <ol className="drag-list" id="playlist-items">
          {found.map((x) => <li key={x.key} className="drag-row" data-key={x.key}>{row(x)}</li>)}
        </ol>
      ) : (
        <DragList id="playlist-items" items={here} keyOf={(x) => x.key} label={(x) => fill(copy.perform.move, { title: x.name })} row={row}
          onOrder={(next) => {
            /* items gone from the phone keep their places at the end */
            const gone = p.items.filter((i) => !here.some((x) => x.key === keyOf(i)));
            reorderPlaylist(p.id, [...next.map((x) => x.item), ...gone]);
          }} />
      )}
      <button type="button" className="btn btn-quiet" id="playlist-add" aria-expanded={adding} onClick={() => setAdding(!adding)}>
        <Plus size={18} aria-hidden="true" /> {copy.library.addItems}
      </button>
      {adding && <AddItems playlist={p} songs={songs || []} takes={takes} onDone={() => setAdding(false)} />}
      {p.kind === 'takes' && coaches.length > 0 && here.length > 0 && !lockedKind && (
        <>
          <button type="button" className="btn btn-quiet" id="playlist-send" disabled={sent != null} onClick={() => {
            for (const x of here) void sendTake(x.item.id, coaches);
            setSent(here.length);
          }}>{copy.library.sendAll}</button>
          {sent != null && <p className="line" role="status" id="playlist-sent">{sent === 1 ? copy.library.sendOne : fill(copy.library.sendingAll, { n: sent })}</p>}
        </>
      )}
    </section>
  );
}

type AddSide = 'warmup' | 'exercise' | 'part' | 'song' | 'take';
/* Add: what this kind can hold, a switch when it holds more than one sort */
function AddItems(props: { playlist: Playlist; songs: readonly Song[]; takes: ReadonlyMap<string, StoredTake> | null; onDone: () => void }) {
  const sides = HOLDS[props.playlist.kind] as readonly AddSide[];
  const [side, setSide] = useState<AddSide>(sides[0]);
  const [q, setQ] = useState('');
  const has = (i: PlaylistItem) => props.playlist.items.some((x) => x.kind === i.kind && x.id === i.id);
  const label: Record<AddSide, string> = { warmup: copy.train.warmups, exercise: copy.train.exercises, part: copy.library.pickParts, song: copy.library.songs, take: copy.library.takesTab };
  const choices: Array<{ item: PlaylistItem; name: string }> =
    side === 'warmup' ? WARM_GROUPS.flatMap((g) => g.items).map((id) => ({ item: { kind: 'warmup' as const, id }, name: exName(id) ?? id }))
      : side === 'exercise' ? EXERCISES.filter((e) => !WARM_IDS.has(e.id) && e.category !== 'warmup').map((e) => ({ item: { kind: 'exercise' as const, id: e.id }, name: exName(e.id) ?? e.id }))
        : side === 'part' ? props.songs.flatMap((s) => (keptParts(s.id)?.parts ?? []).map((pt) => ({ item: { kind: 'part' as const, id: s.id + '/' + pt.id }, name: pt.name + ' · ' + s.title })))
          : side === 'song' ? props.songs.map((s) => ({ item: { kind: 'song' as const, id: s.id }, name: s.title }))
            : [...(props.takes?.values() ?? [])].map((t) => ({ item: { kind: 'take' as const, id: t.id }, name: takeName(t) }));
  const found = matching(choices, q, (c) => c.name);
  return (
    <div className="card playlist-adding" id="playlist-adding">
      {sides.length > 1 && <Seg id="playlist-add-side" label={copy.library.addItems} value={side} onPick={(s) => { setSide(s); setQ(''); }}
        options={sides.map((s) => ({ id: s, label: label[s] }))} />}
      <SearchBox id="playlist-add-search" count={choices.length} value={q} onChange={setQ} />
      <ul className="lib-list" id="playlist-add-list">
        {found.map((c) => {
          const on = has(c.item);
          return (
            <li key={keyOf(c.item)} className="lib-row" data-add={keyOf(c.item)}>
              <span className="lib-name" data-user="title">{c.name}</span>
              <button type="button" className="btn btn-quiet btn-small" disabled={on} aria-pressed={on} onClick={() => addToPlaylist(props.playlist.id, c.item)}>
                {on ? copy.library.added : copy.library.add}
              </button>
            </li>
          );
        })}
      </ul>
      {!found.length && <p className="line" id="playlist-add-none">{copy.library.noMatch}</p>}
      <button type="button" className="btn btn-quiet" id="playlist-add-done" onClick={props.onDone}>{copy.library.done}</button>
    </div>
  );
}

/* Play all on a practice playlist: each item in turn. Start opens its screen; coming back moves on to the next.
   Skip and Stop are always there. Where it is survives leaving, a reload and closing the app (for the day). */
export function PlaylistRun(props: { id: string }) {
  const p = usePlaylist(props.id);
  const songs = useSongs();
  const takes = useTakes();
  const hear = useHear('library:run');
  const [n, setN] = useState(() => {
    const r = keptRun(props.id);
    if (!r) return 0;
    /* back from an item's screen: the next one */
    if (r.out) keepRun(props.id, r.n + 1, false);
    return r.out ? r.n + 1 : r.n;
  });
  const toPlaylist = () => back(playlistRoute(props.id));
  if (!p) {
    return (
      <>
        <BackButton label={copy.pages.library} onBack={() => back('/library')} />
        <p className="line problem" id="no-playlist">{copy.library.noPlaylist}</p>
      </>
    );
  }
  const ready = !!songs && !!takes;
  const here = ready ? shownItems(p, songs, takes) : [];
  const go = (to: number) => {
    hear.stop();
    keepRun(p.id, to, false);
    setN(to);
  };
  const stop = () => {
    hear.stop();
    endRun();
    toPlaylist();
  };
  const now = here[n];
  const start = (ev: SyntheticEvent) => {
    if (!now) return;
    const i = now.item;
    if (i.kind === 'take' || (i.kind === 'song' && p.kind !== 'practice')) {
      const url = i.kind === 'take' ? null : now.song ? hear.urlOf(now.song.id, now.song.file) : null;
      if (i.kind === 'take' && now.take) {
        void takeUrl(now.take).then((u) => u && hear.toggle(ev, now.key, () => [{ id: now.key, url: u }]));
      } else if (url) hear.toggle(ev, now.key, () => [{ id: now.key, url }]);
      return;
    }
    keepRun(p.id, n, true);
    if (i.kind === 'warmup' || i.kind === 'exercise') navigate(exRoute(i.id), 'screen');
    else if (i.kind === 'part') {
      const [songId, partId] = i.id.split('/');
      navigate(partPracticeRoute(songId, partId), 'screen');
    } else navigate(songRoute(i.id), 'screen');
  };
  return (
    <section id="playlist-run" data-playlist={p.id} data-step={n}>
      <BackButton label={p.name} onBack={toPlaylist} />
      <h1 data-user="playlist">{p.name}</h1>
      {ready && now && (
        <>
          <p className="hint" id="run-of">{fill(copy.library.runOf, { i: n + 1, n: here.length })}</p>
          <h2 id="run-now" data-item={now.key} data-user="title">{now.name}</h2>
          <button type="button" className="btn btn-start" id="run-start" onClick={start}>
            {hear.playing === now.key ? copy.library.stopAll : now.item.kind === 'take' ? copy.library.play : copy.library.start}
          </button>
          <div className="row-actions">
            <button type="button" className="btn btn-quiet" id="run-skip" onClick={() => go(n + 1)}>{copy.library.skip}</button>
            <button type="button" className="btn btn-quiet" id="run-stop" onClick={stop}>{copy.library.stopRun}</button>
          </div>
        </>
      )}
      {ready && !now && (
        <>
          <p className="line" role="status" id="run-done">{copy.library.allDone}</p>
          <button type="button" className="btn btn-start" id="run-again" onClick={() => go(0)}>{copy.library.again}</button>
          <button type="button" className="btn btn-quiet" id="run-back" onClick={stop}>{copy.library.done}</button>
        </>
      )}
    </section>
  );
}

/* the kind choice when making a playlist: songs to listen to (every plan), takes (Plan A and up), practice (Plan B
   and up); a locked kind stays on screen with its plan and price */
export function KindChoice(props: { value: PlaylistKind; onPick: (k: PlaylistKind) => void }) {
  const takesLocked = useLocked('takesPlaylists');
  const practiceLocked = useLocked('practicePlaylists');
  const lockedOf: Record<PlaylistKind, boolean> = { listen: false, takes: !!takesLocked, practice: !!practiceLocked };
  return (
    <div className="choices playlist-kinds" id="playlist-kind" role="radiogroup" aria-label={copy.library.kindLabel} data-keeps-name="">
      {(['listen', 'takes', 'practice'] as const).map((k) => {
        const Icon = KIND_ICON[k];
        return (
          <button key={k} type="button" className="choice" role="radio" aria-checked={props.value === k} id={'playlist-kind-' + k} data-locked={lockedOf[k] ? '1' : undefined}
            onMouseDown={(e) => e.preventDefault()} onClick={() => props.onPick(k)}>
            <Icon size={18} aria-hidden="true" /> {copy.library.kinds3[k]}
            {KIND_FEATURE[k] && <LockPrice feature={KIND_FEATURE[k]!} />}
          </button>
        );
      })}
    </div>
  );
}
