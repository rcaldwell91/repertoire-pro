/* Goal: open one of your songs, or add one. */
import { useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Music, Plus } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { listLine } from '../core/song';
import { hasOf, holdPicked, moveSong, onList, removeSong, renameSong, undoRemove, updateSong, UNDO_MS } from '../data/songs';
import { songListHasRoom } from '../core/billing';
import { accessNow, usePlan } from '../data/billing';
import { gives } from '../core/billing';
import { splitAgain, splitPhase } from '../data/split';
import { OptionsSheet, type OptionAct } from '../ui/OptionsSheet';
import { useLongPress } from '../ui/longpress';
import { useSongs, useUser } from '../shell/hooks';
import { back, navigate, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { TakesList } from './TakesList';
import type { StoredTake } from '../data/takes';

/* Learn a song: the songs on this phone, and Add a song. */
export function SongList() {
  const me = useUser();
  usePlan();
  const songs = useSongs();
  /* the plan's room for songs on the list (only where limits apply) */
  const access = accessNow();
  const full = !!access && !!songs && !songListHasRoom(access, onList(songs).length);
  const input = useRef<HTMLInputElement>(null);
  const c = useConductor();
  const snap = useSnapshot();
  /* a take heard on its own (its song may not be on this phone) */
  const [heard, setHeard] = useState<string | null>(null);
  const hearing = c.active() && snap.owner === 'takes' ? heard : null;
  /* the list's basics (Robert, 10 Dec, Build 13): rename, remove with Undo, reorder; Build 22 (Robert, 21 Dec): from a
     small Options link, or a long press on a song, never a "..." on each card */
  const [options, setOptions] = useState<{ item: string | null } | null>(null);
  const press = useLongPress((id) => setOptions({ item: id }));
  const [removed, setRemoved] = useState<{ id: string; title: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  function remove(id: string, title: string) {
    void removeSong(id);
    setRemoved({ id, title });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), UNDO_MS);
  }
  function hear(ev: SyntheticEvent, t: StoredTake, url: string) {
    if (hearing === t.id) {
      c.stop();
      return;
    }
    if (hearing) c.stop();
    setHeard(t.id);
    c.start(c.tap(ev.nativeEvent), { owner: 'takes', steps: [{ kind: 'note', url, gain: 1 }] });
  }

  return (
    <>
      <BackButton label={copy.songs.back} onBack={() => back('/sing')} />
      <h1>{copy.songs.title}</h1>
      {me ? (
        <>
          <input ref={input} type="file" accept="audio/*" id="pick-song" hidden
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              e.target.value = '';
              if (!f) return;
              holdPicked(f);
              navigate('/sing/learn/add', 'screen');
            }} />
          <button type="button" className="btn" id="add-song" disabled={full} onClick={() => input.current?.click()}>
            <Plus size={20} strokeWidth={2.5} aria-hidden="true" style={{ verticalAlign: '-4px', marginRight: 6 }} />
            {copy.songs.add}
          </button>
        </>
      ) : (
        <div className="card" id="sign-in-prompt">
          <p style={{ marginTop: 0 }}>{copy.songs.signInFirst}</p>
          <button type="button" className="btn" id="songs-sign-in" onClick={() => navigate('/profile/account', 'screen')}>
            {copy.songs.signIn}
          </button>
        </div>
      )}
      {full && access && <p className="hint" id="song-list-full">{fill(copy.billing.songListFull, { n: gives(access).songsOnList })}</p>}
      <div className="gap" />
      {songs === false && <p className="line problem" id="no-storage" role="status">{copy.songs.noStorage}</p>}
      {songs && onList(songs).length === 0 && <p className="line">{copy.songs.none}</p>}
      {/* songs stay on the phone that added them (Robert, 10 Dec: storage cost and legal exposure); said plainly where there are none */}
      {removed && (
        <p className="line" id="song-removed" role="status">{copy.songs.removed}{' '}
          <button type="button" className="btn btn-quiet" id="song-undo" onClick={() => {
            void undoRemove(removed.id);
            setRemoved(null);
          }}>{copy.songs.undo}</button>
        </p>
      )}
      {songs && onList(songs).length > 0 && (
        <button type="button" className="text-link" id="songs-options" aria-haspopup="dialog" onClick={() => setOptions({ item: null })}>
          {copy.songs.options}
        </button>
      )}
      {options && songs && (
        <OptionsSheet id="songs-sheet" title={copy.songs.options} item={options.item} onClose={() => setOptions(null)}
          items={onList(songs).map((s) => ({ id: s.id, label: s.title }))} acts={songActs(options.item)}
          onAct={(key, id, close) => {
            const list = onList(songs);
            const song = list.find((x) => x.id === id);
            if (key === 'rename' && song) return () => <RenameBox key={song.id} id={'rename-' + song.id} value={song.title} onSave={(v) => { void renameSong(song.id, v); close(); }} />;
            if (key === 'reorder') return () => <ReorderList onDone={close} />;
            if (key === 'up' && id) void moveSong(id, -1);
            if (key === 'down' && id) void moveSong(id, 1);
            if (key === 'off' && id) void updateSong(id, { offList: true });
            if (key === 'delete' && song) remove(song.id, song.title);
            if (key === 'again' && id) {
              void splitAgain(id);
              navigate(songRoute(id), 'screen');
            }
          }} />
      )}
      {songs && onList(songs).length > 0 && <div role="list" id="song-rows">{onList(songs).map((s) => (
        <button key={s.id} type="button" role="listitem" className="song-row" data-song={s.id} {...press(s.id)} onClick={() => navigate(songRoute(s.id), 'screen')}>
          <Music size={24} strokeWidth={2} aria-hidden="true" />
          <span style={{ flex: 1 }}>
            <strong data-user="title">{s.title}</strong>
            <span className="sub">{listLine(hasOf(s), splitPhase(s.id))}</span>
          </span>
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}</div>}
      {songs && songs.some((s) => s.offList) && (
        <details className="card" id="songs-off-list">
          <summary>{copy.billing.offList}</summary>
          {songs.filter((s) => s.offList).map((s) => (
            <p className="line" key={s.id} data-song-off={s.id}>
              <strong>{s.title}</strong>{' '}
              <button type="button" className="btn btn-quiet" id={'put-back-' + s.id} disabled={full} onClick={() => void updateSong(s.id, { offList: false })}>{copy.billing.putBack}</button>
            </p>
          ))}
        </details>
      )}
      {me && <TakesList songId={null} showSong playing={hearing} onPlay={hear} />}
    </>
  );
}

/* the song list's choices: from Options, each asks which song; from a long press, that song's own */
function songActs(item: string | null): OptionAct[] {
  const c = copy.songs;
  const one = !!item;
  return [
    { key: 'rename', label: one ? c.renameOne : c.rename },
    { key: 'reorder', label: c.reorder, one: false },
    { key: 'up', label: c.moveUp, pressed: true },
    { key: 'down', label: c.moveDown, pressed: true },
    { key: 'off', label: one ? c.moveOffOne : c.moveOff },
    { key: 'again', label: one ? c.splitAgainOne : c.splitAgain },
    { key: 'delete', label: one ? c.deleteOne : c.delete, danger: true },
  ];
}

/** a name to change, kept on Save (Enter too) */
export function RenameBox(props: { id: string; value: string; label?: string; max?: number; onSave: (v: string) => void }) {
  const [v, setV] = useState(props.value);
  const ok = !!v.trim();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) props.onSave(v.trim()); }}>
      <label className="field">
        <span>{props.label ?? copy.songs.name}</span>
        <input className="input" id={props.id} value={v} maxLength={props.max ?? 120} autoFocus onChange={(e) => setV(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-quiet" id={props.id + '-save'} disabled={!ok}>{copy.songs.save}</button>
    </form>
  );
}

/** the whole list, each with Move up and Move down, the moves kept as they are made */
function ReorderList(props: { onDone: () => void }) {
  const songs = useSongs();
  const ids = songs ? onList(songs).map((x) => ({ id: x.id, label: x.title })) : [];
  return (
    <>
      <div role="list" id="songs-reorder">
        {ids.map((x, i, all) => (
          <div key={x.id} role="listitem" className="reorder-row" data-reorder={x.id}>
            <span className="row-text"><strong>{x.label}</strong></span>
            <button type="button" className="icon-btn" id={'up-' + x.id} aria-label={copy.songs.moveUp} disabled={i === 0} onClick={() => void moveSong(x.id, -1)}>
              <ChevronUp size={22} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" id={'down-' + x.id} aria-label={copy.songs.moveDown} disabled={i === all.length - 1} onClick={() => void moveSong(x.id, 1)}>
              <ChevronDown size={22} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-quiet" id="songs-reorder-done" onClick={props.onDone}>{copy.options.done}</button>
    </>
  );
}
