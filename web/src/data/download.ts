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

/* Build 13 (Robert, 9 Dec): when a plan ends, the singer is offered a download of their data. One file of their
   records (scores, weekly ratings, check-ins, programs), then each saved take, one by one. A song itself and its
   split parts are never in it (they are never downloadable). */

function saveFile(blob: Blob, name: string): void {
  const a = document.createElement('a');
  const href = URL.createObjectURL(blob);
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
}

/** the singer's own records as one file; false when they aren't signed in or nothing could be read */
export async function downloadMyRecords(): Promise<boolean> {
  try {
    const { supabase } = await import('./auth');
    const { data: s } = await supabase.auth.getSession();
    const me = s.session?.user?.id;
    if (!me) return false;
    const { keptResults } = await import('./results');
    const read = async (table: string) => {
      const { data, error } = await supabase.from(table).select('*').eq('student_id', me).limit(10000);
      return error ? [] : data ?? [];
    };
    const [results, ratings, checkins, programs] = await Promise.all([read('results'), read('weekly_ratings'), read('checkins'), read('program_runs')]);
    const phoneOnly = keptResults().filter((k) => k.by === me && !k.online);
    const day = new Date().toISOString().slice(0, 10);
    const file = { made: new Date().toISOString(), scores: results, scoresOnThisPhone: phoneOnly, weeklyRatings: ratings, checkins, programs };
    saveFile(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }), `Repertoire records ${day}.json`);
    return true;
  } catch {
    return false;
  }
}

/** every saved take, one file each; says how many were saved and how many couldn't be */
export async function downloadAllTakes(onEach?: (done: number, of: number) => void, stop?: AbortSignal): Promise<{ saved: number; failed: number }> {
  const { takesOfKind } = await import('./takes');
  const all = [...(await takesOfKind('learn')), ...(await takesOfKind('free')), ...(await takesOfKind('train'))];
  let saved = 0;
  let failed = 0;
  for (const t of all) {
    /* Stop at any moment (Build 13): those already saved stay saved */
    if (stop?.aborted) break;
    if (await downloadTake(t)) saved++;
    else failed++;
    onEach?.(saved + failed, all.length);
    await new Promise((r) => setTimeout(r, 400));
  }
  return { saved, failed };
}
