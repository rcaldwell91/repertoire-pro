/* The picture tool for the full screen list (Build 18, Part 3): every row of tests/screen-list.mjs reached by its steps,
   photographed at 390 by 844 into web/docs/screens/all/, and run through the screen tests:
     - the stricter button count (tests/checks.mjs BUTTONS): one main button; nothing tappable under Ask Canta at any
       scroll position; the main button on the first screen
     - too wide, words under 4.5 to 1, the gradient anywhere but the five places the look allows, a switch's chosen side
       filled (the Build 17 look checks)
   Prints "PASS id" or "FAIL id - why" for each row, and exits 1 if any row fails or could not be reached.
     node tests/screen-all.mjs [out|in] [id,id]        (ONLY=id,id works too; RP_PICS=0 checks without saving pictures)
   Signed in (in) needs RP_ONLINE=1: it signs in as the test singer, on the app built with the locks shown, previewing
   Plan B unless a row picks another plan. The singer's voice (a steady note into the mic) is made here: a plain tone,
   never a recording of anyone. */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { MIRROR, PROBE, buildLocksOn, serve } from './harness.mjs';
import { BUTTONS, LOOK, buttonFails } from './checks.mjs';
import { EMAIL, password } from './test-account.mjs';
import { ROWS } from './screen-list.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const [, , WHO_ARG = '', ONLY_ARG = ''] = process.argv;
const ONLY = (ONLY_ARG || process.env.ONLY || '').split(',').filter(Boolean);
const OUT = process.env.RP_PICS_DIR || join(WEB, 'docs/screens/all');
/* no pictures while a broken build is being checked (scripts/mutate-app.mjs) */
const PICS = process.env.RP_PICS !== '0' && (!process.env.RP_SRC_DIR || !!process.env.RP_PICS_DIR);
if (PICS) mkdirSync(OUT, { recursive: true });
const want = ROWS.filter((r) => (!ONLY.length || ONLY.includes(r.id)) && (!WHO_ARG || r.who === WHO_ARG));
if (!want.length) throw new Error('no rows: ' + (ONLY.join(',') || WHO_ARG));

/* a plain tone, as the singer: 60 s of G3 (196 Hz), 8 kHz, as a WAV, base64 (made here, never a recording) */
function tone() {
  const rate = 8000, secs = 60, n = rate * secs;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(9000 * Math.sin((2 * Math.PI * 196 * i) / rate) * (0.85 + 0.15 * Math.sin(i / 900))), 44 + i * 2);
  return b.toString('base64');
}
const TONE = tone();
/* no microphone found (the browser has none), while the row asks for it; and a fixed Math.random while a lesson's
   check is pictured, so its questions come again in the same order */
const NOMIC = `(() => { const md = navigator.mediaDevices; if (!md) return; const g = md.getUserMedia.bind(md);
  md.getUserMedia = (c) => sessionStorage.getItem('rp.test.nomic') ? Promise.reject(new DOMException('No device', 'NotFoundError')) : g(c); })();`;
const SEEDED = `(() => { const s = sessionStorage.getItem('rp.test.seed'); if (!s) return; let a = Number(s) >>> 0;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;

const results = [];
const measured = [];
/* three phones: signed out; signed in on the build with the locks shown (the rows' default); and signed in with the
   locks off, as everyone sees the live app today (rows with locks: 'off', Build 19 Part 3). Build 19: the locks-on build
   is always made here, even when APP_DIR names a build (Build 18's last signed-in pass used APP_DIR, so its locks were
   off: found in Build 19) */
for (const group of ['out', 'in', 'in-off']) {
  const who = group === 'out' ? 'out' : 'in';
  const rows = want.filter((r) => r.who === who && (group === 'in-off') === (r.locks === 'off'));
  if (!rows.length) continue;
  if (who === 'in' && process.env.RP_ONLINE !== '1') {
    for (const r of rows) { results.push({ id: r.id, ok: false }); console.log('FAIL ' + r.id + ' - signed in rows need RP_ONLINE=1'); }
    continue;
  }
  const APP = group === 'in' ? buildLocksOn() : process.env.APP_DIR ? resolve(process.env.APP_DIR) : resolve(REPO, 'app');
  const { server, URL_APP } = await serve(REPO, APP);
  const env = await launch({ allowMic: true, online: who === 'in', locks: true });
  const { page } = env;
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await page.c.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.addInitScript(MIRROR);
  await page.addInitScript(PROBE);
  await page.addInitScript(NOMIC);
  await page.addInitScript(SEEDED);
  let loads = 0;
  let voice = false;
  const go = async (hash) => {
    await page.goto(URL_APP + '?shot=' + ++loads + '#' + hash);
    await page.waitFor(`!!document.querySelector('main')`, 10000);
    if (voice) await page.eval(`window.__mirror.on = true; window.__mirror.atOnce = true; window.__mirror.load(${JSON.stringify(TONE)})`);
    await sleep(500);
  };
  /* the phone's own: a set-up singer (signed out), or the test singer signed in */
  const BASE = `localStorage.setItem('rp.hello','1'); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`;
  await go('/home');
  if (who === 'in') {
    await go('/profile/account');
    await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 10000);
    if (await page.eval(`!!document.querySelector('#email')`)) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 20000);
    }
  }
  /* a split song on this phone (the stand-in tones), and a playlist with it, so the songs' screens show what a singer sees */
  const seedSong = async () => {
    if (!process.env.RP_SPLIT) return;
    await page.eval(`window.__parts = {}`);
    for (const p of ['voice', 'music', 'voice30', 'music30']) {
      const b64 = readFileSync(process.env.RP_SPLIT + '-' + p + '.mp3').toString('base64');
      await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
    }
    await page.eval(`(async () => { const P = window.__parts;
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
      await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
        t.objectStore('songs').put({ id: 'shot-a', title: 'Picture song', created: Date.now() - 3600e3, fileName: 'shot-a.mp3', file: P.voice, seconds: secs,
          state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 });
        t.oncomplete = ok; }); db.close();
      const pl = JSON.stringify([{ id: 'shot-pl', name: 'Picture playlist', items: [{ kind: 'song', id: 'shot-a' }] }]);
      for (const who of ['out', '662f56dd-298e-4003-8a14-bd14cb9e4e53']) localStorage.setItem('rp.playlists.' + who, pl); })()`);
  };
  const noSongs = () => page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite'); t.objectStore('songs').clear(); t.objectStore('takes').clear(); t.oncomplete = ok; }); db.close();
    for (const k of Object.keys(localStorage)) if (k.startsWith('rp.playlists.')) localStorage.removeItem(k); })()`);
  /* each row starts from the same phone */
  const reset = async (r) => {
    voice = false;
    await page.cutOff(null);
    /* Build 21, Part 5, item 4: the whole visit's memory too (the Library's side was carried from the row before) */
    await page.eval(`sessionStorage.clear()`);
    if (who === 'out') await page.eval(`localStorage.clear(); ${BASE}`);
    else await page.eval(`for (const k of Object.keys(localStorage)) if (/^rp\\.(coach\\.now|tour|check\\.now|perform|xp|singer|results|lessons|level\\.|week)/.test(k)) localStorage.removeItem(k);
      localStorage.setItem('rp.billing.preview', 'planB'); localStorage.setItem('rp.tour.done', '1');`);
    if (r.steps.some((s) => s[0] === 'nosongs')) await noSongs();
    else await seedSong();
  };
  /* an exercise sung to its result: Done when it has one, Next part through the parts, or stopped once a round is sung */
  const toResult = async () => {
    await page.tap('#ex-start');
    const end = Date.now() + 150000;
    let closedAt = 0;
    while (Date.now() < end) {
      const s = await page.eval(`({ result: !!document.querySelector('#ex-result, #coach-wins'), done: !!document.querySelector('#ex-done'), part: !!document.querySelector('#ex-next-part, #ex-wait-next'),
        carry: !!document.querySelector('#carry-on'), sung: document.querySelectorAll('#ex-dots .dot[data-done]').length + (/Round (\\d+)/.exec(document.querySelector('#ex-round-of')?.textContent ?? '')?.[1] ?? 1) - 1,
        run: !!document.querySelector('#ex-close'), start: !!document.querySelector('#ex-start') })`);
      if (s.result) return true;
      if (s.carry) await page.tap('#carry-on');
      else if (s.done) await page.tap('#ex-done');
      else if (s.part) await page.tap((await page.eval(`!!document.querySelector('#ex-next-part')`)) ? '#ex-next-part' : '#ex-wait-next');
      /* a long exercise outside a routine: two rounds, then X (its result); a routine's step plays through */
      else if (s.run && s.sung >= 2 && !closedAt && !/\/routine\//.test(await page.eval('location.hash'))) { closedAt = Date.now(); await page.tap('#ex-close'); }
      else if (s.start && closedAt) { closedAt = 0; await page.tap('#ex-start'); }
      await sleep(500);
    }
    return false;
  };
  /* a lesson's quick check at question k: unanswered, or answered right or wrong (the questions come in the same order
     each time: Math.random is fixed while it is pictured) */
  const lessonAt = async (r, k, state) => {
    const pickAt = async (i) => {
      if (await page.eval(`!!document.querySelector('#check-play')`)) { await page.tap('#check-play'); await sleep(300); }
      await page.eval(`document.querySelectorAll('#lesson-check .choice')[${i}]?.click()`);
      await sleep(250);
    };
    const upTo = async () => {
      await page.eval(`sessionStorage.setItem('rp.test.seed', '7')`);
      await go(r.route);
      if (!(await page.waitFor(`!!document.querySelector('#lesson-check .choice')`, 6000))) return false;
      for (let q = 0; q < k; q++) { await pickAt(0); await page.tap('#check-next'); await sleep(250); }
      await page.eval(`document.querySelector('#lesson-check').scrollIntoView({ block: 'start' })`);
      return true;
    };
    if (!(await upTo())) return false;
    if (state === 'q') return true;
    await pickAt(0);
    const right = await page.eval(`[...document.querySelectorAll('#lesson-check .choice')].findIndex((b) => b.dataset.right === 'yes')`);
    if ((state === 'right') === (right === 0)) return true;
    if (!(await upTo())) return false;
    await pickAt(state === 'right' ? right : right === 0 ? 1 : 0);
    return true;
  };
  /* one step of a row (tests/screen-list.mjs, its top comment) */
  const step = async (r, s) => {
        const [op, a, b] = s;
        if (op === 'go') await go(a);
        else if (op === 'tap') {
          if (!(await page.waitFor(`!!document.querySelector(${JSON.stringify(a)})`, 6000))) throw new Error('nothing to tap: ' + a);
          await page.tap(a);
          await sleep(250);
        } else if (op === 'wait') { if (!(await page.waitFor(a, b ?? 10000))) throw new Error('never came: ' + a.slice(0, 120)); }
        else if (op === 'js') await page.eval(a);
        else if (op === 'sleep') await sleep(a);
        else if (op === 'type') await page.type(a);
        else if (op === 'voice') voice = true;
        else if (op === 'nomic') await page.eval(`sessionStorage.setItem('rp.test.nomic', '1')`);
        /* a coach's assignment, as the database would send it, for this picture only: nothing is written anywhere */
        else if (op === 'coachwork') await page.fake('*rest/v1/assignments*', (q) => (q.method === 'GET' ? { body: [{ id: 'shot-1', coach_id: a, title: 'Lip trills', note: '',
          app_ex_id: 'liptrill', cadence: 'week', done_at: null, created_at: new Date().toISOString() }] } : { pass: true }));
        else if (op === 'new') await page.eval(`localStorage.removeItem('rp.range'); localStorage.removeItem('rp.start.out')`);
        else if (op === 'nosongs') { /* done in reset */ }
        else if (op === 'fail') await page.cutOff(a);
        /* a long press (a real finger held down), for the menus that open that way */
        else if (op === 'hold') {
          if (!(await page.waitFor(`!!document.querySelector(${JSON.stringify(a)})`, 6000))) throw new Error('nothing to hold: ' + a);
          const box = await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(a)}); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2 }; })()`);
          await page.c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
          await sleep(b ?? 800);
          await page.c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
          await sleep(250);
        }
        /* the server's answers given here, for this picture only (Build 19, Part 3): a request matching one of
           answer's patterns gets that answer; one matching pass (and any read: GET or HEAD) goes to the real server;
           every other one (anything that would write) gets no answer, as with no signal. Nothing is written anywhere. */
        else if (op === 'fake') await page.fake(a, (q) => {
          const hit = (b.answer ?? []).find(([re, , method]) => new RegExp(re).test(q.url) && (!method || method === q.method));
          if (hit) return { status: hit[3] ?? 200, body: hit[1] };
          if ((b.pass ?? []).some((re) => new RegExp(re).test(q.url)) || q.method === 'GET' || q.method === 'HEAD') return { pass: true };
          return { fail: true };
        });
        else if (op === 'plan') await page.eval(`localStorage.setItem('rp.billing.preview', ${JSON.stringify(a)})`);
        else if (op === 'result') { if (!(await toResult())) throw new Error('no result'); }
        else if (op === 'lessonq') { if (!(await lessonAt(r, a, b))) throw new Error('no quick check'); }
        else if (op === 'lessondone') {
          await page.eval(`sessionStorage.setItem('rp.test.seed', '7')`);
          await go(r.route);
          if (!(await page.waitFor(`!!document.querySelector('#lesson-check .choice')`, 6000))) throw new Error('no quick check');
          for (let q = 0; q < 12 && (await page.eval(`!!document.querySelector('#lesson-check .choice')`)); q++) {
            if (await page.eval(`!!document.querySelector('#check-play')`)) { await page.tap('#check-play'); await sleep(300); }
            await page.eval(`document.querySelector('#lesson-check .choice')?.click()`);
            await sleep(200);
            await page.tap('#check-next');
            await sleep(200);
          }
          if (!(await page.waitFor(`!!document.querySelector('#check-score')`, 3000))) throw new Error('never finished');
          await page.eval(`document.querySelector('#lesson-check').scrollIntoView({ block: 'start' })`);
        } else throw new Error('unknown step ' + op);
  };
  for (const r of rows) {
    let reached = true;
    let why = '';
    try {
      await reset(r);
      if (page.fakeOn) await page.fake(null);
      for (const s of r.steps) await step(r, s);
    } catch (e) {
      reached = false;
      why = String(e?.message || e).slice(0, 160);
    }
    await sleep(700);
    const top = await page.eval(`(document.scrollingElement || document.documentElement).scrollTop`);
    let shot = null;
    if (PICS) {
      shot = await page.c.send('Page.captureScreenshot', { format: 'jpeg', quality: 50 });
      writeFileSync(join(OUT, r.file), Buffer.from(shot.data, 'base64'));
    }
    /* the screen tests, from the top of the page (the lesson's check rows are pictured where the check is) */
    const b = await page.eval(BUTTONS);
    if (top > 0) await page.eval(`(document.scrollingElement || document.documentElement).scrollTop = ${top}`);
    const look = await page.eval(LOOK);
    const wide = await page.eval(`document.documentElement.scrollWidth > innerWidth + 1`);
    const fails = [...(reached ? [] : ['NOT REACHED: ' + why]), ...buttonFails(b), wide && 'TOO WIDE', look.low.length && 'LOW CONTRAST: ' + look.low.slice(0, 3).map((x) => x.text ?? x).join('; '),
      look.grads.some((g) => g.kind === 'other') && 'GRADIENT ON ' + look.grads.filter((g) => g.kind === 'other').map((g) => g.what).join('; '),
      look.switches.some((x) => x.gradientFill) && 'SWITCH FILLED', look.plain?.length && 'PLAIN BROWSER BUTTON: ' + look.plain.slice(0, 3).join('; '), page.errors.length && 'PAGE ERROR: ' + page.errors.splice(0).join(' | ').slice(0, 160)].filter(Boolean);
    /* a row's tidying, done while its cut-off or its answers still hold: anything it left waiting to be sent is taken
       off the phone, so nothing reaches the account once the signal is back (Build 19, Part 3) */
    /* every element named on the screen, for the check that each state a screen file can show has a row (Build 20, Part 2,
       item 5); read before the row's tidying, which can move to another screen (19 Dec) */
    const ids = await page.eval(`[...new Set([...document.querySelectorAll('main [id], #assistant [id]')].map((e) => e.id))]`);
    const hash = await page.eval('location.hash');
    for (const s of r.after ?? []) await step(r, s).catch((e) => fails.push('AFTER: ' + String(e?.message || e).slice(0, 120)));
    measured.push({ id: r.id, who, locks: group === 'in-off' ? 'off' : who === 'in' ? 'on' : undefined, hash, buttons: b, fails, ids, mainWords: look.mainWords });
    /* RP_MEASURED=file: the measurements kept after every row, so a long pass split in parts (or stopped) loses none */
    if (process.env.RP_MEASURED) writeFileSync(process.env.RP_MEASURED, JSON.stringify(measured, null, 1));
    /* a row held by Robert's rule (the Learn a song player): its main button below the first screen is said, not failed */
    const held = !!r.held && fails.length > 0 && fails.every((f) => /^MAIN BELOW THE FIRST SCREEN/.test(f));
    results.push({ id: r.id, ok: !fails.length || held });
    console.log((held ? 'HELD ' : fails.length ? 'FAIL ' : 'PASS ') + r.id + (fails.length ? ' - ' + fails.join(' | ') : '') + (held ? ' (' + r.held + ')' : ''));
  }
  await env.close();
  server.close();
}
if (PICS && !ONLY.length) writeFileSync(join(OUT, 'measured' + (WHO_ARG ? '-' + WHO_ARG : '') + '.json'), JSON.stringify(measured, null, 1));
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} rows failed` : `all ${results.length} rows passed`);
void existsSync;
process.exit(failed.length ? 1 : 0);
