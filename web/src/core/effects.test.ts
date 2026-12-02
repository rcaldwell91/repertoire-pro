import { describe, expect, it } from 'vitest';
import { COMP, COMP_HELD, ECHO, EQ, FX_START, VERB, fxFrom, fxNow, fxSound, roomImpulse } from './effects';

/* the old app's Free Sing effects (next.html, Free Sing), carried across unchanged */
describe('the effects, as the old app had them', () => {
  it('keeps the old settings', () => {
    expect(COMP.gentle).toEqual({ threshold: -18, ratio: 3, knee: 12, attack: 0.006, release: 0.25 });
    expect(COMP.moderate).toEqual({ threshold: -24, ratio: 6, knee: 9, attack: 0.004, release: 0.2 });
    expect(COMP.strong).toEqual({ threshold: -32, ratio: 12, knee: 6, attack: 0.003, release: 0.15 });
    expect(EQ).toEqual({ flat: { low: 0, mid: 0, high: 0 }, warm: { low: 4, mid: -2, high: -3 }, bright: { low: -2, mid: 1.5, high: 5 }, telephone: { low: -18, mid: 8, high: -20 } });
    expect(ECHO.slap).toEqual({ time: 0.11, fb: 0.15, wet: 0.28 });
    expect(ECHO.eighth).toEqual({ time: 0.25, fb: 0.32, wet: 0.3 });
    expect(ECHO.long).toEqual({ time: 0.45, fb: 0.45, wet: 0.32 });
    expect(VERB.room).toEqual({ secs: 0.9, decay: 3.2, wet: 0.2 });
    expect(VERB.club).toEqual({ secs: 1.7, decay: 2.6, wet: 0.28 });
    expect(VERB.hall).toEqual({ secs: 3, decay: 2, wet: 0.34 });
    expect(FX_START).toEqual({ comp: 'moderate', eq: 'flat', echo: 'off', verb: 'room' });
  });
  it('reads back what the phone kept, and anything unknown as the first setting', () => {
    expect(fxFrom(JSON.stringify({ comp: 'strong', eq: 'warm', echo: 'long', verb: 'hall' }))).toEqual({ comp: 'strong', eq: 'warm', echo: 'long', verb: 'hall' });
    expect(fxFrom(JSON.stringify({ eq: 'loud', echo: 3 }))).toEqual(FX_START);
    expect(fxFrom('not json')).toEqual(FX_START);
    expect(fxFrom(null)).toEqual(FX_START);
  });
  it('keeps the Compressor off while it is held (it would put your voice 6 ms late)', () => {
    expect(COMP_HELD).toBe(true);
    expect(fxNow({ comp: 'strong', eq: 'warm', echo: 'off', verb: 'off' }).comp).toBeNull();
    expect(fxNow({ comp: 'strong', eq: 'warm', echo: 'off', verb: 'off' }).eq).toEqual(EQ.warm);
    expect(fxSound({ comp: 'strong', eq: 'flat', echo: 'off', verb: 'off' }).comp).toEqual(COMP.strong);
  });
  it('makes the same room every time, dying away', () => {
    const a = roomImpulse(48000, 0.9, 3.2), b = roomImpulse(48000, 0.9, 3.2);
    expect(a).toHaveLength(2);
    expect(a[0]).toHaveLength(43200);
    expect(Array.from(a[0].slice(0, 50))).toEqual(Array.from(b[0].slice(0, 50)));
    const energy = (d: Float32Array, from: number, to: number) => d.slice(from, to).reduce((s, v) => s + v * v, 0);
    expect(energy(a[0], 0, 4800)).toBeGreaterThan(10 * energy(a[0], 21600, 26400));
    expect(Math.max(...Array.from(a[0]).map(Math.abs))).toBeLessThanOrEqual(1);
  });
});
