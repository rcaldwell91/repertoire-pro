/* Looking back on a paused note map (Build 21, Part 2, item 1, Robert, 19 Dec): when an exercise (in Train, a session,
   a routine or Your exercises: one screen, the bubbles) is paused, the singer can drag the map sideways to look back at
   what they sang, their line and the bubbles with it. Start or Resume snaps the map back to where it stopped and
   carries on from there. While singing the map doesn't drag. The same for Free sing and the song player (one map, the
   song map) when stopped.
     - ex-drag-back: paused mid-exercise, a drag to the right moves the view back by what was dragged, and your line is
       drawn in the view looked back at
     - ex-resume: Resume puts the view back where it stopped (looked back 0) and carries on from there, not from the
       spot dragged to
     - ex-no-drag-singing: a drag while singing moves nothing
     - free-drag-back: Free sing stopped: the same drag looks back, with your line; Start again snaps back, and a drag
       while singing moves nothing
     - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. Needs RP_SPLIT (the split test song: its voice part is the mic). */
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { readFileSync } from 'node:fs';
import { ANDROID, MIRROR, PROBE, serve } from './harness.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...n) => !ONLY.length || n.some((x) => ONLY.includes(x));
const results = [];
function check(name, ok, detail) {
  if (!want(name)) return;
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (!process.env.RP_SPLIT) throw new Error('RP_SPLIT must name the split test song (web/docs/test-recordings.md)');
/* the song's voice part as the mic: singing from its first second */
const MIC = process.env.RP_SPLIT + '-voice30.mp3';

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: MIC, allowMic: false });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(ANDROID);
await page.addInitScript(MIRROR);
await page.addInitScript(PROBE);
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
const errors = [];
page.on?.('pageerror', (e) => errors.push(String(e)));
let loads = 0;
const open = async (route) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#/train');
  await page.waitFor(`!!document.querySelector('main')`, 8000);
  await page.eval(`localStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 47, hi: 72, at: '2026-11-23T00:00:00Z', by: 'test' }));
    localStorage.setItem('rp.headphones', '1'); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1');`);
  await page.goto(URL_APP + '?load=' + ++loads + '#' + route);
};
/* the singer: the song's voice part, sung into the mic (the mirror, as the other checks) */
const VOICE = readFileSync(MIC).toString('base64');
const singer = (atOnce) => page.eval(`window.__mirror.on = true; window.__mirror.atOnce = ${atOnce}; window.__mirror.load(${JSON.stringify(VOICE)})`);
/* a drag across the map with the mouse (pointer events), by dx */
const drag = async (sel, dx) => {
  const r = await page.eval(`(() => { const b = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  const m = (type, x) => page.c.send('Input.dispatchMouseEvent', { type, x, y: r.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await m('mousePressed', r.x - dx / 2);
  for (let k = 1; k <= 8; k++) await m('mouseMoved', r.x - dx / 2 + (dx * k) / 8);
  await m('mouseReleased', r.x + dx / 2);
  await sleep(300);
};
const map = (sel) => page.eval(`(() => { const d = document.querySelector(${JSON.stringify(sel)})?.dataset ?? {}; return { now: +d.now, back: +(d.back ?? 0), you: +(d.you ?? 0) }; })()`);

try {
  if (want('ex-drag-back', 'ex-resume', 'ex-no-drag-singing')) {
    await open('/train/ex/mum');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 10000);
    await singer(false);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-pause:not([disabled])')`, 10000);
    await sleep(20000);
    /* while singing: a drag moves nothing */
    const a = await map('#bubbles');
    await drag('#bubbles', 160);
    const b = await map('#bubbles');
    check('ex-no-drag-singing', b.back === 0 && b.now >= a.now, `while singing, after a 160 px drag: looked back ${b.back} s; the view went on from ${a.now} to ${b.now}; your line ${a.you} points`);
    await page.tap('#ex-pause');
    await sleep(800);
    const p = await map('#bubbles');
    await drag('#bubbles', 160);
    const d = await map('#bubbles');
    /* the map is 4 s across (390 px less the names): 160 px is about 2 s */
    check('ex-drag-back', d.back > 1 && d.back < 3.5 && Math.abs(d.now - (p.now - d.back)) < 0.05 && d.you > 0,
      `paused at ${p.now} s; after a 160 px drag: looked back ${d.back} s, the view at ${d.now} s, your line drawn ${d.you} points`);
    await page.tap('#ex-pause');            /* Resume */
    await sleep(1500);
    const r = await map('#bubbles');
    check('ex-resume', r.back === 0 && r.now >= p.now - 0.05 && r.now < p.now + 6,
      `after Resume: looked back ${r.back} s; the view at ${r.now} s, carrying on from where it stopped (${p.now} s), not from the spot dragged to (${d.now} s)`);
    await page.tap('#ex-pause');
  }

  if (want('free-drag-back')) {
    await open('/sing/free');
    await page.waitFor(`!!document.querySelector('#free-start')`, 10000);
    await singer(true);
    await page.tap('#free-start');
    /* the voice part's first seconds are the song's opening, before anyone sings */
    await sleep(16000);
    await drag('#note-map', 160);
    const s = await map('#note-map');
    await page.tap('#free-start');           /* Stop */
    await sleep(800);
    const p = await map('#note-map');
    await drag('#note-map', 160);
    const d = await map('#note-map');
    await page.tap('#free-start');           /* Start again */
    await sleep(1500);
    const r = await map('#note-map');
    await page.tap('#free-start');
    /* the song map is 8 s across: 160 px is about 4 s */
    check('free-drag-back', s.back === 0 && d.back > 2 && Math.abs(d.now - (p.now - d.back)) < 0.05 && d.you > 0 && r.back === 0,
      `while singing a drag looked back ${s.back} s; stopped at ${p.now} s, a 160 px drag looked back ${d.back} s with your line (${d.you} points); Start again: looked back ${r.back} s`);
  }
  check('no-page-errors', !errors.length, errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, String(e.message || e).split('\n')[0]);
} finally {
  await env.close?.();
  server.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
