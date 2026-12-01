/* Free sing (Robert, 1 Dec: "sing anything, freely, and see whether
   they're on the note"). The old app's Pitch Tracker, on the new app's one
   note map. Two things here, both pure:

   1. The readout: the note being sung, by name, and how close it is: on
      the note, a bit high or a bit low. The name is the newest reading's
      nearest note, so it keeps up with the voice. How close is the average
      of the last READ_S seconds, and only while that stretch is held on
      the one note (within half a step of it); on a slide there is a name
      and no closeness, as there is nothing to be close to yet.
      ON_WITHIN is measured, not chosen: on the two professional vocal
      tracks (All of Me, Ride), the app's own line on held notes, averaged
      over 0.3 s, sits within 20 cents of the nearest note 88% and 95% of
      the time (tests/lab-free.mjs). The words are Train's own (copy.train
      readOn, readHigh, readLow), as Long soft notes already uses them.

   2. The view: Learn a song's and Train's map (ROW_PX a half step, never
      zooming), sliding to follow the voice, as there is no song to look
      ahead in. It stays put while the notes sung in the last LOOK_BACK
      seconds sit inside it, EDGE clear of top and bottom; when they don't,
      it glides (GLIDE_S, eased) to put them in the middle. Singing over a
      saved take, the take's next LOOK seconds count too, so what is about
      to come is already in view. The first note sung moves it at once,
      so any voice, low or high, is in view from its first note: there is
      no range to set first. */

/** half steps: "On the note" within this of the nearest note (20 cents) */
export const ON_WITHIN = 0.2;
/** seconds averaged for how close */
export const READ_S = 0.3;
/** a reading older than this is no longer "now": the readout clears */
export const STALE_S = 0.25;

export type Close = 'on' | 'high' | 'low';

export interface Readout {
  /** the nearest note, a whole note number */
  readonly note: number;
  /** how far the held note is from it, in half steps (+ high, - low); null while moving */
  readonly d: number | null;
}

/** what to show at time `now`, from your line (times and notes); null when nothing is being sung */
export function readout(t: ArrayLike<number>, m: ArrayLike<number>, now: number): Readout | null {
  let i = t.length - 1;
  while (i >= 0 && !Number.isFinite(m[i])) {
    if (now - t[i] > STALE_S) return null;
    i--;
  }
  if (i < 0 || now - t[i] > STALE_S) return null;
  const note = Math.round(m[i]);
  let sum = 0, n = 0, held = true;
  for (let k = i; k >= 0 && t[i] - t[k] < READ_S - 1e-6; k--) {
    if (!Number.isFinite(m[k]) || Math.abs(m[k] - note) >= 0.5) {
      held = false;
      break;
    }
    sum += m[k];
    n++;
  }
  /* a held stretch is the whole READ_S: fewer points than that is a note just begun */
  const full = n > 0 && t[i] - t[i - n + 1] >= READ_S - 0.06;
  return { note, d: held && full ? sum / n - note : null };
}

export function closeness(d: number | null): Close | null {
  if (d == null) return null;
  return Math.abs(d) <= ON_WITHIN ? 'on' : d > 0 ? 'high' : 'low';
}

/** seconds of your line kept in view */
export const LOOK_BACK = 1;
/** seconds of a saved take, ahead, kept in view as well */
export const LOOK = 2;
/** seconds a slide of the view takes */
export const GLIDE_S = 0.3;
/** half steps kept clear above and below, where there is room */
export const EDGE = 1;

/** The view's middle, following the voice. Call `at` once a frame. */
export class Follow {
  private mid: number;
  private glide: { a: number; b: number; from: number; to: number } | null = null;
  private placed = false;
  /** how many times it has moved (for the checks) */
  moves = 0;

  constructor(start = 60) {
    this.mid = start;
  }

  /** where the view's middle is at time `t`, `span` half steps tall, keeping
      `lo` to `hi` in view (NaN when nothing is sung or coming) */
  at(t: number, span: number, lo: number, hi: number): number {
    let now = this.mid;
    if (this.glide) {
      const g = this.glide;
      if (t >= g.b) {
        this.mid = g.to;
        this.glide = null;
        now = g.to;
      } else {
        const x = Math.max(0, (t - g.a) / (g.b - g.a));
        now = g.from + (g.to - g.from) * x * x * (3 - 2 * x);
      }
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return now;
    const target = this.glide ? this.glide.to : this.mid;
    const e = Math.max(0, Math.min(EDGE, (span - (hi - lo)) / 2));
    const okLo = hi + e - span / 2, okHi = lo - e + span / 2;
    const first = !this.placed;
    this.placed = true;
    if (okLo <= okHi && target >= okLo - 1e-6 && target <= okHi + 1e-6) return now;
    /* the notes in the middle (inView has already kept no more than fits) */
    const to = (lo + hi) / 2;
    if (first) {
      /* the first note sung: straight there */
      this.mid = to;
      this.glide = null;
      this.moves++;
      return to;
    }
    this.glide = { a: t, b: t + GLIDE_S, from: now, to };
    this.moves++;
    return now;
  }

  /** the next session starts where this one left off, and waits for its first note again */
  restart(): void {
    if (this.glide) this.mid = this.glide.to;
    this.glide = null;
    this.placed = false;
  }
}

/** the notes to keep in view at time `now`: your last LOOK_BACK seconds, and a
    saved take's next LOOK seconds; as much as fits in `span`, newest first */
export function inView(now: number, span: number, youT: ArrayLike<number>, youM: ArrayLike<number>,
  aheadT?: ArrayLike<number>, aheadM?: ArrayLike<number>): [number, number] {
  let lo = Infinity, hi = -Infinity;
  const take = (m: number): boolean => {
    if (!Number.isFinite(m)) return true;
    const a = Math.min(lo, m), b = Math.max(hi, m);
    if (b - a > span - 2 * 0.5 && lo <= hi) return false;
    lo = a;
    hi = b;
    return true;
  };
  for (let i = youT.length - 1; i >= 0 && now - youT[i] <= LOOK_BACK; i--) {
    if (youT[i] > now + 0.05) continue;
    if (!take(youM[i])) break;
  }
  if (aheadT && aheadM) {
    for (let i = 0; i < aheadT.length; i++) {
      if (aheadT[i] < now || aheadT[i] > now + LOOK) continue;
      if (!take(aheadM[i])) break;
    }
  }
  return lo <= hi ? [lo, hi] : [NaN, NaN];
}

/** the takes kept from Free sing are kept under this, beside the songs' */
export const FREE_KEY = 'free';

/** a take's name the singer starts from: "Free sing, 1 Dec, 14:05" */
export function freeName(at: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = String(at.getHours()).padStart(2, '0'), mm = String(at.getMinutes()).padStart(2, '0');
  return `Free sing, ${at.getDate()} ${months[at.getMonth()]}, ${hh}:${mm}`;
}

/** a name as kept: trimmed, one line, at most 80 characters; the default if left empty */
export function cleanName(name: string, fallback: string): string {
  const s = name.replace(/\s+/g, ' ').trim().slice(0, 80);
  return s || fallback;
}
