import type { AudioEngine, Ensemble, EnsembleOptions, MicBlock, MicResult, MicSet, Sample, SoundReport, Source, Wake } from '../engine';
import { roomImpulse, type FxSound } from '../../core/effects';

/* Free sing's effects (core/effects: the old app's chain, next.html 16323):
   the Compressor (taken out of the way altogether when off, so it holds
   nothing back then), EQ in three bands, then the voice as it is beside an
   Echo (a delay feeding back on itself) and a Reverb (the sound of a room).
   One chain for Hear yourself, into the ceiling as Hear yourself always
   goes; one for takes played back, into the way out every sound takes. */
interface FxChain {
  readonly ctx: AudioContext;
  readonly input: GainNode;
  readonly comp: DynamicsCompressorNode;
  readonly low: BiquadFilterNode;
  readonly mid: BiquadFilterNode;
  readonly high: BiquadFilterNode;
  readonly delay: DelayNode;
  readonly fb: GainNode;
  readonly echoWet: GainNode;
  readonly conv: ConvolverNode;
  readonly verbWet: GainNode;
  readonly out: GainNode;
  room: string;
  compOn: boolean | null;
}

/* The browser's sound and microphone, behind the engine interface. Only the
   conductor holds it. A native engine replaces this file later; nothing
   else changes (RULEBOOK 1). */

/** A mic mode as the browser takes it. The raw mode requires its values
    (RULEBOOK 4, Sound, Android 11); the others only ask. The phone's own
    mode asks for nothing but a microphone. */
export function toConstraints(set: MicSet): MediaTrackConstraints | true {
  const c: MediaTrackConstraints = {};
  const v = (x: boolean) => (set.exact ? { exact: x } : { ideal: x });
  if (set.echoCancellation !== undefined) c.echoCancellation = v(set.echoCancellation);
  if (set.noiseSuppression !== undefined) c.noiseSuppression = v(set.noiseSuppression);
  if (set.autoGainControl !== undefined) c.autoGainControl = v(set.autoGainControl);
  if (set.lowestLatency) (c as MediaTrackConstraints & { latency?: unknown }).latency = { ideal: 0 };
  return Object.keys(c).length ? c : true;
}

/** Errors that are the person's answer, or that no other set can change. */
function finalAnswer(err: unknown): MicResult | null {
  const name = (err as { name?: string } | null)?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return { ok: false, why: 'refused' };
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return { ok: false, why: 'unavailable' };
  /* the phone could not start it: almost always another app has it */
  if (name === 'NotReadableError' || name === 'TrackStartError') return { ok: false, why: 'held' };
  return null;
}

/** Seconds from sending a sound to hearing it, as the phone reports it.
    A reading of half a second or more is not believable (the old app,
    rpEarLag), and is taken as none. */
export function heardDelay(output: number, base: number): number {
  const d = (Number.isFinite(output) ? output : 0) + (Number.isFinite(base) ? base : 0);
  return d > 0 && d < 0.5 ? d : 0;
}

/* RULEBOOK 4, Sound, Android 2: every sound promise races a timeout. On
   Android they can hang forever. */
export const LATE = Symbol('late');
export function race<T>(p: Promise<T>, ms: number): Promise<T | typeof LATE> {
  return new Promise((ok, bad) => {
    const t = setTimeout(() => ok(LATE), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        ok(v);
      },
      (e) => {
        clearTimeout(t);
        bad(e);
      },
    );
  });
}
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** where a sound starts in its file, as heard: the first sample at 10% of its loudest in its first half second (the
    usual onset line, a tenth of the peak; the count-in check measures what is heard the same way) (Build 20) */
const leadIns = new WeakMap<AudioBuffer, number>();
function leadIn(buf: AudioBuffer): number {
  const kept = leadIns.get(buf);
  if (kept != null) return kept;
  const x = buf.getChannelData(0);
  const n = Math.min(x.length, Math.round(buf.sampleRate * 0.5));
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(x[i]));
  let at = 0;
  if (peak > 0) for (let i = 0; i < n; i++) if (Math.abs(x[i]) >= peak * 0.1) { at = i / buf.sampleRate; break; }
  leadIns.set(buf, at);
  return at;
}

/** How long each thing may take before it counts as hung, in ms. */
export const LIMITS = {
  resume: 1500,
  /** the clock must move within this, after resume (Android 3) */
  clock: 1500,
  /** a clock standing still this long while sound plays is a stall (Android 5) */
  stall: 1500,
  close: 1500,
  decode: 30000,
  module: 3000,
  /** the mic, when it is already allowed; and when the phone may be asking */
  micAllowed: 8000,
  micAsking: 60000,
};

/** The old app's v9.8 loudness stage, as it was (next.html 991-1014;
    Robert, 23 Oct): everything in at 0.9, a compressor lifts the body of
    the sound, 1.4 raises it all, a limiter holds the peaks. Measured on his
    song: -9.7 LUFS before, -6.8 after (tests/loudness, song-loudness). */
export const LOUD = {
  in: 0.9,
  body: { threshold: -12, knee: 6, ratio: 3, attack: 0.004, release: 0.22 },
  raise: 1.4,
  limit: { threshold: -3, knee: 0, ratio: 20, attack: 0.001, release: 0.06 },
};

/** The ceiling after it: the sound as it is up to the knee, then rounded
    off short of the top, so no peak reaches -1 dBFS (0.891), between the
    samples too: the curve runs at twice the rate (Robert, 23 Oct). That
    adds 2.7 ms (measured), which is all Hear yourself goes through.

    Robert, 17 Nov: peaks stay under -1 dB, between the samples, on every
    song at every slider, every run. Coming back down from twice the rate
    lets a rounded-off peak ring past the top by up to 2.1 dB, so the top
    sits low enough for that: at 0.8 a song and your voice back at the top
    reached -0.6 dB (tests/ceiling-lab, offline; -0.4 in a live run on 16
    Nov); at 0.66, -1.5 at worst, on three songs, sliders from half to
    200, your voice lined up with the song sixteen ways, at the phone's
    own rate (44.1 kHz; at 0.7 it reached -1.2, and -1.28 live). The song
    alone comes out 0.2 dB quieter. */
export const CEILING = { knee: 0.55, top: 0.66, oversample: '2x' as OverSampleType };

/** How long the way out holds the sound back, measured: each compressor
    looks 6 ms ahead, and the ceiling adds 2.7 ms. Part of when a sound is
    heard, so the song's place and a take's place allow for it. */
export const STAGE_DELAY = 0.0147;
export function safety(u: number): number {
  const a = Math.abs(u);
  const { knee, top } = CEILING;
  return a <= knee ? u : Math.sign(u) * (knee + (top - knee) * Math.tanh((a - knee) / (top - knee)));
}
/* its input is the sound at half, so twice full scale fits */
const SAFETY_CURVE: Float32Array<ArrayBuffer> = (() => {
  const n = 8193;
  const c = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) c[i] = safety(2 * ((i / (n - 1)) * 2 - 1));
  return c;
})();

/** how a piano note is let go at its length: a fade with this time
    constant (s), 40 dB down in 0.18 s and 60 dB in 0.28 s, a key let go
    with its damper falling on the string. Every note, short ones too
    (Robert, 23 Nov: "never a hard cut"; the 20 Nov quicker fade for short
    notes, 60 dB in 0.08 s, chopped them off mid-sound) */
export const NOTE_FADE = 0.04;

/** "Hear yourself" is lifted at most this much (the slider stops at MONITOR_MAX) */
export const MONITOR_ROOM = 8;

/** the old app's second try: a rebuilt sound that will not start gets one
    more, on the same tap, after this long (Robert, 22 Oct) */
export const SECOND_TRY_MS = 600;

/** a clock that keeps less than this share of real time is stalled */
export const STALL_PACE = 0.3;

/* what is kept on the phone about the mic (the old app's rep_micdev and
   rep_micpending): the hand choice, its device, a device being opened now,
   and devices that took the phone down */
const CHOICE_KEY = 'rp.mic.choice';
const DEVICE_KEY = 'rp.mic.device';
const PENDING_KEY = 'rp.mic.pending';
const BAD_KEY = 'rp.mic.bad';
function read(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function keep(k: string, v: string): void {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* nothing to keep it in */
  }
}
function drop(k: string): void {
  try {
    localStorage.removeItem(k);
  } catch {
    /* nothing kept */
  }
}

/** after the old sound has closed, a moment for the phone before the new
    one (the old app's 800 ms; RULEBOOK 4, Sound, Android 12) */
export const REBUILD_SETTLE_MS = 800;

/** a moment after the mic is given back, before it is wired again (the old app's 120 ms) */
export const REWIRE_MS = 120;

/** a beat before asking again for a mic another app had (the old app's 400 ms) */
export const HELD_RETRY_MS = 400;

/** names that mean the phone's own microphone */
const BUILT_IN = /built-?in|internal|phone|bottom|speaker|handset|microphone array/i;

/** names that mean headphones, in the phone's list of devices */
const HEADPHONES = /headset|headphone|earphone|earbud|buds|airpods|bluetooth|usb|wired/i;

/* The mic tap: runs on the sound thread, hands over the mic's samples in
   blocks of 1024, each stamped with the engine time of its last sample. */
const TAP = `
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(1024); this.n = 0; }
  process(inputs) {
    const ch = inputs[0];
    if (ch && ch.length) {
      const a = ch[0], b = ch[1];
      for (let i = 0; i < a.length; i++) {
        this.buf[this.n++] = b ? (a[i] + b[i]) / 2 : a[i];
        if (this.n === 1024) {
          this.port.postMessage({ s: this.buf, end: currentTime + i / sampleRate }, [this.buf.buffer]);
          this.buf = new Float32Array(1024);
          this.n = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('rp-mic-tap', Tap);
`;

export class WebEngine implements AudioEngine {
  private ctx: AudioContext | null = null;
  private readonly sources = new Set<AudioBufferSourceNode>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private stream: MediaStream | null = null;
  /** the context the mic's nodes belong to */
  private attached: AudioContext | null = null;
  private micNode: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private readonly frame = new Float32Array(2048);
  private readonly interruptCbs = new Set<() => void>();
  private readonly stallCbs = new Set<() => void>();
  private readonly heldCbs = new Set<(held: boolean) => void>();
  private tapReady: { ctx: AudioContext; ready: Promise<boolean> } | null = null;
  private tap: AudioWorkletNode | null = null;
  private monitorGain: GainNode | null = null;
  private monitorLevel = 0;
  /** the last stage on the way out (the safety), for Hear yourself to join
      after the limiter, which would add its delay */
  private last: AudioNode | null = null;
  private fxSet: FxSound | null = null;
  private fxMon: FxChain | null = null;
  private fxPlay: FxChain | null = null;
  private monFx = false;
  private micLate = 0;
  private readonly micCbs = new Set<(b: MicBlock) => void>();
  /** everything played goes out through here, so the Sound check can see it */
  private out: GainNode | null = null;
  private outMeter: AnalyserNode | null = null;
  private watchTimer: ReturnType<typeof setInterval> | null = null;
  /** a mic chosen by hand took the phone down last time */
  private readonly crashed: boolean;
  /** the sound now was made while the mic was open (on the mic's route) */
  private bornWithMic = false;

  constructor() {
    /* a note left from opening a chosen mic means the page never came
       through: that mic took the phone down, and is not used again by itself */
    const pending = read(PENDING_KEY);
    this.crashed = !!pending;
    if (pending) {
      drop(PENDING_KEY);
      keep(BAD_KEY, [read(BAD_KEY), pending].filter(Boolean).join('\n'));
      if (read(DEVICE_KEY) === pending) drop(DEVICE_KEY);
    }
  }

  /** A new context, and its way out. Only from wake (or, if nothing has
      woken yet, to decode): never on its own. */
  private make(): AudioContext {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    this.ctx = ctx;
    this.bornWithMic = !!this.stream;
    ctx.addEventListener('statechange', () => {
      if (ctx !== this.ctx) return;               /* an old one, closing */
      const st = ctx.state as string;
      /* the phone took it (a call, another app): we never suspend it ourselves */
      if (st === 'interrupted' || st === 'suspended') this.interruptCbs.forEach((f) => f());
    });
    this.out = ctx.createGain();
    this.outMeter = ctx.createAnalyser();
    this.outMeter.fftSize = 2048;
    /* the old app's v9.8 loudness stage: the body of the sound lifted, the
       whole raised, the peaks held by the limiter (parts that add up past
       full scale, like a take at full voice over the song, too) */
    const compressor = (c: typeof LOUD.body) => {
      const n = ctx.createDynamicsCompressor();
      n.threshold.value = c.threshold;
      n.knee.value = c.knee;
      n.ratio.value = c.ratio;
      n.attack.value = c.attack;
      n.release.value = c.release;
      return n;
    };
    const gain = (v: number) => {
      const g = ctx.createGain();
      g.gain.value = v;
      return g;
    };
    const into = gain(LOUD.in), body = compressor(LOUD.body), raise = gain(LOUD.raise), limit = compressor(LOUD.limit);
    this.out.connect(into);
    into.connect(body);
    body.connect(raise);
    raise.connect(limit);
    /* and the ceiling, because the limiter reacts a moment late on a
       sudden peak: no peak reaches -1 dBFS. It takes the sound at half, as
       its curve does, so twice full scale fits. */
    const half = gain(0.5);
    const safe = ctx.createWaveShaper();
    safe.curve = SAFETY_CURVE;
    safe.oversample = CEILING.oversample;
    limit.connect(half);
    half.connect(safe);
    this.last = half;
    safe.connect(ctx.destination);
    safe.connect(this.outMeter);
    return ctx;
  }

  private context(): AudioContext {
    return this.ctx && this.ctx.state !== 'closed' ? this.ctx : this.make();
  }

  async wake(rebuild: boolean): Promise<Wake> {
    const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    const tap = ua ? ua.isActive : true;
    /* a sound made before the mic opened was made on the old route: on
       this tap, make it anew now the mic has chosen the route (Android 12) */
    if (!rebuild && this.ctx && this.ctx.state !== 'closed' && this.stream && !this.bornWithMic) rebuild = true;
    const rebuilding = rebuild && !!this.ctx;
    /* Android 5: close the old one, wait for it, then a new one */
    if (rebuilding) await this.drop(REBUILD_SETTLE_MS);
    let r = await this.prove();
    /* the old app's second try (Robert, 22 Oct): a rebuilt sound that will
       not start is closed in turn, and one more is made after a longer
       breath, on this same tap. Never a third, never by itself. */
    if (!r.ok && rebuilding && this.ctx) {
      await this.drop(SECOND_TRY_MS);
      r = await this.prove();
    }
    if (!r.ok || !this.ctx) return { ok: false, why: r.ok ? 'blocked' : r.why, tap };
    if (this.stream) await this.attachMic(this.ctx);
    return { ok: true };
  }

  /** the sound now let go: its sources stopped, the mic's nodes off it,
      closed (and waited for), then a moment for the phone */
  private async drop(settle: number): Promise<void> {
    const old = this.ctx;
    this.stopAll();
    this.detachMic();
    this.dropFx();
    this.ctx = null;
    this.out = null;
    this.outMeter = null;
    this.last = null;
    try {
      if (old) await race(old.close(), LIMITS.close);
    } catch {
      /* closed already */
    }
    await pause(settle);
  }

  /** the sound, made if need be, proved: Android 3, await resume (raced),
      one silent sample, then the clock must move */
  private async prove(): Promise<{ ok: true } | { ok: false; why: 'blocked' | 'stalled' }> {
    const ctx = this.context();
    try {
      await race(ctx.resume(), LIMITS.resume);
    } catch {
      /* not allowed: the clock says so below */
    }
    if (ctx !== this.ctx) return { ok: false, why: 'blocked' };
    this.kick(ctx);
    if (!(await this.clockMoves(ctx, LIMITS.clock)) || ctx !== this.ctx) {
      return { ok: false, why: ctx.state === 'running' ? 'stalled' : 'blocked' };
    }
    return { ok: true };
  }

  /** one silent sample: Chrome on Android may not open the way out until something plays */
  private kick(ctx: AudioContext): void {
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      src.connect(ctx.destination);
      src.onended = () => {
        try {
          src.disconnect();
        } catch {
          /* gone */
        }
      };
      src.start();
    } catch {
      /* nothing to play it on: the clock will say */
    }
  }

  /** the only proof that sound works: the clock moves (never ctx.state) */
  private async clockMoves(ctx: AudioContext, ms: number): Promise<boolean> {
    const t0 = ctx.currentTime;
    const end = performance.now() + ms;
    while (performance.now() < end) {
      await pause(30);
      if (ctx.currentTime > t0) return true;
    }
    return false;
  }

  /* While anything plays, watch the clock. Standing still, or crawling
     (under STALL_PACE of real time, as the old app judged it), is a stall:
     say so, and do nothing else (Android 6: only a tap rebuilds). */
  private watch(): void {
    if (this.watchTimer) return;
    let ref = { clock: this.ctx ? this.ctx.currentTime : 0, wall: performance.now() };
    this.watchTimer = setInterval(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sources.size) {
        this.unwatch();
        return;
      }
      const now = { clock: ctx.currentTime, wall: performance.now() };
      const wall = (now.wall - ref.wall) / 1000;
      if (wall * 1000 < LIMITS.stall) return;
      if (now.clock - ref.clock < STALL_PACE * wall) {
        this.unwatch();
        this.stallCbs.forEach((f) => f());
        return;
      }
      ref = now;
    }, 250);
  }

  private unwatch(): void {
    if (this.watchTimer) clearInterval(this.watchTimer);
    this.watchTimer = null;
  }

  now(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  async load(url: string): Promise<Sample> {
    let buf = this.buffers.get(url);
    if (!buf) {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Could not load ' + url + ': ' + res.status);
      const got = await race(this.context().decodeAudioData(await res.arrayBuffer()), LIMITS.decode);
      if (got === LATE) throw new Error('Decoding hung: ' + url);
      buf = got;
      this.buffers.set(url, buf);
    }
    return { url, seconds: buf.duration, leadIn: leadIn(buf) };
  }

  private way(ctx: AudioContext): AudioNode {
    return this.out && this.out.context === ctx ? this.out : ctx.destination;
  }

  play(sample: Sample, opts?: { rate?: number; gain?: number; at?: number }): Source {
    const ctx = this.context();
    const buf = this.buffers.get(sample.url);
    if (!buf) throw new Error('Not loaded: ' + sample.url);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = opts?.rate ?? 1;
    const g = ctx.createGain();
    g.gain.value = opts?.gain ?? 0.8;
    src.connect(g);
    g.connect(this.way(ctx));
    this.sources.add(src);
    let done!: () => void;
    const ended = new Promise<void>((r) => (done = r));
    src.onended = () => {
      this.sources.delete(src);
      try {
        g.disconnect();
      } catch {
        /* gone */
      }
      done();
    };
    /* at its time on the sound clock (a count-in beep), or now */
    src.start(opts?.at != null ? Math.max(opts.at, ctx.currentTime) : 0);
    this.watch();
    return {
      ended,
      stop: () => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
      },
    };
  }

  playTogether(samples: readonly Sample[], opts: EnsembleOptions): Ensemble {
    const ctx = this.context();
    /* a moment ahead, so every part is scheduled before the tick comes */
    const when = opts.at != null ? Math.max(opts.at, ctx.currentTime + 0.005) : ctx.currentTime + 0.05;
    const gains: GainNode[] = [];
    const ends: Promise<void>[] = [];
    const nodes: AudioBufferSourceNode[] = [];
    samples.forEach((sample, i) => {
      const buf = this.buffers.get(sample.url);
      if (!buf) throw new Error('Not loaded: ' + sample.url);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      if (opts.loop) {
        src.loop = true;
        src.loopStart = opts.loop.start;
        src.loopEnd = opts.loop.end;
      }
      src.playbackRate.value = opts.rates?.[i] ?? 1;
      const g = ctx.createGain();
      g.gain.value = opts.gains[i] ?? 1;
      src.connect(g);
      g.connect(opts.effects && this.fxSet ? this.fxChain(ctx, 'play').input : this.way(ctx));
      this.sources.add(src);
      ends.push(
        new Promise<void>((done) => {
          src.onended = () => {
            this.sources.delete(src);
            try {
              g.disconnect();
            } catch {
              /* gone */
            }
            done();
          };
        }),
      );
      gains.push(g);
      nodes.push(src);
    });
    let letGo = 0;
    nodes.forEach((src, i) => {
      /* a part that begins later in the song (a take, a note) waits for its place */
      const begins = opts.starts?.[i] ?? 0;
      const len = opts.lengths?.[i];
      if (len != null && opts.from >= begins + len) {
        /* already over before the start point: never sounds */
        src.start(when, 0, 0);
        return;
      }
      const at = opts.from >= begins ? when : when + (begins - opts.from);
      src.start(at, opts.from >= begins ? opts.from - begins : 0);
      if (len != null) {
        /* let go at its length, as a key is: the damper's fade, never a cut */
        const off = at + len - Math.max(0, opts.from - begins);
        const g = gains[i];
        g.gain.setValueAtTime(opts.gains[i] ?? 1, off);
        g.gain.setTargetAtTime(0, off, NOTE_FADE);
        src.stop(off + 0.3);
        letGo = Math.max(letGo, off + 0.3);
      }
    });
    /* A note held longer than its recording (the piano's are about 3 s; a
       Sustain hold is 8 s) still lasts its whole length: the exercise ends
       when the last note is let go, not when its recording runs out
       (20 Nov: Sustain's last hold was cut off 3 s in and never counted).
       A silent keeper, one sample looped, runs until then. */
    if (opts.untilLast && letGo > when) {
      const keep = ctx.createBufferSource();
      keep.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      keep.loop = true;
      const quiet = ctx.createGain();
      quiet.gain.value = 0;
      keep.connect(quiet);
      quiet.connect(this.way(ctx));
      this.sources.add(keep);
      ends.push(new Promise<void>((done) => {
        keep.onended = () => {
          this.sources.delete(keep);
          try {
            quiet.disconnect();
          } catch {
            /* gone */
          }
          done();
        };
      }));
      nodes.push(keep);
      keep.start(when);
      keep.stop(letGo);
    }
    this.watch();
    const stop = () =>
      nodes.forEach((src) => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
      });
    return {
      startedAt: when,
      /* a song's parts are the same length: when one ends, the song has
         ended. An exercise's notes end one by one: it ends with the last */
      ended: (opts.untilLast ? Promise.all(ends).then(() => undefined) : Promise.race(ends)).then(() => stop()),
      stop,
      setGain: (part, gain) => {
        const g = gains[part];
        if (g) g.gain.setTargetAtTime(gain, ctx.currentTime, 0.015);
      },
    };
  }

  forget(url: string): void {
    this.buffers.delete(url);
  }

  /** The loudest moment of these parts played together from the start, as
      the speaker sums them (a mono part goes to both sides). */
  songPeak(samples: readonly Sample[]): number {
    const bufs = samples.map((x) => this.buffers.get(x.url)).filter((b): b is AudioBuffer => !!b);
    if (!bufs.length) return 0;
    const sides = Math.max(...bufs.map((b) => b.numberOfChannels));
    const n = Math.max(...bufs.map((b) => b.length));
    let peak = 0;
    /* summed a moment at a time: a whole song's sum would be a lot of memory on a phone */
    for (let c = 0; c < sides; c++) {
      const data = bufs.map((b) => b.getChannelData(Math.min(c, b.numberOfChannels - 1)));
      for (let i = 0; i < n; i++) {
        let v = 0;
        for (const d of data) if (i < d.length) v += d[i];
        const a = v < 0 ? -v : v;
        if (a > peak) peak = a;
      }
    }
    return peak;
  }

  sounding(): number {
    return this.sources.size;
  }

  /** how long to wait for the mic: a phone that may be asking the person
      gets a minute; one that has said yes already, a few seconds */
  private async micWait(): Promise<number> {
    try {
      const q = navigator.permissions?.query({ name: 'microphone' as PermissionName });
      const st = q ? await race(q, 500) : LATE;
      if (st !== LATE && st.state === 'granted') return LIMITS.micAllowed;
    } catch {
      /* this browser will not say */
    }
    return LIMITS.micAsking;
  }

  /* Android 4: the mic opens before the sound is made or woken, so the
     sound is born on the route the mic chose. Here only the stream is
     opened; its nodes join the sound when it wakes, which always follows. */
  async openMic(set: MicSet): Promise<MicResult> {
    this.closeMic();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return { ok: false, why: 'unavailable' };
    const wait = await this.micWait();
    /* the mic chosen by hand, picked before the first request, so the
       capture device never switches when a headset goes in */
    const device = await this.chosenDevice();
    let r = await this.ask(set, device, wait);
    /* another app has it: on this same tap, let go, wait a beat (Android
       hands it back a moment after the other app lets go), ask once more */
    if ((r.ok && r.held) || (!r.ok && r.why === 'held')) {
      this.closeMic();
      await pause(HELD_RETRY_MS);
      r = await this.ask(set, device, wait);
    }
    return r;
  }

  /** ONE request, this way, on this device if one was chosen */
  private async ask(set: MicSet, device: string | null, wait: number): Promise<MicResult> {
    const c = toConstraints(set);
    const audio = device ? { ...(c === true ? {} : c), deviceId: { exact: device } } : c;
    /* opening a chosen device is what once hung Robert's phone: write it
       down before, clear it the moment we come through (the old app) */
    if (device) keep(PENDING_KEY, device);
    try {
      const got = await this.open(audio, wait);
      return got ?? { ok: false, why: 'failed' };
    } catch (err) {
      const name = (err as { name?: string } | null)?.name || '';
      /* the chosen mic is not there now (unplugged): the phone's choice, once */
      if (device && (name === 'OverconstrainedError' || name === 'NotFoundError')) {
        drop(PENDING_KEY);
        return this.ask(set, null, wait);
      }
      return finalAnswer(err) ?? { ok: false, why: 'failed' };
    } finally {
      if (device) drop(PENDING_KEY);
    }
  }

  setMicChoice(choice: 'phone' | null): void {
    drop(DEVICE_KEY);
    if (choice) {
      keep(CHOICE_KEY, choice);
      drop(BAD_KEY);                    /* a hand tap may try any mic again */
    } else drop(CHOICE_KEY);
  }

  micChoice(): 'phone' | null {
    return read(CHOICE_KEY) === 'phone' ? 'phone' : null;
  }

  micCrashed(): boolean {
    return this.crashed;
  }

  /** the phone's own built-in mic, by its id: the one kept, or picked now
      from the phone's list (never one that took the phone down) */
  private async chosenDevice(): Promise<string | null> {
    if (this.micChoice() !== 'phone') return null;
    const bad = (read(BAD_KEY) || '').split('\n').filter(Boolean);
    const kept = read(DEVICE_KEY);
    if (kept && !bad.includes(kept)) return kept;
    let list: MediaDeviceInfo[] = [];
    try {
      const d = await race(navigator.mediaDevices.enumerateDevices(), 1000);
      if (d !== LATE) list = d;
    } catch {
      /* the phone will not say */
    }
    const inputs = list.filter((d) => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'
      && !bad.includes(d.deviceId));
    const own = inputs.find((d) => BUILT_IN.test(d.label) && !HEADPHONES.test(d.label)) ?? inputs.find((d) => d.label && !HEADPHONES.test(d.label));
    if (!own) return null;
    keep(DEVICE_KEY, own.deviceId);
    return own.deviceId;
  }

  /** one request; null if it hung (Android 2) */
  private async open(audio: MediaTrackConstraints | true, wait: number): Promise<MicResult | null> {
    const asked = navigator.mediaDevices.getUserMedia({ audio });
    const stream = await race(asked, wait);
    if (stream === LATE) {
      /* hung: if it ever answers, close it at once */
      void asked.then((s) => s.getTracks().forEach((t) => t.stop()), () => undefined);
      return null;
    }
    this.stream = stream;
    const track = stream.getAudioTracks()[0];
    if (track) {
      /* Android 9: another app took the mic, or gave it back */
      track.onmute = () => this.stream === stream && this.heldCbs.forEach((f) => f(true));
      track.onunmute = () => {
        if (this.stream !== stream) return;
        this.heldCbs.forEach((f) => f(false));
        /* the old app (1371-1374): given back, the mic is wired again a
           moment later, or it can stay live and silent */
        setTimeout(() => void this.rewire(stream), REWIRE_MS);
      };
      track.onended = () => this.stream === stream && this.heldCbs.forEach((f) => f(true));
    }
    /* its nodes join the sound when the sound wakes (never a stalled one) */
    return { ok: true, held: !!track && (track.muted || track.readyState === 'ended') };
  }

  /** the open mic's nodes, on this context (again, after a rebuild) */
  private async attachMic(ctx: AudioContext): Promise<void> {
    const stream = this.stream;
    if (!stream || this.attached === ctx) return;
    this.detachMic();
    this.attached = ctx;
    const micNode = ctx.createMediaStreamSource(stream);
    this.micNode = micNode;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    micNode.connect(this.analyser);     /* measured */
    /* the mic's own delay, as the phone reports it, taken off at the source */
    const lat = (stream.getAudioTracks()[0]?.getSettings() as { latency?: number } | undefined)?.latency;
    this.micLate = typeof lat === 'number' && lat > 0 && lat < 1 ? lat : 0;
    /* Hear yourself: lifted, and into the ceiling beside the song, which
       rounds it off so it can't clip (not through the compressors, which
       would add their delay: the ceiling alone adds CEILING.delay) */
    this.monitorGain = ctx.createGain();
    this.monitorGain.gain.value = this.monitorLevel;
    micNode.connect(this.monitorGain);
    this.routeMonitor();
    await this.openTap(ctx, micNode);
  }

  /** the mic's nodes made again on the sound now, from the same stream */
  private async rewire(stream: MediaStream): Promise<void> {
    const ctx = this.ctx;
    if (this.stream !== stream || !ctx || this.attached !== ctx || ctx.state !== 'running') return;
    this.attached = null;
    await this.attachMic(ctx);
  }

  private detachMic(): void {
    for (const n of [this.micNode, this.tap, this.monitorGain]) {
      try {
        n?.disconnect();
      } catch {
        /* gone */
      }
    }
    if (this.tap) this.tap.port.onmessage = null;
    this.micNode = null;
    this.analyser = null;
    this.tap = null;
    this.monitorGain = null;
    this.attached = null;
  }

  private async openTap(ctx: AudioContext, from: MediaStreamAudioSourceNode): Promise<void> {
    if (!ctx.audioWorklet) return;
    if (!this.tapReady || this.tapReady.ctx !== ctx) {
      const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
      const ready = race(ctx.audioWorklet.addModule(url), LIMITS.module).then((r) => r !== LATE, () => false);
      this.tapReady = { ctx, ready };
    }
    if (!(await this.tapReady.ready) || this.micNode !== from) return;
    const tap = new AudioWorkletNode(ctx, 'rp-mic-tap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    tap.port.onmessage = (e: MessageEvent<{ s: Float32Array; end: number }>) => {
      if (this.tap !== tap) return;
      const block: MicBlock = { samples: e.data.s, end: e.data.end - this.micLate, sampleRate: ctx.sampleRate };
      this.micCbs.forEach((f) => f(block));
    };
    from.connect(tap);
    tap.connect(ctx.destination);              /* it writes nothing: silent */
    this.tap = tap;
  }

  onMic(cb: (b: MicBlock) => void): () => void {
    this.micCbs.add(cb);
    return () => {
      this.micCbs.delete(cb);
    };
  }

  effects(fx: FxSound | null): void {
    this.fxSet = fx;
    for (const c of [this.fxMon, this.fxPlay]) if (c) this.applyFx(c);
    this.routeMonitor();
  }

  monitorThrough(on: boolean): void {
    this.monFx = on;
    this.routeMonitor();
  }

  /** Hear yourself into the ceiling: through the effects when asked, straight otherwise */
  private routeMonitor(): void {
    const g = this.monitorGain;
    if (!g) return;
    const ctx = g.context as AudioContext;
    try {
      g.disconnect();
    } catch {
      /* not connected yet */
    }
    if (this.monFx && this.fxSet) g.connect(this.fxChain(ctx, 'mon').input);
    else g.connect(this.last && this.last.context === ctx ? this.last : ctx.destination);
  }

  private fxChain(ctx: AudioContext, which: 'mon' | 'play'): FxChain {
    const was = which === 'mon' ? this.fxMon : this.fxPlay;
    if (was && was.ctx === ctx) return was;
    const input = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    const filter = (type: BiquadFilterType, f: number) => {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      return b;
    };
    const low = filter('lowshelf', 220), mid = filter('peaking', 2200), high = filter('highshelf', 6000);
    mid.Q.value = 1;
    const dry = ctx.createGain(), fb = ctx.createGain(), echoWet = ctx.createGain(), verbWet = ctx.createGain(), out = ctx.createGain();
    const delay = ctx.createDelay(1.5);
    const conv = ctx.createConvolver();
    comp.connect(low);
    low.connect(mid);
    mid.connect(high);
    high.connect(dry);
    dry.connect(out);
    high.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(echoWet);
    echoWet.connect(out);
    high.connect(conv);
    conv.connect(verbWet);
    verbWet.connect(out);
    out.connect(which === 'mon' ? (this.last && this.last.context === ctx ? this.last : ctx.destination) : this.way(ctx));
    const c: FxChain = { ctx, input, comp, low, mid, high, delay, fb, echoWet, conv, verbWet, out, room: '', compOn: null };
    this.applyFx(c);
    if (which === 'mon') this.fxMon = c;
    else this.fxPlay = c;
    return c;
  }

  private applyFx(c: FxChain): void {
    const fx = this.fxSet;
    if (!fx) return;
    /* the Compressor: in the way only when on (it looks 6 ms ahead) */
    const on = !!fx.comp;
    if (c.compOn !== on) {
      try {
        c.input.disconnect();
      } catch {
        /* not connected yet */
      }
      c.input.connect(on ? c.comp : c.low);
      c.compOn = on;
    }
    if (fx.comp) {
      c.comp.threshold.value = fx.comp.threshold;
      c.comp.ratio.value = fx.comp.ratio;
      c.comp.knee.value = fx.comp.knee;
      c.comp.attack.value = fx.comp.attack;
      c.comp.release.value = fx.comp.release;
    }
    c.low.gain.value = fx.eq.low;
    c.mid.gain.value = fx.eq.mid;
    c.high.gain.value = fx.eq.high;
    c.delay.delayTime.value = fx.echo.time;
    c.fb.gain.value = fx.echo.fb;
    c.echoWet.gain.value = fx.echo.wet;
    c.verbWet.gain.value = fx.verb.wet;
    const room = `${fx.verb.secs}:${fx.verb.decay}:${c.ctx.sampleRate}`;
    if (fx.verb.wet > 0 && c.room !== room) {
      const ir = roomImpulse(c.ctx.sampleRate, fx.verb.secs, fx.verb.decay);
      const buf = c.ctx.createBuffer(2, ir[0].length, c.ctx.sampleRate);
      ir.forEach((d, k) => buf.copyToChannel(d as Float32Array<ArrayBuffer>, k));
      c.conv.buffer = buf;
      c.room = room;
    }
  }

  /** the effects' echoes and room cut off at once (silence means silence), and made anew next time */
  private dropFx(): void {
    for (const c of [this.fxMon, this.fxPlay]) {
      if (!c) continue;
      for (const n of [c.input, c.comp, c.low, c.mid, c.high, c.delay, c.fb, c.echoWet, c.conv, c.verbWet, c.out]) {
        try {
          n.disconnect();
        } catch {
          /* gone */
        }
      }
    }
    this.fxMon = null;
    this.fxPlay = null;
  }

  monitor(gain: number): void {
    this.monitorLevel = Math.min(MONITOR_ROOM, Math.max(0, gain));
    const g = this.monitorGain;
    if (g && this.ctx) g.gain.setTargetAtTime(this.monitorLevel, this.ctx.currentTime, 0.015);
  }

  inputLatency(): number {
    return this.micLate;
  }

  outputLatency(): number {
    const ctx = this.ctx;
    if (!ctx) return 0;
    /* the phone's own delay, and the way out's */
    return heardDelay(ctx.outputLatency, ctx.baseLatency) + STAGE_DELAY;
  }

  micOpen(): boolean {
    return !!this.stream && this.stream.getAudioTracks().some((t) => t.readyState === 'live');
  }

  closeMic(): void {
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.detachMic();
    this.monitorLevel = 0;               /* the next time, it starts silent again */
  }

  private rms(a: AnalyserNode | null): number {
    if (!a) return 0;
    a.getFloatTimeDomainData(this.frame);
    let sum = 0;
    for (let i = 0; i < this.frame.length; i++) sum += this.frame[i] * this.frame[i];
    return Math.min(1, Math.sqrt(sum / this.frame.length));
  }

  micLevel(): number {
    return this.rms(this.analyser);
  }

  private stopAll(): void {
    this.unwatch();
    for (const s of [...this.sources]) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
  }

  release(): void {
    this.stopAll();
    this.closeMic();
    this.dropFx();
    /* RULEBOOK 4, Sound, Android 1: silence is the sounds stopped and the
       mic closed. The sound itself is never suspended: on Android a
       suspended one often never comes back. */
  }

  onInterrupt(cb: () => void): () => void {
    this.interruptCbs.add(cb);
    return () => {
      this.interruptCbs.delete(cb);
    };
  }

  onStall(cb: () => void): () => void {
    this.stallCbs.add(cb);
    return () => {
      this.stallCbs.delete(cb);
    };
  }

  onMicHeld(cb: (held: boolean) => void): () => void {
    this.heldCbs.add(cb);
    return () => {
      this.heldCbs.delete(cb);
    };
  }

  async report(): Promise<SoundReport> {
    const ctx = this.ctx;
    const t0 = ctx ? ctx.currentTime : 0;
    let outLevel = 0;
    let micLevel = 0;
    let moving = false;
    const end = performance.now() + 600;
    while (performance.now() < end) {
      await pause(40);
      if (ctx && ctx.currentTime > t0) moving = true;
      outLevel = Math.max(outLevel, this.rms(this.outMeter));
      micLevel = Math.max(micLevel, this.micLevel());
    }
    const track = this.stream?.getAudioTracks()[0];
    let devices: MediaDeviceInfo[] = [];
    try {
      const d = await race(navigator.mediaDevices.enumerateDevices(), 1000);
      if (d !== LATE) devices = d;
    } catch {
      /* the phone will not say */
    }
    const audio = devices.filter((d) => d.kind !== 'videoinput' && d.label);
    const outs = audio.filter((d) => d.kind === 'audiooutput');
    return {
      moving,
      state: ctx ? ctx.state : 'none',
      mic: track ? { label: track.label, live: track.readyState === 'live', muted: track.muted } : null,
      headphones: [...new Set(audio.filter((d) => HEADPHONES.test(d.label)).map((d) => d.label))],
      output: (outs.find((d) => d.deviceId === 'default') ?? outs[0])?.label || null,
      outLevel,
      micLevel,
    };
  }
}
