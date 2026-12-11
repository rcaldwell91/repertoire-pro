import { copy, fill } from './copy';
import { clock } from './time';

/* Learn a song, as data: where a song's split has got to, what the song
   screen says about it, which parts can play, and the small sums behind the
   controls. No browser, no sound: tested in song.test.ts. */

export type Problem = 'signed-out' | 'offline' | 'too-big' | 'too-long' | 'not-audio' | 'busy' | 'one-at-a-time' | 'today' | 'failed' | 'expired' | 'stopped';

export type SplitPhase =
  | { phase: 'sending'; fraction: number }
  | { phase: 'waiting' }
  | { phase: 'splitting'; readyS: number; totalS: number }
  | { phase: 'saving' }
  | { phase: 'done' }
  | { phase: 'problem'; problem: Problem };

export type SongState = 'new' | 'splitting' | 'first30' | 'ready' | 'problem';

/** what a stored song has on the phone */
export interface SongHas {
  readonly state: SongState;
  readonly full: boolean;
  readonly first30: boolean;
  readonly problem?: Problem;
}

export type Action = 'sign-in' | 'try-again' | 'split' | 'finish' | null;

export interface Line {
  readonly text: string;
  readonly action: Action;
}

const PROBLEM_TEXT: Record<Problem, string> = {
  'signed-out': copy.song.signIn,
  offline: copy.song.offline,
  'too-big': copy.song.tooBig,
  'too-long': copy.song.tooLong,
  'not-audio': copy.song.notAudio,
  busy: copy.song.busy,
  'one-at-a-time': copy.song.busy,
  today: copy.song.today,
  failed: copy.song.failed,
  expired: copy.song.expired,
  stopped: copy.song.stopped,
};

/** Problems the person can do something about by trying again. A file that
    is too big, too long or not a song needs a different file. The day's
    split limit (Big build 7) too: the song is kept, and tomorrow Try again
    splits it (without it, a song refused once was never offered again). */
const RETRY: ReadonlySet<Problem> = new Set(['offline', 'busy', 'one-at-a-time', 'failed', 'expired', 'today']);

/** The one line under the title: what is happening, and what to do. */
export function songLine(has: SongHas, split: SplitPhase | null): Line {
  const p = split?.phase === 'problem' ? split.problem : has.state === 'problem' ? has.problem : undefined;
  if (p && !(split && split.phase !== 'problem')) {
    /* stopped by the singer (Robert, 11 Dec): kept, and split again when they choose */
    return { text: PROBLEM_TEXT[p], action: p === 'signed-out' ? 'sign-in' : p === 'stopped' ? 'split' : RETRY.has(p) ? 'try-again' : null };
  }
  if (split) {
    switch (split.phase) {
      case 'sending':
        return { text: fill(copy.song.sending, { n: Math.floor(split.fraction * 100) }), action: null };
      case 'waiting':
        return { text: copy.song.waiting, action: null };
      case 'splitting':
        return { text: fill(copy.song.splitting, { at: clock(split.readyS), of: clock(split.totalS) }), action: null };
      case 'saving':
        return { text: copy.song.saving, action: null };
      default:
        break;
    }
  }
  /* ready: nothing to say, Start says it (Robert, 23 Nov: drop "Ready. Tap
     Start." once the song is ready; the line then shows the singer's line
     being read, if it still is) */
  if (has.full) return { text: '', action: null };
  /* half split and nothing running: always a way to finish it (Robert, 10 Dec) */
  if (has.first30) return { text: copy.song.first30, action: 'finish' };
  if (has.state === 'new') return { text: copy.songs.needsSplit, action: 'split' };
  if (has.state === 'splitting') return { text: copy.song.waiting, action: null };
  return { text: copy.song.failed, action: 'try-again' };
}

/** What the list says under each song. */
export function listLine(has: SongHas, split: SplitPhase | null): string {
  if (has.full) return copy.songs.ready;
  if (split && split.phase !== 'problem' && split.phase !== 'done') return copy.songs.splitting;
  if (!split && has.state === 'splitting') return copy.songs.splitting;
  if (has.first30) return copy.songs.first30;
  return copy.songs.needsSplit;
}

/** where the Voice and Music sliders stop (Robert, 17 Nov: "the song is
    still too quiet"; let them past 100, as the old app's Hear me went to 200) */
export const SONG_TOP = 200;

/** Slider to volume: by ear, not by number, up to 100, the song's own
    level; past it, 200 is twice that (as the old app's Hear me was). The
    way out holds the peaks, so twice is louder, not clipped: measured, the
    song at 200 comes out about 1 dB louder than at 100, which is most of
    what any setting can add (4 times adds 0.4 dB more, squashed). */
export function gainOf(slider: number): number {
  const v = Math.min(SONG_TOP, Math.max(0, slider)) / 100;
  return v <= 1 ? v * v : v;
}

/** "Repeat this part": the ten seconds just heard, ending where you are. */
export function repeatPart(at: number, total: number): { start: number; end: number } {
  const end = Math.min(total, Math.max(at, Math.min(10, total)));
  return { start: Math.max(0, end - 10), end };
}

/** A song title from a file name: no extension, underscores as spaces. */
export function titleFrom(fileName: string): string {
  const t = fileName.replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t || fileName;
}

/** The count-in's beat, in seconds: the song's own tempo when it is known
    (and believable), else one a second, as the old app did. */
/** the count-in: 3, 2, 1 */
export const COUNT_BEATS = 3;

export function countBeat(bpm: number | undefined): number {
  return bpm && Number.isFinite(bpm) && bpm >= 40 && bpm <= 240 ? 60 / bpm : 1;
}

/** "Hear yourself" at 100: six times the mic (about +15.6 dB), because a
    raw mic with no auto gain is quiet (Robert, 22 Oct: four times; 23 Oct:
    a little too loud, three; then, with the songs made louder by the old
    app's v9.8 stage, enough to stay about 3 dB over the music at 100:
    measured, six). The engine rounds off anything that would clip. */
export const MONITOR_MAX = 6;
/** the Hear yourself slider, the first time (Robert, 22 Oct) */
export const MONITOR_DEFAULT = 70;

/** The Hear yourself slider (0-100) to how loud your voice comes back, by
    ear like the others: 0 is silent, 100 is MONITOR_MAX. */
export function monitorOf(slider: number): number {
  return MONITOR_MAX * gainOf(Math.min(100, slider));
}

/** where a song's loudest moment is put: -1 dBFS (Robert, 22 Oct) */
export const SONG_PEAK = 10 ** (-1 / 20);
/** the most a song is ever lifted (+24 dB), so a near-silent file is not blown up */
export const MAX_LIFT = 10 ** (24 / 20);

/** The gain that brings a song's loudest moment (voice and music together)
    up to -1 dBFS. The same for voice and music, so they still add up to
    the song. Never below 1: a song already at full volume is left as it
    is, and the limiter holds its peaks (measured 22 Oct: the test song's
    parts together peak at +0.4 dB, and turning it down made it 2.4 dB
    quieter than before). 1 if the song is silent or its peak unknown. */
export function songLevel(peak: number): number {
  if (!Number.isFinite(peak) || peak <= 0) return 1;
  return Math.min(MAX_LIFT, Math.max(1, SONG_PEAK / peak));
}

/** What the song screen says about the mic, if anything: the song plays
    on whatever the mic does (RULEBOOK 3: "Carry on without it"). */
export function micLine(mic: 'closed' | 'opening' | 'open' | 'refused' | 'unavailable' | 'failed' | 'held', blockedBrowser = false): string | null {
  /* a browser that never gives the mic: say it is the browser, not the phone */
  if (blockedBrowser && mic !== 'closed' && mic !== 'opening' && mic !== 'open') return copy.song.micBrowser;
  if (mic === 'refused') return copy.song.micRefused;
  if (mic === 'held') return copy.song.micHeld + ' ' + copy.song.tryStart;
  if (mic === 'unavailable') return copy.song.micMissing;
  if (mic === 'failed') return copy.song.micFailed;
  return null;
}
