/* How close the suggested parts come (Build 16, Part 3): a measurement, not a
   pass or fail. In a real Chrome, offline, each song is put on the phone as a
   split song and Parts is opened; the app reads the song's sung line from the
   voice and suggests the parts, as it does for a singer. Printed: the parts
   found, and for a song whose sections are known, how far each true edge is
   from the nearest suggested edge, and whether the repeats were named alike.
   SONGS: name=voice.mp3,music.mp3[,truth] separated by ";". truth is
   name@start-end|name@start-end... in seconds. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const songs = (process.env.SONGS || '').split(';').filter(Boolean).map((s) => {
  const [name, rest] = s.split('=');
  const [voice, music, truth] = rest.split(',');
  return { name, voice, music, truth: truth ? truth.split('|').map((t) => { const [n, r] = t.split('@'); const [a, b] = r.split('-').map(Number); return { name: n, start: a, end: b }; }) : null };
});
const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({});
const { page } = env;
try {
  await page.cutOff('*supabase.co*');
  await page.addInitScript(PROBE);
  let n = 0;
  for (const song of songs) {
    const id = 'measure-' + ++n;
    await page.goto(URL_APP + '?m=' + n + '#/sing');
    await page.waitFor(`!!document.querySelector('h1')`, 10000);
    for (const [k, f] of [['voice', song.voice], ['music', song.music]]) {
      const b64 = readFileSync(f).toString('base64');
      await page.eval(`(window.__p = window.__p || {})[${JSON.stringify(k)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
    }
    await page.eval(`(async () => { const P = window.__p;
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
        q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
        q.onsuccess = () => ok(q.result); q.onerror = no; });
      const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
      await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite');
        t.objectStore('songs').put({ id: ${JSON.stringify(id)}, title: ${JSON.stringify(song.name)}, created: Date.now(), fileName: 'm.mp3', file: P.voice, seconds: secs,
          state: 'ready', voice: P.voice, music: P.music });
        t.oncomplete = ok; });
      db.close(); })()`);
    const t0 = Date.now();
    await page.goto(URL_APP + '?m2=' + n + '#/sing/part/' + id);
    const ok = await page.waitFor(`!!localStorage.getItem('rp.songparts.${id}')`, 600000);
    const kept = JSON.parse(await page.eval(`localStorage.getItem('rp.songparts.${id}')`) || 'null');
    const parts = kept?.parts ?? [];
    /* RP_DUMP=dir: the line the app read, for measuring the suggester without a browser */
    if (process.env.RP_DUMP) {
      const line = await page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
        const v = await new Promise((ok) => { const r = db.transaction(['lines'], 'readonly').objectStore('lines').getAll(); r.onsuccess = () => ok(r.result); });
        db.close(); const x = v.find((l) => String(l.id).includes(${JSON.stringify(id)})) ?? v[v.length - 1];
        return x ? JSON.stringify({ id: x.id, hop: x.hop, total: x.seconds, m: Array.from(x.m, (v) => (Number.isFinite(v) ? v : null)), keys: Object.keys(x) }) : null; })()`);
      (await import('node:fs')).writeFileSync(process.env.RP_DUMP + '/' + song.name + '.json', line ?? 'null');
    }
    console.log(`\n${song.name}: ${ok ? parts.length + ' parts' : 'nothing suggested'} (read in ${Math.round((Date.now() - t0) / 1000)} s)`);
    for (const p of parts) console.log(`  ${p.name.padEnd(13)} ${p.start.toFixed(1)}–${p.end.toFixed(1)}`);
    if (song.truth && parts.length) {
      const edges = parts.flatMap((p) => [p.start, p.end]);
      const off = song.truth.flatMap((t) => [t.start, t.end]).map((e) => Math.min(...edges.map((x) => Math.abs(x - e))));
      const within = (s) => off.filter((o) => o <= s).length;
      console.log(`  true edges ${off.length}: nearest suggested edge ${off.map((o) => o.toFixed(1)).join(', ')} s`);
      console.log(`  within 2 s: ${within(2)} of ${off.length}; within 5 s: ${within(5)}; median ${off.slice().sort((a, b) => a - b)[off.length >> 1].toFixed(1)} s`);
      /* each true section's name: the suggested part that covers most of it */
      const named = song.truth.map((t) => {
        const best = parts.map((p) => ({ p, o: Math.max(0, Math.min(p.end, t.end) - Math.max(p.start, t.start)) })).sort((a, b) => b.o - a.o)[0];
        return `${t.name}→${best && best.o > 0 ? best.p.name : 'none'}`;
      });
      console.log('  named: ' + named.join(', '));
    }
  }
} finally {
  await env.close();
  server.close();
}
