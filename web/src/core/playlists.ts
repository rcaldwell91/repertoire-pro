/* Playlists (Robert, 13 Dec, Build 15, Part 7): a singer can make, rename and delete them, and add songs and takes.
   A playlist is a name and an ordered list of what is on it. Pure rules here; the phone keeps them (data/playlists). */
export interface PlaylistItem {
  readonly kind: 'song' | 'take';
  readonly id: string;
}
export interface Playlist {
  readonly id: string;
  readonly name: string;
  readonly created: number;
  readonly items: readonly PlaylistItem[];
  /** deleted a moment ago: hidden, and it can still be put back (Undo) */
  readonly removedAt?: number;
}
export const NAME_MAX = 60;
/** how long a deleted playlist can still be put back */
export const PLAYLIST_UNDO_MS = 8000;

export const cleanName = (name: string): string => name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
const same = (a: PlaylistItem, b: PlaylistItem) => a.kind === b.kind && a.id === b.id;

/** what was kept, read safely: anything that is not a playlist is dropped */
export function readPlaylists(raw: unknown): Playlist[] {
  if (!Array.isArray(raw)) return [];
  const out: Playlist[] = [];
  for (const v of raw as Array<Record<string, unknown>>) {
    if (!v || typeof v.id !== 'string' || typeof v.name !== 'string' || !cleanName(v.name)) continue;
    const items = (Array.isArray(v.items) ? v.items : []).filter((i): i is PlaylistItem => !!i && (i.kind === 'song' || i.kind === 'take') && typeof i.id === 'string');
    out.push({ id: v.id, name: cleanName(v.name), created: typeof v.created === 'number' ? v.created : 0, items,
      ...(typeof v.removedAt === 'number' ? { removedAt: v.removedAt } : {}) });
  }
  return out;
}
/** the playlists to show: not deleted, oldest first (the order they were made) */
export const shown = (all: readonly Playlist[]): Playlist[] => all.filter((p) => p.removedAt == null).sort((a, b) => a.created - b.created);

/** a new playlist; null when the name is empty */
export function make(all: readonly Playlist[], id: string, name: string, now: number): Playlist[] | null {
  const n = cleanName(name);
  if (!n || all.some((p) => p.id === id)) return null;
  return [...all, { id, name: n, created: now, items: [] }];
}
/** a new name; unchanged when the name is empty */
export function rename(all: readonly Playlist[], id: string, name: string): Playlist[] {
  const n = cleanName(name);
  return n ? all.map((p) => (p.id === id ? { ...p, name: n } : p)) : [...all];
}
/** add a song or a take, once: adding it again changes nothing */
export function addTo(all: readonly Playlist[], id: string, item: PlaylistItem): Playlist[] {
  return all.map((p) => (p.id === id && !p.items.some((i) => same(i, item)) ? { ...p, items: [...p.items, item] } : p));
}
export function removeFrom(all: readonly Playlist[], id: string, item: PlaylistItem): Playlist[] {
  return all.map((p) => (p.id === id ? { ...p, items: p.items.filter((i) => !same(i, item)) } : p));
}
/** delete: hidden at once, gone for good once the Undo moment has passed (purge) */
export function remove(all: readonly Playlist[], id: string, now: number): Playlist[] {
  return all.map((p) => (p.id === id ? { ...p, removedAt: now } : p));
}
export function undoRemove(all: readonly Playlist[], id: string): Playlist[] {
  return all.map((p) => {
    if (p.id !== id) return p;
    const { removedAt: _gone, ...kept } = p;
    void _gone;
    return kept;
  });
}
export function purge(all: readonly Playlist[], now: number): Playlist[] {
  return all.filter((p) => p.removedAt == null || now - p.removedAt < PLAYLIST_UNDO_MS);
}
/** a song or take that is gone from the phone is skipped when a playlist is shown; it stays on the list in case it comes back */
export function present(p: Playlist, has: (i: PlaylistItem) => boolean): PlaylistItem[] {
  return p.items.filter(has);
}
