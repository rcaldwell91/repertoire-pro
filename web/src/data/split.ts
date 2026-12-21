import { FIRST_SECONDS, fitsCapsNow, JOB_KEEP_MS, MAX_BYTES, MAX_SECONDS } from '../core/limits';
import type { Problem, SplitPhase } from '../core/song';
import { accessToken, onUser, supabase } from './auth';
import { durationOf } from './media';
import { cancelJob, collect, SplitError, status, upload } from './separator';
import { getSong, listSongs, updateSong, type Song } from './songs';

/* Splitting a song, in the background: it carries on while the singer moves
   around the app. Every step shown is a real one (RULEBOOK 3): the bytes
   sent, then how far into the song the split is final. The first 30
   seconds are collected and saved as soon as they are ready; then the
   whole of both parts, and the 30-second parts are dropped. */

const phases = new Map<string, SplitPhase>();
const running = new Set<string>();
const listeners = new Set<(id: string) => void>();
const POLL_MS = 500;
/* songs the singer stopped (Robert, 11 Dec): every step of a split under way checks it, and ends there */
const halted = new Set<string>();
const sends = new Map<string, AbortController>();

function set(id: string, p: SplitPhase): void {
  phases.set(id, p);
  listeners.forEach((f) => f(id));
}

export function splitPhase(id: string): SplitPhase | null {
  return phases.get(id) ?? null;
}

export function onSplit(fn: (id: string) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

async function fail(id: string, problem: Problem): Promise<void> {
  set(id, { phase: 'problem', problem });
  /* any parts already on the phone stay playable */
  await updateSong(id, { state: 'problem', problem });
}

/** Build 22 (Robert, 21 Dec): a song marked too long or too big is weighed again against today's caps whenever it is
    opened (his 10:16 workout was turned down under the old 10-minute cap and was never offered a way out). If it fits
    now, it is a new song again, with the normal Split this song; if it is truly over, it keeps its mark. */
export async function recheckCaps(id: string): Promise<boolean> {
  const song = await getSong(id);
  if (!song || song.state !== 'problem' || (song.problem !== 'too-long' && song.problem !== 'too-big')) return false;
  if (running.has(id)) return false;
  let fits = fitsCapsNow(song.file.size, song.seconds);
  if (fits == null) {
    const secs = await durationOf(song.file).catch(() => null);
    if (secs != null) await updateSong(id, { seconds: secs });
    fits = fitsCapsNow(song.file.size, secs);
  }
  if (!fits) return false;
  const p = phases.get(id);
  if (p?.phase === 'problem') phases.delete(id);
  await updateSong(id, { state: song.voice30 && song.music30 ? 'first30' : 'new', problem: undefined });
  listeners.forEach((f) => f(id));
  return true;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Split a stored song (or carry on with a split already under way). */
export async function startSplit(id: string, again = false): Promise<void> {
  if (running.has(id)) return;
  running.add(id);
  halted.delete(id);
  set(id, { phase: 'sending', fraction: 0 });             /* shown at once, never a stale message */
  try {
    const song = await getSong(id);
    if (!song || (!again && song.voice && song.music)) {
      set(id, { phase: 'done' });
      return;
    }
    const token = await accessToken();
    if (!token) return await fail(id, 'signed-out');
    /* a job stopped with no signal: the separator is told now, so this person's one turn is free */
    if (song.stoppedJob) await tellStopped(id, song.stoppedJob, token);
    /* a split under way, or one whose first 30 seconds arrived and then stopped (Robert, 10 Dec: "first 30 seconds
       ready" was never resumed): carry on with it while the separator still has it */
    if (song.job && Date.now() - song.job.at < JOB_KEEP_MS && (song.state === 'splitting' || song.state === 'first30')) {
      try {
        return await follow(id, song.job.id);
      } catch (e) {
        /* the job is gone (the separator keeps one under an hour): start again from the beginning; the separator knows
           the same file from the same person and uses no new song for it (Build 13) */
        if (!(e instanceof SplitError) || e.problem !== 'expired') throw e;
      }
    }
    if (song.file.size > MAX_BYTES) return await fail(id, 'too-big');
    const secs = song.seconds ?? (await durationOf(song.file));
    if (secs != null && song.seconds == null) await updateSong(id, { seconds: secs });
    if (secs != null && secs > MAX_SECONDS + 0.5) return await fail(id, 'too-long');
    set(id, { phase: 'sending', fraction: 0 });
    const send = new AbortController();
    sends.set(id, send);
    const job = await upload(song.file, token, (f) => set(id, { phase: 'sending', fraction: f }), send.signal).finally(() => sends.delete(id));
    /* stopped just as the send finished: the new job is ended at once */
    if (halted.has(id)) return void (await tellStopped(id, job, token));
    await updateSong(id, { job: { id: job, at: Date.now() }, state: 'splitting', problem: undefined });
    /* counted for the owner's overview (Build 6): who and when, and the song's length; nothing else */
    void supabase.from('split_log').insert({ seconds: secs ?? null }).then(() => undefined, () => undefined);
    await follow(id, job);
  } catch (e) {
    if (halted.has(id)) return;                        /* stopped: it says so already */
    await fail(id, e instanceof SplitError ? e.problem : 'failed');
  } finally {
    running.delete(id);
  }
}

/** Split a song again (Build 22, Robert 21 Dec: from the list's Options). The parts already on the phone keep playing
    until the new ones arrive; the separator counts no new song for the same file (services/separator). */
export async function splitAgain(id: string): Promise<void> {
  await updateSong(id, { state: 'new', problem: undefined, job: undefined });
  await startSplit(id, true);
}

/** Tell the separator a stopped job is over; with no signal, kept on the song and told later. */
async function tellStopped(id: string, job: string, token: string): Promise<void> {
  const told = await cancelJob(job, token);
  await updateSong(id, { stoppedJob: told ? undefined : job });
}

/** Stop a split partway (Robert, 11 Dec): the job is ended on the separator, the song is kept with anything already
    on the phone, and it is split again only when the singer chooses: the same file again uses no new song while its
    whole voice and music never reached the phone (this month or last: services/separator). */
export async function stopSplit(id: string): Promise<void> {
  if (halted.has(id) && !running.has(id)) return;
  halted.add(id);
  sends.get(id)?.abort();
  set(id, { phase: 'problem', problem: 'stopped' });
  const song = await getSong(id);
  const job = song?.job?.id;
  await updateSong(id, { state: 'problem', problem: 'stopped', job: undefined, ...(job ? { stoppedJob: job } : {}) });
  const token = await accessToken();
  if (job && token) await tellStopped(id, job, token);
}

async function follow(id: string, job: string): Promise<void> {
  const start = await getSong(id);
  let have30 = !!start?.voice30;
  let knowLength = start?.seconds != null;
  for (;;) {
    if (halted.has(id)) return;
    const token = await accessToken();
    if (!token) return fail(id, 'signed-out');
    const s = await status(job, token);
    if (halted.has(id)) return;
    if (s.stage === 'failed' || s.stage === 'cancelled') {
      return fail(id, s.error === 'could not split this file' ? 'not-audio' : 'failed');
    }
    if (!knowLength && s.seconds) {
      await updateSong(id, { seconds: s.seconds });           /* the server decoded it: its length is exact */
      knowLength = true;
    }
    if (s.stage === 'waiting' || s.stage === 'reading') set(id, { phase: 'waiting' });
    if (s.stage === 'separating') set(id, { phase: 'splitting', readyS: s.ready_s, totalS: s.seconds ?? 0 });
    if (s.stage === 'saving') set(id, { phase: 'saving' });
    if (!have30 && s.first30_ready && (s.seconds ?? 0) > FIRST_SECONDS) {
      const [voice30, music30] = [await collect(job, 'voice30', token), await collect(job, 'music30', token)];
      /* stopped while they came: kept, as stopped */
      await updateSong(id, halted.has(id) ? { voice30, music30 } : { voice30, music30, state: 'first30' });
      if (halted.has(id)) return;
      have30 = true;
    }
    if (s.stage === 'done') {
      set(id, { phase: 'saving' });
      const voice = await collect(job, 'voice', token);
      const music = await collect(job, 'music', token);
      /* the whole song arrived as Stop was tapped: it is kept, ready (nothing is thrown away) */
      halted.delete(id);
      await updateSong(id, { voice, music, voice30: undefined, music30: undefined, state: 'ready', problem: undefined, job: undefined });
      set(id, { phase: 'done' });
      return;
    }
    await wait(POLL_MS);
  }
}

/** At start, and whenever someone signs in: carry on with any split that
    was under way, and retry ones that stopped for want of a sign-in. */
export async function resumeSplits(): Promise<void> {
  let songs: Song[] = [];
  try {
    songs = await listSongs();
  } catch {
    return;
  }
  for (const s of songs) {
    /* a stop sent with no signal: told now (never carried on: stopped means stopped) */
    if (s.stoppedJob) {
      const token = await accessToken();
      if (token) void tellStopped(s.id, s.stoppedJob, token);
    }
    if (s.voice && s.music) continue;
    /* any half-split song carries on by itself when the app opens (Robert, 10 Dec) */
    if (s.state === 'splitting' || s.state === 'first30' || s.problem === 'signed-out') void startSplit(s.id);
  }
}

export function watchSignIns(): void {
  onUser((u) => {
    if (u) void resumeSplits();
  });
}
