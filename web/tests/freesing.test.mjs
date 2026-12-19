/* Free sing (Robert, 1 Dec; the old app's Pitch Tracker), on the built app,
   in a real Chrome made to behave like a phone, against the real database
   and takes store, with the two permanent test accounts only (RULEBOOK 1d):
   rp-test@example.com sings, rp-coach@example.com is its coach.
     - Sing anything: the note view draws it, and the note is named with how
       close it is (on the note, a bit high, a bit low), wherever the voice is.
     - Keep the take with a name (kept on the phone the moment it is sung),
       or throw it away; leave mid-take; the mic refused.
     - Sing over a kept take: both lines on the map, the kept one dashed;
       its volume to 200%.
   Real voices only (RULEBOOK 4, Tests): one steady note of a real singer
   (the separator's real output for one song, RP_SPLIT), moved onto each
   note a check needs by tests/voice.mjs, and given to the mic from the
   moment it opens (the mirror, tests/harness.mjs). What was sung is
   measured again by the test's own pitch reader, not the app's.

   Every take a run makes is deleted by the run; no other take is ever
   touched. Prints one line per check; exits 1 if any fails.
   ONLY=name,name runs some; APP_DIR points it at another build;
   SHOTS=dir writes pictures of the page for the report. */
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { MIRROR, PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, password } from './test-account.mjs';
import { clearTestTakes } from './clear-test-takes.mjs';
import { pcm, pitchTrack, restingSlides, singNotes, steadyNote } from './voice.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const QUIET_MS = 300;
const SHOTS = process.env.SHOTS || '';
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PREFIX = process.env.RP_SPLIT || '';
const SOURCE = `${PREFIX}-voice30.mp3`;
if (!existsSync(SOURCE)) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice30.mp3), kept outside the repo');
  process.exit(1);
}

const ALL = ['free-door', 'free-steady', 'free-fx-readout', 'free-fx-sound', 'free-sharp-flat', 'free-slide', 'free-low', 'free-high', 'free-no-zoom',
  'free-take-kept', 'free-no-takes', 'free-keep', 'free-private', 'free-throw', 'free-hear', 'free-leave', 'free-mic-refused',
  'free-sing-over', 'free-over-volume', 'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

function rest(method, path, token, body, extra = []) {
  const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY),
    '-H', 'content-type: application/json', '-w', '\n%{http_code}', ...extra];
  if (body) args.push('--data', JSON.stringify(body));
  const out = execFileSync('curl', args, { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
  return { status: +out.slice(i + 1), json };
}
const tokenOf = (email) => rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) }).json.access_token;
const singerToken = tokenOf(EMAIL);
const coachToken = tokenOf(COACH_EMAIL);
const singerId = JSON.parse(Buffer.from(singerToken.split('.')[1], 'base64url')).sub;

/* the singer: one steady note of a real voice, and its pitch */
const tmp = mkdtempSync(join(tmpdir(), 'rp-free-'));
const STEADY = steadyNote(pcm(FFMPEG, SOURCE));
if (!STEADY) {
  console.log('FAIL setup: no steady sung note found in the recording (FFMPEG)');
  process.exit(1);
}
const HOME = Math.round(STEADY.m);
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const keyNameOf = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const LEAD = 0.8;
/** the singer singing these notes ({ m, t, d }, t after LEAD of silence), and what was really sung, by the test's own reader */
function voice(notes) {
  const v = singNotes(FFMPEG, SOURCE, STEADY, notes, tmp, { lead: LEAD, tail: 0.6 });
  writeFileSync(v.file, v.buffer);
  const x = pcm(FFMPEG, v.file);
  const m = pitchTrack(x);
  const sung = notes.map((n) => {
    const a = Math.round((LEAD + n.t + 0.5) * 100), b = Math.round((LEAD + n.t + n.d - 0.2) * 100);
    const seg = m.slice(a, b).filter(Number.isFinite).sort((p, q) => p - q);
    return seg.length ? seg[seg.length >> 1] : NaN;
  });
  return { b64: v.buffer.toString('base64'), secs: x.length / 48000, sung, track: m };
}

clearTestTakes();
const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: false, online: true });
const allowMic = (on) => env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: on ? 'granted' : 'denied', origin: ORIGIN });
await allowMic(true);
const { page } = env;
await page.addInitScript(MIRROR);
await page.addInitScript(PROBE);
const S = (expr) => `window.__probe.${expr}`;
let loads = 0;
const go = async (hash, ready) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  await page.waitFor(ready, 10000);
};
const openFree = () => go('/sing/free', `!!document.querySelector('#free-start')`);
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const slide = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${v});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
async function quietWithin() {
  await page.waitFor(S('quietAt !== null'), 2000);
  return page.eval(`(() => { const P = window.__probe; return { quiet: P.quiet(), ms: P.quietAt === null ? null : Math.round(P.quietAt - P.actionAt), mic: P.micLive() }; })()`);
}
const quietOk = (q) => q.quiet && q.ms !== null && q.ms <= QUIET_MS;
const idb = (dbName, store, body) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open(${JSON.stringify(dbName)}); q.onsuccess = () => ok(q.result); q.onerror = no; });
  if (!db.objectStoreNames.contains(${JSON.stringify(store)})) { db.close(); return (${body})([]); }
  const all = await new Promise((ok) => { const q = db.transaction(${JSON.stringify(store)}).objectStore(${JSON.stringify(store)}).getAll(); q.onsuccess = () => ok(q.result); });
  db.close();
  return (${body})(all);
})()`);
const freeTakes = () => idb('repertoire-app', 'takes', `(all) => all.filter((t) => t.free).map((t) => ({ id: t.id, name: t.songTitle, songId: t.songId, seconds: t.seconds, path: t.path || null, n: t.line.t.length, fx: t.fx }))`);
const draft = () => idb('repertoire-drafts', 'drafts', `(all) => { /* kept for the signed-in person since 4 Dec ("free|" and their id) */ const d = all.find((x) => x.songId === 'free' || x.songId.startsWith('free|')); return d ? { seconds: d.seconds, points: d.t.length } : null; }`);
async function shot(name) {
  if (!SHOTS) return;
  await page.eval(`window.scrollTo(0, 0)`);
  const box = await page.eval(`({ x: 0, y: 0, width: innerWidth, height: Math.max(document.documentElement.scrollHeight, innerHeight) })`);
  await page.eval(`(() => { const t = document.querySelector('.tabs'); if (!t) return; t.dataset.shot = t.style.cssText; t.style.position = 'absolute'; t.style.bottom = 'auto'; t.style.top = '${box.height}px'; })()`);
  box.height += await page.eval(`document.querySelector('.tabs')?.offsetHeight || 0`);
  const r = await page.c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } });
  await page.eval(`(() => { const t = document.querySelector('.tabs'); if (t) { t.style.cssText = t.dataset.shot || ''; delete t.dataset.shot; } })()`);
  writeFileSync(join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}

/** the mirror sings this recording from the moment the mic opens */
const singer = (b64) => page.eval(`window.__mirror.on = true; window.__mirror.atOnce = true; window.__mirror.load(${JSON.stringify(b64)})`);
/** Start, and read the screen every 80 ms for `secs`, each reading placed in the recording's own time */
async function singAndRead(secs, shotAt = null) {
  const n0 = await page.eval(S('starts.length'));
  await page.tap('#free-start');
  if (!(await page.waitFor(`window.__mirror.at && window.__mirror.at.atOnce != null && window.__probe.micLive() === 1`, 10000))) throw new Error('the mic did not open');
  const reads = [];
  const end = Date.now() + secs * 1000;
  const t0 = Date.now();
  let shotTaken = false;
  while (Date.now() < end) {
    if (shotAt != null && !shotTaken && Date.now() - t0 >= shotAt * 1000) {
      shotTaken = true;
      await shot('free-0-singing');
    }
    reads.push(await page.eval(`(() => { const c = document.querySelector('#note-map'), r = document.querySelector('#free-read');
      return { at: window.__mirror.ctx.currentTime - window.__mirror.at.atOnce, note: r.dataset.note === '' ? null : +r.dataset.note,
        d: r.dataset.d === '' ? null : +r.dataset.d, close: r.dataset.close || null, name: document.querySelector('#free-note').textContent,
        word: document.querySelector('#free-close').textContent, lo: +c.dataset.lo, hi: +c.dataset.hi, row: +c.dataset.row, you: +c.dataset.you }; })()`));
    await sleep(80);
  }
  void n0;
  return reads;
}
const stop = async () => {
  await page.tap('#free-start');
  await page.waitFor(`document.querySelector('#free-start')?.textContent === ${JSON.stringify(copy.free.start)}`, 5000);
};
/** the readings well inside each note: after its first half second, and before its last fifth */
const inside = (reads, n) => reads.filter((r) => r.at >= LEAD + n.t + 0.6 && r.at <= LEAD + n.t + n.d - 0.2);
const share = (xs, f) => (xs.length ? xs.filter(f).length / xs.length : 0);
const median = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const wordOf = (c) => (c === 'on' ? copy.train.readOn : c === 'high' ? copy.train.readHigh : copy.train.readLow);
/* What the voice was doing when each reading was made, by the test's own
   reader (every 10 ms of the recording): the average of the 0.3 s before
   it, as the readout averages (core/freesing READ_S), `lag` seconds
   earlier, as a voice takes a moment to reach the screen. Held when all of
   it is within half a step of one note, as the readout has it. */
function truthAt(track, at, lag) {
  const a = Math.round((at - lag - 0.3) * 100), b = Math.round((at - lag) * 100);
  if (a < 0 || b > track.length) return null;
  const seg = track.slice(a, b);
  if (seg.length < 20 || !seg.every(Number.isFinite)) return null;
  const last = seg.slice(-5).reduce((p, q) => p + q, 0) / 5;
  const note = Math.round(last);
  const edge = Math.max(...seg.map((x) => Math.abs(x - note)));
  const avg = seg.reduce((p, q) => p + q, 0) / seg.length;
  return { note, last, edge, d: edge < 0.5 ? avg - note : null };
}
/** how late the readout follows the voice: the lag at which its readings best match the voice */
function lagOf(reads, track) {
  let best = { lag: 0, err: Infinity };
  for (let lag = 0; lag <= 0.4 + 1e-9; lag += 0.02) {
    const e = median(reads.filter((r) => r.d != null).map((r) => { const t = truthAt(track, r.at, lag); return t && t.d != null && t.note === r.note ? Math.abs(t.d - r.d) : NaN; }));
    if (e < best.err) best = { lag: +lag.toFixed(2), err: e };
  }
  return best;
}
const closeOf = (d) => (d == null ? null : Math.abs(d) <= 0.2 ? 'on' : d > 0 ? 'high' : 'low');
/** how each note read, against what was sung at each moment: the share named
    right and the share with the right words, leaving out moments too close
    to a line to call (within 5 cents of on/off, 8 above E5, or within 10 cents of halfway
    between notes); a note beyond the test's own reader (above B5, which it
    hears an octave low) is judged by its name only;
    and in the middle of the note, what was sung and what it said, in cents */
function judge(reads, notes, v, lag) {
  return notes.map((n, k) => {
    const rs = inside(reads, n);
    let nN = 0, nOk = 0, wN = 0, wOk = 0;
    const beyond = Math.abs(v.sung[k] - n.m) > 6;
    /* a note sung on its note (within 15 cents, by the test's reader) is that note's name throughout */
    const onIt = !beyond && Math.abs(v.sung[k] - Math.round(n.m)) < 0.15;
    for (const r of rs) {
      if (beyond) {
        nN++;
        if (r.note === Math.round(n.m) && r.name === keyNameOf(Math.round(n.m))) nOk++;
        continue;
      }
      const t = truthAt(v.track, r.at, lag);
      if (!t) continue;
      if (onIt) {
        nN++;
        if (r.note === Math.round(n.m) && r.name === keyNameOf(Math.round(n.m))) nOk++;
      } else if (Math.abs(t.last - t.note) < 0.42) {
        nN++;
        if (r.note === t.note && r.name === keyNameOf(t.note)) nOk++;
      }
      /* above E5 the test's own reader is 3 to 4 cents out (against a slow careful
         measure of the same recording), so 8 cents either side of the line there */
      const margin = n.m > 76 ? 0.08 : 0.05;
      if (t.edge <= 0.4 && (t.d == null || Math.abs(Math.abs(t.d) - 0.2) >= margin)) {
        wN++;
        const c = closeOf(t.d);
        if (r.close === c && r.word === (c ? wordOf(c) : '')) wOk++;
      }
    }
    const target = Math.round(n.m);
    const shown = median(rs.filter((r) => r.d != null && r.note === target).map((r) => r.d * 100));
    const names = [...new Set(rs.map((r) => r.name))].join('/');
    const words = ['on', 'high', 'low'].map((c) => [c, share(rs, (r) => r.close === c)]).filter(([, x]) => x > 0)
      .map(([c, x]) => `"${wordOf(c)}" ${Math.round(100 * x)}%`).join(', ');
    return { names, name: keyNameOf(target), n: rs.length, named: nN ? nOk / nN : 0, worded: beyond ? null : wN ? wOk / wN : 0, words, shown,
      sung: beyond ? NaN : (v.sung[k] - target) * 100 };
  });
}
const pct = (x) => Math.round(100 * x) + '%';
const say = (j) => j.map((x) => `${x.name} sung ${Number.isFinite(x.sung) ? (x.sung >= 0 ? '+' : '') + x.sung.toFixed(0) + ' cents' : '(too high for the test\'s own reader)'}, ` +
  `it showed ${x.names}, ${Number.isFinite(x.shown) ? (x.shown >= 0 ? '+' : '') + x.shown.toFixed(0) : '–'} (${x.words || 'no words'}); ` +
  `as the voice moved: the right name ${pct(x.named)}${x.worded == null ? '' : `, the right words ${pct(x.worded)}`} of ${x.n} readings`).join('; ');
const good = (j) => j.every((x) => x.named >= 0.9 && (x.worded == null || x.worded >= 0.85));
/* the lag found on each run, for the report */
const lags = [];
const judged = (reads, notes, v) => {
  const l = lagOf(reads, v.track);
  lags.push(l.lag);
  return judge(reads, notes, v, l.lag);
};
const throwAwayIfAny = async () => {
  if (await page.eval(`!!document.querySelector('#free-throw')`)) await page.tap('#free-throw');
};
/** the map: never zoomed (the same half steps from top to bottom, 30 px each) */
const spans = new Set(), rows = new Set();
const noteSpans = (reads) => reads.forEach((r) => { if (r.hi > r.lo) { spans.add(r.hi - r.lo); rows.add(r.row); } });
/** the takes list open (a tap toggles it) */
const openSound = async () => {
  if (await page.eval(`document.querySelector('#free-open-sound')?.getAttribute('aria-expanded') !== 'true'`)) await page.tap('#free-open-sound');
  if (await page.waitFor(`!!document.querySelector('#free-sound .fx-group')`, 5000)) return;
  /* 19 Dec: once (of 7 runs) the Sound panel was not there 5 s after the tap, and the next step stopped on it. Say what
     the screen held, with the time, so a next time shows its cause */
  const seen = await page.eval(`JSON.stringify({ at: new Date().toISOString(), hash: location.hash, open: document.querySelector('#free-open-sound')?.getAttribute('aria-expanded'),
    sound: !!document.querySelector('#free-sound'), save: !!document.querySelector('#free-keep, #free-save, #take-save'), singing: document.querySelector('#free-start')?.textContent,
    over: document.elementFromPoint(innerWidth / 2, (document.querySelector('#free-open-sound')?.getBoundingClientRect().top ?? 0) + 10)?.id || '' })`);
  throw new Error('the Sound panel did not open: ' + seen);
};
const openTakes = async () => {
  if (await page.eval(`document.querySelector('#free-open-takes')?.getAttribute('aria-expanded') !== 'true'`)) await page.tap('#free-open-takes');
};

try {
  /* signed in, as Robert is: a take kept goes to the account */
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 15000))) throw new Error('could not sign in');
  }

  if (want('free-door')) {
    await go('/sing', `!!document.querySelector('#door-free')`);
    const doors = await page.eval(`[...document.querySelectorAll('.door strong')].map((x) => x.textContent)`);
    const soon = await page.eval(`[...document.querySelectorAll('.door[aria-disabled="true"] strong')].map((x) => x.textContent)`);
    await page.tap('#door-free');
    const there = await page.waitFor(`location.hash === '#/sing/free' && !!document.querySelector('#free-start')`, 5000);
    const goal = await text('main .sub');
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/sing'`, 5000);
    check('free-door', there && back && doors[0] === copy.sing.freeSing && !doors.includes('Pitch Tracker') && !doors.includes('Free Sing') && soon.length === 0,
      `Sing shows ${doors.join(', ')} (nothing "coming soon": ${soon.length}); "${copy.sing.freeSing}" opens Free sing ${there} ("${goal}"); back to Sing ${back}`);
  }

  await openFree();
  if (want('free-no-takes')) {
    await page.tap('#free-open-takes');
    const empty = await page.waitFor(`document.querySelector('#free-no-takes')?.textContent === ${JSON.stringify(copy.free.noTakes)}`, 5000);
    await page.tap('#free-open-takes');
    check('free-no-takes', empty, `with none kept, "${copy.free.takes}" says "${copy.free.noTakes}" ${empty}`);
  }

  /* ---------------- the note, and how close ---------------- */
  let steadyTake = null;
  if (want('free-steady', 'free-fx-readout', 'free-take-kept', 'free-keep', 'free-private', 'free-hear', 'free-sing-over', 'free-over-volume', 'free-no-zoom')) {
    const notes = [{ m: HOME - 3, t: 0, d: 2.2 }, { m: HOME + 2, t: 2.8, d: 2.2 }, { m: HOME + 5, t: 5.6, d: 2.2 }];
    const v = voice(notes);
    await singer(v.b64);
    const reads = await singAndRead(v.secs, SHOTS ? LEAD + 2.8 + 1.4 : null);
    noteSpans(reads);
    await stop();
    const j = judged(reads, notes, v);
    /* in the quiet between notes (0.6 s), once the last sound has reached the screen: nothing named */
    const lag = lags.at(-1);
    const gaps = notes.slice(1).map((n, k) => reads.filter((r) => r.at >= LEAD + notes[k].t + notes[k].d + lag + 0.3 && r.at <= LEAD + n.t + lag));
    const cleared = gaps.map((g) => share(g, (r) => r.note === null && r.name === copy.free.noNote));
    if (want('free-steady')) {
      check('free-steady', good(j) && j.every((x) => Math.abs(x.shown) <= 10) && gaps.every((g) => g.length > 0) && cleared.every((x) => x >= 0.75),
        `three notes held in tune (the readout ${lag} s behind the voice): ${say(j)}; in the quiet between them, "${copy.free.noNote}" ${cleared.map(pct).join(' and ')} of the time`);
    }
    steadyTake = v;
    if (SHOTS) await shot('free-1-take');
  }

  /* Robert, 2 Dec: the old app's effects. With every one at its strongest and
     Hear yourself at its top, the note is read as quickly and as rightly as
     without them (it is read from the mic itself, before any effect) */
  if (want('free-fx-readout') && steadyTake) {
    const lagBefore = lags.at(-1);
    await throwAwayIfAny();
    await page.eval(`localStorage.setItem('rp.fx', JSON.stringify({ comp: 'strong', eq: 'telephone', echo: 'long', verb: 'hall' }));
      localStorage.setItem('rp.monitor.on', '1'); localStorage.setItem('rp.monitor.vol', '100')`);
    await openFree();
    const notes = [{ m: HOME - 3, t: 0, d: 2.2 }, { m: HOME + 2, t: 2.8, d: 2.2 }, { m: HOME + 5, t: 5.6, d: 2.2 }];
    await singer(steadyTake.b64);
    const reads = await singAndRead(steadyTake.secs);
    await stop();
    const j = judged(reads, notes, steadyTake);
    const lagNow = lags.at(-1);
    await page.eval(`localStorage.removeItem('rp.fx'); localStorage.setItem('rp.monitor.on', '0')`);
    await throwAwayIfAny();
    check('free-fx-readout', good(j) && Math.abs(lagNow - lagBefore) <= 0.04 + 1e-9 /* 19 Dec: two steps of the lag's 0.02 s measure. One opening's lag
      lands anywhere from 0.12 to 0.16 s with nothing changed (no effects either time: 0.04 apart in 1 of 10 runs); with
      the effects on it averages the same 0.14 s (11 runs). One step was tighter than the measure itself */,
      `every effect at its strongest (Like a phone, a long echo, a big hall) and Hear yourself at its top: the readout ${lagNow} s behind the voice (${lagBefore} s without them); ${say(j)}`);
    /* and the take is kept again from here on, as without them */
    await openFree();
    await singer(steadyTake.b64);
    await singAndRead(steadyTake.secs);
    await stop();
  }

  /* the effects under Sound: Robert's names, each with its plain line, the old app's choices;
     the Compressor not offered (held: it would put your voice 6 ms late); the first choices
     the old app's (As it is, Off, Small room); a choice heard at once and kept on the phone */
  if (want('free-fx-sound')) {
    await page.eval(`localStorage.removeItem('rp.fx')`);
    await openFree();
    await openSound();
    const groups = await page.eval(`[...document.querySelectorAll('#free-sound .fx-group')].map((g) => ({ key: g.dataset.fx, text: g.textContent,
      choices: [...g.querySelectorAll('.choice')].map((b) => ({ val: b.dataset.val, text: b.textContent, on: b.getAttribute('aria-checked') === 'true', h: b.getBoundingClientRect().height })) }))`);
    const head = await page.eval(`document.querySelector('#free-sound').textContent`);
    const F = copy.free, L = F.fx;
    /* 4 Dec: the Compressor offered too (Robert, 3 Dec), first, at the old app's Moderate */
    const wantGroups = [['comp', F.comp, F.compLine, ['off', 'gentle', 'moderate', 'strong'], 'moderate'], ['eq', F.eq, F.eqLine, ['flat', 'warm', 'bright', 'telephone'], 'flat'], ['echo', F.echo, F.echoLine, ['off', 'slap', 'eighth', 'long'], 'off'],
      ['verb', F.verb, F.verbLine, ['off', 'room', 'club', 'hall'], 'room']];
    const shapeOk = groups.length === 4 && wantGroups.every(([key, name, line, vals, first], k) => {
      const g = groups[k];
      return g && g.key === key && g.text.includes(name) && g.text.includes(line) && g.choices.map((c) => c.val).join() === vals.join() &&
        g.choices.every((c) => c.text === L[c.val] && c.h >= 44) && g.choices.filter((c) => c.on).map((c) => c.val).join() === first;
    });
    const noComp = groups.some((g) => g.key === 'comp');
    /* "kept as you sang it" moved to Help (Build 14, the line check) */
    const words = head.includes(F.effectsWhen) && !head.includes(F.effectsDry);
    /* a choice: the sound changes at once (Hear yourself's tone filters set to Brighter's),
       it is kept on the phone, and still chosen when the page is opened again */
    await page.eval(`localStorage.setItem('rp.monitor.on', '1')`);
    await openFree();
    await openSound();
    await singer(steadyTake ? steadyTake.b64 : voice([{ m: HOME, t: 0, d: 6 }]).b64);
    await page.tap('#free-start');
    await page.waitFor(S('micLive() === 1'), 8000);
    await sleep(600);
    const before = await page.eval(S('eqNow()'));
    await openSound();
    await page.tap('.fx-group[data-fx="eq"] .choice[data-val="bright"]');
    await sleep(200);
    const after = await page.eval(S('eqNow()'));
    const kept = await page.eval(`localStorage.getItem('rp.fx')`);
    await stop();
    await throwAwayIfAny();
    await openFree();
    await openSound();
    const again = await page.eval(`document.querySelector('.fx-group[data-fx="eq"] .choice[aria-checked="true"]')?.dataset.val`);
    const gains = (xs) => xs.map((x) => `${x.f} Hz ${x.gain >= 0 ? '+' : ''}${x.gain}`).join(', ');
    const live = before.length === 3 && before.every((x) => x.gain === 0) && after.length === 3 &&
      after.find((x) => x.f === 220)?.gain === -2 && after.find((x) => x.f === 2200)?.gain === 1.5 && after.find((x) => x.f === 6000)?.gain === 5;
    let keptFx = null;
    try { keptFx = JSON.parse(kept); } catch { /* not kept */ }
    check('free-fx-sound', shapeOk && noComp && words && live && keptFx?.eq === 'bright' && again === 'bright',
      `under "${F.sound}", "${F.effects}": ${groups.map((g) => `${g.key} (${g.choices.map((c) => (c.on ? '[' + c.text + ']' : c.text)).join(' / ')})`).join('; ')}; ` +
      `each with its line ${shapeOk}; the ${F.comp} offered ${noComp}; "${F.effectsWhen} ${F.effectsDry}" ${words}; ` +
      `while singing, "${L.bright}" tapped: the tone of Hear yourself ${gains(before)} became ${gains(after)}; kept on the phone ${kept}; opened again, "${again}" still chosen`);
    await openSound();
    await page.tap('.fx-group[data-fx="eq"] .choice[data-val="flat"]');
    await page.eval(`localStorage.removeItem('rp.fx'); localStorage.setItem('rp.monitor.on', '0')`);
    /* the take is kept again from here on, as before */
    if (steadyTake) {
      await openFree();
      await singer(steadyTake.b64);
      await singAndRead(steadyTake.secs);
      await stop();
    }
  }

  if (want('free-take-kept') && steadyTake) {
    const card = await page.waitFor(`!!document.querySelector('#free-take')`, 5000);
    const len = await text('#free-take-length');
    const d = await draft();
    await openFree();
    const back = await page.waitFor(`!!document.querySelector('#free-take')`, 8000);
    check('free-take-kept', card && !!d && d.points > 50 && Math.abs(d.seconds - steadyTake.secs) < 1.5 && back,
      `after Stop: "${copy.take.title}" ${card}, ${len}; on the phone before anything was decided: ${d ? `${d.seconds.toFixed(1)} s of ${steadyTake.secs.toFixed(1)}, ${d.points} points of its line` : 'nothing'}; the page opened again: still offered ${back}`);
  }

  let kept = null;
  const NAME = 'Free test take';
  if (want('free-keep', 'free-private', 'free-hear', 'free-sing-over', 'free-over-volume') && steadyTake) {
    await page.waitFor(`!!document.querySelector('#free-keep')`, 5000);
    await page.tap('#free-keep');
    const shownName = await page.eval(`document.querySelector('#free-name')?.value`);
    await page.eval(`(() => { const r = document.querySelector('#free-name'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(r, ${JSON.stringify('  ' + NAME + '  ')}); r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await page.tap('#free-save');
    const said = await page.waitFor(`document.querySelector('#free-status')?.textContent.includes(${JSON.stringify(fill(copy.free.kept, { name: NAME }))})`, 5000);
    const gone = await page.waitFor(`!document.querySelector('#free-take')`, 3000);
    const ts = await freeTakes();
    kept = ts.find((t) => t.name === NAME) ?? null;
    const noDraft = (await draft()) === null;
    /* online: its row and its recording, under the singer's account */
    let row = null;
    for (let i = 0; i < 40 && !row; i++) {
      const r = rest('GET', `/rest/v1/takes?select=id,title,kind,coach_id,audio_path,notes&student_id=eq.${singerId}`, singerToken).json ?? [];
      row = r.find((x) => x.title === NAME) ?? null;
      if (!row) await sleep(500);
    }
    if (want('free-keep')) {
      check('free-keep', /^Free sing, \d+ \w+, \d\d:\d\d$/.test(shownName) && said && gone && !!kept && kept.songId === 'free' && noDraft &&
        !!row && row.kind === 'free' && row.coach_id === null && row.notes?.app === 'free' && !!row.audio_path &&
        kept.fx?.eq === 'flat' && kept.fx?.verb === 'room' && row.notes?.fx?.eq === 'flat' && row.notes?.fx?.verb === 'room',
        `"${copy.free.keep}" offers the name "${shownName}"; named "${NAME}" and saved: "${fill(copy.free.kept, { name: NAME })}" ${said}; ` +
        `on the phone ${!!kept} (${kept ? kept.seconds.toFixed(1) + ' s' : '-'}), no longer waiting ${noDraft}; on the account: ${row ? `a take "${row.title}", kind ${row.kind}, no coach, its recording kept` : 'not there'}; ` +
        `the effects it was sung with kept beside it, on the phone ${JSON.stringify(kept?.fx)} and on the account ${JSON.stringify(row?.notes?.fx)}`);
    }
    if (want('free-private') && row) {
      const coach = rest('GET', `/rest/v1/takes?select=id&student_id=eq.${singerId}&title=eq.${encodeURIComponent(NAME)}`, coachToken);
      const anon = rest('GET', `/rest/v1/takes?select=id&title=eq.${encodeURIComponent(NAME)}`, null);
      const file = rest('POST', `/storage/v1/object/sign/takes/${row.audio_path}`, coachToken, { expiresIn: 60 });
      check('free-private', coach.status === 200 && coach.json?.length === 0 && (anon.json?.length ?? 0) === 0 && file.status >= 400,
        `the linked coach sees ${coach.json?.length} rows of it and can't open its recording (${file.status}); signed out: ${anon.json?.length ?? anon.status} rows`);
    }
  }

  if (want('free-hear') && kept) {
    /* played back, a take goes through the effects as they are set now, as in the old app:
       Warmer chosen, its tone filters on the take's sound (Hear yourself off) */
    await page.eval(`localStorage.setItem('rp.fx', JSON.stringify({ comp: 'off', eq: 'warm', echo: 'off', verb: 'off' })); localStorage.setItem('rp.monitor.on', '0')`);
    await openFree();
    await openTakes();
    await page.waitFor(`!!document.querySelector('.take-row[data-take="${kept.id}"]')`, 5000);
    const row = await text(`.take-row[data-take="${kept.id}"] .take-hear`);
    await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="${kept.id}"] .take-hear'); return !!b && !b.disabled; })()`, 8000);
    const n = await page.eval(S('starts.length'));
    await page.tap(`.take-row[data-take="${kept.id}"] .take-hear`);
    const played = await page.waitFor(S(`starts.length > ${n}`), 5000);
    const st = await page.eval(S(`starts.slice(${n}).map((x) => +x.seconds.toFixed(1))`));
    await sleep(800);
    const tone = await page.eval(S('eqNow()'));
    await page.eval(`localStorage.removeItem('rp.fx')`);
    const warm = tone.length === 3 && tone.find((x) => x.f === 220)?.gain === 4 && tone.find((x) => x.f === 2200)?.gain === -2 && tone.find((x) => x.f === 6000)?.gain === -3;
    const dashed = await page.eval(`+document.querySelector('#note-map').dataset.before`);
    await page.tap(`.take-row[data-take="${kept.id}"] .take-hear`);
    const q = await quietWithin();
    /* its menu: rename and delete (Build 14); a Free sing take is not sent to a coach */
    await page.tap(`.take-row[data-take="${kept.id}"] .take-more`);
    const menu = await page.eval(`[...document.querySelectorAll('.take-row[data-take="${kept.id}"] .take-menu button')].map((b) => b.textContent)`);
    await page.tap(`.take-row[data-take="${kept.id}"] .take-more`).catch(() => {});
    await openFree();
    check('free-hear', played && row.includes(NAME) && st.some((s) => Math.abs(s - kept.seconds) < 0.3) && dashed > 0 && quietOk(q) && menu.join() === [copy.takes.rename, copy.takes.delete].join() && warm,
      `"${copy.free.takes}" lists "${row}"; tapped, it plays (${st.join(', ')} s) with its line on the map (${dashed} points), through the effects as set now ` +
      `("${copy.free.fx.warm}": ${tone.map((x) => `${x.f} Hz ${x.gain >= 0 ? '+' : ''}${x.gain}`).join(', ')}), and tapped again it stops: ${q.quiet ? `silent in ${q.ms} ms` : 'still sounding'}; its menu: ${menu.join(', ')}`);
  }

  if (want('free-sharp-flat')) {
    await openFree();
    await throwAwayIfAny();
    const notes = [{ m: HOME + 0.35, t: 0, d: 2.2 }, { m: HOME - 0.35, t: 2.8, d: 2.2 }, { m: HOME + 0.1, t: 5.6, d: 2.2 }, { m: HOME - 0.1, t: 8.4, d: 2.2 }];
    const v = voice(notes);
    await singer(v.b64);
    const reads = await singAndRead(v.secs);
    noteSpans(reads);
    await stop();
    const j = judged(reads, notes, v);
    check('free-sharp-flat', good(j) && j[0].shown > 20 && j[1].shown < -20 && Math.abs(j[2].shown) < 20 && Math.abs(j[3].shown) < 20,
      `the same note sung 35 cents sharp, 35 flat, 10 sharp and 10 flat (the readout ${lags.at(-1)} s behind the voice): ${say(j)}`);
    await throwAwayIfAny();
  }

  if (want('free-slide')) {
    await openFree();
    const from = HOME - 5, to = HOME + 5, t0 = 1.0, secs = 1.6, hold = 1.4;
    const v = restingSlides(FFMPEG, SOURCE, STEADY, [{ t: t0, from, to, secs, hold }], tmp, { tail: 0.8 });
    writeFileSync(v.file, v.buffer);
    const x = pcm(FFMPEG, v.file);
    await singer(v.buffer.toString('base64'));
    const reads = await singAndRead(x.length / 48000);
    noteSpans(reads);
    await stop();
    const during = reads.filter((r) => r.at >= t0 + 0.2 && r.at <= t0 + secs - 0.1 && r.note != null);
    const notesSeen = [...new Set(during.map((r) => r.note))];
    let up = 0;
    for (let i = 1; i < during.length; i++) if (during[i].note >= during[i - 1].note) up++;
    const upShare = during.length > 1 ? up / (during.length - 1) : 0;
    const noWord = share(during, (r) => r.close === null && r.word === '');
    const held = reads.filter((r) => r.at >= t0 + secs + 0.5 && r.at <= t0 + secs + hold - 0.2);
    const onTop = share(held, (r) => r.note === to && r.close === 'on');
    const line = await page.eval(`(() => { const d = document.querySelector('#note-map').drawn; return d.you.filter((p) => Number.isFinite(p.m)).map((p) => [p.t, p.m]); })()`);
    check('free-slide', notesSeen.length >= 6 && upShare >= 0.85 && noWord >= 0.7 && onTop >= 0.7,
      `a real voice sliding from ${keyNameOf(from)} up to ${keyNameOf(to)} in ${secs} s, then holding: on the way it named ${notesSeen.map(keyNameOf).join(', ')} ` +
      `(rising ${Math.round(100 * upShare)}% of the time), with no on/high/low ${Math.round(100 * noWord)}% of the time; held at the top: "${copy.train.readOn}" on ${keyNameOf(to)} ${Math.round(100 * onTop)}%; your line drawn with ${line.length} points`);
    await throwAwayIfAny();
  }

  for (const [name, notes, who] of [
    ['free-low', [{ m: 40, t: 0, d: 2.2 }, { m: 45, t: 2.8, d: 2.2 }, { m: 43, t: 5.6, d: 2.2 }], 'a bass'],
    ['free-high', [{ m: 84, t: 0, d: 2.2 }, { m: 81, t: 2.8, d: 2.2 }, { m: 79, t: 5.6, d: 2.2 }, { m: 81.1, t: 8.4, d: 2.2 }], 'a soprano'],
  ]) {
    if (!want(name)) continue;
    await openFree();
    const v = voice(notes);
    await singer(v.b64);
    const reads = await singAndRead(v.secs);
    noteSpans(reads);
    await stop();
    const j = judged(reads, notes, v);
    /* the map was there: each note inside the view while it was held */
    const inMap = notes.map((n) => share(inside(reads, n), (r) => r.lo < n.m && r.hi > n.m));
    check(name, good(j) && inMap.every((s) => s >= 0.95),
      `the same real voice moved to ${who}'s notes, with no range set first: ${say(j)}; each note in view on the map ${inMap.map((s) => Math.round(100 * s) + '%').join(', ')} of the time`);
    await throwAwayIfAny();
  }

  if (want('free-no-zoom')) {
    /* (the view's top and bottom are kept to two places, so a hundredth either way is rounding) */
    const sp = [...spans];
    const lo = Math.min(...sp), hi = Math.max(...sp);
    check('free-no-zoom', sp.length > 0 && hi - lo <= 0.02 && rows.size === 1 && [...rows][0] === 30,
      `over every note sung, from a bass's E2 to a soprano's C6: the map always showed ${lo.toFixed(2)} half steps, ${[...rows].join(' / ')} px each (never zoomed)`);
  }

  if (want('free-throw')) {
    await openFree();
    await singer(voice([{ m: HOME, t: 0, d: 1.6 }]).b64);
    await singAndRead(2.6);
    await stop();
    await page.waitFor(`!!document.querySelector('#free-throw')`, 5000);
    await page.tap('#free-throw');
    const gone = await page.waitFor(`!document.querySelector('#free-take')`, 3000);
    const said = await text('#free-status');
    const noDraft = (await draft()) === null;
    await page.tap('#free-undo');
    const back = await page.waitFor(`!!document.querySelector('#free-take')`, 3000);
    await sleep(300);
    const again = (await draft()) !== null;
    await page.tap('#free-throw');
    const none = (await freeTakes()).filter((t) => t.name !== NAME).length === 0;
    check('free-throw', gone && said.includes(copy.free.thrown) && noDraft && back && again && none,
      `"${copy.free.throwAway}": the take goes ${gone} ("${said}"), not kept on the phone ${noDraft}; "${copy.take.undo}" brings it back ${back}, kept again ${again}; nothing saved ${none}`);
  }

  if (want('free-leave')) {
    await openFree();
    await throwAwayIfAny();
    await singer(voice([{ m: HOME, t: 0, d: 3 }]).b64);
    await page.tap('#free-start');
    await page.waitFor(S('micLive() === 1'), 10000);
    await sleep(2200);
    await page.tap('#tab-home');
    const q = await quietWithin();
    await sleep(400);
    const d = await draft();
    await go('/sing/free', `!!document.querySelector('#free-start')`);
    const offered = await page.waitFor(`!!document.querySelector('#free-take')`, 8000);
    check('free-leave', quietOk(q) && q.mic === 0 && !!d && offered,
      `the menu mid-take: ${q.quiet ? `silent in ${q.ms} ms` : 'still sounding'}, mic open ${q.mic}; what was sung kept on the phone (${d ? d.seconds.toFixed(1) + ' s' : 'nothing'}), offered on coming back ${offered}`);
    await throwAwayIfAny();
  }

  if (want('free-mic-refused')) {
    await openFree();
    await page.eval(`window.__mirror.on = false; window.__mirror.atOnce = false`);
    await allowMic(false);
    await page.tap('#free-start');
    const said = await page.waitFor(`document.querySelector('#mic-line')?.textContent.includes(${JSON.stringify(copy.free.micRefused)})`, 8000);
    await sleep(600);
    const note = await text('#free-note');
    const take = await page.eval(`!!document.querySelector('#free-take')`);
    const startAgain = await text('#free-start');
    await allowMic(true);
    check('free-mic-refused', said && note === '–' && !take && startAgain === copy.free.start,
      `the mic refused: "${copy.free.micRefused}" ${said}; nothing named ("${note}"), no take, Start ready again ("${startAgain}")`);
  }

  if (want('free-sing-over', 'free-over-volume') && kept) {
    await openFree();
    await throwAwayIfAny();
    await openTakes();
    await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="${kept.id}"] .take-sing-over'); return !!b && !b.disabled; })()`, 8000);
    await page.tap(`.take-row[data-take="${kept.id}"] .take-sing-over`);
    const chip = await page.waitFor(`document.querySelector('#free-over')?.textContent.includes(${JSON.stringify(fill(copy.free.overNow, { name: NAME }))})`, 3000);
    await sleep(500);
    const dashedBefore = await page.eval(`+document.querySelector('#note-map').dataset.before`);
    /* sung over: the singer a few notes higher */
    const notes = [{ m: HOME + 4, t: 0, d: 2.2 }, { m: HOME + 7, t: 2.8, d: 2.2 }];
    const v = voice(notes);
    await singer(v.b64);
    const n = await page.eval(S('starts.length'));
    const reads = await singAndRead(Math.min(kept.seconds, v.secs) - 0.5);
    const st = await page.eval(S(`starts.slice(${n}).filter((x) => x.seconds > 1).map((x) => +x.seconds.toFixed(1))`));
    const drawn = await page.eval(`(() => { const c = document.querySelector('#note-map'); return { before: +c.dataset.before, you: +c.dataset.you }; })()`);
    let gains = null;
    if (want('free-over-volume')) {
      await page.tap('#free-open-sound');
      const max = await page.eval(`+document.querySelector('#over-volume')?.max`);
      const g100 = await page.eval(S(`playing().filter((p) => p.seconds > 1).map((p) => p.gain)`));
      await slide('#over-volume', 200);
      await sleep(300);
      const g200 = await page.eval(S(`playing().filter((p) => p.seconds > 1).map((p) => p.gain)`));
      gains = { max, g100: g100[0], g200: g200[0] };
    }
    await stop();
    const newTake = await page.waitFor(`!!document.querySelector('#free-take')`, 5000);
    const j = judged(reads, notes, v);
    if (want('free-sing-over')) {
      check('free-sing-over', chip && dashedBefore > 0 && st.some((s) => Math.abs(s - kept.seconds) < 0.3) && drawn.before > 0 && drawn.you > 0 &&
        j.every((x) => x.named >= 0.9) && newTake,
        `"${copy.free.singOver}" on "${NAME}": "${fill(copy.free.overNow, { name: NAME })}" ${chip}, its line dashed on the map before Start (${dashedBefore} points); ` +
        `Start plays it (${st.join(', ')} s) while you sing: both lines drawn (dashed ${drawn.before}, yours ${drawn.you} points), your notes named: ${say(j)}; Stop: a new take to keep ${newTake}`);
    }
    if (want('free-over-volume') && gains) {
      const ratio = gains.g200 / gains.g100;
      check('free-over-volume', gains.max === 200 && Math.abs(ratio - 2) < 0.05,
        `"${copy.free.takeVolume}": at its top (shown as 100% since 2 Dec, the volume as before) the take plays at ${ratio.toFixed(2)} times its middle's (shown as 50%), while singing over it`);
    }
    if (SHOTS) await shot('free-2-over');
    await throwAwayIfAny();
    await page.tap('#over-stop');
  }

  /* ---------------- the page ---------------- */
  if (want('pages-360')) {
    const out = [];
    for (const [w, h] of [[390, 844], [360, 740]]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await openFree();
      /* everything open: the take card, the takes, the sound */
      await singer(voice([{ m: HOME, t: 0, d: 1.4 }]).b64);
      await singAndRead(2.2);
      await stop();
      await page.waitFor(`!!document.querySelector('#free-take')`, 5000);
      await openTakes();
      await page.tap('#free-open-sound');
      await sleep(600);
      const r = await page.eval(`(() => { const small = [...document.querySelectorAll('main button, main input')].filter((e) => { const b = (e.closest('label') || e).getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44) && e.type !== 'range'; });
        return { scroll: document.documentElement.scrollWidth > innerWidth, small: small.map((e) => e.id || e.className || e.textContent).slice(0, 4) }; })()`);
      out.push({ w, ...r });
      await page.tap('#free-keep');
      await sleep(300);
      const r2 = await page.eval(`(() => { const small = [...document.querySelectorAll('main button, main input')].filter((e) => { const b = (e.closest('label') || e).getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44) && e.type !== 'range'; });
        return { scroll: document.documentElement.scrollWidth > innerWidth, small: small.map((e) => e.id || e.className || e.textContent).slice(0, 4) }; })()`);
      out.push({ w, naming: true, ...r2 });
      await openFree();
      await throwAwayIfAny();
    }
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const bad = out.filter((o) => o.scroll || o.small.length);
    check('pages-360', bad.length === 0, out.map((o) => `${o.naming ? 'naming a take' : 'Free sing, all open'} at ${o.w}: ${o.scroll ? 'scrolls sideways' : 'fits'}${o.small.length ? ', small: ' + o.small.join(', ') : ''}`).join('; '));
  }
  if (want('pages-words')) {
    await openFree();
    await singer(voice([{ m: HOME, t: 0, d: 1.4 }]).b64);
    await singAndRead(2.2);
    await stop();
    await page.waitFor(`!!document.querySelector('#free-take')`, 5000);
    await openTakes();
    await page.tap('#free-open-sound');
    await sleep(600);
    const stray = await strayWords(page);
    await throwAwayIfAny();
    await go('/sing', `!!document.querySelector('#door-free')`);
    stray.push(...(await strayWords(page)));
    check('pages-words', stray.length === 0, stray.length ? 'words not from the copy: ' + stray.join(' | ') : 'every word on Free sing (take, takes and sound open) and on Sing is from the copy');
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  try {
    const t = clearTestTakes();
    console.log(`cleaned up: ${t.rows} take rows and ${t.files} recordings of the test singer`);
  } catch (e) {
    console.log('FAIL cleanup - ' + (e.message || e));
    results.push({ name: 'cleanup', ok: false });
  }
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
