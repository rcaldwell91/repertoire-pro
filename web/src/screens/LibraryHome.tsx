/* Goal: find a song, a take or a playlist, and play it. */
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
import { AudioLines, Dumbbell, MessageSquareText, MoreHorizontal, Music, Play, Plus, Square } from 'lucide-react';
import { gives, songListHasRoom } from '../core/billing';
import { copy } from '../core/copy';
import { matching, NAME_MAX, type PlaylistKind } from '../core/playlists';
import { accessNow, usePlan } from '../data/billing';
import { markSongUsed } from '../data/songused';
import { addPlaylist, removePlaylist, renamePlaylist, undoRemovePlaylist } from '../data/playlists';
import { PLAYLIST_UNDO_MS } from '../core/playlists';
import { holdPicked, moveSong, onList, removeSong, renameSong, undoRemove, UNDO_MS, type Song } from '../data/songs';
import { allPairs, onPairs } from '../data/speak';
import { onTakes, takeName, takesOfKind, type TakeKind } from '../data/takes';
import { hiddenTakes, onHidden, showTake } from '../data/hiddentakes';
import { when } from './TakesList';
import { useSongs, useUser } from '../shell/hooks';
import { back, kindRoute, navigate, partRoute, playlistRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { useHear } from '../ui/hear';
import { LockedNote, LockPrice, useLocked } from '../ui/Locked';
import { useLongPress } from '../ui/longpress';
import { OptionsSheet } from '../ui/OptionsSheet';
import { NameField } from '../ui/NameField';
import { NotKept, useScoresHidden } from '../ui/NotKept';
import { PlaylistPick, usePlaylists } from '../ui/PlaylistPick';
import { SearchBox } from '../ui/Search';
import { KIND_FEATURE, KIND_ICON, KindChoice } from './Playlist';
import { Seg } from '../ui/Seg';
import { fill } from '../core/copy';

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
  const [q, setQ] = useState('');
  const found = matching(list, q, (s) => s.title);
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
      <SearchBox id="songs-search" count={list.length} value={q} onChange={setQ} />
      {q && !found.length && <p className="line" id="songs-no-match">{copy.library.noMatch}</p>}
      <ul className="lib-list" id="library-songs" aria-label={copy.library.songs}>
        {found.map((s) => [s, list.indexOf(s)] as const).map(([s, i]) => (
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
  const songs = useSongs();
  const [lists, setLists] = useState<Partial<Record<Kind, Array<{ id: string; name: string; at: number }>>>>({});
  const [hidden, setHidden] = useState(hiddenTakes);
  const [open, setOpen] = useState(false);
  useEffect(() => onHidden(() => setHidden(hiddenTakes())), []);
  useEffect(() => {
    let live = true;
    const load = () => {
      for (const k of ['free', 'learn', 'train'] as const) {
        void takesOfKind(k).then((ts) => live && setLists((was) => ({ ...was, [k]: ts.map((t) => ({ id: t.id, name: takeName(t), at: t.created })) })), () => undefined);
      }
      void allPairs().then((ps) => live && setLists((was) => ({ ...was, speak: ps.map((p) => ({ id: 'pair:' + p.songId, name: p.songId, at: Math.max(p.spoken?.made ?? 0, p.sung?.made ?? 0) })) })));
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
  /* hidden ones (Build 16, Part 6): out of their folder's count, and listed at the bottom to show again */
  const hiddenRows = KINDS.flatMap((k) => (lists[k] ?? []).filter((x) => hidden.has(x.id)).map((x) => ({ ...x, kind: k })))
    .map((x) => (x.kind === 'speak' ? { ...x, name: (songs || []).find((s) => s.id === x.name)?.title ?? copy.library.kinds.speak } : x))
    .sort((a, b) => b.at - a.at);
  return (
    <>
      <div className="doors" id="library-folders">
        {KINDS.map((k) => {
          const Icon = ICON[k];
          const n = lists[k]?.filter((x) => !hidden.has(x.id)).length;
          return (
            <button key={k} type="button" className="door folder" data-kind={TINT[k]} data-folder={k} id={'folder-' + k} onClick={() => navigate(kindRoute(k), 'screen')}>
              <Icon size={30} strokeWidth={2} aria-hidden="true" />
              <strong>{copy.library.kinds[k]}</strong>
              <span className="chip folder-count">{n == null ? '' : countOf(n)}</span>
            </button>
          );
        })}
      </div>
      {hiddenRows.length > 0 && (
        <button type="button" className="btn btn-quiet btn-row" id="takes-hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          {fill(copy.library.hiddenRow, { n: hiddenRows.length })}
        </button>
      )}
      {open && hiddenRows.length > 0 && (
        <ul className="takes hidden-takes" id="takes-hidden-list">
          {hiddenRows.map((x) => (
            <li key={x.id} className="lib-row" data-take={x.id}>
              <span className="lib-name">
                {x.name}
                <span className="sub">{copy.library.kinds[x.kind]}{x.at ? ' · ' + when(x.at) : ''}</span>
              </span>
              <button type="button" className="btn btn-quiet take-show" onClick={() => showTake(x.id)}>{copy.library.show}</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function PlaylistsSide(props: { adding: boolean; onAdded: () => void }) {
  const all = usePlaylists();
  const [menu, setMenu] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [kind, setKind] = useState<PlaylistKind>('listen');
  const kindLocked = useLocked(KIND_FEATURE[kind] ?? 'remembers');
  const blocked = kind !== 'listen' && !!kindLocked;
  const timer = useRef<number | undefined>(undefined);
  const press = useLongPress((id) => {
    setRenaming(null);
    setMenu(id);
  });
  /* Build 22 (Robert, 21 Dec): Options on the list: a choice, then the playlist */
  const [options, setOptions] = useState(false);
  function remove(id: string) {
    setMenu(null);
    removePlaylist(id);
    setRemoved(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), PLAYLIST_UNDO_MS);
  }
  return (
    <>
      {props.adding && <KindChoice value={kind} onPick={setKind} />}
      {props.adding && blocked && KIND_FEATURE[kind] && <LockedNote feature={KIND_FEATURE[kind]!} id="playlist-kind-locked" />}
      {props.adding && !blocked && (
        <NameField id="playlist-name" label={copy.library.playlistName} value="" max={NAME_MAX}
          onKeep={(v) => setFailed(!addPlaylist(v, kind))} onDone={() => { setKind('listen'); props.onAdded(); }} />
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
      {all.length > 0 && !props.adding && (
        <button type="button" className="text-link" id="playlists-options" aria-haspopup="dialog" onClick={() => setOptions(true)}>{copy.options.link}</button>
      )}
      {options && (
        <OptionsSheet id="playlists-sheet" title={copy.library.playlists} onClose={() => setOptions(false)}
          items={all.map((p) => ({ id: p.id, label: p.name }))}
          acts={[{ key: 'rename', label: copy.options.renamePlaylist }, { key: 'delete', label: copy.options.deletePlaylist, danger: true }]}
          onAct={(key, id) => {
            if (!id) return;
            if (key === 'rename') { setMenu(id); setRenaming(id); }
            if (key === 'delete') remove(id);
          }} />
      )}
      <ul className="lib-list" id="library-playlists" aria-label={copy.library.playlists}>
        {all.map((p) => (
          <li key={p.id} className="lib-row" data-playlist={p.id} {...press(p.id)}>
            <button type="button" className="lib-open" onClick={() => navigate(playlistRoute(p.id), 'screen')}>
              {(() => {
                const Icon = KIND_ICON[p.kind];
                return <Icon size={22} strokeWidth={2} aria-label={copy.library.kinds3[p.kind]} />;
              })()}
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
