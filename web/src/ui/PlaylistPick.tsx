import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { NAME_MAX, type Playlist, type PlaylistItem } from '../core/playlists';
import { addPlaylist, addToPlaylist, onPlaylists, playlists } from '../data/playlists';

export function usePlaylists(): Playlist[] {
  const [all, setAll] = useState<Playlist[]>(playlists);
  useEffect(() => onPlaylists(() => setAll(playlists())), []);
  return all;
}

/* "Add to playlist" (Build 15, Part 7): pick one of your playlists, or name a new one. It says where it went. */
export function PlaylistPick(props: { item: PlaylistItem; onDone: () => void }) {
  const all = usePlaylists();
  const [name, setName] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const add = (p: { id: string; name: string }) => {
    setSaid(addToPlaylist(p.id, props.item) ? fill(copy.library.addedTo, { name: p.name }) : copy.library.notKept);
  };
  const makeNew = () => {
    const id = addPlaylist(name);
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
      <label className="field name-field">
        <span>{copy.library.newPlaylist}</span>
        <input className="input playlist-new-name" value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') makeNew();
          }} />
      </label>
      <button type="button" className="btn btn-quiet playlist-new-go" disabled={!name.trim()} onClick={makeNew}>{copy.library.add}</button>
      <button type="button" className="btn btn-quiet playlist-pick-cancel" onClick={props.onDone}>{copy.library.cancel}</button>
    </span>
  );
}
