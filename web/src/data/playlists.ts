import { addTo, make, purge, readPlaylists, remove, removeFrom, rename, reorder, shown, undoRemove, type Playlist, type PlaylistItem, type PlaylistKind } from '../core/playlists';
import { onUser, user } from './auth';

/* Playlists, kept on this phone (Build 15, Part 7), one set per account (and one for a signed-out phone), as songs
   are: a playlist names songs and takes that live on this phone. Nothing here is sent anywhere. */
const key = () => 'rp.playlists.' + (user()?.id ?? 'out');
const listeners = new Set<() => void>();
const told = () => listeners.forEach((f) => f());

function read(): Playlist[] {
  try {
    return purge(readPlaylists(JSON.parse(localStorage.getItem(key()) || '[]')), Date.now());
  } catch {
    return [];
  }
}
/** false when the phone would not keep it */
function write(all: readonly Playlist[]): boolean {
  try {
    localStorage.setItem(key(), JSON.stringify(all));
    told();
    return true;
  } catch {
    return false;
  }
}
const newId = () => 'pl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

export const playlists = (): Playlist[] => shown(read());
export const playlistById = (id: string): Playlist | null => playlists().find((p) => p.id === id) ?? null;
/** make one: its id, or null when the name is empty or the phone would not keep it */
export function addPlaylist(name: string, kind: PlaylistKind = 'listen'): string | null {
  const id = newId();
  const next = make(read(), id, name, Date.now(), kind);
  return next && write(next) ? id : null;
}
export const renamePlaylist = (id: string, name: string): boolean => write(rename(read(), id, name));
export const addToPlaylist = (id: string, item: PlaylistItem): boolean => write(addTo(read(), id, item));
export const removeFromPlaylist = (id: string, item: PlaylistItem): boolean => write(removeFrom(read(), id, item));
/** a new order for a playlist's items (drag to reorder) */
export const reorderPlaylist = (id: string, items: readonly PlaylistItem[]): boolean => write(reorder(read(), id, items));
export const removePlaylist = (id: string): boolean => write(remove(read(), id, Date.now()));
export const undoRemovePlaylist = (id: string): boolean => write(undoRemove(read(), id));
export function onPlaylists(f: () => void): () => void {
  listeners.add(f);
  const off = onUser(f);
  return () => {
    listeners.delete(f);
    off();
  };
}
