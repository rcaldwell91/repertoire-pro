/* The timed hiss (next.html 9110-9135; Robert, 1 Oct): it times itself
   from the first sound, and after a second of quiet the clock stops where
   you did and the result stays. Nothing starts after it. */

/** louder than this is a sound: about -40 dB */
export const LOUD_RMS = 0.01;
/** this long quiet after a sound, and it is over */
export const QUIET_END = 1;
/* Build 13 (Robert, 10 Dec: the breath hiss kept counting while the mic heard background noise). The clock never
   counts the room: */
/** a sound counts only when it is this many times the room's own level, heard during the count-in (about +10 dB) */
export const ROOM_MARGIN = 3;
/** and once it is going, the sound has ended when it falls under this share of its own level (about -10 dB) */
export const DROP = 0.3;

export class SoundClock {
  private heardAt: number | null = null;
  private lastLoud = 0;
  private end: number | null = null;
  private roomHeard: number[] = [];
  private level = 0;

  /** the room's own level, heard before the sound starts (the count-in): its middle value, so a beep doesn't count */
  hearRoom(rms: number): void {
    if (this.heardAt === null && Number.isFinite(rms)) this.roomHeard.push(rms);
  }
  room(): number {
    if (!this.roomHeard.length) return 0;
    const v = [...this.roomHeard].sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  }

  /** how loud the mic is (0 to 1) at time t, in seconds */
  feed(t: number, rms: number): void {
    if (this.end !== null) return;
    const over = Math.max(LOUD_RMS, this.room() * ROOM_MARGIN);
    const loud = rms > over && (this.heardAt === null || rms > this.level * DROP);
    if (loud) {
      if (this.heardAt === null) {
        this.heardAt = t;
        this.level = rms;
      }
      this.lastLoud = t;
      this.level = this.level * 0.95 + rms * 0.05;
    } else if (this.heardAt !== null && t - this.lastLoud >= QUIET_END) {
      this.end = this.lastLoud;
    }
    this.now = t;
  }

  private now = 0;

  state(): { heard: boolean; held: number; done: boolean } {
    if (this.heardAt === null) return { heard: false, held: 0, done: false };
    const to = this.end ?? this.now;
    return { heard: true, held: Math.max(0, to - this.heardAt), done: this.end !== null };
  }
}

/* Breath counts (Robert, 4 Nov): in, pause and out each last `from`
   seconds in the first round, one more each round up to `to`, then stay
   there until Done. Where the clock is: the round (from 1), its count,
   the phase (0 in, 1 pause, 2 out) and the seconds left in it. */
export function cycleAt(elapsed: number, from: number, to: number): { round: number; count: number; phase: 0 | 1 | 2; left: number } {
  let t = Math.max(0, elapsed), round = 1, count = from;
  while (t >= 3 * count) {
    t -= 3 * count;
    round++;
    count = Math.min(to, from + round - 1);
  }
  const phase = Math.min(2, Math.floor(t / count)) as 0 | 1 | 2;
  return { round, count, phase, left: count * (phase + 1) - t };
}
