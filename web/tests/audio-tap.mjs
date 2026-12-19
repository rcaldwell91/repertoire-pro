/* The app's own sound output, recorded in the page (moved here from lab-audio.mjs in Build 20, so the count-in check
   uses the same recorder): TAP goes in as an init script; window.__tap then keeps every sample sent to the speaker
   while __tap.on is true, and each sound started with its clock time. */
/* the recorder: anything connected to an AudioContext's output is also
   connected to a recorder that keeps every sample it hears */
export const TAP = `(() => {
  const keep = window.__tap = { chunks: [], rate: 0, first: null, notes: [] };
  const rec = new WeakMap();
  const connect = AudioNode.prototype.connect;
  /* which file each sound was decoded from, so each note scheduled is known
     by its sample and playback rate: what the app asked to be played */
  const urlOf = new WeakMap(), bufUrl = new WeakMap();
  const ab = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function () { const r = await ab.call(this); urlOf.set(r, this.url); return r; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (a, ...rest) {
    const u = urlOf.get(a);
    return dec.call(this, a, ...rest).then((b) => { if (u) bufUrl.set(b, u); return b; });
  };
  const st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (when = 0, ...r) {
    if (keep.on && this.buffer && this.buffer.length > 1) keep.notes.push(this.__note = { when, url: bufUrl.get(this.buffer) || null, rate: this.playbackRate.value, now: this.context.currentTime });
    return st.call(this, when, ...r);
  };
  /* where the app lets each note go, and how fast: its gain's fall to 0 */
  const owner = new WeakMap();
  const cg = BaseAudioContext.prototype.createGain;
  BaseAudioContext.prototype.createGain = function (...a) { const g = cg.apply(this, a); owner.set(g.gain, g); return g; };
  const stt = AudioParam.prototype.setTargetAtTime;
  AudioParam.prototype.setTargetAtTime = function (target, time, tau) {
    const g = owner.get(this), n = g && g.__src && g.__src.__note;
    if (n && target === 0 && n.letGo == null) { n.letGo = time; n.tau = tau; }
    return stt.call(this, target, time, tau);
  };
  const recorder = (ctx) => {
    if (rec.has(ctx)) return rec.get(ctx);
    const sp = ctx.createScriptProcessor(4096, 2, 2);
    sp.onaudioprocess = (e) => {
      if (!keep.on) return;
      keep.rate = ctx.sampleRate;
      if (keep.first == null) keep.first = e.playbackTime;
      const a = e.inputBuffer.getChannelData(0), b = e.inputBuffer.getChannelData(1);
      const m = new Float32Array(a.length);
      for (let i = 0; i < a.length; i++) m[i] = (a[i] + b[i]) / 2;
      keep.chunks.push(m);
    };
    const zero = ctx.createGain();
    zero.gain.value = 0;
    rec.set(ctx, sp);
    connect.call(sp, zero);
    connect.call(zero, ctx.destination);
    return sp;
  };
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = connect.call(this, dest, ...rest);
    if (this instanceof AudioBufferSourceNode && dest instanceof GainNode) dest.__src = this;
    if (dest instanceof AudioDestinationNode) {
      try { connect.call(this, recorder(dest.context)); } catch {}
    }
    return r;
  };
})();`;

export function wav(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}


/** where each sound starts in a recording (seconds), heard: the first sample above `level` after at least `quiet`
    seconds below it. The beeps and the piano's notes each start out of silence, so this finds them all the same way. */
export function onsets(x, rate, level = 0.004, quiet = 0.03) {
  const out = [];
  const need = Math.round(quiet * rate);
  let still = need;
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) > level) {
      if (still >= need) out.push(i);
      still = 0;
    } else still++;
  }
  /* each sound's start, as heard: where it first reaches a tenth of its own loudest in the 100 ms after it begins,
     so a quiet sound and a loud one are timed alike (the app places the count-in by the same line: web-engine leadIn) */
  const win = Math.round(0.1 * rate);
  return out.map((i0) => {
    let peak = 0;
    for (let i = i0; i < Math.min(x.length, i0 + win); i++) peak = Math.max(peak, Math.abs(x[i]));
    let i = i0;
    while (i < x.length && Math.abs(x[i]) < peak * 0.1) i++;
    return i / rate;
  });
}
