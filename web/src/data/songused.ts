import { user } from './auth';

/* When each song was last played or practiced, kept on this phone per account, as songs are (Robert, 14 Dec, Build 16:
   Sing's Recent shows the songs last played or practiced, not the last added). Opening a song to learn or practice it,
   or playing it from a list, counts. Nothing here is sent anywhere. */
const key = () => 'rp.songs.used.' + (user()?.id ?? 'out');

export function songsUsed(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(key()) || '{}') as unknown;
    if (!v || typeof v !== 'object') return {};
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).filter((e): e is [string, number] => typeof e[1] === 'number'));
  } catch {
    return {};
  }
}

/** this song was just played or practiced */
export function markSongUsed(id: string, at = Date.now()): void {
  try {
    localStorage.setItem(key(), JSON.stringify({ ...songsUsed(), [id]: at }));
  } catch {
    /* nothing to keep it in: Recent stays as it was */
  }
}

/** the songs last played or practiced, newest first; a song never played or practiced is not recent */
export function recentSongs<T extends { readonly id: string }>(songs: readonly T[], n: number, used = songsUsed()): T[] {
  return songs.filter((s) => used[s.id] != null).sort((a, b) => used[b.id] - used[a.id]).slice(0, n);
}
