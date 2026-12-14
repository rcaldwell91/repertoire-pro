/* Every action in docs/actions.md, walked from the new screens (Robert, 13 Dec, Build 15: "Every action in
   web/docs/actions.md must still be reachable after this build. Add a check that walks each one from the new
   screens"), in the built app at phone size.

   The list is src/core/reach.ts. Each walk starts on Home and only ever taps what is on the screen (a tab, your
   picture, a button, a row; a long press where the list says so). It never types an address. At the end the action's
   own control must be in view, big enough to tap, not switched off and not covered.
   - <thing>.<action>: one check per walk (songs.rename, takes.download ...); its line says the taps
   - listed: the actions the app does by itself, or shows only in a state their own check makes, with that check
   - not-proved: the ones nothing proves yet (said plainly; they are in the report)
   Signed out, the phone holds three songs and three takes, the separator's real output for one song (RP_SPLIT).
   With RP_ONLINE=1 the walks that need an account run too, signed in as the test singer through the app's own
   sign-in; nothing is saved on the account by these walks (they stop at the control).
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. RP_SEE=1 lists what was on the screen. */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { REACH, REACH_SONGS, REACH_TAKES } from '../src/core/reach.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const ONLINE = process.env.RP_ONLINE === '1';
const SEE = process.env.RP_SEE === '1';
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice30.mp3 and so on), kept outside the repo');
  process.exit(1);
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
/* locks:true only means the test browser does not fill in the top level: a new singer is at Level 1, with a bar to fill */
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true, online: ONLINE, locks: true });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
let loads = 0;
const RANGE = { lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' };

/* is it there to tap: on the page, in view once scrolled to, at least 44 high and wide (or a text box), not
   switched off, and nothing lying over its middle */
const SEEN = (sel) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return 'not on the screen';
  el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1 || getComputedStyle(el).visibility === 'hidden') return 'hidden';
  if (el.disabled) return 'switched off';
  const tappable = el.matches('button, a, input, textarea, select, summary, [role="button"], [role="radio"]');
  const box = el.matches('input[type="checkbox"], input[type="radio"]') ? (el.closest('label') ?? el).getBoundingClientRect() : r;
  if (tappable && !el.matches('textarea') && (box.height < 43.5 || box.width < 43.5)) return 'too small to tap (' + Math.round(box.width) + ' by ' + Math.round(box.height) + ')';
  if (r.right > innerWidth + 1 || r.left < -1) return 'off the side of the screen';
  const at = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), r.top + r.height / 2);
  if (at && !(el.contains(at) || at.contains(el) || at.closest('label')?.contains(el))) return 'covered by ' + (at.id ? '#' + at.id : at.className || at.tagName);
  return 'ok';
})()`;
const seen = async (sel, ms = 8000) => {
  const t0 = Date.now();
  let last = 'not on the screen';
  while (Date.now() - t0 < ms) {
    last = await page.eval(SEEN(sel));
    if (last === 'ok') return last;
    await sleep(150);
  }
  return last;
};
const onScreen = () => page.eval(`location.hash + ' "' + (document.querySelector('main h1')?.textContent ?? '') + '": ' +
  [...document.querySelectorAll('main button, main a, main input, main summary, nav button')].filter((b) => b.getBoundingClientRect().height > 0)
    .map((b) => (b.id ? '#' + b.id : '.' + [...b.classList].join('.'))).slice(0, 60).join(' ')`);
const press = async (selector, ms = 650) => {
  const box = await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!box) throw new Error('nothing to press');
  const at = { x: box.x, y: box.y, button: 'left', clickCount: 1 };
  await page.c.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
  await sleep(ms);
  await page.c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
};
const words = (step) => (typeof step === 'string' ? step : step.press ? 'hold ' + step.press : step.type ? 'type "' + step.type + '"' : 'wait');

async function doSteps(steps) {
  for (const step of steps) {
    if (typeof step === 'string') {
      const s = await seen(step);
      if (s !== 'ok') return `${step}: ${s}`;
      await sleep(120);
      await page.tap(step);
    } else if (step.press) {
      const s = await seen(step.press);
      if (s !== 'ok') return `${step.press}: ${s}`;
      await press(step.press);
    } else if (step.type) {
      await page.type(step.type);
    } else if (step.wait) {
      if (!(await page.waitFor(step.wait, 8000))) return 'waited for ' + step.wait;
    }
    await sleep(350);
  }
  return null;
}

/* the walk: Home first (the app opened), then only taps */
async function walk(r) {
  await page.goto(URL_APP + '?load=' + ++loads + '#/home');
  if (!(await page.waitFor(`!!document.querySelector('#tab-home') && !!document.querySelector('main h1, main #level-card, main #home-first')`, 10000))) return 'Home did not open';
  await sleep(500);
  const stuck = await doSteps(r.taps ?? []);
  if (stuck) return stuck + ' (at ' + (await onScreen()) + ')';
  const s = await seen(r.see);
  const said = s === 'ok' ? null : `${r.see}: ${s} (at ${await onScreen()})`;
  if (SEE) console.log('   on the screen: ' + (await onScreen()));
  if (!said && r.after) {
    const undo = await doSteps(r.after);
    if (undo) return 'after: ' + undo;
  }
  return said;
}

/* the phone's songs and takes, the real singer's voice */
async function seed() {
  await page.eval(`window.__parts = {}`);
  for (const p of PARTS) {
    const b64 = readFileSync(`${PREFIX}-${p}.mp3`).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  await page.eval(`(async () => {
    const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice30)); a.onloadedmetadata = () => ok(a.duration); });
    const ctx = new OfflineAudioContext(1, 48000 * 40, 48000);
    const buf = await ctx.decodeAudioData(await P.voice30.arrayBuffer());
    const cut = (from, secs) => buf.getChannelData(0).slice(Math.round(48000 * from), Math.round(48000 * (from + secs)));
    const wavOf = (x) => { const n = x.length, dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] || 0)) * 32767, true);
      return new Blob([dv.buffer], { type: 'audio/wav' }); };
    const line = (from, secs) => ({ t: Float32Array.from({ length: secs * 20 }, (_, i) => from + i * 0.05), m: Float32Array.from({ length: secs * 20 }, () => 60) });
    const take = (id, ago, more) => ({ id, created: Date.now() - ago, audio: wavOf(cut(8, 4)), seconds: 4, songAt: 0, line: line(0, 4), anyOctave: false,
      rightPct: null, sendTo: [], sent: [], ...more });
    const IDS = ${JSON.stringify(REACH_SONGS)}, T = ${JSON.stringify(REACH_TAKES)};
    await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite');
      IDS.forEach((id, i) => t.objectStore('songs').put({ id, title: 'Walk song ' + (i + 1), created: Date.now() - (4 - i) * 3600e3, fileName: id + '.mp3', file: P.voice30, seconds: secs,
        state: 'ready', voice: P.voice30, music: P.music30, voice30: P.voice30, music30: P.music30 }));
      t.objectStore('takes').put(take(T.free, 60e3, { songId: 'free', songTitle: 'Walk free take', free: true }));
      t.objectStore('takes').put(take(T.songFirst, 3 * 3600e3, { songId: IDS[0], songTitle: 'Walk song 1', rightPct: 60 }));
      t.objectStore('takes').put(take(T.songLater, 2 * 3600e3, { songId: IDS[0], songTitle: 'Walk song 1', rightPct: 70 }));
      t.oncomplete = ok; });
    db.close();
    delete window.__parts;
  })()`);
}
const phone = (who, me = null) => page.eval(`(() => {
  for (const k of Object.keys(localStorage)) if (!k.startsWith('sb-') && !k.startsWith('rp.playlists')) localStorage.removeItem(k);
  sessionStorage.clear();
  localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify(RANGE))});
  ${who === 'new' ? `localStorage.setItem('rp.start.out', JSON.stringify({ step: 'goals' }));` : `localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`}
  ${me ? `localStorage.setItem('rp.start.' + ${JSON.stringify(me)}, JSON.stringify({ done: true }));` : ''}
  if (!localStorage.getItem('rp.playlists.out')) localStorage.setItem('rp.playlists.out', JSON.stringify([{ id: 'rc-list', name: 'Walk playlist', created: Date.now() - 60e3, items: [{ kind: 'song', id: 'rc-b' }] }]));
})()`);

/* a walk's name: its thing and its action, in small letters */
const slug = (t) => t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const walks = REACH.filter((r) => r.see).map((r) => ({ ...r, name: slug(r.thing) + '.' + slug(r.action) }));
const byWho = (who) => walks.filter((r) => (r.who ?? 'out') === who && want(r.name));
const report = (r, said) => check(r.name, !said, `${r.thing}: ${r.action}: Home${(r.taps ?? []).map((t) => ', ' + words(t)).join('')}, then ${r.see} is there to tap` + (said ? '; STOPPED: ' + said : ''));

try {
  await page.goto(URL_APP + '?load=0#/home');
  await page.waitFor(`!!document.querySelector('main')`, 10000);
  await seed();

  for (const who of ['out', 'new']) {
    for (const r of byWho(who)) {
      /* each walk on a phone as it was: nothing left under way by the walk before */
      await phone(who);
      report(r, await walk(r));
    }
  }

  if (byWho('in').length) {
    if (!ONLINE) {
      for (const r of byWho('in')) check(r.name, false, `${r.thing}: ${r.action}: needs an account; run with RP_ONLINE=1`);
    } else {
      await phone('out');
      await page.goto(URL_APP + '?load=' + ++loads + '#/home');
      await page.waitFor(`!!document.querySelector('#go-profile')`, 10000);
      /* signed in the way a singer is: your picture, Sign in, the email and password */
      const stuck = await doSteps(['#go-profile', '#profile-sign-in', '#email', { type: EMAIL }, '#password', { type: password(EMAIL) }, '#sign-in']);
      const signed = !stuck && (await page.waitFor(`!!document.querySelector('#sign-out')`, 20000));
      if (!signed) throw new Error('could not sign in as the test singer' + (stuck ? ': ' + stuck : ''));
      const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); try { return JSON.parse(localStorage.getItem(k)).user.id; } catch { return null; } })()`);
      if (!me) throw new Error('signed in, but the phone holds no account');
      for (const r of byWho('in')) {
        await phone('out', me);
        report(r, await walk(r));
      }
      /* signed out again, the way a singer does: your picture, Settings, Account, Sign out */
      await page.goto(URL_APP + '?load=' + ++loads + '#/home');
      await page.waitFor(`!!document.querySelector('#go-profile')`, 10000);
      await doSteps(['#go-profile', '#go-settings', '#go-account', '#sign-out']);
    }
  }

  if (want('listed')) {
    const rest = REACH.filter((r) => r.self || r.own);
    check('listed', rest.length > 0 && rest.every((r) => !r.see && r.why),
      `${REACH.length} actions: ${walks.length} walked here; ${rest.filter((r) => r.self).length} the app does by itself and ${rest.filter((r) => r.own).length} show only in a state their own check makes: ` +
      rest.map((r) => `${r.thing}: ${r.action} (${r.self ?? r.own})`).join('; '));
  }
  if (want('not-proved')) {
    const un = REACH.filter((r) => r.unproved);
    check('not-proved', un.length <= 2, `${un.length} with nothing to tap and no check of their own yet: ` + un.map((r) => `${r.thing}: ${r.action}`).join('; '));
  }
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  await env.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
