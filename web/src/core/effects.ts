/* Free sing's effects (Robert, 2 Dec: "what the old app's Free Sing had:
   its effects"). The old app's own (next.html 16233-16760, Free Sing),
   carried across with their settings unchanged:

   - Four effects, each a row of choices: Compressor, EQ, Echo, Reverb, as
     Robert named them on 25 Sep, each with one plain line saying what it
     does. The choices' names are the old app's own.
   - What they apply to, as there: what you hear of yourself while you sing
     (Hear yourself), and your takes when they are played back. The take
     itself is kept dry, your voice as you sang it, with the settings beside
     it, so it never quietly becomes a lie about how you sang; played back,
     it goes through the effects as they are set now, so changing one and
     playing again is how you try it ("change them and play it again").
   - Its first settings: Moderate, As it is, Off, Small room; kept on the
     phone once changed (the old app's rp_fx).

   What is new: everything goes on into the app's ceiling, so nothing an
   effect does can clip (the old app had none), and the reading of your
   note is made from the mic itself, before any effect, so effects can't
   change it or slow it.

   Each effect's delay to your own voice is measured (tests/loudness.test.mjs,
   fx-delay; the mic and the speaker side by side in one recorder, a real
   voice): with them all off your voice is out 2.9 ms after the mic (the
   ceiling); EQ, Echo and Reverb add 0.0 ms at every setting (the echoes
   and the room come after your voice, which stays on time); the Compressor
   adds 6.0 ms at every setting, as the browser's compressor always looks
   6 ms ahead. An effect that adds more than 5 ms, the most Shure gives for
   a singer's in-ear monitoring, was held rather than offered (2 Dec). Robert
   decided on 3 Dec to offer the Compressor anyway, its plain line saying it
   slightly delays hearing yourself: COMP_HELD is false, and its settings are
   the old app's, starting at Moderate as the old app did. */

export interface CompSetting { readonly threshold: number; readonly ratio: number; readonly knee: number; readonly attack: number; readonly release: number }
export const COMP = {
  off: null,
  gentle: { threshold: -18, ratio: 3, knee: 12, attack: 0.006, release: 0.25 },
  moderate: { threshold: -24, ratio: 6, knee: 9, attack: 0.004, release: 0.2 },
  strong: { threshold: -32, ratio: 12, knee: 6, attack: 0.003, release: 0.15 },
} as const satisfies Record<string, CompSetting | null>;

/** dB at 220 Hz (low shelf), 2200 Hz (peak, Q 1) and 6000 Hz (high shelf) */
export const EQ = {
  flat: { low: 0, mid: 0, high: 0 },
  warm: { low: 4, mid: -2, high: -3 },
  bright: { low: -2, mid: 1.5, high: 5 },
  telephone: { low: -18, mid: 8, high: -20 },
} as const;

/** each repeat `time` s after the last, `fb` as loud as the one before, the repeats at `wet` */
export const ECHO = {
  off: { time: 0.25, fb: 0, wet: 0 },
  slap: { time: 0.11, fb: 0.15, wet: 0.28 },
  eighth: { time: 0.25, fb: 0.32, wet: 0.3 },
  long: { time: 0.45, fb: 0.45, wet: 0.32 },
} as const;

/** the room: noise dying away over `secs` (faster for a higher `decay`), at `wet` */
export const VERB = {
  off: { secs: 0, decay: 0, wet: 0 },
  room: { secs: 0.9, decay: 3.2, wet: 0.2 },
  club: { secs: 1.7, decay: 2.6, wet: 0.28 },
  hall: { secs: 3, decay: 2, wet: 0.34 },
} as const;

export type CompId = keyof typeof COMP;
export type EqId = keyof typeof EQ;
export type EchoId = keyof typeof ECHO;
export type VerbId = keyof typeof VERB;

export interface Fx {
  readonly comp: CompId;
  readonly eq: EqId;
  readonly echo: EchoId;
  readonly verb: VerbId;
}
/** held (2 Dec): not offered, and kept off, until Robert decides (see above) */
export const COMP_HELD = false;
/** what is played: the Compressor off while it is held */
export function fxNow(f: Fx): FxSound {
  return fxSound(COMP_HELD ? { ...f, comp: 'off' } : f);
}
/** where the settings are kept on the phone (the old app's rp_fx) */
export const FX_KEY = 'rp.fx';
export const FX_START: Fx = { comp: 'moderate', eq: 'flat', echo: 'off', verb: 'room' };
export const COMP_IDS: readonly CompId[] = ['off', 'gentle', 'moderate', 'strong'];
export const EQ_IDS: readonly EqId[] = ['flat', 'warm', 'bright', 'telephone'];
export const ECHO_IDS: readonly EchoId[] = ['off', 'slap', 'eighth', 'long'];
export const VERB_IDS: readonly VerbId[] = ['off', 'room', 'club', 'hall'];

/** what the sound engine is given: the numbers, no names */
export interface FxSound {
  readonly comp: CompSetting | null;
  readonly eq: { readonly low: number; readonly mid: number; readonly high: number };
  readonly echo: { readonly time: number; readonly fb: number; readonly wet: number };
  readonly verb: { readonly secs: number; readonly decay: number; readonly wet: number };
}
export function fxSound(f: Fx): FxSound {
  return { comp: COMP[f.comp], eq: EQ[f.eq], echo: ECHO[f.echo], verb: VERB[f.verb] };
}

/** settings kept on the phone, read back: anything unknown is the first setting */
export function fxFrom(raw: string | null): Fx {
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<Record<keyof Fx, string>> | null;
    const pick = <T extends string>(ids: readonly T[], x: string | undefined, d: T): T => (ids.includes(x as T) ? (x as T) : d);
    return { comp: pick(COMP_IDS, v?.comp, FX_START.comp), eq: pick(EQ_IDS, v?.eq, FX_START.eq), echo: pick(ECHO_IDS, v?.echo, FX_START.echo), verb: pick(VERB_IDS, v?.verb, FX_START.verb) };
  } catch {
    return FX_START;
  }
}

/** the room's echo, as the old app made it (noise dying away), but the same
    noise every time, so two plays of a take sound alike and checks can compare */
export function roomImpulse(rate: number, secs: number, decay: number): Float32Array[] {
  const n = Math.max(1, Math.floor(rate * secs));
  let seed = 0x2545f491;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) / 4294967296) * 2 - 1;
  };
  return [0, 1].map(() => {
    const d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = rnd() * Math.pow(1 - i / n, decay);
    return d;
  });
}
