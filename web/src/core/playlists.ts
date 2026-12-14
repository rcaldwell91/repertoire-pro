/* Playlists (Robert, 13 Dec, Build 15, Part 7): a singer can make, rename and delete them, and add songs and takes.
   A playlist is a name and an ordered list of what is on it. Pure rules here; the phone keeps them (data/playlists). */
/* Build 16, Part 5 (Robert, 14 Dec): one Playlists feature that can mix anything: warm-ups, exercises, song parts,
   whole songs and takes. Three kinds, by plan: songs to listen to (every plan); takes (Plan A and up; sent to a coach
   whole); practice, the singer's own routines, e.g. "Car warm-up" (Plan B and up). A song part's id is
   "<song id>/<part id>". */
export type ItemKind = 'song' | 'take' | 'warmup' | 'exercise' | 'part';
export interface PlaylistItem {
  readonly kind: ItemKind;
  readonly id: string;
}
export type PlaylistKind = 'listen' | 'takes' | 'practice';
export const PLAYLIST_KINDS: readonly PlaylistKind[] = ['listen', 'takes', 'practice'];
/** what each kind can hold */
export const HOLDS: Readonly<Record<PlaylistKind, readonly ItemKind[]>> = {
  listen: ['song'],
  takes: ['take'],
  practice: ['warmup', 'exercise', 'part', 'song', 'take'],
};
/** search shows once a list has more than this many */
export const SEARCH_FROM = 8;
export interface Playlist {
  readonly id: string;
  readonly name: string;
  /** made before kinds (Build 15): read as listen (songs only), takes (takes only), or practice (both) */
  readonly kind: PlaylistKind;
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
const KINDS: readonly string[] = ['song', 'take', 'warmup', 'exercise', 'part'];
/** a playlist made before kinds: songs only listen, takes only takes, anything else practice */
export function kindOfItems(items: readonly PlaylistItem[]): PlaylistKind {
  if (items.length && items.every((i) => i.kind === 'song')) return 'listen';
  if (items.length && items.every((i) => i.kind === 'take')) return 'takes';
  return items.length ? 'practice' : 'listen';
}
/** whether a playlist of this kind can hold this item */
export const holds = (kind: PlaylistKind, item: PlaylistItem): boolean => HOLDS[kind].includes(item.kind);
/** the playlist kinds that can hold this item */
export const kindsFor = (item: PlaylistItem): PlaylistKind[] => PLAYLIST_KINDS.filter((k) => holds(k, item));
/** a list's items that match what was typed (case and accents ignored); everything when nothing is typed */
export function matching<T>(list: readonly T[], typed: string, name: (t: T) => string): T[] {
  const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = fold(typed.trim());
  return q ? list.filter((t) => fold(name(t)).includes(q)) : [...list];
}
/** a new order for a playlist's items (drag to reorder); the same items only */
export function reorder(all: readonly Playlist[], id: string, items: readonly PlaylistItem[]): Playlist[] {
  return all.map((p) => (p.id === id && items.length === p.items.length && items.every((i) => p.items.some((x) => same(x, i))) ? { ...p, items: [...items] } : p));
}

/** what was kept, read safely: anything that is not a playlist is dropped */
export function readPlaylists(raw: unknown): Playlist[] {
  if (!Array.isArray(raw)) return [];
  const out: Playlist[] = [];
  for (const v of raw as Array<Record<string, unknown>>) {
    if (!v || typeof v.id !== 'string' || typeof v.name !== 'string' || !cleanName(v.name)) continue;
    const items = (Array.isArray(v.items) ? v.items : []).filter((i): i is PlaylistItem => !!i && KINDS.includes(i.kind) && typeof i.id === 'string');
    const kind = PLAYLIST_KINDS.includes(v.kind as PlaylistKind) ? (v.kind as PlaylistKind) : kindOfItems(items);
    out.push({ id: v.id, name: cleanName(v.name), kind, created: typeof v.created === 'number' ? v.created : 0, items: items.filter((i) => HOLDS[kind].includes(i.kind)),
      ...(typeof v.removedAt === 'number' ? { removedAt: v.removedAt } : {}) });
  }
  return out;
}
/** the playlists to show: not deleted, oldest first (the order they were made) */
export const shown = (all: readonly Playlist[]): Playlist[] => all.filter((p) => p.removedAt == null).sort((a, b) => a.created - b.created);

/** a new playlist; null when the name is empty */
export function make(all: readonly Playlist[], id: string, name: string, now: number, kind: PlaylistKind = 'listen'): Playlist[] | null {
  const n = cleanName(name);
  if (!n || all.some((p) => p.id === id)) return null;
  return [...all, { id, name: n, kind, created: now, items: [] }];
}
/** a new name; unchanged when the name is empty */
export function rename(all: readonly Playlist[], id: string, name: string): Playlist[] {
  const n = cleanName(name);
  return n ? all.map((p) => (p.id === id ? { ...p, name: n } : p)) : [...all];
}
/** add an item, once: adding it again changes nothing; a kind that can't hold it is left as it is */
export function addTo(all: readonly Playlist[], id: string, item: PlaylistItem): Playlist[] {
  return all.map((p) => (p.id === id && holds(p.kind, item) && !p.items.some((i) => same(i, item)) ? { ...p, items: [...p.items, item] } : p));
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
