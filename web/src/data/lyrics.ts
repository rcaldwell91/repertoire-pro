/* The singer's own lyrics for a song (Robert, 3 Dec, Part 8): typed or
   pasted by them, kept on this phone with the song, and marked as theirs.
   Lyrics are never fetched from the internet. */

export interface Lyrics {
  readonly text: string;
  /** who supplied them: always the singer */
  readonly by: 'singer';
  readonly at: string;
}

const key = (songId: string) => 'rp.lyrics.' + songId;

export function keptLyrics(songId: string): Lyrics | null {
  try {
    const v = JSON.parse(localStorage.getItem(key(songId)) || 'null');
    return v && typeof v.text === 'string' ? v : null;
  } catch {
    return null;
  }
}

/** saved at once, as typed (standard 11) */
export function keepLyrics(songId: string, text: string): void {
  try {
    if (!text.trim()) localStorage.removeItem(key(songId));
    else localStorage.setItem(key(songId), JSON.stringify({ text, by: 'singer', at: new Date().toISOString() } satisfies Lyrics));
  } catch {
    /* nothing to keep it in */
  }
}
