/* The look (Robert, 15 Dec, Build 17; web/docs/screens.md "Look (15 Dec)"), in a real Chrome at phone size (390 by
   844), on the screens a singer meets signed out, then signed in (answers given here) as a test account, with the
   coach-side preview. Nothing is sent anywhere.
   - look-colors: the background, the cards, the words and the secondary words are Robert's colors, and dark is the
     look until someone picks another
   - look-gradient: the gradient is drawn only on the one main button, the XP bar's fill, the active tab's icon, the
     ring round your picture and a switch's chosen side; never more than one main button on a screen; none on Train,
     Sing and Learn (their cards are the choices)
   - look-ring: the ring round your picture in the top corner is the gradient, on every tab screen
   - look-switch: every switch's chosen side is an outline only (no fill): the gradient, or the coach blue on the coach
     side
   - look-edges: no card or row has a coloured edge
   - look-boxes: every box to type in or pick from is the app's own box, 44 or taller (Build 17, from the pictures)
   - look-contrast: words at least 4.5 to 1 and icons and switches at least 3 to 1, on every screen here, dark and light
   - look-pitch: your pitch line on every note map is light pink (#f8b8fd since Build 21), and the note maps draw it from that one
     place
   - look-coach-blue: on the coach side the accents are the coach blue (badges, the add-student button, Check in, quiet
     buttons, the switch's outline); its main button keeps the main style; Canta's parts stay purple
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { LOOK } from './checks.mjs';
import { PROBE, serve } from './harness.mjs';
import { SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const SRC = process.env.RP_SRC_DIR || WEB;
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const BLUE = 'rgb(77, 163, 255)', CANTA = 'rgb(176, 124, 255)', PINK = 'rgb(248, 184, 253)';

const OUT_SCREENS = ['/home', '/home/change', '/train', '/train/cat/breath', '/train/cat/body', '/train/ex/mum', '/learn', '/learn/ear', '/learn/lesson/howsound',
  '/sing', '/sing/free', '/sing/learn', '/sing/part', '/library', '/library/takes', '/profile', '/profile/settings', '/profile/account', '/profile/look', '/profile/xp',
  '/profile/help', '/profile/progress', '/profile/programs', '/profile/coaches', '/home/perform', '/profile/group', '/profile/coaches/add'];
const CS = '/profile/coach-side';
const IN_SCREENS = ['/home', '/profile', '/profile/settings', CS, CS + '/add', CS + '/s/maya', CS + '/s/maya/takes', CS + '/s/maya/work', CS + '/s/maya/stats',
  CS + '/s/maya/take/m1', CS + '/s/maya/assign', CS + '/s/maya/message', '/profile/content'];
const HUBS = ['/train', '/sing', '/learn'];
const TABS = ['/home', '/train', '/learn', '/sing'];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: false, locks: true });   /* as a real singer: levels from 1, so the XP bar shows */
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  await page.waitFor(`!!document.querySelector('main h1, main .cs-head, main [role=tablist]')`, 12000);
  await sleep(700);
};
let email = '';
let xpNow = 250;
const auth = () => (email ? `localStorage.setItem('sb-' + new URL(${JSON.stringify(SUPABASE_URL)}).hostname.split('.')[0] + '-auth-token', JSON.stringify({ access_token: 'x', refresh_token: 'x',
  expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user: { id: 'u-x', email: ${JSON.stringify(email)}, user_metadata: { display_name: 'X Person' } } }));` : '');
const fresh = (theme) => page.eval(`{ localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.u-x', JSON.stringify({ done: true }));
  localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); ${theme ? `localStorage.setItem('rp.theme', '${theme}');` : ''} ${auth()}
  /* XP earned yesterday, so the XP bar has a fill to measure */
  const y = new Date(Date.now() - 864e5); const day = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
  for (const who of ['out', 'u-x']) localStorage.setItem('rp.xp.' + who, JSON.stringify([{ day, item: 'ex:mum', xp: ${xpNow}, at: y.toISOString() }])); }`);
await page.fake('*supabase.co/*', (r) => (r.url.includes('/auth/v1/user') ? { body: { id: 'u-x', email, user_metadata: { display_name: 'X Person' } } } : { body: r.url.includes('/rpc/') ? null : [] }));

const seen = [];   /* every screen measured: [theme, who, hash, LOOK] */
try {
  await go('/home');
  const sweep = ['look-gradient', 'look-ring', 'look-switch', 'look-edges', 'look-contrast', 'look-boxes'].some(want);
  for (const [who, list] of sweep ? [['out', OUT_SCREENS], ['in', IN_SCREENS]] : []) {
    email = who === 'in' ? 'rp-test@example.com' : '';
    for (const theme of ['', 'light']) {
      await fresh(theme);
      for (const hash of list) {
        await go(hash);
        seen.push([theme || 'dark', who, hash, await page.eval(LOOK)]);
      }
    }
  }
  /* a full bar: the level card offers the Level-up test on Home, Train and Learn */
  email = '';
  xpNow = 600;
  await fresh('');
  for (const hash of sweep ? ['/home', '/train', '/learn'] : []) {
    await go(hash);
    seen.push(['dark', 'out, bar full', hash, await page.eval(LOOK)]);
  }
  /* the song player's round Start (Build 17, from the pictures: its white words sat on the bare gradient, 3.5 to 1).
     There is no split song here, so the button is drawn on a screen with the app's own styles and measured there */
  for (const theme of sweep ? ['', 'light'] : []) {
    await fresh(theme);
    await go('/sing/learn');
    await page.eval(`(() => { const b = document.createElement('button'); b.className = 'round play'; b.id = 'look-play'; b.textContent = 'Start'; document.querySelector('main').prepend(b); })()`);
    seen.push([theme || 'dark', 'out, the player\'s Start', '/sing/learn', await page.eval(LOOK)]);
    await page.eval(`document.querySelector('#look-play')?.remove()`);
  }
  xpNow = 250;
  /* the player's Start, added to a screen, counts for contrast only (it is not that screen's own button) */
  const dark = seen.filter(([t, who]) => t === 'dark' && !who.includes('the player'));

  if (want('look-colors')) {
    email = '';
    await fresh('');
    await go('/train');
    const c = await page.eval(`(() => { const card = document.querySelector('.cat-card'), muted = document.querySelector('.tab:not([aria-current]) .tab-name');
      return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, card: getComputedStyle(card).backgroundColor, cardImage: getComputedStyle(card).backgroundImage,
        ink: getComputedStyle(document.querySelector('main h1')).color, muted: getComputedStyle(muted).color }; })()`);
    check('look-colors', c.theme === 'dark' && c.bg === 'rgb(12, 11, 20)' && c.card === 'rgb(22, 21, 31)' && c.cardImage === 'none' && c.ink === 'rgb(244, 242, 251)' && c.muted === 'rgb(166, 162, 189)',
      `look ${c.theme} until picked; background ${c.bg}, a card ${c.card} (gradient: ${c.cardImage}), words ${c.ink}, secondary words ${c.muted}`);
  }

  if (want('look-gradient')) {
    const bad = [];
    for (const [, who, hash, l] of dark) {
      const other = l.grads.filter((g) => g.kind === 'other');
      const mains = l.grads.filter((g) => g.kind === 'main');
      if (other.length) bad.push(`${who} ${hash}: gradient on ${other.map((g) => g.what).join(', ')}`);
      if (mains.length > 1) bad.push(`${who} ${hash}: ${mains.length} main buttons (${mains.map((g) => g.what).join(', ')})`);
      if (HUBS.includes(hash) && mains.length) bad.push(`${who} ${hash}: a hub with a gradient button (${mains[0].what})`);
    }
    const kinds = [...new Set(dark.flatMap(([, , , l]) => l.grads.map((g) => g.kind)))].sort();
    check('look-gradient', bad.length === 0 && ['main', 'ring', 'switch', 'tab', 'xp'].every((k) => kinds.includes(k)),
      `${dark.length} screens; the gradient is on: ${kinds.join(', ')}` + (bad.length ? '; ' + bad.join('; ') : ''));
  }

  if (want('look-ring')) {
    const miss = dark.filter(([, , hash, l]) => TABS.includes(hash) && !l.grads.some((g) => g.kind === 'ring')).map(([, who, hash]) => who + ' ' + hash);
    const tabScreens = dark.filter(([, , hash]) => TABS.includes(hash)).length;
    check('look-ring', tabScreens > 0 && miss.length === 0, `${tabScreens} tab screens, the gradient ring round the picture on ${tabScreens - miss.length}` + (miss.length ? '; missing on ' + miss.join(', ') : ''));
  }

  if (want('look-switch')) {
    const bad = [];
    let n = 0;
    for (const [, who, hash, l] of dark) {
      const coachSide = hash.startsWith(CS);
      for (const s of l.switches) {
        n++;
        const filled = s.gradientFill || (s.fill !== 'rgb(22, 21, 31)' && s.fill !== 'rgba(0, 0, 0, 0)') || /rgb/.test(s.box);
        const outline = coachSide ? s.outline === BLUE : s.outline === 'gradient';
        if (filled || !outline) bad.push(`${who} ${hash} ${s.what}: fill ${s.gradientFill ? 'gradient' : s.fill}, outline ${s.outline}`);
      }
    }
    check('look-switch', n > 0 && bad.length === 0, `${n} chosen sides of a switch, each an outline only (the gradient; the coach blue on the coach side)` + (bad.length ? '; ' + bad.join('; ') : ''));
  }

  if (want('look-edges')) {
    const bad = dark.flatMap(([, who, hash, l]) => l.edges.map((e) => `${who} ${hash}: ${e}`));
    check('look-edges', bad.length === 0, bad.length ? bad.slice(0, 8).join('; ') : `no coloured edge on any card or row, ${dark.length} screens`);
  }

  if (want('look-boxes')) {
    const bad = dark.flatMap(([, who, hash, l]) => (l.boxes ?? []).map((b) => `${who} ${hash}: ${b}`));
    const n = dark.length;
    check('look-boxes', bad.length === 0 && dark.some(([, , h]) => h === '/profile/group'), bad.length ? bad.slice(0, 8).join('; ') : `every box to type in or pick from is the app's own, 44 or taller, on ${n} screens (Duo or family and Demos among them)`);
  }
  if (want('look-contrast')) {
    const bad = seen.flatMap(([t, who, hash, l]) => l.low.map((x) => `${t} ${who} ${hash}: ${x}`));
    check('look-contrast', bad.length === 0 && seen.length > 0, bad.length ? bad.slice(0, 12).join('; ') + (bad.length > 12 ? ` (+${bad.length - 12})` : '') : `${seen.length} screens, dark and light: words 4.5 to 1 or more, icons and switches 3 to 1 or more`);
  }

  if (want('look-pitch')) {
    email = '';
    await fresh('');
    await go('/train/ex/mum');
    const v = await page.eval(`(() => { const r = getComputedStyle(document.documentElement); const t = document.createElement('i'); document.body.append(t);
      const out = ['--you-a', '--you-b', '--you-c'].map((k) => { t.style.color = r.getPropertyValue(k).trim(); return getComputedStyle(t).color; }); t.remove(); return out; })()`);
    /* the note maps draw your line from those names and nothing else */
    const maps = ['src/ui/NoteMap.tsx', 'src/ui/Bubbles.tsx'].map((f) => readFileSync(resolve(SRC, f), 'utf8'));
    const fromNames = maps.every((s) => /getPropertyValue\('--you-c'\)/.test(s) && /getPropertyValue\('--you-b'\)/.test(s) && /getPropertyValue\('--you-a'\)/.test(s));
    check('look-pitch', v.every((c) => c === PINK) && fromNames, `your line's colors ${v.join(', ')}; both note maps draw it from them ${fromNames}`);
  }

  if (want('look-coach-blue')) {
    email = 'rp-test@example.com';
    await fresh('');
    const got = {};
    await go(CS);
    Object.assign(got, await page.eval(`(() => { const c = (s, p = 'color') => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : 'missing'; };
      return { badge: c('.cs-new', 'borderTopColor'), add: c('#cs-add'), addLine: c('#cs-add', 'borderTopColor'), checkIn: c('.cs-checkin'), checkInLine: c('.cs-checkin', 'borderTopColor') }; })()`));
    await go(CS + '/s/maya');
    Object.assign(got, await page.eval(`(() => { const c = (s, p = 'color') => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : 'missing'; };
      const sw = document.querySelector('[role=tab][aria-selected=true]');
      return { quiet: c('#cs-message'), quietLine: c('#cs-message', 'borderTopColor'), switchLine: sw ? getComputedStyle(sw, '::after').backgroundColor : 'missing',
        main: /gradient/.test(c('#cs-to-hear, #cs-assign-main', 'backgroundImage')), read: c('.cs-canta') }; })()`));
    await go(CS + '/s/maya/assign');
    Object.assign(got, await page.eval(`(() => { const e = document.querySelector('#cs-build-canta'); return { build: e ? getComputedStyle(e).color : 'missing' }; })()`));
    await go(CS + '/s/maya/message');
    Object.assign(got, await page.eval(`(() => { const e = document.querySelector('.cs-write, .cs-textbtn'); return { write: e ? getComputedStyle(e).color : 'missing' }; })()`));
    const blue = ['badge', 'add', 'addLine', 'checkIn', 'checkInLine', 'quiet', 'quietLine', 'switchLine'].filter((k) => got[k] !== BLUE);
    const purple = ['read', 'build', 'write'].filter((k) => got[k] !== CANTA);
    check('look-coach-blue', blue.length === 0 && purple.length === 0 && got.main,
      `coach blue: ${['badge', 'add', 'addLine', 'checkIn', 'checkInLine', 'quiet', 'quietLine', 'switchLine'].map((k) => k + ' ' + got[k]).join(', ')}; main button the main style ${got.main}; ` +
      `Canta purple: Canta's read ${got.read}, Build it with Canta ${got.build}, Write it for me ${got.write}`);
  }

  if (want('no-page-errors')) check('no-page-errors', page.errors.length === 0, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('ran', false, e.stack);
} finally {
  await env.close();
  server.close();
}
process.exit(results.every((r) => r.ok) ? 0 : 1);
