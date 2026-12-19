/* Ask Canta's sheet and button (Build 21, Part 3, Robert, 19 Dec: "it covers the whole screen"), at 390 by 844. The
   answers are made up in the page (the AI is never asked): only how the sheet sits is checked.
     - sheet-60: the sheet is at most 60% of the screen's height: empty (signed out and in), mid-answer, a long answer
     - sheet-dim: the page above stays seen, dimmed
     - close-page / close-x / close-drag: tapping the dimmed page, the X, or dragging the sheet down closes it
     - long-scroll: a long answer scrolls inside the sheet; the typing box and Send stay inside it and on the screen; the
       latest answer is seen from its start
     - keyboard: with the keyboard up (the seen screen 508 tall), the typing box and Send sit just above it, the sheet
       inside what's seen, and the latest answer still seen above them
     - button-icon: on a screen with a pinned bar the button is the round speech bubble alone, spoken as "Ask Canta";
       elsewhere it has its words
     - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. Signs in as the test singer (online). */
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { EMAIL, password } from './test-account.mjs';
import { copy } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...n) => !ONLY.length || n.some((x) => ONLY.includes(x));
const results = [];
function check(name, ok, detail) {
  if (!want(name) && name !== 'setup') return;
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const H = 844, MAX = 0.6 * H;
/* the AI's answer, made up in the page: held while window.__aiHold, long when window.__aiLong */
const FAKE_AI = `(() => { const f = window.fetch; window.__aiHold = false; window.__aiLong = true;
  window.fetch = async (u, o) => { if (String(u).includes('/functions/v1/ai')) {
    while (window.__aiHold) await new Promise((ok) => setTimeout(ok, 100));
    const reply = window.__aiLong ? Array.from({ length: 9 }, (_, i) => 'Point ' + (i + 1) + ': keep the breath low and steady, let the jaw hang loose, and start each note gently.').join(' ') : 'Hum for two minutes.';
    return new Response(JSON.stringify({ reply, outcome: 'answered', lessons: [], action: null, person: false }), { status: 200, headers: { 'content-type': 'application/json' } }); }
    return f(u, o); }; })()`;

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: '/dev/null', allowMic: false, online: true });
const { page } = env;
await page.addInitScript(FAKE_AI);
const size = (h) => page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 1, mobile: true });
await size(H);
const errors = [];
page.on?.('pageerror', (e) => errors.push(String(e)));
let loads = 0;
const go = async (route) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + route);
  await page.waitFor(`!!document.querySelector('main')`, 8000);
  await sleep(1200);
};
const sheet = () => page.eval(`(() => { const s = document.querySelector('#assistant'); if (!s) return null; const r = s.getBoundingClientRect();
  const q = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
  const t = document.querySelector('#assistant-turns'); const last = t?.lastElementChild; const tr = t?.getBoundingClientRect(); const lr = last?.getBoundingClientRect();
  const scrim = document.querySelector('#assistant-scrim'); const sr = scrim?.getBoundingClientRect(); const bg = scrim ? getComputedStyle(scrim).backgroundColor : '';
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), seen: Math.round(window.visualViewport?.height ?? innerHeight),
    text: q('#assistant-text'), send: q('#assistant-send'), scrolls: !!t && t.scrollHeight > t.clientHeight + 2,
    lastSeen: !!lr && lr.top >= tr.top - 1 && lr.top < tr.bottom - 20, dim: !!scrim && sr.top <= 0 && sr.bottom >= ${H} - 1 && /rgba\\(0, 0, 0, 0\\.[3-9]/.test(bg) }; })()`);
const open = async () => { if (!(await page.waitFor(`!!document.querySelector('#assistant-open')`, 4000))) throw new Error('no Ask Canta button on ' + (await page.eval(`location.hash + ' | dock ' + !!document.querySelector('#canta-dock') + ' sheet ' + !!document.querySelector('#assistant') + ' sing ' + !!document.querySelector('.sing') + ' singing ' + document.documentElement.dataset.singing + ' focus ' + (document.activeElement?.id || document.activeElement?.tagName)`))); await page.tap('#assistant-open'); await page.waitFor(`!!document.querySelector('#assistant')`, 3000); await sleep(300); };
const closed = () => page.waitFor(`!document.querySelector('#assistant') && !!document.querySelector('#assistant-open')`, 2000);

try {
  await go('/home');
  await page.eval(`localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1'); localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));
    localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);
  /* signed out: the empty sheet */
  await go('/home');
  if (!(await page.waitFor(`!!document.querySelector('#assistant-open')`, 5000))) throw new Error('no Ask Canta on ' + (await page.eval(`location.hash + ' ' + (document.querySelector('main')?.innerText || '').slice(0, 120).replace(/\\s+/g, ' ')`)));
  await open();
  const out = await sheet();
  /* closing: the dimmed page, the X, a drag down */
  await page.c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 195, y: 80, button: 'left', clickCount: 1 });
  await page.c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 195, y: 80, button: 'left', clickCount: 1 });
  const byPage = await closed();
  if (!byPage) { await page.tap('#assistant-close'); await closed(); }
  await open();
  await page.tap('#assistant-close');
  const byX = await closed();
  await open();
  const g = await page.eval(`(() => { const b = document.querySelector('#assistant-grip').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  const m = (type, y) => page.c.send('Input.dispatchMouseEvent', { type, x: g.x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await m('mousePressed', g.y);
  for (let k = 1; k <= 6; k++) await m('mouseMoved', g.y + k * 25);
  await m('mouseReleased', g.y + 150);
  const byDrag = await closed();
  check('close-page', byPage, `tapping the dimmed page closed it ${byPage}`);
  check('close-x', byX, `the X closed it ${byX}`);
  check('close-drag', byDrag, `dragging it 150 px down closed it ${byDrag}`);

  /* signed in: empty, mid-answer, a long answer, the keyboard */
  await page.goto(URL_APP + '?load=' + ++loads + '#/profile/account');
  await page.waitFor(`!!document.querySelector('#email')`, 8000);
  await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  await page.eval(`localStorage.setItem('rp.tour.done', '1')`);
  await go('/home');
  await open();
  const empty = await sheet();
  await page.tap('#assistant-text');
  await page.type('How do I warm up before a gig?');
  await page.eval(`window.__aiHold = true`);
  await page.tap('#assistant-send');
  await sleep(800);
  const mid = await sheet();
  await page.eval(`window.__aiHold = false`);
  await page.waitFor(`document.querySelectorAll('#assistant-turns .assistant-a').length === 1`, 5000);
  await sleep(500);
  /* read with the keyboard down too (the typing box left), where only the sheet's own limit holds */
  await page.eval(`document.activeElement?.blur()`);
  await sleep(300);
  const long = await sheet();
  check('sheet-60', [out, empty, mid, long].every((s) => s && s.h <= MAX + 1),
    `of the screen's ${H}: signed out ${out?.h} (${Math.round((out?.h / H) * 100)}%), empty ${empty?.h}, mid-answer ${mid?.h}, a long answer ${long?.h} (${Math.round((long?.h / H) * 100)}%); at most ${MAX}`);
  check('sheet-dim', [out, empty, long].every((s) => s && s.dim && s.top > 200), `the page above dimmed ${[out, empty, long].map((s) => s?.dim).join(', ')}; the sheet's top at ${[out, empty, long].map((s) => s?.top).join(', ')}`);
  check('long-scroll', !!long && long.scrolls && long.lastSeen && long.send.bottom <= long.bottom && long.send.bottom <= H && long.text.top >= long.top,
    `a long answer: scrolls inside the sheet ${long?.scrolls}; the latest answer seen from its start ${long?.lastSeen}; the typing box ${long?.text.top} to ${long?.text.bottom} and Send ${long?.send.top} to ${long?.send.bottom} inside the sheet (${long?.top} to ${long?.bottom})`);
  /* the keyboard up: the seen screen 508 tall, the typing box focused */
  await page.tap('#assistant-text');
  await size(508);
  await sleep(600);
  const kb = await sheet();
  check('keyboard', !!kb && kb.bottom <= kb.seen && kb.seen - kb.bottom <= 16 && kb.top >= 0 && kb.send.bottom <= kb.seen && kb.text.top >= kb.top && kb.lastSeen,
    `the keyboard up (${kb?.seen} seen): the sheet ${kb?.top} to ${kb?.bottom}, ${kb ? kb.seen - kb.bottom : '?'} px above the keyboard; the typing box from ${kb?.text.top}, Send to ${kb?.send.bottom}; the latest answer seen ${kb?.lastSeen}`);
  await size(H);
  await page.tap('#assistant-close');
  /* the button: words, or the round bubble alone on a screen with a pinned bar */
  await go('/home');
  const words = await page.eval(`(() => { const b = document.querySelector('#assistant-open'); return { w: Math.round(b.getBoundingClientRect().width), text: b.textContent.trim() }; })()`);
  await go('/train/ex/mum');
  const icon = await page.eval(`(() => { const b = document.querySelector('#assistant-open'); return { w: Math.round(b.getBoundingClientRect().width), text: b.textContent.trim(), label: b.getAttribute('aria-label') }; })()`);
  check('button-icon', words.text === copy.ai.open && icon.w <= 48 && icon.text === '' && icon.label === copy.ai.open,
    `Home: "${words.text}", ${words.w} wide; an exercise (a pinned Start): ${icon.w} wide, words "${icon.text}", spoken as "${icon.label}"`);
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
