/* The fixes from Claude's screen walk (Build 18, Part 2, Robert's yes on 15 Dec), in a real Chrome at phone size
   (390 by 844), signed out.
   - canta-room: Ask Canta never covers anything tappable: on every screen, at every scroll position, nothing tappable
     shows beside it in its strip, and at the bottom of the page nothing is left behind it (room = its height + 8)
   - main-first-screen: the main button is on the first screen without scrolling, above Ask Canta and the tab bar, on
     every exercise page, every routine step, a session step and Free sing (a first-timer sees Start, not only an
     empty note map)
   - more-link: "More about this" on every exercise page is a small text link, not a full-width button
   - result-one-next: an exercise's result outside a session: one big "Next: [next exercise's name]" and a small
     "Try again" link; never two big buttons
   - range-home: Find your range opened from Home stays under Home: the back link reads "Home", the Home tab stays lit,
     Back goes Home, and it is the same range test (its Next carries on to set-up)
   - profile-out: the profile signed out: Sign in is the one main button; Find your range is a quiet button
   - perform-empty: Prepare for a performance with no songs: under "Add songs to your Library first." a quiet "Add a
     song" that opens the add-a-song screen; while Build my plan can't run, the one line "Pick a date and add a song to
     build your plan."; the date box reads "Pick a date" in the app's own box, never the browser's "mm/dd/yyyy"
   - canta-signed-out: Ask Canta signed out: "Sign in to ask Canta." with a Sign in button that opens sign-in
   - no-mic-line: an exercise with no microphone: "No microphone found. The notes still play." and no "Carry on without
     it" while the notes carry on; a held one (timed by the voice) keeps the button, and it goes once tapped
   - tour-first: the tour's first step for a new person (Home only shows Find your range): "Start here: find your
     range."; with a range: "Today's session starts here."
   - round-dots: green only for a round with a note hit: with no mic, a sung round is white; more than 12 rounds:
     "Round N of M" and a thin bar instead of dots
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { BUTTONS, buttonFails } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
/* the app's own exercise list, bundled once for these checks (as tests/train.test.mjs does) */
const CORE_JS = join(mkdtempSync(join(tmpdir(), 'rp-walkfix-')), 'core-exercises.mjs');
spawnSync('npx', ['rolldown', join(WEB, 'src/core/exercises.ts'), '--platform', 'node', '--format', 'esm', '-o', CORE_JS], { cwd: WEB });
const { EXERCISES, ROUTINES, nextInGroup } = await import(pathToFileURL(CORE_JS).href);
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: false });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
/* no microphone on this phone at all (the browser finds none), as on a laptop without one */
await page.addInitScript(`if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('No device', 'NotFoundError'));`);
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' :: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
  await sleep(400);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const RANGE = `localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));`;
const fresh = (range = true) => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  ${range ? RANGE : ''} localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`);
const buttons = () => page.eval(BUTTONS);
/* a thing that reads as a small text link: no fill, no outline, no gradient, not full width */
const LINKISH = (sel) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
  const fill = /rgba?\\(/.test(cs.backgroundColor) && !/, 0\\)$/.test(cs.backgroundColor) && cs.backgroundColor !== 'transparent';
  return { link: !fill && !/gradient/.test(cs.backgroundImage) && parseFloat(cs.borderTopWidth) === 0 && r.width < 0.6 * innerWidth, w: Math.round(r.width), bg: cs.backgroundColor }; })()`;

/* every address a person reaches here, signed out with a range (the screen tests' list) */
const SCREENS = ['/home', '/home/session', '/home/change', '/home/week', '/home/start', '/home/perform', '/home/range', '/train', '/train/cat/breath', '/train/cat/body',
  '/learn', '/learn/ear', '/learn/care', '/learn/lesson/howsound', '/learn/lesson/intervals', '/sing', '/sing/free', '/sing/learn', '/sing/part', '/library', '/library/takes',
  '/profile', '/profile/settings', '/profile/account', '/profile/account/new', '/profile/setup', '/profile/look', '/profile/sound-check', '/profile/xp', '/profile/level/2',
  '/profile/progress', '/profile/progress/weeks', '/profile/programs', '/profile/coaches', '/profile/help', '/profile/group', '/profile/content'];

try {
  await go('/home', `!!document.querySelector('#tab-home')`);
  await fresh();

  if (want('canta-room')) {
    const bad = [];
    const pages = [...SCREENS, ...EXERCISES.map((e) => '/train/ex/' + e.id)];
    for (const h of pages) {
      await go(h, `!!document.querySelector('main') && (document.querySelector('main').innerText.trim().length > 0)`);
      await sleep(700);
      const b = await buttons();
      if (b.under.length) bad.push(h + ': ' + b.under.join(', '));
    }
    /* the strip itself: solid, the phone's full width, right above the tab bar */
    const strip = await page.eval(`(() => { const d = document.querySelector('#canta-dock'), n = document.querySelector('nav'); if (!d || !n) return null; const r = d.getBoundingClientRect(), t = n.getBoundingClientRect();
      return { w: Math.round(r.width), solid: !/, 0\\)$/.test(getComputedStyle(d).backgroundColor) && getComputedStyle(d).backgroundColor !== 'transparent', onTabs: Math.abs(r.bottom - t.top) <= 1, h: Math.round(r.height) }; })()`);
    check('canta-room', !bad.length && strip && strip.w === 390 && strip.solid && strip.onTabs,
      `${pages.length} screens scrolled top to bottom; under Ask Canta: ${bad.join('; ') || 'nothing'}; its strip ${JSON.stringify(strip)}`);
  }

  if (want('main-first-screen')) {
    const bad = [];
    const pages = [...EXERCISES.map((e) => '/train/ex/' + e.id), '/sing/free', '/home/range',
      ...Object.keys(ROUTINES).flatMap((r) => [0, 1].map((k) => `/train/routine/${r}/${k}`))];
    let n = 0;
    for (const h of pages) {
      await go(h, `!!document.querySelector('main') && (document.querySelector('main').innerText.trim().length > 0)`);
      await sleep(500);
      if (!(await has('#ex-start, #free-start'))) continue;
      n++;
      const b = await buttons();
      const start = await page.eval(`(() => { const s = document.querySelector('#ex-start, #free-start'); const r = s.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), grad: /gradient/.test(getComputedStyle(s).backgroundImage) }; })()`);
      if (!b.firstScreen || b.mains.length !== 1 || !start.grad || start.bottom > b.floor + 1 || start.top < 0) bad.push(`${h} (${b.mains.length} main; Start ${start.top}-${start.bottom}, the first screen ends at ${b.floor})`);
    }
    /* a session's step: Start on the first screen too */
    await page.eval(`localStorage.setItem('rp.coach.now.out', JSON.stringify({ mins: 10, feel: 'good', queue: [{ kind: 'ex', ex: 'mum', difficulty: 1, role: 'warmup' }, { kind: 'ex', ex: 'hum', difficulty: 1, role: 'focus' }], at: 0, takes: [],
      day: (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() }))`);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    const s = await buttons();
    if (!s.firstScreen || s.mains.length !== 1) bad.push('/home/session: ' + buttonFails(s).join(' '));
    await page.eval(`localStorage.removeItem('rp.coach.now.out')`);
    check('main-first-screen', !bad.length && n > 40, `${n} pages with a Start, and a session step; below the first screen or not the one main: ${bad.join('; ') || 'none'}`);
  }

  if (want('more-link')) {
    const bad = [];
    let n = 0;
    for (const e of EXERCISES) {
      await go('/train/ex/' + e.id, `!!document.querySelector('#ex-start') || !!document.querySelector('#ex-locked') || !!document.querySelector('#ex-more')`);
      if (!(await has('#ex-more'))) continue;
      n++;
      const l = await page.eval(LINKISH('#ex-more'));
      if (!l.link || (await text('#ex-more')) !== copy.step.more) bad.push(`${e.id} (${JSON.stringify(l)})`);
    }
    check('more-link', !bad.length && n > 40, `${n} exercise pages with "More about this"; not a small text link: ${bad.join(', ') || 'none'}`);
  }

  if (want('result-one-next')) {
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-done')`, 8000);
    await sleep(600);
    await page.tap('#ex-done');
    await page.waitFor(`!!document.querySelector('#ex-result')`, 5000);
    await sleep(500);
    const b = await buttons();
    const next = await text('#ex-next');
    const again = await page.eval(LINKISH('#ex-again'));
    const nextName = copy.ex[nextInGroup('posture')].name;
    await page.tap('#ex-next');
    const moved = await page.waitFor(`location.hash === '#/train/ex/${nextInGroup('posture')}'`, 4000);
    check('result-one-next', b.mains.length === 1 && b.mains[0].startsWith('#ex-next') && next === fill(copy.step.next, { name: nextName }) && !!again?.link && moved,
      `main buttons on the result: ${b.mains.join(', ')}; Next reads "${next}"; Try again a small link ${JSON.stringify(again)}; Next opened ${nextName} ${moved}`);
  }

  if (want('range-home')) {
    await fresh(false);
    await go('/home', `!!document.querySelector('#home-find-range')`);
    await page.tap('#home-find-range');
    const at = await page.waitFor(`location.hash === '#/home/range' && !!document.querySelector('#ex-start')`, 5000);
    const r = await page.eval(`({ back: document.querySelector('.back')?.textContent?.trim() ?? document.querySelector('[id^="back"]')?.textContent?.trim() ?? null,
      lit: document.querySelector('#tab-home')?.getAttribute('aria-current'), train: document.querySelector('#tab-train')?.getAttribute('aria-current') ?? null,
      name: document.querySelector('#ex-name')?.textContent })`);
    const b = await buttons();
    await page.eval(`document.querySelector('.back, [id^="back"]')?.click()`);
    const home = await page.waitFor(`location.hash === '#/home'`, 4000);
    check('range-home', at && r.back === copy.tabs.home && r.lit === 'page' && r.train === null && r.name === copy.ex.rangecheck.name && b.mains.length === 1 && b.firstScreen && home,
      `from Home's Find your range: ${at ? '#/home/range' : 'not opened'}; back link "${r.back}", Home tab lit ${r.lit}, Train lit ${r.train}; "${r.name}"; ${b.mains.length} main on the first screen ${b.firstScreen}; Back went Home ${home}`);
    await fresh();
  }

  if (want('profile-out')) {
    await go('/profile', `!!document.querySelector('#profile-sign-in')`);
    await page.eval(`localStorage.removeItem('rp.range')`);
    await go('/profile', `!!document.querySelector('#profile-find-range')`);
    const b = await buttons();
    const quiet = await page.eval(`document.querySelector('#profile-find-range').classList.contains('btn-quiet') && !/gradient/.test(getComputedStyle(document.querySelector('#profile-find-range')).backgroundImage)`);
    check('profile-out', b.mains.length === 1 && b.mains[0].startsWith('#profile-sign-in') && quiet,
      `main buttons: ${b.mains.join(', ')}; Find your range quiet ${quiet}`);
    await fresh();
  }

  if (want('perform-empty')) {
    await go('/home/perform', `!!document.querySelector('#perform-no-songs')`);
    const p = await page.eval(`(() => { const box = document.querySelector('#perform-date-box'), date = document.querySelector('#perform-date'), add = document.querySelector('#perform-add-song');
      const no = document.querySelector('#perform-no-songs'); const rb = box.getBoundingClientRect();
      return { box: box.textContent.trim(), boxStyle: box.classList.contains('input'), dateSeen: +getComputedStyle(date).opacity, dateOver: (() => { const r = date.getBoundingClientRect(); return Math.abs(r.width - rb.width) <= 6 && Math.abs(r.height - rb.height) <= 6; })(),
        addQuiet: add?.classList.contains('btn-quiet') && !/gradient/.test(getComputedStyle(add).backgroundImage), addText: add?.textContent, afterNo: no.nextElementSibling === add,
        needs: document.querySelector('#perform-needs')?.textContent ?? null, needsAfterBuild: document.querySelector('#perform-build')?.nextElementSibling?.id ?? null,
        mmdd: /mm\\/dd\\/yyyy/i.test(document.querySelector('main').innerText) }; })()`);
    /* a date picked: the box reads it in words, and the line stays (no song yet) */
    await page.eval(`(() => { const el = document.querySelector('#perform-date'); const d = new Date(Date.now() + 10 * 864e5); const v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await sleep(300);
    const picked = await page.eval(`({ box: document.querySelector('#perform-date-box').textContent.trim(), needs: !!document.querySelector('#perform-needs') })`);
    /* Add a song: the phone's file picker, then the add-a-song screen with that file */
    await page.eval(`(() => { const i = document.querySelector('#perform-pick-song'); const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(64)], 'My song.mp3', { type: 'audio/mpeg' }));
      i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    const added = await page.waitFor(`location.hash === '#/sing/learn/add'`, 4000);
    const named = await page.eval(`document.querySelector('input[type="text"]')?.value ?? null`);
    check('perform-empty', p.box === copy.perform.pickDate && p.boxStyle && p.dateSeen === 0 && p.dateOver && p.addQuiet && p.addText === copy.perform.addSong && p.afterNo
      && p.needs === copy.perform.needs && p.needsAfterBuild === 'perform-needs' && !p.mmdd && picked.box !== copy.perform.pickDate && picked.needs && added,
      `${JSON.stringify(p)}; a date picked: the box reads "${picked.box}", the line still shown ${picked.needs}; Add a song opened add-a-song ${added} ("${named}")`);
  }

  if (want('canta-signed-out')) {
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await page.tap('#assistant-open');
    await page.waitFor(`!!document.querySelector('#assistant')`, 3000);
    const a = await page.eval(`({ line: document.querySelector('#assistant-signed-out')?.textContent ?? null, btn: document.querySelector('#assistant-sign-in')?.textContent ?? null, box: !!document.querySelector('#assistant-text') })`);
    if (a.btn) await page.tap('#assistant-sign-in');
    const opened = await page.waitFor(`location.hash === '#/profile/account' && !!document.querySelector('#email')`, 4000);
    check('canta-signed-out', a.line === copy.ai.signInToAsk && a.btn === copy.account.signIn && !a.box && opened,
      `"${a.line}", a button "${a.btn}", no box to type in ${!a.box}; it opened sign-in ${opened}`);
  }

  if (want('no-mic-line')) {
    await go('/train/ex/mee', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-mic-line')`, 10000);
    await sleep(1200);
    const sung = await page.eval(`({ line: document.querySelector('#ex-mic-line')?.textContent ?? null, carry: !!document.querySelector('#carry-on'), playing: window.__probe.started > 0 })`);
    await page.tap('#ex-close');
    await sleep(500);
    await go('/train/ex/hiss', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-mic-line')`, 10000);
    await sleep(800);
    const held = await page.eval(`({ line: document.querySelector('#ex-mic-line')?.textContent ?? null, carry: !!document.querySelector('#carry-on') })`);
    if (held.carry) await page.tap('#carry-on');
    await sleep(600);
    const after = await page.eval(`({ carry: !!document.querySelector('#carry-on'), line: !!document.querySelector('#ex-mic-line'), done: !!document.querySelector('#ex-done') })`);
    await page.tap('#ex-close');
    check('no-mic-line', sung.line === copy.train.micMissing && !sung.carry && sung.playing && held.line === copy.train.micMissingTimed && held.carry && !after.carry && after.done,
      `a sung exercise: "${sung.line}", Carry on shown ${sung.carry}, the notes playing ${sung.playing}; a held one: "${held.line}", Carry on ${held.carry}; once tapped it goes ${!after.carry}, timed by the clock (Done shown ${after.done})`);
  }

  if (want('tour-first')) {
    await fresh(false);
    await page.eval(`localStorage.setItem('rp.tour', '0')`);
    await go('/home', `!!document.querySelector('#home-find-range')`);
    const shown = await page.waitFor(`!!document.querySelector('#tour-line')`, 4000);
    const first = await text('#tour-line');
    const where = await page.eval(`document.querySelector('#tour')?.dataset.step ?? null`);
    await page.eval(RANGE);
    await go('/home', `!!document.querySelector('#tour-line') || !!document.querySelector('#go-coach')`);
    const ranged = await text('#tour-line');
    check('tour-first', shown && where === 'home' && first === copy.tour.homeFirst && ranged === copy.tour.home,
      `a new person (Home shows only Find your range): "${first}" (step ${where}); with a range: "${ranged}"`);
    await fresh();
  }

  if (want('round-dots')) {
    /* 12 rounds or fewer: dots; with no mic, a sung round is white, never green */
    await go('/train/ex/mee', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 2`, 30000);
    const d = await page.eval(`(() => { const dots = [...document.querySelectorAll('#ex-dots .dot')]; const done = dots.filter((x) => x.dataset.done);
      return { n: dots.length, done: done.length, green: done.filter((x) => x.dataset.hit).length, colour: getComputedStyle(done[0]).backgroundColor, hit: getComputedStyle(document.documentElement).getPropertyValue('--hit').trim() }; })()`);
    await page.tap('#ex-close');
    await sleep(500);
    /* more than 12 rounds: "Round N of M" and a thin bar */
    await go('/train/ex/mum', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`/Round 2 of/.test(document.querySelector('#ex-round-of')?.textContent ?? '')`, 30000);
    const m = await page.eval(`({ line: document.querySelector('#ex-round-of')?.textContent ?? null, dots: document.querySelectorAll('#ex-dots .dot').length, bar: (() => { const b = document.querySelector('.round-bar'); if (!b) return null; const r = b.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), fill: b.firstElementChild?.style.width }; })() })`);
    await page.tap('#ex-close');
    const rounds = await page.eval(`document.querySelector('#ex-dots')?.dataset.rounds ?? null`);
    check('round-dots', d.n <= 12 && d.done >= 2 && d.green === 0 && d.colour === 'rgb(244, 242, 251)' && /^Round 2 of \d+$/.test(m.line || '') && Number(m.line.split(' of ')[1]) > 12 && m.dots === 0 && m.bar && m.bar.h <= 6 && m.bar.w > 200,
      `Mee: ${d.n} dots, ${d.done} sung with no mic, ${d.green} green, colour ${d.colour}; Mum: "${m.line}", ${m.dots} dots, bar ${JSON.stringify(m.bar)} ${rounds ?? ''}`);
  }

  if (want('no-page-errors')) check('no-page-errors', page.errors.length === 0, page.errors.slice(0, 3).join(' | ') || 'none');
} catch (e) {
  check('suite', false, String(e?.stack || e).slice(0, 600));
}

await env.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
