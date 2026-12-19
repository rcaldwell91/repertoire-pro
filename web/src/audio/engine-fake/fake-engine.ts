import type { FxSound } from '../../core/effects';
import type { AudioEngine, Ensemble, EnsembleOptions, MicBlock, MicResult, MicSet, Sample, SoundReport, Source, Wake } from '../engine';
import type { Env, Store } from '../conductor/conductor';

/* A stand-in engine for the conductor's tests. It makes no sound; it keeps
   a log of everything asked of it, and lets a test decide when a sample
   finishes loading, when a note ends, and what each mic set does. */

type MicOutcome = 'ok' | 'busy' | 'refused' | 'unavailable' | 'held' | 'held-open';

class FakeSource implements Source {
  done = false;
  readonly ended: Promise<void>;
  private resolve!: () => void;
  constructor(private readonly onEnd: (s: FakeSource) => void) {
    this.ended = new Promise((r) => (this.resolve = r));
  }
  stop(): void {
    this.finish();
  }
  finish(): void {
    if (this.done) return;
    this.done = true;
    this.onEnd(this);
    this.resolve();
  }
}

export class FakeEngine implements AudioEngine {
  readonly log: string[] = [];
  wakes = 0;
  /** how the next wakes go, in turn; after that, they work */
  wakePlan: Wake[] = [];
  holdWake = false;
  private readonly heldWakes: Array<() => void> = [];
  releases = 0;
  clock = 0;
  /** what each rung of the mic ladder does, by index */
  micPlan: MicOutcome[] = ['ok', 'ok', 'ok'];
  level = 0.25;
  holdLoads = false;
  holdMic = false;
  /** the most sources ever sounding at once */
  peak = 0;
  private readonly sources = new Set<FakeSource>();
  private mic = false;
  private readonly heldLoads: Array<() => void> = [];
  private readonly heldMic: Array<() => void> = [];
  private readonly interruptCbs = new Set<() => void>();

  async wake(rebuild: boolean): Promise<Wake> {
    this.wakes++;
    this.log.push(rebuild ? 'wake:rebuild' : 'wake');
    if (this.holdWake) await new Promise<void>((r) => this.heldWakes.push(r));
    return this.wakePlan.shift() ?? { ok: true };
  }
  /** let a held wake answer */
  answerWake(): void {
    this.heldWakes.splice(0).forEach((f) => f());
  }
  now(): number {
    return this.clock;
  }
  /** loads fail, as a file that will not decode */
  failLoads = false;
  load(url: string): Promise<Sample> {
    this.log.push('load:' + url);
    if (this.failLoads) return Promise.reject(new Error('could not decode'));
    /* a sound made by the app itself (the count-in beep) is short; a file is 3 s */
    const sample = { url, seconds: url.startsWith('data:') ? 0.08 : 3 };
    if (!this.holdLoads) return Promise.resolve(sample);
    return new Promise((res) => this.heldLoads.push(() => res(sample)));
  }
  /** let every held load finish */
  finishLoads(): void {
    this.heldLoads.splice(0).forEach((f) => f());
  }
  /** where on the clock each play was placed (null: now), in order */
  readonly ats: (number | null)[] = [];
  play(sample: Sample, opts?: { rate?: number; gain?: number; at?: number }): Source {
    this.log.push('play:' + sample.url);
    this.ats.push(opts?.at ?? null);
    const s = new FakeSource((x) => this.sources.delete(x));
    this.sources.add(s);
    this.peak = Math.max(this.peak, this.sources.size);
    /* a beep is over before anything else happens */
    if (sample.seconds < 0.5) s.finish();
    return s;
  }
  /** the last song started: its parts, options and volumes as they are now */
  song: { urls: string[]; opts: EnsembleOptions; gains: number[]; source: FakeSource } | null = null;
  readonly forgotten: string[] = [];
  playTogether(samples: readonly Sample[], opts: EnsembleOptions): Ensemble {
    const urls = samples.map((x) => x.url);
    this.log.push('together:' + urls.join('+') + '@' + opts.from + (opts.loop ? `~${opts.loop.start}-${opts.loop.end}` : ''));
    const s = new FakeSource((x) => this.sources.delete(x));
    this.sources.add(s);
    this.peak = Math.max(this.peak, this.sources.size);
    const song = { urls, opts, gains: [...opts.gains], source: s };
    this.song = song;
    return {
      startedAt: opts.at ?? this.clock,
      ended: s.ended,
      stop: () => s.stop(),
      setGain: (part, gain) => {
        song.gains[part] = gain;
      },
    };
  }
  forget(url: string): void {
    this.forgotten.push(url);
  }
  /** the loudest moment of any song, as measured; -1 dBFS unless a test says */
  loudest = 10 ** (-1 / 20);
  /** each song measured, by its parts */
  readonly measured: string[][] = [];
  songPeak(samples: readonly Sample[]): number {
    this.measured.push(samples.map((x) => x.url));
    return this.loudest;
  }
  /** the notes playing reach their natural end */
  endNotes(): void {
    [...this.sources].forEach((s) => s.finish());
  }
  sounding(): number {
    return this.sources.size;
  }
  async openMic(set: MicSet): Promise<MicResult> {
    this.log.push('openMic:' + set.name);
    if (this.holdMic) await new Promise<void>((r) => this.heldMic.push(r));
    const what = this.micPlan[0] ?? 'ok';
    if (what === 'ok') {
      this.mic = true;
      this.log.push('opened');
      return { ok: true };
    }
    if (what === 'refused') return { ok: false, why: 'refused' };
    if (what === 'unavailable') return { ok: false, why: 'unavailable' };
    if (what === 'held') return { ok: false, why: 'held' };
    if (what === 'held-open') {
      this.mic = true;
      return { ok: true, held: true };
    }
    return { ok: false, why: 'failed' };
  }
  /** let a held mic request answer */
  answerMic(): void {
    this.heldMic.splice(0).forEach((f) => f());
  }
  micOpen(): boolean {
    return this.mic;
  }
  choice: 'phone' | null = null;
  setMicChoice(choice: 'phone' | null): void {
    this.choice = choice;
  }
  micChoice(): 'phone' | null {
    return this.choice;
  }
  crashed = false;
  micCrashed(): boolean {
    return this.crashed;
  }
  closeMic(): void {
    if (this.mic) this.log.push('closeMic');
    this.mic = false;
    this.monitorGain = 0;
  }
  micLevel(): number {
    return this.mic ? this.level : 0;
  }
  release(): void {
    this.releases++;
    this.log.push('release');
    [...this.sources].forEach((s) => s.stop());
    this.mic = false;
    this.monitorGain = 0;
  }
  /** the mic played back, as it is now (0 when the mic is closed) */
  monitorGain = 0;
  latency = 0;
  private readonly micCbs = new Set<(b: MicBlock) => void>();
  onMic(cb: (b: MicBlock) => void): () => void {
    this.micCbs.add(cb);
    return () => {
      this.micCbs.delete(cb);
    };
  }
  /** the mic hears something (whatever the conductor thinks; it must
      hand on only what it is listening for) */
  hear(block: MicBlock): void {
    this.micCbs.forEach((f) => f(block));
  }
  monitor(gain: number): void {
    this.log.push('monitor:' + gain);
    if (this.mic) this.monitorGain = gain;
  }
  /** Free sing's effects: the settings now, and whether Hear yourself goes through them */
  fx: FxSound | null = null;
  monitorFx = false;
  effects(fx: FxSound | null): void {
    this.log.push('effects:' + (fx ? 'on' : 'off'));
    this.fx = fx;
  }
  monitorThrough(on: boolean): void {
    this.log.push('monitorThrough:' + on);
    this.monitorFx = on;
  }
  outputLatency(): number {
    return this.latency;
  }
  inputLatency(): number {
    return 0;
  }
  onInterrupt(cb: () => void): () => void {
    this.interruptCbs.add(cb);
    return () => {
      this.interruptCbs.delete(cb);
    };
  }
  /** the phone takes the sound away */
  interrupt(): void {
    this.interruptCbs.forEach((f) => f());
  }
  private readonly stallCbs = new Set<() => void>();
  onStall(cb: () => void): () => void {
    this.stallCbs.add(cb);
    return () => {
      this.stallCbs.delete(cb);
    };
  }
  /** the clock stands still while sound plays */
  stall(): void {
    this.stallCbs.forEach((f) => f());
  }
  private readonly heldCbs = new Set<(held: boolean) => void>();
  onMicHeld(cb: (held: boolean) => void): () => void {
    this.heldCbs.add(cb);
    return () => {
      this.heldCbs.delete(cb);
    };
  }
  /** another app takes the mic, or gives it back */
  holdMicElsewhere(held: boolean): void {
    this.heldCbs.forEach((f) => f(held));
  }
  async report(): Promise<SoundReport> {
    return { moving: true, state: 'running', mic: this.mic ? { label: 'Fake mic', live: true, muted: false } : null,
      headphones: [], output: null, outLevel: 0, micLevel: this.micLevel() };
  }
}

export class FakeEnv implements Env {
  ms = 0;
  isHidden = false;
  private readonly hiddenCbs = new Set<() => void>();
  private readonly waits: Array<() => void> = [];
  wallMs(): number {
    return this.ms;
  }
  hidden(): boolean {
    return this.isHidden;
  }
  onHidden(cb: () => void): () => void {
    this.hiddenCbs.add(cb);
    return () => {
      this.hiddenCbs.delete(cb);
    };
  }
  /** how long each wait asked for, in seconds */
  readonly waited: number[] = [];
  wait(seconds: number): Promise<void> {
    this.waited.push(seconds);
    return new Promise((r) => this.waits.push(r));
  }
  /** the count-in finishes */
  endWaits(): void {
    this.waits.splice(0).forEach((f) => f());
  }
  hide(): void {
    this.isHidden = true;
    this.hiddenCbs.forEach((f) => f());
  }
  show(): void {
    this.isHidden = false;
  }
}

export class MemoryStore implements Store {
  readonly map = new Map<string, string>();
  get(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }
  set(key: string, value: string): void {
    this.map.set(key, value);
  }
  remove(key: string): void {
    this.map.delete(key);
  }
}
