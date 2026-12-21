/* The count-in (Build 20, Part 1.1, Robert, 18 Dec): the lead note lands exactly one beat after the count-in's last
   beep, in every exercise, routine and session step. Measured from what is heard: the app's own sound output is
   recorded in a real Chrome on the built app (tests/audio-tap.mjs), and each beep and the first piano note are found
   in the recording where they start out of silence. A check fails if the lead note is more than 10 thousandths of a
   second off its beat, or a beep more than 10 off the beat before it.
     node tests/countin.test.mjs          (ONLY=train-mum,session works too; COUNTIN_OUT=dir keeps the recordings;
                                          RP_LIVE_URL=the live app's address measures the live site)
   Before the fix (Build 19's rhythm report) the beeps came on the phone's timers and the lead 40 to 55 late. */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { launch, sleep } from './chrome.mjs';
import { ANDROID, PROBE, serve } from './harness.mjs';
import { TAP, onsets, wav } from './audio-tap.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const KEEP = process.env.COUNTIN_OUT ? resolve(process.env.COUNTIN_OUT) : null;
if (KEEP) mkdirSync(KEEP, { recursive: true });
const OFF = 0.010;
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const DAY = `(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`;
/* each case: where the step is, and what to set first. Train exercises at several speeds and lead lengths (Octave
   leaps has a 2-beat lead, Consonant pops a half-beat one), a routine's step and Today's session's step. */
const SESSION = `localStorage.setItem('rp.coach.now.out', JSON.stringify({ mins: 10, feel: 'good', queue: [{ kind: 'ex', ex: 'mum', difficulty: 1, role: 'warmup' }, { kind: 'ex', ex: 'hum', difficulty: 1, role: 'focus' }], at: 0, takes: [], day: ${DAY} }))`;
const CASES = [
  ...['mum', 'nay', 'octleap', 'pops', 'turns', 'harm3', 'liptrill'].map((id) => ({ name: 'train-' + id, route: '/train/ex/' + id })),
  /* Build 22 (Robert, 21 Dec): at 75% speed the count-in, the lead and the notes all stretch together */
  { name: 'train-mum-75', route: '/train/ex/mum', set: `localStorage.setItem('rp.speed.out.mum', '75')` },
  { name: 'routine-daily', route: '/train/routine/daily/2' },
  { name: 'session', route: '/home/session', set: SESSION },
].filter((c) => !ONLY.length || ONLY.includes(c.name));

const tmp = mkdtempSync(join(tmpdir(), 'rp-countin-'));
const SILENCE = join(tmp, 'silence.wav');
spawnSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '120', SILENCE]);
/* RP_LIVE_URL=https://.../app/ measures the live site instead of the build here (the live walk) */
const LIVE = process.env.RP_LIVE_URL || '';
const { server, ORIGIN, URL_APP } = LIVE ? { server: { close() {} }, ORIGIN: new URL(LIVE).origin, URL_APP: LIVE.replace(/\/?$/, '/') + 'index.html' } : await serve(REPO, APP);
const env = await launch({ mic: SILENCE, allowMic: true });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(TAP);
await page.addInitScript(ANDROID);
await page.addInitScript(PROBE);
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
const errors = [];
page.on?.('pageerror', (e) => errors.push(String(e)));
let loads = 0;
const ms = (s) => Math.round(s * 10000) / 10;
try {
  /* one recording of one case; the case is recorded again once if it's off (the test browser's sound can stall
     under load: what the app asks for is the same each time), and fails only if both are off */
  const measure = async (cs) => {
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#today')`, 8000);
    await page.eval(`localStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 47, hi: 72, at: '2026-11-23T00:00:00Z', by: 'test' }));
      localStorage.setItem('rp.headphones', '1'); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1'); ${cs.set ?? ''}`);
    await page.goto(URL_APP + '?load=' + ++loads + '#' + cs.route);
    if (!(await page.waitFor(`!!document.querySelector('#ex-start')?.dataset.beat`, 10000))) return { ok: false, detail: 'no sung Start on ' + cs.route };
    const { beat, first } = await page.eval(`(() => { const d = document.querySelector('#ex-start').dataset; return { beat: +d.beat, first: +d.first }; })()`);
    await page.eval(`window.__tap.chunks = []; window.__tap.notes = []; window.__tap.first = null; window.__tap.on = true`);
    await page.tap('#ex-start');
    /* the count-in, the lead and a little after */
    await sleep((3 * beat + first + 1.2) * 1000 + 600);
    await page.eval(`window.__tap.on = false`);
    const rate = await page.eval(`window.__tap.rate`);
    /* what the app asked for, on its clock: each sound's start time (a beep is the app's own short sound) */
    const asked = await page.eval(`window.__tap.notes.map((n) => ({ at: n.when > 0 ? n.when : n.now, beep: !!(n.url && n.url.startsWith('data:')) }))`);
    const askedBeeps = asked.filter((x) => x.beep).map((x) => x.at), askedNotes = asked.filter((x) => !x.beep).map((x) => x.at);
    const n = await page.eval(`window.__tap.chunks.length`);
    const parts = [];
    for (let i = 0; i < n; i += 20) {
      const b64 = await page.eval(`(() => { const c = window.__tap.chunks.slice(${i}, ${i + 20}); const len = c.reduce((a, x) => a + x.length, 0);
        const all = new Float32Array(len); let o = 0; for (const x of c) { all.set(x, o); o += x.length; }
        let s = ''; const u = new Uint8Array(all.buffer); for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s); })()`);
      const buf = Buffer.from(b64, 'base64');
      parts.push(new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4));
    }
    const all = new Float32Array(parts.reduce((a, x) => a + x.length, 0));
    let o = 0;
    for (const x of parts) { all.set(x, o); o += x.length; }
    await page.tap('#ex-close').catch(() => {});
    await page.tap('#ex-pause').catch(() => {});
    if (KEEP) writeFileSync(join(KEEP, cs.name + '.wav'), wav(all, rate));
    /* heard: the three beeps, then the lead (the first note of the piano, `first` into the exercise's timeline) */
    const on = onsets(all, rate);
    if (on.length < 4) return { ok: false, detail: `heard ${on.length} sounds starting (want 3 beeps and the lead)` };
    const [b1, b2, b3, lead] = on;
    const beeps = [b2 - b1 - beat, b3 - b2 - beat];
    const leadOff = lead - b3 - beat - first;
    const ok = Math.abs(leadOff) <= OFF && beeps.every((d) => Math.abs(d) <= OFF);
    return { ok, detail: `beat ${ms(beat)} ms; heard beeps ${ms(b2 - b1)}, ${ms(b3 - b2)} apart (${beeps.map(ms).map((v) => (v >= 0 ? '+' : '') + v).join(', ')} off); ` +
      `the lead ${ms(lead - b3)} after the last beep, ${leadOff >= 0 ? '+' : ''}${ms(leadOff)} ms off its beat` +
      (askedBeeps.length && askedNotes.length ? `; asked for: the lead ${ms(Math.min(...askedNotes) - askedBeeps.at(-1))} after the last beep` : '') };
  };
  for (const cs of CASES) {
    let r = await measure(cs);
    if (!r.ok && !/no sung Start/.test(r.detail)) {
      const again = await measure(cs);
      r = { ok: again.ok, detail: again.detail + ` (recorded again; the first: ${r.detail})` };
    }
    check(cs.name, r.ok, r.detail);
  }
  if (!ONLY.length || ONLY.includes('speed-together')) {
    /* Build 22: the gear has Speed (50% to 125%, in 5s) and Difficulty; at 75% the piano's notes and the bubbles are both
       4/3 as late, so what's scored is still where the bubbles are */
    const read = async (pct) => {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train');
      await page.waitFor(`!!document.querySelector('#today')`, 8000);
      await page.eval(`localStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 47, hi: 72, at: '2026-11-23T00:00:00Z', by: 'test' }));
        localStorage.setItem('rp.headphones', '1'); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1');`);
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/mum');
      await page.waitFor(`!!document.querySelector('#ex-start')?.dataset.beat`, 10000);
      await page.tap('#ex-gear');
      await page.waitFor(`!!document.querySelector('#speed')`, 3000);
      const slider = await page.eval(`(() => { const r = document.querySelector('#speed'); return r && { min: r.min, max: r.max, step: r.step, v: r.value, shown: document.querySelector('#speed-shown')?.textContent, level: !!document.querySelector('#jump-level') }; })()`);
      if (pct !== 100) await page.eval(`(() => { const r = document.querySelector('#speed'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '${pct}'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await sleep(200);
      const piano = await page.eval(`(() => { const d = document.querySelector('#ex-start').dataset; return { beat: +d.beat, sung: +d.firstSung, speed: +d.speed }; })()`);
      const kept = await page.eval(`localStorage.getItem('rp.speed.out.mum')`);
      await page.tap('#ex-start');
      await page.waitFor(`!!document.querySelector('#bubbles')?.dataset.firstNote`, 6000);
      const bub = await page.eval(`(() => { const d = document.querySelector('#bubbles').dataset; return { first: +d.firstNote, end: +d.lastEnd }; })()`);
      await page.tap('#ex-pause').catch(() => {});
      return { slider, piano, bub, kept };
    };
    const a = await read(100), b = await read(75);
    const k = 4 / 3, near = (x, y) => Math.abs(x - y) <= 2;
    const ok = a.slider?.min === '50' && a.slider.max === '125' && a.slider.step === '5' && a.slider.v === '100' && a.slider.shown === '100%' && a.slider.level
      && b.piano.speed === 75 && b.kept === '75' && Math.abs(b.piano.beat / a.piano.beat - k) < 0.001
      && near(b.piano.sung, a.piano.sung * k) && near(b.bub.first, a.bub.first * k) && near(b.bub.end, a.bub.end * k)
      && near(b.bub.first - b.piano.sung, (a.bub.first - a.piano.sung) * k);
    check('speed-together', ok, `the gear ${JSON.stringify(a.slider)}; at 100%: beat ${ms(a.piano.beat)} ms, first sung note ${a.piano.sung} ms, bubbles ${a.bub.first} to ${a.bub.end} ms; ` +
      `at 75% (kept "${b.kept}"): beat ${ms(b.piano.beat)} ms, first sung note ${b.piano.sung} ms, bubbles ${b.bub.first} to ${b.bub.end} ms`);
  }
  if (!ONLY.length || ONLY.includes('session-gear')) {
    /* Build 22: a session step has the gear too, with Speed and Difficulty */
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#today')`, 8000);
    await page.eval(`localStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 47, hi: 72, at: '2026-11-23T00:00:00Z', by: 'test' }));
      localStorage.setItem('rp.headphones', '1'); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1'); ${SESSION}`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/home/session');
    const gear = await page.waitFor(`!!document.querySelector('#step-label') && !!document.querySelector('#ex-gear')`, 8000);
    if (gear) await page.tap('#ex-gear');
    const rows = gear && (await page.waitFor(`!!document.querySelector('#speed')`, 3000)) ? await page.eval(`({ speed: !!document.querySelector('#speed'), level: !!document.querySelector('#jump-level') })`) : null;
    check('session-gear', !!rows?.speed && rows.level, `the step's gear ${gear}; its rows ${JSON.stringify(rows)}`);
  }
  check('no-page-errors', errors.length === 0, errors.slice(0, 2).join(' | '));
} catch (e) {
  check('setup', false, String(e.message || e).split('\n')[0]);
} finally {
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `${failed} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
