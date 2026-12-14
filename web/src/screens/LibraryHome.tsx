/* Goal: find a song, a take or a playlist, and play it. */
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
import { AudioLines, Dumbbell, ListMusic, MessageSquareText, MoreHorizontal, Music, Play, Plus, Square, X } from 'lucide-react';
import { gives, songListHasRoom } from '../core/billing';
import { copy } from '../core/copy';
import { NAME_MAX, present, type PlaylistItem } from '../core/playlists';
import { accessNow, usePlan } from '../data/billing';
import { markSongUsed } from '../data/songused';
import { addPlaylist, playlistById, onPlaylists, removeFromPlaylist, removePlaylist, renamePlaylist, undoRemovePlaylist } from '../data/playlists';
import { PLAYLIST_UNDO_MS } from '../core/playlists';
import { holdPicked, moveSong, onList, removeSong, renameSong, undoRemove, UNDO_MS, type Song } from '../data/songs';
import { allPairs, onPairs } from '../data/speak';
import { onTakes, takeName, takesOfKind, takeUrl, type StoredTake, type TakeKind } from '../data/takes';
import { useSongs, useUser } from '../shell/hooks';
import { back, kindRoute, navigate, partRoute, playlistRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { useHear } from '../ui/hear';
import { LockedNote, LockPrice, useLocked } from '../ui/Locked';
import { useLongPress } from '../ui/longpress';
import { NameField } from '../ui/NameField';
import { NotKept, useScoresHidden } from '../ui/NotKept';
import { PlaylistPick, usePlaylists } from '../ui/PlaylistPick';
import { Seg } from '../ui/Seg';
import { fill } from '../core/copy';
import { when } from './TakesList';

/* Library (Robert, 13 Dec, Build 15, Part 7), reached from Sing and the profile: a switch, Songs | Takes |
   Playlists, and a + to add (a song, or a playlist on Playlists).
   Songs: each row has play and "Learn" (opens it in Learn a song). A long press, or the More button beside it,
   opens Rename, Move up, Move down, Add to playlist, Practice a part of a song, and Remove (with Undo).
   Takes: a folder for each kind, as before (their rows are in Library.tsx).
   Playlists: make, rename and delete them; a playlist plays its songs and takes back to back.
   Songs and playlists live on this phone; nothing here is sent anywhere. */

export type LibrarySide = 'songs' | 'takes' | 'playlists';
const SIDE = 'rp.library.side';
function keptSide(): LibrarySide {
  try {
    const v = sessionStorage.getItem(SIDE);
    return v === 'takes' || v === 'playlists' ? v : 'songs';
  } catch {
    return 'songs';
  }
}
function keepSide(s: LibrarySide): void {
  try {
    sessionStorage.setItem(SIDE, s);
  } catch {
    /* nothing to keep it in: Songs next time */
  }
}

/** a song's row: play, its name, and "Learn" (Library's Songs, Sing's Recent, a playlist) */
export function SongRow(props: { song: Song; playing: boolean; onPlay: (ev: SyntheticEvent) => void; press?: object; children?: ReactNode; after?: ReactNode }) {
  const s = props.song;
  return (
    <li className="lib-row" data-song={s.id} data-playing={props.playing} {...props.press}>
      <button type="button" className="round lib-play" aria-label={props.playing ? copy.library.stop : copy.library.play} aria-pressed={props.playing} onClick={(ev) => {
        /* played from a list: a song used (Sing's Recent, Build 16) */
        if (!props.playing) markSongUsed(s.id);
        props.onPlay(ev);
      }}>
        {props.playing ? <Square size={18} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
      </button>
      <span className="lib-name"><strong data-user="title">{s.title}</strong></span>
      <button type="button" className="btn btn-quiet lib-learn" onClick={() => navigate(songRoute(s.id), 'screen')}>{copy.library.learn}</button>
      {props.children}
      {props.after}
    </li>
  );
}

function SongsSide() {
  const songs = useSongs();
  const list = songs ? onList(songs) : [];
  const hear = useHear('library:songs');
  const partLocked = useLocked('practicePart');
  const [menu, setMenu] = useState<string | null>(null);
  const [doing, setDoing] = useState<{ id: string; what: 'rename' | 'playlist' | 'locked' } | null>(null);
  const [removed, setRemoved] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const press = useLongPress((id) => {
    setDoing(null);
    setMenu(id);
  });
  function remove(id: string) {
    hear.stop(id);
    setMenu(null);
    void removeSong(id);
    setRemoved(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), UNDO_MS);
  }
  return (
    <>
      {songs === false && <p className="line problem" id="no-storage" role="status">{copy.songs.noStorage}</p>}
      {songs && list.length === 0 && !removed && <p className="line" id="library-no-songs">{copy.songs.none}</p>}
      {removed && (
        <p className="line" id="song-removed" role="status">{copy.songs.removed}{' '}
          <button type="button" className="btn btn-quiet" id="song-undo" onClick={() => {
            void undoRemove(removed);
            setRemoved(null);
          }}>{copy.songs.undo}</button>
        </p>
      )}
      <ul className="lib-list" id="library-songs" aria-label={copy.library.songs}>
        {list.map((s, i) => (
          <SongRow key={s.id} song={s} playing={hear.playing === s.id} press={press(s.id)} onPlay={(ev) => hear.toggle(ev, s.id, () => [{ id: s.id, url: hear.urlOf(s.id, s.file) }])}
            after={menu === s.id && (
              <span className="lib-menu song-menu" role="group" aria-label={copy.library.more}>
                {doing?.id === s.id && doing.what === 'rename' ? (
                  <NameField id={'song-name-' + s.id} label={copy.songs.name} value={s.title} onKeep={(v) => void renameSong(s.id, v)} onDone={() => { setDoing(null); setMenu(null); }} />
                ) : doing?.id === s.id && doing.what === 'playlist' ? (
                  <PlaylistPick item={{ kind: 'song', id: s.id }} onDone={() => { setDoing(null); setMenu(null); }} />
                ) : (
                  <>
                    <button type="button" className="btn btn-quiet song-rename-go" onClick={() => setDoing({ id: s.id, what: 'rename' })}>{copy.library.rename}</button>
                    <button type="button" className="btn btn-quiet song-up" disabled={i === 0} onClick={() => void moveSong(s.id, -1)}>{copy.songs.up}</button>
                    <button type="button" className="btn btn-quiet song-down" disabled={i === list.length - 1} onClick={() => void moveSong(s.id, 1)}>{copy.songs.down}</button>
                    <button type="button" className="btn btn-quiet song-playlist" onClick={() => setDoing({ id: s.id, what: 'playlist' })}>{copy.library.addTo}</button>
                    {/* a plan feature above the singer's plan stays here; a tap says which plan has it (only with the locks on) */}
                    <button type="button" className="btn btn-quiet song-part" data-locked={partLocked ? '1' : undefined}
                      onClick={() => (partLocked ? setDoing({ id: s.id, what: 'locked' }) : navigate(partRoute(s.id), 'screen'))}>{copy.part.title}<LockPrice feature="practicePart" /></button>
                    {doing?.id === s.id && doing.what === 'locked' && <LockedNote feature="practicePart" id="part-locked" />}
                    <button type="button" className="btn btn-quiet btn-danger song-remove" onClick={() => remove(s.id)}>{copy.songs.remove}</button>
                    <button type="button" className="btn btn-quiet song-menu-close" onClick={() => setMenu(null)}>{copy.library.done}</button>
                  </>
                )}
              </span>
            )}>
            <button type="button" className="round lib-more" aria-label={copy.library.more} aria-expanded={menu === s.id} onClick={() => { setDoing(null); setMenu(menu === s.id ? null : s.id); }}>
              <MoreHorizontal size={22} aria-hidden="true" />
            </button>
          </SongRow>
        ))}
      </ul>
    </>
  );
}

/* the takes, a folder for each kind (their rows: Library.tsx) */
export type Kind = TakeKind | 'speak';
export const KINDS: readonly Kind[] = ['free', 'learn', 'train', 'speak'];
const ICON = { free: AudioLines, learn: Music, train: Dumbbell, speak: MessageSquareText } as const;
/* the colour each kind has elsewhere: Free sing's, a song's; none for the rest */
const TINT: Record<Kind, string | undefined> = { free: 'pitch', learn: 'songs', train: undefined, speak: 'songs' };
function countOf(n: number): string {
  return n === 0 ? copy.library.none : n === 1 ? copy.library.one : fill(copy.library.many, { n });
}
function TakesSide() {
  const scoresHidden = useScoresHidden();
  const [n, setN] = useState<Partial<Record<Kind, number>>>({});
  useEffect(() => {
    let live = true;
    const load = () => {
      for (const k of ['free', 'learn', 'train'] as const) void takesOfKind(k).then((ts) => live && setN((was) => ({ ...was, [k]: ts.length })), () => undefined);
      void allPairs().then((ps) => live && setN((was) => ({ ...was, speak: ps.length })));
    };
    load();
    const offT = onTakes(load), offP = onPairs(load);
    return () => {
      live = false;
      offT();
      offP();
    };
  }, []);
  if (scoresHidden) return <NotKept />;
  return (
    <div className="doors" id="library-folders">
      {KINDS.map((k) => {
        const Icon = ICON[k];
        return (
          <button key={k} type="button" className="door folder" data-kind={TINT[k]} data-folder={k} id={'folder-' + k} onClick={() => navigate(kindRoute(k), 'screen')}>
            <Icon size={30} strokeWidth={2} aria-hidden="true" />
            <strong>{copy.library.kinds[k]}</strong>
            <span className="chip folder-count">{n[k] == null ? '' : countOf(n[k] ?? 0)}</span>
          </button>
        );
      })}
    </div>
  );
}

function PlaylistsSide(props: { adding: boolean; onAdded: () => void }) {
  const all = usePlaylists();
  const [menu, setMenu] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const press = useLongPress((id) => {
    setRenaming(null);
    setMenu(id);
  });
  function remove(id: string) {
    setMenu(null);
    removePlaylist(id);
    setRemoved(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), PLAYLIST_UNDO_MS);
  }
  return (
    <>
      {props.adding && (
        <NameField id="playlist-name" label={copy.library.playlistName} value="" max={NAME_MAX}
          onKeep={(v) => setFailed(!addPlaylist(v))} onDone={props.onAdded} />
      )}
      {failed && <p className="line problem" id="playlist-not-kept" role="status">{copy.library.notKept}</p>}
      {all.length === 0 && !props.adding && !removed && <p className="line" id="library-no-playlists">{copy.library.noPlaylists}</p>}
      {removed && (
        <p className="line" id="playlist-removed" role="status">{copy.library.playlistDeleted}{' '}
          <button type="button" className="btn btn-quiet" id="playlist-undo" onClick={() => {
            undoRemovePlaylist(removed);
            setRemoved(null);
          }}>{copy.songs.undo}</button>
        </p>
      )}
      <ul className="lib-list" id="library-playlists" aria-label={copy.library.playlists}>
        {all.map((p) => (
          <li key={p.id} className="lib-row" data-playlist={p.id} {...press(p.id)}>
            <button type="button" className="lib-open" onClick={() => navigate(playlistRoute(p.id), 'screen')}>
              <ListMusic size={22} strokeWidth={2} aria-hidden="true" />
              <strong data-user="playlist">{p.name}</strong>
            </button>
            <button type="button" className="round lib-more" aria-label={copy.library.more} aria-expanded={menu === p.id} onClick={() => { setRenaming(null); setMenu(menu === p.id ? null : p.id); }}>
              <MoreHorizontal size={22} aria-hidden="true" />
            </button>
            {menu === p.id && (
              <span className="lib-menu playlist-menu" role="group" aria-label={copy.library.more}>
                {renaming === p.id ? (
                  <NameField id={'playlist-name-' + p.id} label={copy.library.playlistName} value={p.name} max={NAME_MAX} onKeep={(v) => renamePlaylist(p.id, v)} onDone={() => { setRenaming(null); setMenu(null); }} />
                ) : (
                  <>
                    <button type="button" className="btn btn-quiet playlist-rename-go" onClick={() => setRenaming(p.id)}>{copy.library.rename}</button>
                    <button type="button" className="btn btn-quiet btn-danger playlist-delete" onClick={() => remove(p.id)}>{copy.library.deletePlaylist}</button>
                    <button type="button" className="btn btn-quiet playlist-menu-close" onClick={() => setMenu(null)}>{copy.library.done}</button>
                  </>
                )}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function LibraryPage(props: { start?: LibrarySide }) {
  const me = useUser();
  usePlan();
  const songs = useSongs();
  const [side, setSide] = useState<LibrarySide>(() => props.start ?? keptSide());
  const [adding, setAdding] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => keepSide(side), [side]);
  /* the plan's room for songs on the list (only where limits apply) */
  const access = accessNow();
  const full = !!access && !!songs && !songListHasRoom(access, onList(songs).length);
  const add = () => {
    if (side === 'playlists') return setAdding(true);
    /* a song: picked here; signed out, or with the list full, Learn a song says what to do */
    if (me && !full) input.current?.click();
    else navigate('/sing/learn', 'screen');
  };
  return (
    <section id="library" data-side={side}>
      <BackButton label={copy.sing.title} onBack={() => back('/sing')} />
      <div className="lib-head">
        <h1>{copy.pages.library}</h1>
        {side !== 'takes' && (
          <button type="button" className="round" id="library-add" aria-label={side === 'playlists' ? copy.library.addPlaylist : copy.library.addSong} onClick={add}>
            <Plus size={24} strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="audio/*" id="library-pick-song" hidden
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          e.target.value = '';
          if (!f) return;
          holdPicked(f);
          navigate('/sing/learn/add', 'screen');
        }} />
      <Seg id="library-switch" label={copy.pages.library} value={side} onPick={(s) => { setAdding(false); setSide(s); }}
        options={[{ id: 'songs', label: copy.library.songs }, { id: 'takes', label: copy.library.takesTab }, { id: 'playlists', label: copy.library.playlists }]} />
      {full && access && side === 'songs' && <p className="hint" id="song-list-full">{fill(copy.billing.songListFull, { n: gives(access).songsOnList })}</p>}
      {side === 'songs' && <SongsSide />}
      {side === 'takes' && <TakesSide />}
      {side === 'playlists' && <PlaylistsSide adding={adding} onAdded={() => setAdding(false)} />}
    </section>
  );
}

/* One playlist: its songs and takes, in the order they were added. Play starts there and carries on down the
   list. A song or take no longer on this phone is left out. */
export function PlaylistPage(props: { id: string }) {
  const [p, setP] = useState(() => playlistById(props.id));
  useEffect(() => onPlaylists(() => setP(playlistById(props.id))), [props.id]);
  const songs = useSongs();
  const hear = useHear('library:playlist');
  const [takes, setTakes] = useState<ReadonlyMap<string, StoredTake> | null>(null);
  const [urls, setUrls] = useState<ReadonlyMap<string, string>>(new Map());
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
  const songById = new Map((songs || []).map((s) => [s.id, s]));
  const here = songs && takes ? present(p, (i) => (i.kind === 'song' ? songById.has(i.id) : takes.has(i.id))) : [];
  const key = (i: PlaylistItem) => i.kind + ':' + i.id;
  const urlOf = (i: PlaylistItem): string | null => {
    if (i.kind === 'song') {
      const s = songById.get(i.id);
      return s ? hear.urlOf(s.id, s.file) : null;
    }
    return urls.get(i.id) ?? null;
  };
  /* from this one on, back to back */
  const play = (ev: SyntheticEvent, at: number) => hear.toggle(ev, key(here[at]), () => here.slice(at).map((i) => ({ id: key(i), url: urlOf(i) })).filter((x): x is { id: string; url: string } => !!x.url));
  const drop = (i: PlaylistItem) => {
    hear.stop();
    removeFromPlaylist(p.id, i);
  };
  const out = (i: PlaylistItem) => (
    <button type="button" className="round lib-out" aria-label={copy.library.removeFrom} onClick={() => drop(i)}>
      <X size={20} aria-hidden="true" />
    </button>
  );
  return (
    <section id="playlist" data-playlist={p.id}>
      <BackButton label={copy.pages.library} onBack={() => back('/library')} />
      <h1 data-user="playlist">{p.name}</h1>
      {songs && takes && here.length === 0 && <p className="line" id="playlist-empty">{copy.library.emptyPlaylist}</p>}
      <ul className="lib-list" id="playlist-items" aria-label={p.name}>
        {here.map((i, at) => {
          if (i.kind === 'song') {
            const s = songById.get(i.id)!;
            return <SongRow key={key(i)} song={s} playing={hear.playing === key(i)} onPlay={(ev) => play(ev, at)}>{out(i)}</SongRow>;
          }
          const t = takes!.get(i.id)!;
          return (
            <li key={key(i)} className="lib-row" data-take={t.id} data-playing={hear.playing === key(i)}>
              <button type="button" className="round lib-play" aria-label={hear.playing === key(i) ? copy.library.stop : copy.library.play} aria-pressed={hear.playing === key(i)}
                disabled={!urls.has(t.id)} onClick={(ev) => play(ev, at)}>
                {hear.playing === key(i) ? <Square size={18} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
              </button>
              <span className="lib-name">
                <strong data-user="title">{takeName(t)}</strong>
                <span className="sub" data-user="">{when(t.created)}</span>
              </span>
              {out(i)}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
