/* Pictures for the 2 Dec report: Free sing's effects, Library, Your takes, a kind's
   takes with Delete asked. Not signed in; a few takes made on the phone from the
   singer's own voice (RP_SPLIT), nothing online. OUT=dir */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const OUT = process.env.OUT;
const PREFIX = process.env.RP_SPLIT;
const { server, URL_APP } = await serve(REPO, join(REPO, 'app'));
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true });
const { page } = env;
await page.addInitScript(PROBE);
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
let n = 0;
const go = async (hash, ready) => { await page.goto(URL_APP + '?s=' + ++n + '#' + hash); await page.waitFor(ready, 15000); await sleep(600); };
async function shot(name, sel) {
  const box = await page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel || 'main')}); e.scrollIntoView({ block: 'start' }); const r = e.getBoundingClientRect();
    return { x: 0, y: Math.max(0, r.top + scrollY - 8), width: innerWidth, height: Math.min(1400, r.height + 16) }; })()`);
  await sleep(300);
  const r = await page.c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } });
  writeFileSync(join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
}
try {
  await go('/sing', `!!document.querySelector('#door-learn')`);
  const b64 = readFileSync(`${PREFIX}-voice30.mp3`).toString('base64');
  await page.eval(`(async () => {
    const mp3 = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' });
    const ctx = new OfflineAudioContext(1, 48000 * 30, 48000); const buf = await ctx.decodeAudioData(await mp3.arrayBuffer());
    const wavOf = (from, secs) => { const x = buf.getChannelData(0).slice(48000 * from, 48000 * (from + secs)); const k = x.length, dv = new DataView(new ArrayBuffer(44 + k * 2));
      const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + k * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, k * 2, true);
      for (let i = 0; i < k; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Blob([dv.buffer], { type: 'audio/wav' }); };
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const line = (secs) => ({ t: Float32Array.from({ length: secs * 20 }, (_, i) => i * 0.05), m: Float32Array.from({ length: secs * 20 }, () => 60) });
    const T = Date.now(), H = 3600e3;
    const take = (id, name, at, secs, more) => ({ id, songId: 'free', songTitle: name, created: at, audio: wavOf(8, secs), seconds: secs, songAt: 0, line: line(secs),
      anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true, ...more });
    await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
      t.objectStore('takes').put(take('s1', 'Warm-up hum', T - 2 * H, 42));
      t.objectStore('takes').put(take('s2', 'High notes', T - 26 * H, 95));
      t.objectStore('takes').put({ ...take('s3', 'Sirens', T - 5 * H, 31), songId: 'ex:siren', free: undefined, exercise: { id: 'siren', notes: [[55, 0.5, 1]] } });
      t.oncomplete = ok; });
    db.close();
  })()`);
  /* Free sing, Sound open, effects in view */
  await go('/sing/free', `!!document.querySelector('#free-start')`);
  await page.tap('#free-open-sound');
  await page.waitFor(`!!document.querySelector('#free-sound .fx-group')`, 5000);
  await page.tap('.fx-group[data-fx="verb"] .choice[data-val="hall"]');
  await shot('1-effects', '#free-sound');
  await page.tap('.fx-group[data-fx="verb"] .choice[data-val="room"]');
  await page.eval(`localStorage.removeItem('rp.fx')`);
  /* Library and Your takes */
  await go('/library', `!!document.querySelector('#library-takes-count')?.textContent`);
  await shot('2-library');
  await go('/library/takes', `[...document.querySelectorAll('.folder-count')].every((x) => x.textContent)`);
  await shot('3-your-takes');
  await go('/library/takes/free', `document.querySelectorAll('.library-takes .take-row').length === 2`);
  await page.tap('.take-row[data-take="s2"] .take-more');
  await page.tap('.take-row[data-take="s2"] .take-delete');
  await sleep(300);
  await shot('4-delete-asked');
  console.log('pictures made');
} finally {
  await env.close();
  server.close();
}
