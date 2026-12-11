/* The test web server and the sound probe, shared by the browser tests. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

/** GitHub Pages, locally: the repo at /repertoire-pro/, the build at app/ */
export async function serve(REPO, APP) {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
    '.woff2': 'font/woff2', '.woff': 'font/woff' };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith('/repertoire-pro/')) {
      res.writeHead(404).end();
      return;
    }
    let rest = path.slice('/repertoire-pro/'.length);
    let root = REPO;
    if (rest === 'app' || rest.startsWith('app/')) {
      root = APP;
      rest = rest.slice(4);
    }
    let file = normalize(join(root, rest));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const ORIGIN = 'http://127.0.0.1:' + server.address().port;
  return { server, ORIGIN, URL_APP: ORIGIN + '/repertoire-pro/app/' };
}

/* Watches everything that can make sound or listen, from before the app
   loads: every AudioContext, every buffer source started and stopped,
   every getUserMedia call and every track it handed out. */
export const PROBE = `(() => {
  const P = window.__probe = { contexts: 0, started: 0, gum: 0, live: new Set(), tracks: [], fetched: [],
    decoded: [], actionAt: null, quietAt: null, events: [], starts: [], net: [], monitors: [], reads: 0 };
  const gainOf = new WeakMap();
  const now = () => performance.now();
  const note = (k) => P.events.push([k, Math.round(now())]);
  P.micLive = () => P.tracks.filter((t) => t.readyState === 'live').length;
  P.quiet = () => P.live.size === 0 && P.micLive() === 0;
  const checkQuiet = () => { if (P.actionAt !== null && P.quietAt === null && P.quiet()) P.quietAt = now(); };
  P.mark = () => { P.actionAt = now(); P.quietAt = null; checkQuiet(); };
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(...a) { super(...a); P.contexts++; note('context'); }
    decodeAudioData(buf, ...rest) {
      return super.decodeAudioData(buf, ...rest).then((b) => {
        const d = b.getChannelData(0);
        let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
        P.decoded.push({ seconds: b.duration, peak });
        return b;
      });
    }
  };
  const S = AudioBufferSourceNode.prototype;
  const start = S.start, stop = S.stop;
  P.kicks = 0;
  S.start = function (...a) {
    /* the one silent sample that opens the way out (RULEBOOK 4, Sound, Android 3): not a sound */
    if (this.buffer && this.buffer.length <= 1) { P.kicks++; note('kick'); return start.apply(this, a); }
    P.started++; P.live.add(this); note('play');
    P.starts.push(this.__start = { when: a[0] ?? 0, offset: a[1] ?? 0, seconds: this.buffer ? this.buffer.duration : 0, loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd,
      rate: this.playbackRate ? this.playbackRate.value : 1 });
    this.addEventListener('ended', () => { P.live.delete(this); checkQuiet(); });
    return start.apply(this, a);
  };
  /* a stop set for later (a note let go at its length) is when it falls silent, not now */
  S.stop = function (...a) {
    if (a[0] != null && this.__start && a[0] > this.context.currentTime + 0.01) { this.__start.stopAt = a[0]; return stop.apply(this, a); }
    P.live.delete(this); note('stop'); const r = stop.apply(this, a); checkQuiet(); return r;
  };
  /* which volume each sound goes through, to read what each slider did */
  const connect = AudioNode.prototype.connect;
  /* everything that reaches the speaker, summed as the speaker sums it:
     the loudest sample since outPeak was last reset */
  P.outPeak = 0;
  const outs = new Map();
  const tapOut = (ctx) => {
    if (outs.has(ctx)) return outs.get(ctx);
    const g = ctx.createGain(), an = ctx.createAnalyser();
    an.fftSize = 32768;
    connect.call(g, an);
    const buf = new Float32Array(an.fftSize);
    outs.set(ctx, g);
    setInterval(() => { if (ctx.state === 'closed') return; an.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) { const v = Math.abs(buf[i]); if (v > P.outPeak) P.outPeak = v; } }, 200);
    return g;
  };
  AudioNode.prototype.connect = function (to, ...r) {
    /* connected again after a disconnect (2 Dec: Hear yourself is moved between the
       effects and the straight way by disconnecting and connecting it): live again */
    this.__off = false;
    if (to instanceof AudioDestinationNode && !(this instanceof AudioBufferSourceNode && this.buffer && this.buffer.length <= 1)) connect.call(this, tapOut(this.context));
    if (this instanceof AudioBufferSourceNode && to instanceof GainNode) gainOf.set(this, to);
    /* the mic played back ("Hear yourself") */
    if (this instanceof MediaStreamAudioSourceNode && to instanceof GainNode) P.monitors.push(to);
    return connect.call(this, to, ...r);
  };
  const disconnect = AudioNode.prototype.disconnect;
  AudioNode.prototype.disconnect = function (...r) { this.__off = true; return disconnect.apply(this, r); };
  /* the effects' tone filters (2 Dec: the old app's EQ): their settings now, those still in use */
  P.eqs = [];
  const mkBq = BaseAudioContext.prototype.createBiquadFilter;
  BaseAudioContext.prototype.createBiquadFilter = function (...a) { const b = mkBq.apply(this, a); P.eqs.push(b); return b; };
  P.eqNow = () => P.eqs.filter((b) => !b.__off && [220, 2200, 6000].includes(Math.round(b.frequency.value))).map((b) => ({ type: b.type, f: Math.round(b.frequency.value), gain: +b.gain.value.toFixed(2) }));
  /* what is heard of the mic now: the loudest playback still connected */
  P.monitorNow = () => Math.max(0, ...P.monitors.filter((g) => !g.__off).map((g) => g.gain.value));
  /* workers started, and how many were given a stretch of a song to read */
  P.readers = new Set();
  const W = window.Worker;
  window.Worker = class extends W {
    constructor(...a) {
      super(...a);
      const post = this.postMessage.bind(this);
      this.postMessage = (m, ...r) => { if (m && m.type === 'read') P.readers.add(this); return post(m, ...r); };
    }
  };
  /* songs decoded to read their pitch (not to play) */
  const OD = OfflineAudioContext.prototype.decodeAudioData;
  OfflineAudioContext.prototype.decodeAudioData = function (...a) { P.reads++; return OD.apply(this, a); };
  P.playing = () => [...P.live].map((s) => ({ seconds: s.buffer ? s.buffer.duration : 0, gain: gainOf.get(s) ? gainOf.get(s).gain.value : null }));
  const T = MediaStreamTrack.prototype, tstop = T.stop;
  T.stop = function () { const r = tstop.apply(this); note('mic-closed'); checkQuiet(); return r; };
  const md = navigator.mediaDevices, gum = md.getUserMedia.bind(md);
  md.getUserMedia = async (c) => {
    P.gum++; note('mic-asked');
    const s = await gum(c);
    P.tracks.push(...s.getTracks()); note('mic-open');
    return s;
  };
  const f = window.fetch;
  window.fetch = (u, ...r) => { P.net.push(String(u && u.url ? u.url : u)); return f(u, ...r).then((res) => { P.fetched.push([String(u), res.status]); return res; }); };
  const xopen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u, ...r) { P.net.push(String(u)); return xopen.call(this, m, u, ...r); };
  /* the action a check times from: a tap, the Back button, or hiding */
  document.addEventListener('click', () => P.mark(), true);
  window.addEventListener('popstate', () => P.mark(), true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') P.mark(); });
})();`;

/* A singer who sings exactly what they hear, for the timing checks: the
   mic is given the song's own voice part (or another real recording, such
   as the same voice an octave down), starting the moment the speaker plays
   it and reaching the mic after the mic's own delay. The speaker's and the
   mic's delays are made phone-like (0.15 s and 0.05 s) and reported the way
   a phone reports them, so an app that leaves either uncorrected puts your
   line in the wrong place. The test's own route into the mic (a stream
   inside the browser) is measured first and taken off, so only the app's
   timing is left to judge. The app's own way out holds the sound back as
   well (its compressors look ahead, its ceiling runs at twice the rate):
   measured offline, 23 Oct, 14.7 ms, and the singer hears that too.
   Install BEFORE the PROBE, so the probe still sees every mic track. Off
   until window.__mirror.on = true. */
export const MIRROR = `(() => {
  /* follow: sing along again each time the song's voice starts again (a
     line played twice, 27 Nov); shift: sing this many seconds further on
     in the recording than what plays (a singer singing the wrong notes) */
  const M = window.__mirror = { on: false, out: 0.15, inLat: 0.05, stage: 0.0147, buffer: null, ctx: null, src: null, starts: [], at: null, pre: null, waiting: null,
    follow: false, shift: 0, dest: null, voiceBuf: null, sings: 0 };
  const AC = window.AudioContext;
  /* The app opens the mic before it makes its sound (RULEBOOK 4, Sound,
     Android 4). The mirror's mic has to come from the app's own sound, so
     when the mic is asked for first, the mirror makes that sound early and
     hands it to the app when the app makes its own. */
  class MAC extends AC {
    constructor(...a) {
      if (M.pre) { const c = M.pre; M.pre = null; return c; }
      super(...a);
      M.ctx = this;
    }
    get outputLatency() { return M.on ? M.out : super.outputLatency; }
  }
  window.AudioContext = MAC;
  const S = AudioBufferSourceNode.prototype, start = S.start;
  S.start = function (...a) {
    /* a sound the singer sings along to: not the one-sample kick, and not
       the count-in's short beep (core/beep: 0.08 s) */
    const real = this.buffer && this.buffer.length > 1 && this.buffer.duration >= 0.5;
    if (real) M.starts.push({ node: this, when: a[0] ?? 0, offset: a[1] ?? 0 });
    const r = start.apply(this, a);
    /* the first part of the song (the voice) starts: the singer joins in */
    if (real && M.waiting && this.context === M.ctx) { const w = M.waiting; M.waiting = null; void w(M.starts[M.starts.length - 1]); }
    /* the song's voice again (the line's second time round): sing it again */
    else if (real && M.follow && M.dest && this.context === M.ctx && this.buffer === M.voiceBuf) M.sing(M.starts[M.starts.length - 1]);
    return r;
  };
  /* another recording to sing, from the next Start on */
  M.load = (b64) => { M.pending = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer; };
  /* how late a sound put into a stream comes out of it as a mic, here */
  M.loop = null;
  const measureLoop = async (ctx) => {
    const code = 'class D extends AudioWorkletProcessor { process(i) { const a = i[0] && i[0][0];' +
      ' if (a) for (let k = 0; k < a.length; k++) if (Math.abs(a[k]) > 0.5) this.port.postMessage(currentTime + k / sampleRate); return true; } }' +
      ' registerProcessor("rp-loop-probe", D);';
    await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
    const dest = ctx.createMediaStreamDestination(), src = ctx.createMediaStreamSource(dest.stream);
    const d = new AudioWorkletNode(ctx, 'rp-loop-probe');
    src.connect(d);
    d.connect(ctx.destination);                       /* writes nothing: silent */
    const got = [];
    d.port.onmessage = (e) => got.push(e.data);
    const buf = ctx.createBuffer(1, 4, ctx.sampleRate);
    buf.getChannelData(0)[0] = 1;
    const sent = [];
    for (let i = 0; i < 3; i++) { const s = ctx.createBufferSource(); s.buffer = buf; s.connect(dest); const T = ctx.currentTime + 0.05 + i * 0.1; start.call(s, T); sent.push(T); }
    await new Promise((r) => setTimeout(r, 450));
    dest.stream.getTracks().forEach((t) => MediaStreamTrack.prototype.stop.call(t));
    d.disconnect();
    src.disconnect();
    const ds = got.map((t, i) => t - sent[i]).sort((a, b) => a - b);
    return ds.length ? ds[ds.length >> 1] : 0;
  };
  const md = navigator.mediaDevices, gum = md.getUserMedia.bind(md);
  md.getUserMedia = async (c) => {
    if (!M.on) return gum(c);
    if (!M.ctx || M.ctx.state === 'closed') { new MAC({ latencyHint: 'interactive' }); M.pre = M.ctx; }
    const ctx = M.ctx;
    if (M.loop === null) M.loop = await measureLoop(ctx);
    if (M.pending) { M.buffer = await ctx.decodeAudioData(M.pending); M.pending = null; }
    const dest = ctx.createMediaStreamDestination();
    const src = ctx.createBufferSource();
    src.connect(dest);
    if (M.src) try { M.src.stop(); } catch {}
    M.src = src;
    /* M.atOnce: sing the recording from the moment the mic opens (an
       exercise that only listens: no song part for the singer to join) */
    if (M.atOnce && M.buffer) { src.buffer = M.buffer; start.call(src, ctx.currentTime + 0.05, 0); M.at = { atOnce: ctx.currentTime + 0.05 }; }
    M.dest = dest;
    M.sings = 0;
    const place = (s, { when, offset, node }) => {
      s.buffer = M.buffer || node.buffer;
      const heard = when + M.stage + M.out + (ctx.baseLatency || 0);   /* the speaker plays it */
      const sing = heard + M.inLat - (M.loop || 0);          /* the mic has it */
      const at = Math.max(sing, ctx.currentTime + 0.02);
      start.call(s, at, Math.max(0, offset + M.shift + (at - sing)));
      M.sings++;
      M.at = { when, heard, sing, at, offset, loop: M.loop };
    };
    M.sing = (x) => {
      const s2 = ctx.createBufferSource();
      s2.connect(dest);
      try { M.src.stop(); } catch {}
      M.src = s2;
      place(s2, x);
    };
    M.waiting = M.atOnce ? null : async (x) => {
      if (M.src !== src) return;
      M.voiceBuf = x.node.buffer;
      place(src, x);
    };
    const track = dest.stream.getAudioTracks()[0];
    const gs = track.getSettings.bind(track);
    track.getSettings = () => ({ ...gs(), latency: M.inLat });
    track.stop = function () { try { src.stop(); } catch {} return MediaStreamTrack.prototype.stop.call(this); };
    return dest.stream;
  };
})();`;

/* An Android phone's sound, as the old app learned it (RULEBOOK 4, Sound,
   Android), on top of desktop Chrome, which hides all of it. Install
   BEFORE the probe. Every switch is off until a test turns it on:
     born: 'suspended'   new sound starts out suspended, its clock at 0
     resume: 'hang'      resume() never answers
     resume: 'gesture'   resume() works only inside a tap (otherwise it
                         never answers, as on Android)
     sticky: true        sound the app suspended never comes back
     freeze()            every sound made so far: its clock stops, while it
                         still says "running"
     crawl(rate)         every sound made so far: its clock keeps only this
                         share of real time, while it says "running"
     closeHangs: true    close() never answers (and nothing closes)
     gumHangs: true      the mic is asked for, and never answers
     decodeFails: true   no sound file will decode
     headset: true       the phone lists a wired headset
     busy: n             the next n asks for the mic fail: another app has it
     inputs: [...]       the mics the phone lists ({ deviceId, label }); one
                         asked for by its id comes back with that name
     bornFrozen: true    new sound is born with its clock standing still
     frozenBirths: n     the next n sounds made are born with their clocks
                         standing still (a phone that needs a moment more)
     overconstrained: n  the next n asks for the mic are refused as impossible
     closeDelay: ms      close() takes this long to answer
   asked: what each ask for the mic wanted ({ device, audio }); stamps: when
   each sound was made, and when each close was asked for and answered
   It counts every suspend() the app makes, and notes the order of mic and
   sound events. */
export const ANDROID = `(() => {
  const E = window.__android = { born: 'running', resume: 'ok', sticky: false, suspends: 0, refused: 0, contexts: [], order: [],
    closeHangs: false, gumHangs: false, decodeFails: false, headset: false, busy: 0, inputs: null, bornFrozen: false, asked: [],
    overconstrained: 0, closeDelay: 0, stamps: [], frozenBirths: 0 };
  const AC = window.AudioContext;
  const base = Object.getPrototypeOf(AC.prototype);
  const get = (k) => (Object.getOwnPropertyDescriptor(AC.prototype, k) || Object.getOwnPropertyDescriptor(base, k)).get;
  const realTime = get('currentTime'), realState = get('state');
  const realResume = AC.prototype.resume, realSuspend = AC.prototype.suspend, realClose = AC.prototype.close;
  const realDecode = AC.prototype.decodeAudioData || base.decodeAudioData;
  window.AudioContext = class extends AC {
    constructor(...a) {
      super(...a);
      this.__held = E.born === 'suspended';
      this.__frozen = E.bornFrozen || E.frozenBirths > 0 ? 0.01 : null;
      if (E.frozenBirths > 0) E.frozenBirths--;
      this.__stuck = false;
      E.contexts.push(this);
      E.order.push('context');
      E.stamps.push(['context', performance.now()]);
    }
    get currentTime() {
      if (this.__held) return 0;
      if (this.__frozen != null) return this.__frozen;
      const t = realTime.call(this);
      return this.__crawl ? this.__crawl.at + (t - this.__crawl.at) * this.__crawl.rate : t;
    }
    get state() { const s = realState.call(this); return this.__held && s !== 'closed' ? 'suspended' : s; }
    resume() {
      E.order.push('resume');
      if (this.__stuck || E.resume === 'hang') return new Promise(() => {});
      if (E.resume === 'gesture' && !navigator.userActivation.isActive) { E.refused++; return new Promise(() => {}); }
      this.__held = false;
      return realResume.call(this);
    }
    suspend() { E.suspends++; if (E.sticky) this.__stuck = true; return realSuspend.call(this); }
    close() {
      E.order.push('close'); E.stamps.push(['close', performance.now()]);
      if (E.closeHangs) return new Promise(() => {});
      const done = () => realClose.call(this).then(() => { E.order.push('closed'); E.stamps.push(['closed', performance.now()]); });
      return E.closeDelay ? new Promise((r) => setTimeout(r, E.closeDelay)).then(done) : done();
    }
    decodeAudioData(...a) { if (E.decodeFails) return Promise.reject(new DOMException('cannot decode', 'EncodingError')); return realDecode.apply(this, a); }
  };
  E.crawl = (rate) => E.contexts.forEach((c) => { if (!c.__crawl) c.__crawl = { at: realTime.call(c), rate }; });
  E.freeze = () => E.contexts.forEach((c) => { if (c.__frozen == null) c.__frozen = realTime.call(c); });
  E.newest = () => E.contexts[E.contexts.length - 1] || null;
  /* the newest sound's clock moves, over a quarter of a second */
  E.moving = () => new Promise((ok) => { const c = E.newest(); if (!c) return ok(false); const t = c.currentTime; setTimeout(() => ok(c.currentTime > t), 250); });
  const md = navigator.mediaDevices, gum = md.getUserMedia.bind(md);
  md.getUserMedia = (c) => {
    E.order.push('mic-asked');
    const want = c && c.audio && c.audio.deviceId ? (c.audio.deviceId.exact || c.audio.deviceId) : null;
    E.asked.push({ device: want, audio: JSON.stringify(c && c.audio) });
    if (E.gumHangs) return new Promise(() => {});
    if (E.overconstrained > 0) { E.overconstrained--; return Promise.reject(Object.assign(new DOMException('impossible', 'OverconstrainedError'), { constraint: 'echoCancellation' })); }
    if (E.busy > 0) { E.busy--; return Promise.reject(new DOMException('Could not start audio source', 'NotReadableError')); }
    const plain = c && c.audio && typeof c.audio === 'object' ? (({ deviceId, ...rest }) => ({ audio: Object.keys(rest).length ? rest : true }))(c.audio) : c;
    return gum(want ? plain : c).then((s) => {
      E.order.push('mic-open');
      const mic = E.inputs && E.inputs.find((d) => d.deviceId === want) || (E.inputs && E.inputs[0]);
      const t = s.getAudioTracks()[0];
      if (mic && t) {
        Object.defineProperty(t, 'label', { value: mic.label });
        const gs = t.getSettings.bind(t);
        t.getSettings = () => ({ ...gs(), deviceId: mic.deviceId });
      }
      return s;
    });
  };
  const list = md.enumerateDevices.bind(md);
  md.enumerateDevices = () => list().then((d) => {
    let out = E.inputs ? [...d.filter((x) => x.kind !== 'audioinput'), ...E.inputs.map((m) => ({ kind: 'audioinput', groupId: m.deviceId, ...m }))] : d;
    if (E.headset) out = [...out, { kind: 'audiooutput', label: 'Wired headset', deviceId: 'headset', groupId: 'h' }];
    return out;
  });
})();`;

/* Big build 8: a phone result not yet on the account is now sent when the
   singer is signed in (data/results sendResults), with the time it was
   sung. The checks that put made-up results on the phone, for a signed-in
   test singer, would send them to the test account, dated days or weeks
   back, where clear_my_test_results (the last six hours only) can't reach
   them. This keeps them on the phone, as before the build: the app's sends
   of unsent results (their address carries on_conflict) are refused, as
   with no signal; every other save goes through. With `since`, the
   account also shows the page only the results saved from then on, so
   results an earlier run left there don't count. */
export function resultsKeptOnPhone(page, since = null) {
  return page.fake('*rest/v1/results*', (r) => {
    if (r.url.includes('on_conflict=')) return { status: 503, body: { message: 'test: made-up results stay on the phone' } };
    if (since && (r.method === 'GET' || r.method === 'HEAD')) {
      const u = new URL(r.url);
      u.searchParams.append('created_at', 'gte.' + since);
      return { pass: true, url: u.toString() };
    }
    return { pass: true };
  });
}

/* Big build 10: the app built with its lock rules switched on (LOCKS_ON, core/settings,
   is off in the app). Built from the source in `src` (the repo's web/, or a broken copy's
   folder when RP_SRC_DIR says so), into a folder of its own. Pass it as the app to serve. */
/* Big build 10, Part 4: the app built with BILLING_ON switched on (it is off in the app). */
export function buildBillingOn(src = process.env.RP_SRC_DIR || fileURLToPath(new URL('..', import.meta.url))) {
  const out = mkdtempSync(join(tmpdir(), 'rp-billing-on-'));
  const r = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: src, encoding: 'utf8', env: { ...process.env, VITE_BILLING_ON: '1' } });
  if (r.status !== 0) throw new Error('the billing-on build failed: ' + r.stderr);
  return out;
}
/** billing and the locks both on (Build 13: locked things stay visible, the offer moments) */
export function buildAllOn(src = process.env.RP_SRC_DIR || fileURLToPath(new URL('..', import.meta.url))) {
  const out = mkdtempSync(join(tmpdir(), 'rp-all-on-'));
  const r = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: src, encoding: 'utf8', env: { ...process.env, VITE_BILLING_ON: '1', VITE_LOCKS_ON: '1' } });
  if (r.status !== 0) throw new Error('the all-on build failed: ' + r.stderr);
  return out;
}
export function buildLocksOn(src = process.env.RP_SRC_DIR || fileURLToPath(new URL('..', import.meta.url))) {
  const out = mkdtempSync(join(tmpdir(), 'rp-locks-on-'));
  const r = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: src, encoding: 'utf8', env: { ...process.env, VITE_LOCKS_ON: '1' } });
  if (r.status !== 0) throw new Error('the locks-on build failed: ' + r.stderr);
  return out;
}
