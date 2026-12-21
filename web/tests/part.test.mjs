/* Practice a part of a song, by sections (Robert, 14 Dec, Build 16; first
   built 3 Dec), in a real Chrome with the sign-in service cut off (the cut
   proved). The song is the separator's real output for one song (RP_SPLIT),
   kept on the phone as a split song; the mic hears a real voice.
   - Sing has its own door; a song has a switch at the top: Whole song | Parts.
   - Parts are suggested from the song's sung line, in order, and kept.
   - Edit parts: rename, move an edge, remove with Undo, add; kept after a reload.
   - A part: the strip, the note map, three sliders, "Sing the [part]".
   - Play it on repeat loops the part; slowed, the part is made at that speed
     and loops (never played faster or slower); another key keeps its length.
   - Sing: one pass of the part, heard and kept as a take of that part, counted
     once even when Keep is tapped twice; Mark done gives the part its check.
   - Lyrics typed by the singer are kept, and nothing is fetched for them.
   - Leaving partway and coming back: the parts and their takes are still there.
   Prints one line per check; exits 1 if any fails. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';
import { clock as clockOf } from '../src/core/time.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice', 'music', 'voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song');
  process.exit(1);
}
const ALL = ['offline-proved', 'edit-first', 'part-door', 'parts-suggested', 'parts-one-main', 'song-switch', 'parts-names', 'parts-rename', 'parts-edge', 'parts-remove-undo', 'parts-add', 'parts-kept',
  'part-screen', 'part-loop', 'part-slow', 'part-key', 'part-sing', 'part-keep-twice', 'part-done', 'part-nailed', 'part-lyrics', 'part-come-back', 'part-no-fetch'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true });
const { page } = env;
const ID = 'part-test-song';
const TITLE = 'Part test song';
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const setRange = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)});
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${v});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
const long = () => page.eval(`window.__probe.starts.filter((s) => s.seconds > 1)`);

try {
  await page.cutOff('*supabase.co*');
  await page.addInitScript(PROBE);
  await go('/sing', `!!document.querySelector('h1')`);
  const reached = await page.eval(`fetch(${JSON.stringify(SUPABASE_URL)} + '/auth/v1/health').then(() => true, () => false)`);
  check('offline-proved', reached === false);
  if (reached) throw new Error('not offline');

  /* the split song on the phone */
  await page.eval(`window.__parts = {}`);
  for (const p of PARTS) {
    const b64 = readFileSync(`${PREFIX}-${p}.mp3`).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  const total = await page.eval(`(async () => {
    const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite');
      t.objectStore('songs').put({ id: ${JSON.stringify(ID)}, title: ${JSON.stringify(TITLE)}, created: Date.now(), fileName: 'test.mp3', file: P.voice, seconds: secs,
        state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 });
      t.oncomplete = ok; });
    db.close(); return secs; })()`);

  /* Edit parts opened before the parts are found (an old link, a reload): it says the line is being read, never
     "split it first" (the song is split), then shows the strip (Build 16, Part 9, caught by the screen tests) */
  await go('/sing/part/' + ID + '/edit', `!!document.querySelector('#edit-reading') || !!document.querySelector('#edit-needs-split') || !!document.querySelector('#parts-strip')`);
  const firstSaid = await page.eval(`document.querySelector('#edit-reading') ? 'reading' : document.querySelector('#edit-needs-split') ? 'needs split' : 'strip'`);
  const firstTitle = await page.eval(`document.querySelector('main h1')?.textContent ?? null`);
  const stripCame = await page.waitFor(`!!document.querySelector('#parts-strip .part-box')`, 240000);
  check('edit-first', firstSaid === 'reading' && firstTitle === copy.parts.edit && stripCame && !(await page.eval(`!!document.querySelector('#edit-needs-split')`)),
    `first "${firstSaid}" under "${firstTitle}", strip ${stripCame}`);
  await page.eval(`localStorage.removeItem('rp.songparts.${ID}')`);

  await go('/sing', `!!document.querySelector('#door-part')`);
  await page.tap('#door-part');
  const listed = await page.waitFor(`[...document.querySelectorAll('.part-song')].some((b) => b.textContent === ${JSON.stringify(TITLE)})`, 8000);
  await page.eval(`[...document.querySelectorAll('.part-song')].find((b) => b.textContent === ${JSON.stringify(TITLE)}).click()`);
  const opened = await page.waitFor(`!!document.querySelector('#song-switch')`, 10000);
  check('part-door', listed && opened && (await page.eval(`location.hash`)) === '#/sing/part/' + ID);

  /* the parts, suggested once from the song's sung line (read from the split voice on the phone) */
  const found = await page.waitFor(`document.querySelectorAll('#parts-list .parts-row').length > 0 || !!document.querySelector('#parts-none')`, 240000);
  const parts = () => page.eval(`JSON.parse(localStorage.getItem('rp.songparts.${ID}') || 'null')`);
  let kept = await parts();
  const rows = await page.eval(`[...document.querySelectorAll('#parts-list .parts-row')].map((r) => ({ id: r.dataset.part, name: r.querySelector('strong').textContent, hint: r.querySelector('.hint').textContent }))`);
  const inOrder = kept?.parts?.every((p, i, a) => p.end > p.start && (i === 0 || p.start >= a[i - 1].end - 0.01));
  check('parts-suggested', found && kept?.suggested === true && rows.length === kept.parts.length && rows.length >= 2 && inOrder
    && rows.every((r, i) => r.name === kept.parts[i].name && r.hint.endsWith(fill(copy.parts.takes, { n: 0 }))),
    rows.map((r) => `${r.name} (${r.hint})`).join('; '));
  if (!rows.length) throw new Error('no parts to practice');
  /* one main action (screen test 3): Practice on each row is quiet (Build 16, Part 9: the live walk found a big
     Practice button on every row) */
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mains = await page.eval(`[...document.querySelectorAll('main button, main a')].filter((b) => b.getBoundingClientRect().height > 0 && /gradient/.test(getComputedStyle(b).backgroundImage)).length`);
  check('parts-one-main', mains <= 1, mains + ' big buttons');

  /* the switch: Whole song opens Learn a song with the switch on Whole song; Parts comes back */
  await page.eval(`document.querySelector('#song-switch-whole').click()`);
  const whole = await page.waitFor(`location.hash === '#/sing/learn/song/${ID}' && !!document.querySelector('#song-switch')`, 8000);
  const wholeOn = await page.eval(`document.querySelector('#song-switch [aria-selected="true"]')?.textContent ?? null`);
  await page.eval(`document.querySelector('#song-switch-parts').click()`);
  const back2 = await page.waitFor(`location.hash === '#/sing/part/${ID}' && !!document.querySelector('#parts-list')`, 8000);
  check('song-switch', whole && wholeOn === copy.parts.whole && back2, `whole ${whole}, on "${wholeOn}", parts again ${back2}`);

  /* Edit parts: pick the first box, rename it */
  await page.tap('#parts-edit');
  await page.waitFor(`!!document.querySelector('#parts-strip .part-box')`, 8000);
  /* every part's name shows in full on the strip, and nothing is wider than the phone (Build 16, Part 9: the live walk
     found the strip unstyled, then too narrow for twelve names) */
  await sleep(300);
  const names = await page.eval(`({ n: document.querySelectorAll('#parts-strip .part-box').length,
    shown: [...document.querySelectorAll('#parts-strip .part-box-name')].filter((e) => e.getBoundingClientRect().width > 0 && e.scrollWidth <= e.clientWidth + 1).length,
    page: document.documentElement.scrollWidth, wide: innerWidth,
    box: (() => { const r = document.querySelector('#parts-strip-scroll').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })() })`);
  /* the sideways scroller itself sits inside the screen (Build 16, Part 9: the screen tests found it 6 past the left edge) */
  check('parts-names', names.n >= 2 && names.shown === names.n && names.page <= names.wide && names.box[0] >= 0 && names.box[1] <= names.wide, JSON.stringify(names));
  const first = kept.parts[0];
  await page.eval(`document.querySelector('#parts-strip .part-box[data-part="${first.id}"]').click()`);
  await page.waitFor(`!!document.querySelector('#part-name')`, 4000);
  await page.eval(`(() => { const i = document.querySelector('#part-name'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(i, 'My bridge'); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await page.tap('#part-name-save');
  await sleep(200);
  kept = await parts();
  const box = await page.eval(`document.querySelector('#parts-strip .part-box[data-part="${first.id}"] .part-box-name')?.textContent`);
  check('parts-rename', kept.parts[0].name === 'My bridge' && box === 'My bridge', `kept "${kept.parts[0].name}", box "${box}"`);

  /* move its end half a second earlier from the keyboard (the parts touch, so later has no room) (a drag does the same through moveEdge) */
  const endWas = kept.parts[0].end;
  await page.eval(`document.querySelector('#parts-strip .part-edge-end').focus()`);
  await page.key('ArrowLeft');
  await sleep(200);
  kept = await parts();
  const room = kept.parts[1] ? kept.parts[1].start : Infinity;
  check('parts-edge', Math.abs(kept.parts[0].end - (endWas - 0.5)) < 0.01 && kept.parts[0].end <= room + 0.01,
    `end ${endWas.toFixed(2)} → ${kept.parts[0].end.toFixed(2)} (next starts ${room})`);

  /* remove the last part, then Undo */
  const n = kept.parts.length;
  const last = kept.parts[n - 1];
  await page.eval(`document.querySelector('#parts-strip .part-box[data-part="${last.id}"]').click()`);
  await page.waitFor(`document.querySelector('#part-picked')?.dataset.part === '${last.id}'`, 4000);
  await page.tap('#part-remove');
  await sleep(200);
  const gone = (await parts()).parts.length === n - 1 && (await page.eval(`!!document.querySelector('#part-undo')`));
  await page.tap('#part-undo');
  await sleep(200);
  kept = await parts();
  check('parts-remove-undo', gone && kept.parts.length === n && kept.parts.some((p) => p.id === last.id && p.name === last.name),
    `removed ${gone}, back ${kept.parts.length} of ${n}`);

  /* add a part: it goes where there is room, named Part N */
  await page.tap('#part-add');
  await sleep(200);
  const added = await parts();
  const full = await page.eval(`!!document.querySelector('#parts-full')`);
  const plus = added.parts.length === n + 1 ? added.parts.find((p) => !kept.parts.some((q) => q.id === p.id)) : null;
  check('parts-add', (plus && plus.name === fill(copy.parts.newName, { n: n + 1 }) && plus.end > plus.start
    && added.parts.every((p) => p === plus || plus.end <= p.start + 0.01 || plus.start >= p.end - 0.01)) || (full && added.parts.length === n),
    plus ? `${plus.name} ${plus.start.toFixed(1)}–${plus.end.toFixed(1)}` : `no room said ${full}`);
  if (plus) {
    await page.tap('#part-remove');
    await sleep(200);
  }
  kept = await parts();

  /* leave partway (a reload) and come back: the edits are kept */
  await go('/sing/part/' + ID + '/edit', `!!document.querySelector('#parts-strip .part-box')`);
  const after = await page.eval(`[...document.querySelectorAll('#parts-strip .part-box')].map((b) => b.dataset.part + ':' + b.querySelector('.part-box-name').textContent)`);
  check('parts-kept', after.length === kept.parts.length && after[0] === first.id + ':My bridge', after.join(', '));

  /* one part: the strip with the part boxed, the note map, the three sliders, the big Sing */
  const pick = kept.parts.find((p) => p.end - p.start <= 25) ?? kept.parts[0];
  await go('/sing/part/' + ID, `!!document.querySelector('#parts-list [data-go="${pick.id}"]')`);
  await page.tap(`#parts-list [data-go="${pick.id}"]`);
  await page.waitFor(`!!document.querySelector('#part-sing')`, 8000);
  const screen = await page.eval(`({
    boxed: document.querySelectorAll('#part-strip .part-box').length,
    map: !!document.querySelector('main .notemap'),
    sliders: ['#part-voice', '#part-music', '#part-mine'].map((s) => !!document.querySelector(s)),
    sing: document.querySelector('#part-sing').textContent,
    order: [...document.querySelectorAll('#part-strip, main .notemap, #part-voice, #part-sing, #part-takes')].map((e) => e.id || e.className) })`);
  check('part-screen', screen.boxed === 1 && screen.order.join() === 'notemap,part-sing,part-strip,part-voice,part-takes' /* Build 19, Part 2: the map first, where an exercise's is, Sing in the bottom row, then the strip */ && screen.map && screen.sliders.every(Boolean) && screen.sing === fill(copy.parts.sing, { name: pick.name }),
    JSON.stringify(screen));

  /* Play it on repeat: the part loops between its start and end, at full speed */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#part-repeat');
  await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 10000);
  let s = await long();
  check('part-loop', s.length === 2 && s.every((x) => x.loop && Math.abs(x.loopStart - pick.start) < 0.01 && Math.abs(x.loopEnd - pick.end) < 0.01 && x.rate === 1
    && Math.abs(x.offset - pick.start) < 0.05),
    JSON.stringify(s.map((x) => ({ loop: x.loop, from: x.loopStart, to: x.loopEnd, offset: x.offset, rate: x.rate }))));
  await page.tap('#part-repeat');
  await sleep(300);
  const len = pick.end - pick.start;

  /* half speed, under "...": the part is made twice as long and loops; never played at another rate */
  await page.tap('#part-more');
  await page.eval(`window.__probe.starts.length = 0`);
  /* Build 22: Speed is a slider, 50% to 125% */
  await page.eval(`(() => { const r = document.querySelector('#speed'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '50'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const readyHalf = await page.waitFor(`!document.querySelector('#part-repeat').disabled`, 90000);
  await page.tap('#part-repeat');
  const made = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 60000);
  s = await long();
  check('part-slow', readyHalf && made && s.length === 2 && s.every((x) => x.loop && Math.abs(x.seconds - 2 * len) < 0.15 && Math.abs(x.loopEnd - x.seconds) < 0.05 && x.rate === 1),
    `${len.toFixed(2)} s part: ` + JSON.stringify(s.map((x) => ({ seconds: +x.seconds.toFixed(2), loopEnd: +x.loopEnd.toFixed(2), rate: x.rate }))));
  await page.tap('#part-repeat');
  await sleep(300);
  /* Build 22: faster too, up to 125%: the part is made 0.8 as long; the speed is kept for this song */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.eval(`(() => { const r = document.querySelector('#speed'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '125'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const readyFast = await page.waitFor(`!document.querySelector('#part-repeat').disabled && document.querySelector('#speed-shown')?.textContent === '125%'`, 90000);
  await page.tap('#part-repeat');
  const madeFast = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 0.5).length >= 2`, 60000);
  s = await long();
  const keptSpeed = await page.eval(`Object.keys(localStorage).filter((k) => k.startsWith('rp.speed.') && k.includes('song:')).map((k) => localStorage.getItem(k)).join()`);
  check('part-fast', readyFast && madeFast && s.length >= 1 && s.every((x) => Math.abs(x.seconds - 0.8 * len) < 0.15 && x.rate === 1) && keptSpeed === '125',
    `${len.toFixed(2)} s part at 125%: ` + JSON.stringify(s.map((x) => ({ seconds: +x.seconds.toFixed(2), rate: x.rate }))) + `; kept for the song: ${keptSpeed}`);
  await page.tap('#part-repeat');
  await sleep(300);

  /* two up, at full speed: said on screen; the part keeps its length */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.eval(`(() => { const r = document.querySelector('#speed'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '100'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await page.tap('#key-up');
  await page.tap('#key-up');
  const said = await text('#key-now');
  await page.waitFor(`!document.querySelector('#part-repeat').disabled`, 90000);
  await page.tap('#part-repeat');
  const madeKey = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 60000);
  s = await long();
  check('part-key', said === fill(copy.part.keyUp, { n: 2 }) && madeKey && s.every((x) => Math.abs(x.seconds - len) < 0.15 && x.rate === 1),
    `"${said}"; ${JSON.stringify(s.map((x) => ({ seconds: +x.seconds.toFixed(2), rate: x.rate })))}`);
  await page.tap('#part-repeat');
  await sleep(300);
  await page.tap('#key-down');
  await page.tap('#key-down');

  /* Sing: counted in, one pass of the part, not looped, from the part's start; then the take to keep */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#part-sing');
  const sang = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 15000);
  s = await long();
  const oneTime = s.length === 2 && s.every((x) => !x.loop && Math.abs(x.offset - pick.start) < 0.1);
  const offered = await page.waitFor(`!!document.querySelector('#part-take')`, (len + 20) * 1000);
  const score = await text('#part-score');
  check('part-sing', sang && oneTime && offered && !!score, `${JSON.stringify(s.map((x) => ({ loop: x.loop, offset: +x.offset.toFixed(2) })))}; "${score}"`);

  /* Keep tapped twice: one take */
  await page.eval(`(() => { const b = document.querySelector('#part-keep'); b.click(); b.click(); })()`);
  await page.waitFor(`!!document.querySelector('#part-kept')`, 5000);
  await sleep(400);
  const line = await text('#part-takes-line');
  const stored = await page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    const all = await new Promise((ok) => { const r = db.transaction(['takes']).objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); });
    db.close(); return all.filter((t) => t.songId === ${JSON.stringify(ID)}).map((t) => ({ part: t.part, pct: t.rightPct })); })()`);
  check('part-keep-twice', stored.length === 1 && stored[0].part?.id === pick.id && stored[0].part?.name === pick.name && /^1 /.test(line ?? ''),
    `${JSON.stringify(stored)}; "${line}"`);

  /* Mark done: the part gets its check in the list ("..." is still open from the speed and key) */
  if ((await page.eval(`document.querySelector('#part-more').getAttribute('aria-expanded')`)) !== 'true') await page.tap('#part-more');
  await page.tap('#part-mark-done');
  await go('/sing/part/' + ID, `!!document.querySelector('#parts-list .parts-row')`);
  const row = await page.eval(`(() => { const r = document.querySelector('#parts-list .parts-row[data-part="${pick.id}"]');
    return { nailed: r?.dataset.nailed, hint: r?.querySelector('.hint').textContent }; })()`);
  check('part-done', row.nailed === 'true' && (row.hint ?? '').endsWith(copy.parts.oneTake), JSON.stringify(row));

  /* a take of 80% nails a part by itself; 79% does not (copies of the take just kept, given to two other parts) */
  const others = (await parts()).parts.filter((p) => p.id !== pick.id).slice(0, 2);
  await page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    const all = await new Promise((ok) => { const r = db.transaction(['takes']).objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); });
    const base = all.find((t) => t.songId === ${JSON.stringify(ID)});
    const give = ${JSON.stringify(others.map((p, i) => ({ id: p.id, name: p.name, pct: i === 0 ? 80 : 79 })))};
    await new Promise((ok) => { const t = db.transaction(['takes'], 'readwrite');
      for (const g of give) t.objectStore('takes').put({ ...base, id: base.id + '-' + g.id, created: base.created + 1, part: { id: g.id, name: g.name }, rightPct: g.pct });
      t.oncomplete = ok; });
    db.close(); })()`);
  await go('/sing', `!!document.querySelector('h1')`);
  await go('/sing/part/' + ID, `!!document.querySelector('#parts-list .parts-row')`);
  const marks = await page.eval(`${JSON.stringify(others.map((p) => p.id))}.map((id) => document.querySelector('#parts-list .parts-row[data-part="' + id + '"]')?.dataset.nailed)`);
  check('part-nailed', others.length >= 1 && marks[0] === 'true' && (others.length < 2 || marks[1] === 'false'), JSON.stringify(marks));

  /* the singer's own lyrics, under "..." */
  const before = await page.eval(`window.__probe.net.length`);
  await page.tap(`#parts-list [data-go="${pick.id}"]`);
  await page.waitFor(`!!document.querySelector('#part-more')`, 8000);
  await page.tap('#part-more');
  await page.tap('#part-lyrics');
  await page.type('First line of my words\nSecond line');
  await go('/sing/part/' + ID + '/p/' + pick.id, `!!document.querySelector('#part-more')`);
  await page.tap('#part-more');
  const lyr = await page.eval(`({ shown: document.querySelector('#part-lyrics').value, stored: JSON.parse(localStorage.getItem('rp.lyrics.${ID}') || 'null') })`);
  check('part-lyrics', lyr.shown === 'First line of my words\nSecond line' && lyr.stored?.by === 'singer', JSON.stringify(lyr));

  /* come back later (a fresh load straight onto the part): its takes and edges are still there */
  await go('/sing/part/' + ID + '/p/' + pick.id, `!!document.querySelector('#part-takes-line')`);
  const later = await page.eval(`({ takes: document.querySelector('#part-takes-line').textContent, edges: document.querySelector('#part-edges').textContent })`);
  check('part-come-back', /^1 /.test(later.takes) && later.edges === fill(copy.parts.times, { from: clockOf(pick.start), to: clockOf(pick.end) }), JSON.stringify(later));
  const net = await page.eval(`window.__probe.net.slice(${before}).filter((u) => !u.startsWith(location.origin) && !u.startsWith('blob:') && !u.startsWith('data:'))`);
  check('part-no-fetch', net.length === 0, net.join(' '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
