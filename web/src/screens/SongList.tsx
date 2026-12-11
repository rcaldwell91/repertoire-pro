/* Goal: open one of your songs, or add one. */
import { useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { ChevronRight, Music, Plus } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { listLine } from '../core/song';
import { hasOf, holdPicked, moveSong, onList, removeSong, renameSong, undoRemove, updateSong, UNDO_MS } from '../data/songs';
import { songListHasRoom } from '../core/billing';
import { accessNow, usePlan } from '../data/billing';
import { gives } from '../core/billing';
import { splitPhase } from '../data/split';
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
  /* the list's basics (Robert, 10 Dec, Build 13): rename, remove with Undo, reorder */
  const [editing, setEditing] = useState(false);
  const [names, setNames] = useState<Record<string, string>>({});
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
      {songs && songs.length === 0 && <p className="hint" id="songs-on-phone">{copy.songs.onPhone}</p>}
      {removed && (
        <p className="line" id="song-removed" role="status">{copy.songs.removed}{' '}
          <button type="button" className="btn btn-quiet" id="song-undo" onClick={() => {
            void undoRemove(removed.id);
            setRemoved(null);
          }}>{copy.songs.undo}</button>
        </p>
      )}
      {songs && onList(songs).length > 0 && (
        <button type="button" className="btn btn-quiet" id="songs-edit" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
          {editing ? copy.songs.editDone : copy.songs.edit}
        </button>
      )}
      {editing && songs && onList(songs).map((s, i, all) => (
        <div key={s.id} className="card song-edit" data-song-edit={s.id}>
          <label className="field">
            <span>{copy.songs.name}</span>
            <input className="input" id={'rename-' + s.id} value={names[s.id] ?? s.title} maxLength={120}
              onChange={(e) => setNames((n) => ({ ...n, [s.id]: e.target.value }))}
              onBlur={() => {
                const v = names[s.id];
                if (v != null && v.trim() && v.trim() !== s.title) void renameSong(s.id, v);
              }} />
          </label>
          <div className="row-buttons">
            <button type="button" className="btn btn-quiet" id={'up-' + s.id} disabled={i === 0} onClick={() => void moveSong(s.id, -1)}>{copy.songs.up}</button>
            <button type="button" className="btn btn-quiet" id={'down-' + s.id} disabled={i === all.length - 1} onClick={() => void moveSong(s.id, 1)}>{copy.songs.down}</button>
          </div>
          <div className="gap" />
          <button type="button" className="btn btn-quiet btn-danger" id={'remove-' + s.id} onClick={() => remove(s.id, s.title)}>{copy.songs.remove}</button>
        </div>
      ))}
      {!editing && songs && onList(songs).map((s) => (
        <button key={s.id} type="button" className="song-row" data-song={s.id} onClick={() => navigate(songRoute(s.id), 'screen')}>
          <Music size={24} strokeWidth={2} aria-hidden="true" />
          <span style={{ flex: 1 }}>
            <strong data-user="title">{s.title}</strong>
            <span className="sub">{listLine(hasOf(s), splitPhase(s.id))}</span>
          </span>
          <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
      {access && songs && onList(songs).length > 0 && (
        <details className="card" id="songs-move-off">
          <summary>{copy.billing.moveOff}</summary>
          {onList(songs).map((s) => (
            <p className="line" key={s.id}>
              <strong>{s.title}</strong>{' '}
              <button type="button" className="btn btn-quiet" id={'move-off-' + s.id} onClick={() => void updateSong(s.id, { offList: true })}>{copy.billing.moveOff}</button>
            </p>
          ))}
        </details>
      )}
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
