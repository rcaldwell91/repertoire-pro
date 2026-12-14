import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { holds, NAME_MAX, type Playlist, type PlaylistItem } from '../core/playlists';
import { addPlaylist, addToPlaylist, onPlaylists, playlists } from '../data/playlists';
import { LockPrice, useLocked } from './Locked';

export function usePlaylists(): Playlist[] {
  const [all, setAll] = useState<Playlist[]>(playlists);
  useEffect(() => onPlaylists(() => setAll(playlists())), []);
  return all;
}

/* "Add to playlist" (Build 15, Part 7): pick one of your playlists, or name a new one. It says where it went. */
export function PlaylistPick(props: { item: PlaylistItem; onDone: () => void }) {
  /* only the playlists whose kind can hold it; a new one is of the item's own kind (Build 16, Part 5) */
  const all = usePlaylists().filter((p) => holds(p.kind, props.item));
  const [name, setName] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const kind = props.item.kind === 'take' ? 'takes' : props.item.kind === 'song' ? 'listen' : 'practice';
  const feature = kind === 'takes' ? 'takesPlaylists' : kind === 'practice' ? 'practicePlaylists' : null;
  const locked = useLocked(feature ?? 'remembers');
  const newLocked = !!feature && !!locked;
  const add = (p: { id: string; name: string }) => {
    setSaid(addToPlaylist(p.id, props.item) ? fill(copy.library.addedTo, { name: p.name }) : copy.library.notKept);
  };
  const makeNew = () => {
    if (newLocked) return;
    const id = addPlaylist(name, kind);
    if (!id) {
      if (name.trim()) setSaid(copy.library.notKept);
      return;
    }
    add({ id, name: name.trim() });
    setName('');
  };
  if (said) {
    return (
      <span className="playlist-pick" role="status">
        <span className="line playlist-added" data-user="">{said}</span>
        <button type="button" className="btn btn-quiet playlist-pick-done" onClick={props.onDone}>{copy.library.done}</button>
      </span>
    );
  }
  return (
    <span className="playlist-pick" role="group" aria-label={copy.library.addTo}>
      {all.map((p) => (
        <button key={p.id} type="button" className="btn btn-quiet playlist-pick-one" data-playlist-pick={p.id} onClick={() => add(p)}>
          <span data-user="playlist">{p.name}</span>
        </button>
      ))}
      {newLocked && feature && <span className="hint">{copy.library.newPlaylist} <LockPrice feature={feature} /></span>}
      {!newLocked && <label className="field name-field">
        <span>{copy.library.newPlaylist}</span>
        <input className="input playlist-new-name" value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') makeNew();
          }} />
      </label>}
      {!newLocked && <button type="button" className="btn btn-quiet playlist-new-go" disabled={!name.trim()} onClick={makeNew}>{copy.library.add}</button>}
      <button type="button" className="btn btn-quiet playlist-pick-cancel" onClick={props.onDone}>{copy.library.cancel}</button>
    </span>
  );
}
