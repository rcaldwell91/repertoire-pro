import { takeUrl, type StoredTake } from './takes';

/* Saving a take to the phone (Robert, 3 Dec, Part 5): the recording as it
   was kept, named by its song (or its own name) and the day it was sung. */

const EXT: Record<string, string> = {
  'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/webm': 'webm', 'audio/ogg': 'ogg',
  'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3',
};

/** the file name a take is saved as: "Song title 2026-12-03.wav" */
export function fileNameOf(t: Pick<StoredTake, 'songTitle' | 'created'>, type: string): string {
  const day = new Date(t.created).toISOString().slice(0, 10);
  const name = (t.songTitle || 'Take').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Take';
  return `${name} ${day}.${EXT[type.split(';')[0].trim()] ?? 'wav'}`;
}

/** Save a take to the phone; false if its recording couldn't be had. */
export async function downloadTake(t: StoredTake): Promise<boolean> {
  try {
    let blob = t.audio;
    if (!blob) {
      const url = await takeUrl(t);
      if (!url) return false;
      const r = await fetch(url);
      if (!r.ok) return false;
      blob = await r.blob();
    }
    const a = document.createElement('a');
    const href = URL.createObjectURL(blob);
    a.href = href;
    a.download = fileNameOf(t, blob.type);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    return true;
  } catch {
    return false;
  }
}
