/* The built app, in a real Chrome on a phone-sized screen, with a real
   voice in the microphone (RP_MIC, a WAV kept outside the repo).
   RULEBOOK 2.5: every test runs against the built app. Run after
   `npm run build`; APP_DIR points it at another build (the broken builds
   in scripts/mutate-app.mjs). Prints one line per check; exits 1 if any
   fails. Set ONLY=name,name to run some checks. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { CONTRAST, strayWords, THEMES } from './checks.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const MIC = process.env.RP_MIC;
const SHOTS = process.env.SHOTS || '';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const QUIET_MS = 300;

if (!MIC || !existsSync(MIC)) {
  console.log('FAIL setup: RP_MIC must name a WAV of a real voice (it is kept outside the repo)');
  process.exit(1);
}
if (!existsSync(join(APP, 'index.html'))) {
  console.log('FAIL setup: no built app at ' + APP + ' (run npm run build)');
  process.exit(1);
}

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);


const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
/* a block runs if any of the checks it makes is wanted */
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));

const sel = {
  tab: (t) => '#tab-' + t,
  go: '#sound-check-go',
  entry: '#go-sound-check',
  backBtn: 'main .back',
  carryOn: 'main .carry-on',
};

const H1 = 'document.querySelector("main h1")?.textContent';
const LINE = 'document.querySelector("main .line")?.textContent';
const GO = 'document.querySelector("#sound-check-go")?.textContent';
const S = (expr) => `window.__probe.${expr}`;

let loads = 0;
/** a fresh load of the app (a new query, so even a same-screen load is real) */
async function fresh(env, hash = '') {
  await env.page.goto(URL_APP + '?load=' + ++loads + hash);
  await env.page.waitFor(`!!document.querySelector("main h1")`);
}

/* the profile is reached from your picture, in the top corner of a tab screen (Build 15) */
async function openProfile(page) {
  if (!(await page.eval(`!!document.querySelector('#go-profile')`))) {
    await page.tap(sel.tab('home'));
    await page.waitFor(`!!document.querySelector('#go-profile')`, 2000);
  }
  await page.tap('#go-profile');
  return page.waitFor(`${H1} === ${JSON.stringify(copy.pages.profile)}`);
}
/* the Sound check sits under Settings, a row down from the profile (Build 15, Part 8) */
async function openSettings(page) {
  await openProfile(page);
  await page.tap('#go-settings');
  return page.waitFor(`${H1} === ${JSON.stringify(copy.profile.settings)}`);
}
async function openSoundCheck(page) {
  await openSettings(page);
  await page.tap(sel.entry);
  return page.waitFor(`${H1} === ${JSON.stringify(copy.soundCheck.title)}`);
}

/** Start, and wait until the voice bar is live */
async function startListening(page) {
  await page.tap(sel.go);
  const played = await page.waitFor(S('started > 0'), 5000);
  const open = await page.waitFor(S('micLive() > 0') + ` && ${LINE} === ${JSON.stringify(copy.soundCheck.listening)}`, 10000);
  return played && open;
}

/** how long after the action it went silent with the mic closed */
async function quietWithin(page) {
  await page.waitFor(S('quietAt !== null'), 2000);
  return page.eval(`(() => { const P = window.__probe;
    return { quiet: P.quiet(), ms: P.quietAt === null ? null : Math.round(P.quietAt - P.actionAt),
      live: P.live.size, mic: P.micLive() }; })()`);
}
const quietOk = (q) => q.quiet && q.ms !== null && q.ms <= QUIET_MS;
const quietSays = (q) => (q.quiet && q.ms !== null ? `silent, mic closed in ${q.ms} ms` : `still sounding ${q.live}, mic live ${q.mic}`);

/* ------------------------------------------------------------------ */

const FIRST_RUN = ['nothing-before-start', 'tabs', 'back', 'start', 'stop', 'tab-switch-note', 'tab-switch-listening',
  'hidden-note', 'hidden-listening', 'back-while-running', 'contrast', 'words', 'no-page-errors'];
const env = await launch({ mic: MIC, allowMic: true });
const { page } = env;
await page.addInitScript(PROBE);

try {
  await fresh(env);

  if (want('nothing-before-start')) {
    /* every tab, the Sound check screen, and back - and no Start */
    for (const t of ['train', 'learn', 'sing']) {
      await page.tap(sel.tab(t));
      await page.waitFor(`${H1} === ${JSON.stringify(copy.tabs[t])}`, 2000);
    }
    await page.tap('#door-library');
    await page.waitFor(`${H1} === ${JSON.stringify(copy.pages.library)}`, 2000);
    await openSoundCheck(page);
    await sleep(1500);
    const p = await page.eval(`(() => { const P = window.__probe; return { contexts: P.contexts, started: P.started, gum: P.gum }; })()`);
    check('nothing-before-start', p.contexts === 0 && p.started === 0 && p.gum === 0,
      `sound engine made ${p.contexts}, notes played ${p.started}, mic asked ${p.gum}`);
  }

  if (want('tabs')) {
    /* every tab its icon with its name underneath (Robert, 21 Nov, replacing
       the name on the active tab only); the active one marked, and only it;
       all four names whole and at least 12 px at 360 wide. Build 15 (Robert, 13 Dec): four tabs only, Home, Train,
       Learn, Sing; no Coach, Library or Profile tab; your picture in the top corner of each tab screen opens the
       profile, and under the profile no tab is marked */
    await fresh(env, '#/home');
    const order = ['home', 'train', 'learn', 'sing'];
    const avatars = [];
    let reached = 0, named = 0, marked = 0;
    for (const t of order) {
      await page.tap(sel.tab(t));
      const ok = await page.waitFor(`${H1} === ${JSON.stringify(copy.tabs[t])} &&
        document.querySelector("#tab-${t}").getAttribute("aria-current") === "page"`, 2000);
      if (ok) reached++;
      const look = await page.eval(`[...document.querySelectorAll(".tab")].map((b) => {
        const i = b.querySelector("svg").getBoundingClientRect(), n = b.querySelector(".tab-name"), r = n.getBoundingClientRect();
        return { name: n.textContent, under: r.top >= i.bottom - 1, on: b.getAttribute("aria-current") === "page",
          pill: getComputedStyle(b.querySelector(".tab-icon")).backgroundImage.includes("gradient") };
      })`);
      if (look.map((x) => x.name).join('|') === order.map((o) => copy.tabs[o]).join('|') && look.every((x) => x.under)) named++;
      if (look.filter((x) => x.on && x.pill).length === 1 && look[order.indexOf(t)].on && look.filter((x) => x.pill).length === 1) marked++;
      avatars.push(await page.eval(`(() => { const b = document.querySelector('#go-profile'); if (!b) return null; const r = b.getBoundingClientRect();
        return { top: r.top < 80, right: innerWidth - r.right < 24, size: Math.round(Math.min(r.width, r.height)) }; })()`));
    }
    const avatarOk = avatars.length === 4 && avatars.every((a) => a && a.top && a.right && a.size >= 44);
    await page.tap('#go-profile');
    const profile = await page.waitFor(`${H1} === ${JSON.stringify(copy.pages.profile)}`, 2000);
    const noneMarked = await page.eval(`!document.querySelector('.tab[aria-current="page"]') && !document.querySelector('#go-profile')`);
    const gone = await page.eval(`['coach', 'library', 'profile'].every((t) => !document.querySelector('#tab-' + t))`);
    await page.tap(sel.tab('home'));
    const icons = await page.eval(`[...document.querySelectorAll(".tab")].map((b) => b.querySelector("svg")?.getAttribute("class") || "")`);
    const allIcons = icons.length === 4 && icons.every((c) => c.includes('lucide'));
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
    await sleep(300);
    const fit = await page.eval(`[...document.querySelectorAll(".tab")].map((b) => { const n = b.querySelector(".tab-name");
      return { name: n.textContent, whole: n.scrollWidth <= b.clientWidth && n.getBoundingClientRect().left >= b.getBoundingClientRect().left - 0.5 && n.getBoundingClientRect().right <= b.getBoundingClientRect().right + 0.5,
        px: parseFloat(getComputedStyle(n).fontSize), w: Math.round(n.scrollWidth), tab: Math.round(b.clientWidth), tall: b.getBoundingClientRect().height }; })`);
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const fits = fit.length === 4 && fit.every((f) => f.whole && f.px >= 12 && f.tall >= 48);
    check('tabs', reached === 4 && named === 4 && marked === 4 && allIcons && fits && avatarOk && profile && noneMarked && gone,
      `${reached} of 4 reached by tap; all four names under their icons on ${named} of 4; the active one marked, and only it, on ${marked} of 4; ` +
      `icons ${icons.filter((c) => c.includes('lucide')).length} of 4; no Coach, Library or Profile tab: ${gone}; your picture in the top corner of each tab screen: ${JSON.stringify(avatars)}; ` +
      `it opens the profile ${profile}, where no tab is marked ${noneMarked}; at 360 wide ${fit.map((f) => `${f.name} ${f.w} of ${f.tab} px at ${f.px} px`).join(', ')}, tabs ${fit[0]?.tall} px tall`);
  }

  if (want('back')) {
    /* tap through every tab, then Back walks Learn ... Home */
    await fresh(env, '#/home');
    for (const t of ['train', 'learn', 'sing']) {
      await page.tap(sel.tab(t));
      await page.waitFor(`${H1} === ${JSON.stringify(copy.tabs[t])}`, 2000);
    }
    const order = ['learn', 'train', 'home'];
    let ok = 0;
    for (const t of order) {
      await page.back();
      if (await page.waitFor(`${H1} === ${JSON.stringify(copy.tabs[t])}`, 2000)) ok++;
    }
    await openSoundCheck(page);
    await page.back();
    const phoneBack = await page.waitFor(`${H1} === ${JSON.stringify(copy.profile.settings)}`, 2000);
    await page.tap(sel.entry);
    await page.waitFor(`${H1} === ${JSON.stringify(copy.soundCheck.title)}`);
    await page.tap(sel.backBtn);
    const screenBack = await page.waitFor(`${H1} === ${JSON.stringify(copy.profile.settings)}`, 2000);
    check('back', ok === order.length && phoneBack && screenBack,
      `phone back through tabs ${ok} of ${order.length}; from Sound check by phone back ${phoneBack}, by its own back ${screenBack}`);
  }

  if (want('start', 'stop')) {
    await fresh(env, '#/profile/sound-check');
    const before = await page.eval(`[${GO}, ${LINE}]`);
    await page.tap(sel.go);
    const played = await page.waitFor(S('started === 1'), 5000);
    const stopShown = await page.waitFor(`${GO} === ${JSON.stringify(copy.soundCheck.stop)}`, 2000);
    const p = await page.eval(`(() => { const P = window.__probe; return { fetched: P.fetched, decoded: P.decoded }; })()`);
    const piano = p.fetched.find(([u, s]) => u.includes('audio/piano/60.mp3') && s === 200);
    const real = p.decoded[0] && p.decoded[0].seconds > 1 && p.decoded[0].peak > 0.1;
    const listening = await page.waitFor(S('micLive() > 0') + ` && ${LINE} === ${JSON.stringify(copy.soundCheck.listening)}`, 10000);
    /* the bar follows a real voice */
    /* Build 20: the test recording (RP_MIC) opens with 8 s of silence, so a 3 s look saw only silence ("bar reached 0").
       Watch for up to 15 s and stop once the voice has moved it. */
    let top = 0;
    for (let i = 0; i < 300 && top < 30; i++) {
      top = Math.max(top, await page.eval(`Number(document.querySelector('[role=meter]').getAttribute('aria-valuenow'))`));
      await sleep(50);
    }
    const barShown = await page.eval(`getComputedStyle(document.querySelector('[role=meter]')).visibility === 'visible'`);
    if (SHOTS) writeFileSync(join(SHOTS, 'sound-check-listening.png'), await page.screenshot());
    const order = await page.eval(`window.__probe.events.map((e) => e[0]).filter((k) => k !== 'context' && k !== 'kick').join(' > ')`);
    /* what the phone says, in plain words, to screenshot (RULEBOOK 4, Sound, Android) */
    const report = await page.waitFor(`!!document.querySelector('#sound-report')`, 3000) && await page.eval(`({
      clock: document.querySelector('#report-clock')?.textContent, mic: document.querySelector('#report-mic')?.textContent,
      name: document.querySelector('#report-mic-name')?.textContent, out: document.querySelector('#report-out')?.textContent })`);
    const reportOk = !!report && report.clock?.startsWith(copy.soundCheck.moving + ' (') && report.clock.includes('running') &&
      report.mic === copy.soundCheck.micWorking && !!report.name && report.out === copy.soundCheck.yes;
    if (SHOTS) writeFileSync(join(SHOTS, 'sound-check-report.png'), await page.screenshot());
    check('start', before[0] === copy.soundCheck.start && before[1] === copy.soundCheck.ready && played && stopShown &&
      !!piano && real && listening && barShown && top >= 30 && order.startsWith('mic-asked > mic-open > play') && reportOk,
      `piano note ${piano ? 'loaded' : 'NOT loaded'} (${p.decoded[0] ? p.decoded[0].seconds.toFixed(1) + ' s, peak ' + p.decoded[0].peak.toFixed(2) : 'not decoded'}); ` +
      `played ${played}; then mic open and bar shown ${listening && barShown}; bar reached ${top} of 100; order: ${order}; ` +
      `the phone says: ${report ? Object.values(report).join(' / ') : 'nothing shown'}`);

    await page.tap(sel.go);
    const q = await quietWithin(page);
    const back = await page.waitFor(`${GO} === ${JSON.stringify(copy.soundCheck.start)}`, 1000);
    check('stop', quietOk(q) && back, `${quietSays(q)}; Start shown again ${back}`);
  }

  if (want('tab-switch-note', 'tab-switch-listening')) {
    for (const when of ['note', 'listening']) {
      await fresh(env, '#/profile/sound-check');
      if (when === 'note') {
        await page.tap(sel.go);
        await page.waitFor(S('live.size > 0'), 5000);
      } else {
        await startListening(page);
      }
      await page.tap(sel.tab('sing'));
      const q = await quietWithin(page);
      await sleep(1500);
      const still = await page.eval(S('quiet()') + ` && ${H1} === ${JSON.stringify(copy.tabs.sing)}`);
      check('tab-switch-' + when, quietOk(q) && still, `${quietSays(q)}; still silent 1.5 s later ${still}`);
    }
  }

  if (want('hidden-note', 'hidden-listening')) {
    for (const when of ['note', 'listening']) {
      await fresh(env, '#/profile/sound-check');
      if (when === 'note') {
        await page.tap(sel.go);
        await page.waitFor(S('live.size > 0'), 5000);
      } else {
        await startListening(page);
      }
      const asked = await page.eval(S('gum'));
      const show = await env.hide();
      const hidden = await page.waitFor(`document.visibilityState === 'hidden'`, 2000);
      const q = await quietWithin(page);
      await sleep(1000);
      await show();
      await page.waitFor(`document.visibilityState === 'visible'`, 2000);
      await sleep(1500);
      const after = await page.eval(`({ quiet: window.__probe.quiet(), gum: window.__probe.gum, go: ${GO}, line: ${LINE} })`);
      const restart = after.quiet && after.gum === asked && after.go === copy.soundCheck.start && after.line === copy.soundCheck.ready;
      check('hidden-' + when, hidden && quietOk(q) && restart,
        `really hidden ${hidden}; ${quietSays(q)}; back in the app: nothing resumed, Start shown ${restart}`);
    }
  }

  if (want('back-while-running')) {
    await fresh(env, '#/profile/settings');
    await page.tap(sel.entry);
    await page.waitFor(`${H1} === ${JSON.stringify(copy.soundCheck.title)}`);
    await startListening(page);
    await page.back();
    const q = await quietWithin(page);
    const where = await page.waitFor(`${H1} === ${JSON.stringify(copy.profile.settings)}`, 2000);
    check('back-while-running', quietOk(q) && where, `${quietSays(q)}; on Settings ${where}`);
  }

  if (want('contrast')) {
    const screens = [];
    for (const theme of THEMES) {
      await page.eval(`localStorage.setItem('rp.theme', '${theme}')`);
      for (const hash of ['#/home', '#/train', '#/train/cat/words', '#/train/ex/mum', '#/sing', '#/sing/learn', '#/profile', '#/profile/settings', '#/profile/coaches', '#/profile/account', '#/profile/look',
        '#/profile/sound-check']) {
        await fresh(env, hash);
        screens.push([theme + ' ' + hash, await page.eval(CONTRAST)]);
      }
      await startListening(page);
      screens.push([theme + ' sound check, listening', await page.eval(CONTRAST)]);
      await page.tap(sel.go);
    }
    await page.eval(`localStorage.removeItem('rp.theme')`);
    const worst = screens.flatMap(([at, r]) => r.pairs.map((p) => ({ at, ...p }))).sort((a, b) => a.ratio - b.ratio);
    const unset = screens.flatMap(([at, r]) => r.unsetButtons.map((b) => at + ': ' + b));
    const low = worst.filter((p) => p.ratio < 3);
    check('contrast', low.length === 0 && unset.length === 0 && worst.length > 0,
      `${worst.length} pairs checked, lowest ${worst[0]?.ratio.toFixed(2)}:1 (${worst[0]?.what} on ${worst[0]?.at})` +
      (low.length ? '; below 3:1: ' + low.map((p) => `${p.what} ${p.ratio.toFixed(2)} on ${p.at}`).join(', ') : '') +
      (unset.length ? '; buttons without their colour set: ' + unset.join(', ') : ''));
  }

  if (want('words')) {
    const strays = [];
    for (const hash of ['#/home', '#/train', '#/train/cat/tone', '#/train/cat/range', '#/train/cat/words', '#/home/change', '#/train/ex/mum', '#/train/ex/vowels', '#/sing', '#/learn',
      '#/library', '#/profile', '#/profile/settings', '#/profile/coaches', '#/profile/sound-check', '#/profile/account', '#/profile/look', '#/sing/learn', '#/sing/learn/add']) {
      await fresh(env, hash);
      for (const l of await strayWords(page)) strays.push(hash + ': ' + l);
    }
    check('words', strays.length === 0, strays.length ? 'not from the copy: ' + strays.join(', ') : 'every word on screen is from the copy');
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  /* a check that never got to say is a failed check, not a skipped one */
  const said = new Set(results.map((r) => r.name));
  for (const name of FIRST_RUN) if (want(name) && !said.has(name)) check(name, false, 'the test stopped: ' + e.message.split('\n')[0]);
} finally {
  await env.close();
}

/* ------------------------------------------------------------------ */
/* the mic refused: the note still works, and "Carry on without it" */
if (want('mic-refused')) {
  const no = await launch({ mic: MIC, allowMic: false });
  try {
    await no.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'denied', origin: ORIGIN });
    await no.page.addInitScript(PROBE);
    const p = no.page;
    await p.goto(URL_APP + '#/profile/sound-check');
    await p.waitFor(`!!document.querySelector("main h1")`);
    await p.tap(sel.go);
    const played = await p.waitFor(S('started === 1'), 5000);
    const said = await p.waitFor(`${LINE} === ${JSON.stringify(copy.soundCheck.refused)}`, 10000);
    const offered = await p.waitFor(`document.querySelector("main .carry-on")?.textContent === ${JSON.stringify(copy.soundCheck.carryOn)}`, 1000);
    const tabsShowing = await p.eval(`(() => { const r = document.querySelector('.tabs').getBoundingClientRect(); return r.height > 0 && r.bottom <= innerHeight + 1; })()`);
    if (SHOTS) writeFileSync(join(SHOTS, 'sound-check-refused.png'), await p.screenshot());
    let again = false;
    let asked = -1;
    if (offered) {
      const gumBefore = await p.eval(S('gum'));
      await p.tap(sel.carryOn);
      await p.waitFor(`${LINE} === ${JSON.stringify(copy.soundCheck.again)}`, 1000);
      await p.tap(sel.go);
      again = await p.waitFor(S('started === 2'), 5000);
      await p.waitFor(`${GO} === ${JSON.stringify(copy.soundCheck.start)}`, 10000);
      asked = (await p.eval(S('gum'))) - gumBefore;
    }
    const tabs = await (async () => {
      await p.tap(sel.tab('home'));
      return p.waitFor(`${H1} === ${JSON.stringify(copy.tabs.home)}`, 2000);
    })();
    check('mic-refused', played && said && offered && tabsShowing && again && asked === 0 && tabs && p.errors.length === 0,
      `note played ${played}; said "${copy.soundCheck.refused}" ${said}; "${copy.soundCheck.carryOn}" offered ${offered}; tabs uncovered ${tabsShowing}; ` +
      `after it, Start played the note again ${again} without asking for the mic again ${asked === 0}; tabs still work ${tabs}` +
      (p.errors.length ? '; page errors: ' + p.errors.join(' | ') : ''));
  } catch (e) {
    if (!results.some((r) => r.name === 'mic-refused')) check('mic-refused', false, 'the test stopped: ' + e.message.split('\n')[0]);
  } finally {
    await no.close();
  }
}

/* DuckDuckGo's browser will not give the mic (the old app, 12 Sep): it is
   named, with the browser that works, rather than "No microphone" */
if (want('duckduckgo')) {
  const ddg = await launch({ mic: MIC, allowMic: false });
  try {
    await ddg.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'denied', origin: ORIGIN });
    const p = ddg.page;
    await p.c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36 DuckDuckGo/5' });
    await p.goto(URL_APP + '#/profile/sound-check');
    await p.waitFor(`!!document.querySelector("main h1")`);
    await p.tap(sel.go);
    const said = await p.waitFor(`${LINE} === ${JSON.stringify(copy.song.micBrowser)}`, 10000);
    check('duckduckgo', said, `the mic refused in DuckDuckGo: "${copy.song.micBrowser}" shown ${said}`);
  } catch (e) {
    if (!results.some((r) => r.name === 'duckduckgo')) check('duckduckgo', false, 'the test stopped: ' + e.message.split('\n')[0]);
  } finally {
    await ddg.close();
  }
}

server.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);

