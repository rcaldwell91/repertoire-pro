/* Coaches, the student's side (Robert, 14 Dec, Build 16, Part 7), in a real Chrome at phone size. Signed in with the
   account's answers given here (one coach, "Dana Coach"), so nothing is left on any account.
   - coach-blue: a real coach is blue on Home's card (its edge, the coach's initials, Start); Canta stays purple
   - coach-ticks: Home's card says "1 of 3 done"; a tick shows at once and is sent once with two quick taps (done_at);
     untick sends it back (null); the count follows
   - coach-ticks-quick: with a slow server, a tick and then an untick on another row a moment later are both sent,
     each once, in the same go (neither is left waiting on the phone)
   - coach-tick-no-signal: a tick with no signal still shows ticked, and waits on the phone; after a reload (leave and
     come back) it is still ticked; when the signal comes back it is sent, once, and stops waiting
   - coach-auto-tick: finishing that exercise in the app (the Posture check) ticks its assignment by itself
   - coach-new-message: a coach's unread message shows as one line on Home's card and as a small blue dot on your
     picture in the corner; the line opens the coach's page; read, the dot goes
   - add-coach: Your coaches > "Add a coach" is its own screen: the coach's code or their email, and Connect. A short
     code, both filled, or not an email each say so and ask nothing; a code connects at once (join_with_code), an
     email asks (request_coach_by_email); two quick taps connect once; the boxes sit in the top half, above the keyboard
   - coach-pause: the coach's page ends with Pause and Stop working together; Pause opens its own confirm; "Not now"
     goes back and sends nothing; Pause (real since Build 18) sends it once for two quick taps, says "Paused.", and the
     coach's page then has no message box and offers Resume, which sends it back once
   - coach-stop: Stop working together: its own confirm with Robert's words (Build 17: the coach stops seeing your
     takes and progress), sent once, then Your coaches without that coach
   - coach-refused: when the server says no, Pause and an edit each say "Not sent" on that screen and change nothing
   - message-edit: long-press your own message: Edit, Delete, Cancel; Edit puts it in the box with Save; Save sends it
     once and shows the new words marked Edited; the coach's messages have no menu
   - message-delete: Delete asks first; Cancel keeps it and sends nothing; Delete sends it once and the message is gone
   - pages-360, no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const BLUE = 'rgb(77, 163, 255)', PURPLE = 'rgb(176, 124, 255)';
const DAY = 864e5;
const iso = (ms) => new Date(ms).toISOString();

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: false });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' :: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
  await sleep(250);
};
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const narrow = [];
const fits = async (what) => {
  if (await page.eval(`document.documentElement.scrollWidth > window.innerWidth + 1`)) narrow.push(what);
};
const AUTH = `localStorage.setItem('sb-' + new URL(${JSON.stringify(SUPABASE_URL)}).hostname.split('.')[0] + '-auth-token', JSON.stringify({ access_token: 'x', refresh_token: 'x',
  expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user: { id: 'u-x', email: 'x@example.com', user_metadata: { display_name: 'X Person' } } }));`;
const USER = { id: 'u-x', email: 'x@example.com', user_metadata: { display_name: 'X Person' } };
const fresh = () => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.u-x', JSON.stringify({ done: true }));
  localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); ${AUTH}`);

/* the account, answered here */
let work, msgs, calls, offline, paused, linked, refuse;
const reset = () => {
  const now = Date.now();
  work = [
    { id: 'a1', coach_id: 'c1', title: 'Lip trills, slow', note: '', app_ex_id: 'liptrill', cadence: 'daily', done_at: null, created_at: iso(now - 3 * DAY) },
    { id: 'a2', coach_id: 'c1', title: 'Record verse one', note: '', app_ex_id: null, cadence: 'once', done_at: null, created_at: iso(now - 3 * DAY) },
    { id: 'a3', coach_id: 'c1', title: 'Sirens', note: '', app_ex_id: 'siren', cadence: 'once', done_at: iso(now - 2 * DAY), created_at: iso(now - 4 * DAY) },
    { id: 'a4', coach_id: 'c1', title: 'An old one', note: '', app_ex_id: 'mum', cadence: 'once', done_at: iso(now - 10 * DAY), created_at: iso(now - 12 * DAY) },
  ];
  msgs = [
    { id: 'm1', from_id: 'c1', to_id: 'u-x', body: 'Nice work this week.', created_at: iso(now - 2 * DAY), read_at: iso(now - 2 * DAY) },
    { id: 'm2', from_id: 'u-x', to_id: 'c1', body: 'Thank you!', created_at: iso(now - DAY), read_at: null },
  ];
  calls = [];
  offline = false;
  paused = null;
  linked = true;
  refuse = false;
};
const param = (url, k) => new URL(url).searchParams.get(k);
const answer = (r) => {
  const u = r.url;
  if (u.includes('/auth/v1/user')) return { body: USER };
  if (u.includes('/rpc/')) {
    const fn = u.split('/rpc/')[1].split('?')[0];
    calls.push({ fn, body: r.body });
    /* the server says no (Build 18): the app must say so, and change nothing on screen */
    if (refuse && ['pause_coach', 'stop_coach', 'edit_my_message', 'delete_my_message'].includes(fn)) return { status: 400, body: { code: 'P0001', message: 'That is not one of your coaches.' } };
    /* the real server's answers (scripts/db/2026-12-14-coach-student.sql, applied 15 Dec) */
    if (fn === 'pause_coach') return { body: (paused = r.body?.p_pause ? paused ?? iso(Date.now()) : null) };
    if (fn === 'stop_coach') linked = false;
    if (fn === 'edit_my_message') msgs = msgs.map((m) => (m.id === r.body?.p_id && m.from_id === 'u-x' ? { ...m, body: r.body.p_body, edited_at: iso(Date.now()) } : m));
    if (fn === 'delete_my_message') msgs = msgs.filter((m) => !(m.id === r.body?.p_id && m.from_id === 'u-x'));
    return { body: null };
  }
  if (u.includes('/rest/v1/coach_students')) {
    const link = { coach_id: 'c1', created_at: '2026-11-01T00:00:00Z', paused_at: paused };
    return { body: linked ? [link] : [] };
  }
  if (u.includes('/rest/v1/profiles') && u.includes('display_name') && u.includes('c1')) return { body: [{ id: 'c1', display_name: 'Dana Coach' }] };
  if (u.includes('/rest/v1/assignments')) {
    if (r.method === 'PATCH') {
      if (offline) return { fail: true };
      if (slow && !r.slowDone) return new Promise((ok) => setTimeout(() => ok(answer({ ...r, slowDone: true })), slow));
      const id = (param(u, 'id') || '').replace('eq.', '');
      calls.push({ fn: 'tick', id, done_at: r.body?.done_at ?? null });
      work = work.map((a) => (a.id === id ? { ...a, done_at: r.body?.done_at ?? null } : a));
      return { body: [{ id }] };
    }
    if (offline) return { fail: true };
    return { body: work };
  }
  if (u.includes('/rest/v1/messages')) {
    if (r.method === 'PATCH') {
      msgs = msgs.map((m) => (m.to_id === 'u-x' && !m.read_at ? { ...m, read_at: iso(Date.now()) } : m));
      return { body: [] };
    }
    if (r.method !== 'GET') {
      calls.push({ fn: 'message-' + r.method, body: r.body });
      return { body: [] };
    }
    if (param(u, 'read_at') === 'is.null') return { body: msgs.filter((m) => m.to_id === 'u-x' && !m.read_at).sort((a, b) => b.created_at.localeCompare(a.created_at)) };
    return { body: msgs };
  }
  return { body: [] };
};
let slow = 0;
const ticks = () => calls.filter((c) => c.fn === 'tick');
const row = (id) => page.eval(`(() => { const li = document.querySelector('.coach-card li[data-assignment="${id}"]'); return li ? li.dataset.done : null; })()`);
const count = () => text('.coach-card .coach-done');

try {
  reset();
  await page.fake('*supabase.co/*', answer);
  await go('/home', `!!document.querySelector('h1')`);
  await fresh();

  if (want('coach-blue') || want('coach-ticks') || want('coach-ticks-quick')) {
    reset();
    await go('/home', `!!document.querySelector('.coach-card .coach-done')`, 12000);
    if (want('coach-blue')) {
      const c = await page.eval(`(() => { const el = document.querySelector('.coach-card'); const st = (q) => getComputedStyle(el.querySelector(q));
        return { edge: getComputedStyle(el).borderTopColor, face: st('.coach-face').backgroundColor, start: st('[data-go="coach-start"]').backgroundColor, box: st('.coach-box').borderTopColor,
          canta: getComputedStyle(document.documentElement).getPropertyValue('--canta').trim() }; })()`);
      await fits('Home, a coach card');
      /* Build 17 (the look): a card's edge is neutral; the blue is the coach's own initials, Start and tick boxes */
      check('coach-blue', c.edge === 'rgb(39, 38, 51)' && c.face === BLUE && c.start === BLUE && c.box === BLUE && c.canta === '#b07cff', `edge ${c.edge} (neutral), initials ${c.face}, Start ${c.start}, tick box ${c.box}; Canta ${c.canta} (${PURPLE})`);
    }
    if (want('coach-ticks') || want('coach-ticks-quick')) {
      const items = await page.eval(`[...document.querySelectorAll('.coach-card li[data-assignment]')].map((l) => l.dataset.assignment)`);
      const first = await count();
      await page.tap('.coach-card li[data-assignment="a2"] .coach-tick');
      await sleep(80);
      const atOnce = await row('a2');
      await page.waitFor(`document.querySelector('.coach-card .coach-done')?.dataset.done === '2'`, 4000);
      const after = await count();
      await sleep(600);
      const sentOne = ticks().filter((t) => t.id === 'a2' && t.done_at).length;
      /* two quick taps tick once */
      await page.eval(`(() => { const b = document.querySelector('.coach-card li[data-assignment="a1"] .coach-tick'); b.click(); b.click(); })()`);
      await sleep(1200);
      const a1Sent = ticks().filter((t) => t.id === 'a1').length;
      /* untick */
      await page.tap('.coach-card li[data-assignment="a2"] .coach-tick');
      await page.waitFor(`document.querySelector('.coach-card li[data-assignment="a2"]')?.dataset.done === '0'`, 4000);
      await sleep(600);
      const back = ticks().filter((t) => t.id === 'a2').map((t) => t.done_at === null);
      const end = await count();
      /* a second tick made while the first is still on its way goes up in the same go, not left waiting on the phone */
      slow = 700;
      const before = ticks().length;
      await page.tap('.coach-card li[data-assignment="a2"] .coach-tick');
      await sleep(150);
      await page.tap('.coach-card li[data-assignment="a1"] .coach-tick');
      await sleep(2600);
      slow = 0;
      const pair = ticks().slice(before).map((t) => `${t.id}:${t.done_at ? 'done' : 'not'}`).sort();
      check('coach-ticks-quick', JSON.stringify(pair) === JSON.stringify(['a1:not', 'a2:done']), `two ticks while the server is slow sent: ${pair.join(', ') || 'nothing'}`);
      check('coach-ticks', JSON.stringify(items) === JSON.stringify(['a1', 'a2', 'a3']) && first === fill(copy.coaches.doneOf, { done: 1, all: 3 }) && atOnce === '1'
        && after === fill(copy.coaches.doneOf, { done: 2, all: 3 }) && sentOne === 1 && a1Sent === 1 && JSON.stringify(back) === '[false,true]' && end === fill(copy.coaches.doneOf, { done: 2, all: 3 }),
        `this week's: ${items.join(', ')} (the one done 10 days ago is not shown); "${first}"; ticked at once ${atOnce}, then "${after}", sent ${sentOne}; two quick taps sent ${a1Sent}; untick sent ${JSON.stringify(back)}; "${end}"`);
    }
  }

  if (want('coach-tick-no-signal')) {
    reset();
    await page.eval(`localStorage.removeItem('rp.coach.ticks.u-x')`);
    await go('/home', `!!document.querySelector('.coach-card .coach-done')`, 12000);
    offline = true;
    await page.tap('.coach-card li[data-assignment="a2"] .coach-tick');
    await sleep(1200);
    const shown = await row('a2');
    const waiting = await page.eval(`JSON.parse(localStorage.getItem('rp.coach.ticks.u-x') || '[]').map((t) => t.id)`);
    /* leave and come back, still with no signal for it: still ticked */
    offline = false;
    const before = ticks().length;
    offline = true;
    await page.goto(URL_APP + '?load=' + ++loads + '#/home');
    await page.waitFor(`!!document.querySelector('.coach-card .coach-done')`, 12000).catch(() => false);
    await sleep(800);
    const keptAfterReload = await page.eval(`JSON.parse(localStorage.getItem('rp.coach.ticks.u-x') || '[]').length`);
    /* the signal comes back */
    offline = false;
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await page.waitFor(`JSON.parse(localStorage.getItem('rp.coach.ticks.u-x') || '[]').length === 0`, 6000);
    await sleep(500);
    const sent = ticks().filter((t) => t.id === 'a2' && t.done_at).length;
    const left = await page.eval(`JSON.parse(localStorage.getItem('rp.coach.ticks.u-x') || '[]').length`);
    const stillTicked = await row('a2');
    check('coach-tick-no-signal', shown === '1' && JSON.stringify(waiting) === '["a2"]' && before === 0 && keptAfterReload === 1 && sent === 1 && left === 0 && stillTicked === '1',
      `no signal: ticked on screen ${shown}, waiting on the phone ${JSON.stringify(waiting)}, sent so far ${before}; after a reload still waiting ${keptAfterReload}; signal back: sent ${sent} time(s), waiting ${left}, shown ticked ${stillTicked}`);
  }

  if (want('coach-auto-tick')) {
    reset();
    work = [...work, { id: 'a5', coach_id: 'c1', title: 'Posture check', note: '', app_ex_id: 'posture', cadence: 'once', done_at: null, created_at: iso(Date.now() - DAY) }];
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await sleep(1500);
    await page.tap('#ex-done');
    await sleep(2500);
    const sent = ticks().filter((t) => t.id === 'a5' && t.done_at).length;
    const others = ticks().filter((t) => t.id !== 'a5').length;
    await go('/home', `!!document.querySelector('.coach-card li[data-assignment="a5"]')`, 12000);
    const shown = await row('a5');
    check('coach-auto-tick', sent === 1 && others === 0 && shown === '1', `finishing the Posture check ticked its assignment: sent ${sent} (others ${others}); ticked on Home ${shown}`);
  }

  if (want('coach-new-message')) {
    reset();
    msgs.push({ id: 'm3', from_id: 'c1', to_id: 'u-x', body: 'Try the bridge softer tomorrow, and send me a take when you can.', created_at: iso(Date.now() - 3600e3), read_at: null });
    await go('/home', `!!document.querySelector('.coach-card .coach-new')`, 12000);
    await page.waitFor(`document.querySelector('#go-profile')?.dataset.unread === '1'`, 6000);
    const c = await page.eval(`(() => { const n = document.querySelector('.coach-new'); const t = n.querySelector('.coach-new-text'); const dot = document.querySelector('#go-profile .avatar-dot');
      return { line: t.textContent, oneLine: t.getBoundingClientRect().height < 30, dot: !!dot, dotColour: dot && getComputedStyle(dot).backgroundColor, label: document.querySelector('#go-profile').getAttribute('aria-label') }; })()`);
    await fits('Home, a new message from a coach');
    await page.tap('.coach-card .coach-new');
    const opened = await page.waitFor(`location.hash === '#/profile/coach/c1' && document.querySelectorAll('.talk-msg').length === 3`, 8000);
    await sleep(800);
    await go('/home', `!!document.querySelector('#go-profile')`);
    await sleep(1500);
    const dotGone = !(await has('#go-profile .avatar-dot'));
    check('coach-new-message', c.line === msgs[2].body && c.oneLine && c.dot && c.dotColour === BLUE && c.label.includes(copy.coaches.newMessages) && opened && dotGone,
      `"${c.line}" as one line ${c.oneLine}; a blue dot on your picture ${c.dot} (${c.dotColour}, "${c.label}"); the line opens the coach's page ${opened}; read, the dot goes ${dotGone}`);
  }

  if (want('add-coach')) {
    reset();
    await go('/profile/coaches', `!!document.querySelector('#go-add-coach')`, 12000);
    await page.tap('#go-add-coach');
    await page.waitFor(`location.hash === '#/profile/coaches/add' && !!document.querySelector('#coach-code')`, 5000);
    const h1 = await text('main h1');
    const top = await page.eval(`(() => { const a = document.querySelector('#coach-code').getBoundingClientRect(), b = document.querySelector('#coach-email').getBoundingClientRect(), c = document.querySelector('#coach-connect').getBoundingClientRect();
      return { code: Math.round(a.bottom), email: Math.round(b.bottom), connect: Math.round(c.bottom), half: Math.round(innerHeight * 0.55) }; })()`);
    const offEmpty = await page.eval(`document.querySelector('#coach-connect').disabled`);
    const type = (sel, v) => page.eval(`(() => { const t = document.querySelector(${JSON.stringify(sel)}); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(t, ${JSON.stringify(v)}); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    const said = () => text('#coach-said');
    const connect = (twice) => page.eval(`(() => { const b = document.querySelector('#coach-connect'); b.click(); ${twice ? 'b.click();' : ''} })()`);
    await type('#coach-code', 'ab1');
    await connect();
    await sleep(300);
    const short = await said();
    await type('#coach-email', 'dana@example.com');
    await connect();
    await sleep(300);
    const both = await said();
    await type('#coach-code', '');
    await type('#coach-email', 'not an email');
    await connect();
    await sleep(300);
    const notEmail = await said();
    const askedNone = calls.filter((c) => ['join_with_code', 'request_coach_by_email'].includes(c.fn)).length;
    await type('#coach-email', '');
    await type('#coach-code', 'ab12cd');
    const upper = await page.eval(`document.querySelector('#coach-code').value`);
    await page.fake('*supabase.co/*', (r) => (r.url.includes('/rpc/join_with_code') ? (calls.push({ fn: 'join_with_code', body: r.body }), { body: 'Dana Coach' })
      : r.url.includes('/rpc/request_coach_by_email') ? (calls.push({ fn: 'request_coach_by_email', body: r.body }), { body: 'Ines Coach' }) : answer(r)));
    await connect(true);
    await page.waitFor(`document.querySelector('#coach-said')?.dataset.ok === '1'`, 5000);
    const joined = await said();
    await sleep(500);
    const joins = calls.filter((c) => c.fn === 'join_with_code');
    await type('#coach-email', 'ines@example.com');
    await connect();
    await page.waitFor(`document.querySelector('#coach-said')?.textContent === ${JSON.stringify(fill(copy.coaches.asked, { name: 'Ines Coach' }))}`, 5000);
    const asked = await said();
    const asks = calls.filter((c) => c.fn === 'request_coach_by_email');
    await fits('Add a coach');
    await page.fake('*supabase.co/*', answer);
    check('add-coach', h1 === copy.coaches.addTitle && top.code < top.half && top.email < top.half && top.connect < top.half && offEmpty
      && short === copy.coaches.notCode && both === copy.coaches.oneWay && notEmail === copy.coaches.notEmail && askedNone === 0 && upper === 'AB12CD'
      && joined === fill(copy.coaches.connected, { name: 'Dana Coach' }) && joins.length === 1 && joins[0].body?.p_code === 'AB12CD'
      && asked === fill(copy.coaches.asked, { name: 'Ines Coach' }) && asks.length === 1 && asks[0].body?.p_email === 'ines@example.com',
      `"${h1}", its own screen; the boxes and Connect end at ${top.code}, ${top.email}, ${top.connect} px (top half: ${top.half}); Connect waits for something ${offEmpty}; ` +
      `"${short}" / "${both}" / "${notEmail}", asked ${askedNone}; code shown as ${upper}; two quick taps: "${joined}", joined ${joins.length} time(s) ${JSON.stringify(joins[0]?.body)}; an email: "${asked}" ${JSON.stringify(asks[0]?.body)}`);
  }

  const hold = async (sel) => {
    const b = await page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await page.c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b.x, y: b.y });
    await page.c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: b.x, y: b.y, button: 'left', clickCount: 1 });
    await sleep(800);
    await page.c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b.x, y: b.y, button: 'left', clickCount: 1 });
    await sleep(300);
  };

  const leave = async (act) => {
    reset();
    await go('/profile/coach/c1', `!!document.querySelector('#coach-pause') && document.querySelectorAll('.talk-msg').length === 2`, 12000);
    const order = await page.eval(`(() => { const p = document.querySelector('#coach-pause'), s = document.querySelector('#coach-stop'), f = document.querySelector('.talk-write');
      return { pause: p.textContent, stop: s.textContent, below: p.getBoundingClientRect().top > f.getBoundingClientRect().bottom, last: !document.querySelector('#coach-stop').parentElement.nextElementSibling }; })()`);
    await page.tap(act === 'pause' ? '#coach-pause' : '#coach-stop');
    await page.waitFor(`location.hash === '#/profile/coach/c1/${act}' && !!document.querySelector('#coach-act-yes')`, 5000);
    await sleep(500);
    const conf = await page.eval(`({ h1: document.querySelector('main h1 [data-user="name"]')?.textContent, yes: document.querySelector('#coach-act-yes').textContent, no: document.querySelector('#coach-act-no').textContent,
      tag: document.querySelector('#coach-act .preview-tag')?.textContent ?? null, said: document.querySelector('#coach-act p.line')?.textContent ?? null, buttons: document.querySelectorAll('#coach-act button:not(.back)').length,
      /* a red button is solid red, never red words on the gradient (Build 16, Part 9) */
      plainRed: (() => { const st = getComputedStyle(document.querySelector('#coach-act-yes')); return !/gradient/.test(st.backgroundImage) || !document.querySelector('#coach-act-yes').classList.contains('btn-danger'); })() })`);
    await fits(act === 'pause' ? 'Pause' : 'Stop working together');
    await page.tap('#coach-act-no');
    const backed = await page.waitFor(`location.hash === '#/profile/coach/c1' && !!document.querySelector('#coach-pause')`, 6000);
    await sleep(300);
    const sentAfterNo = calls.filter((c) => ['pause_coach', 'stop_coach'].includes(c.fn)).length;
    await page.tap(act === 'pause' ? '#coach-pause' : '#coach-stop');
    if (!(await page.waitFor(`!!document.querySelector('#coach-act-yes')`, 8000))) throw new Error('the confirm did not open again');
    await page.eval(`(() => { const b = document.querySelector('#coach-act-yes'); b.click(); b.click(); })()`);
    await page.waitFor(`!!document.querySelector('#coach-act-done')`, 3000);
    const done = await text('#coach-act-done');
    const sent = calls.filter((c) => ['pause_coach', 'stop_coach'].includes(c.fn));
    return { order, conf, backed, done, sentAfterNo, sent };
  };

  /* Build 18 (database applied 15 Dec): Pause is real. Two quick taps pause once; the coach's page then has no message
     box, says so, and offers Resume; Resume sends it back once and the box returns */
  if (want('coach-pause')) {
    const r = await leave('pause');
    const home = await page.waitFor(`location.hash === '#/profile/coach/c1' && document.querySelector('#coach-pause')?.textContent === ${JSON.stringify(copy.coaches.resume)}`, 8000);
    const shut = await page.eval(`({ box: !!document.querySelector('#talk-text'), line: document.querySelector('#talk-paused')?.textContent ?? null })`);
    await page.tap('#coach-pause');
    const open = await page.waitFor(`!!document.querySelector('#talk-text') && document.querySelector('#coach-pause')?.textContent === ${JSON.stringify(copy.coaches.pause)}`, 6000);
    const resumes = calls.filter((c) => c.fn === 'pause_coach' && c.body?.p_pause === false);
    check('coach-pause', r.order.pause === copy.coaches.pause && r.order.stop === copy.coaches.stop && r.order.below && r.order.last && r.conf.h1 === fill(copy.coaches.pauseTitle, { name: 'Dana Coach' })
      && r.conf.yes === copy.coaches.pause && r.conf.no === copy.coaches.keep && r.conf.tag === null && r.backed && r.sentAfterNo === 0 && r.done === copy.coaches.paused
      && r.sent.length === 1 && r.sent[0].body?.p_coach === 'c1' && r.sent[0].body?.p_pause === true && home && !shut.box && !!shut.line && open && resumes.length === 1,
      `at the bottom of the coach's page: "${r.order.pause}", "${r.order.stop}" (below the message box ${r.order.below}, last ${r.order.last}); its own confirm "${r.conf.h1}": "${r.conf.yes}" / "${r.conf.no}" (a Preview label: ${r.conf.tag}); ` +
      `"Not now" goes back ${r.backed}, sending ${r.sentAfterNo}; two quick taps: "${r.done}", sent ${r.sent.length} ${JSON.stringify(r.sent[0]?.body)}; back on the coach's page with Resume ${home}: the message box ${shut.box}, "${shut.line}"; ` +
      `Resume sent ${resumes.length} and the box is back ${open}`);
  }

  /* Build 18: Stop working together is real. Two quick taps stop once; it lands on Your coaches, where that coach is gone */
  if (want('coach-stop')) {
    const r = await leave('stop');
    /* Robert's words, 15 Dec (Build 17): when a singer stops, the coach loses access to everything of theirs */
    const STOP_WORDS = 'They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime.';
    const landed = await page.waitFor(`location.hash === '#/profile/coaches'`, 8000);
    await sleep(800);
    const listed = await page.eval(`document.body.innerText.includes('Dana Coach')`);
    check('coach-stop', r.conf.said === STOP_WORDS && r.conf.h1 === fill(copy.coaches.stopTitle, { name: 'Dana Coach' }) && r.conf.yes === copy.coaches.stop && r.conf.no === copy.coaches.keep && r.conf.tag === null && r.conf.plainRed
      && r.backed && r.sentAfterNo === 0 && r.done === copy.coaches.stopped && r.sent.length === 1 && r.sent[0].fn === 'stop_coach' && r.sent[0].body?.p_coach === 'c1' && landed && !listed,
      `its own confirm "${r.conf.h1}", "${r.conf.said}": "${r.conf.yes}" / "${r.conf.no}" (a Preview label: ${r.conf.tag}); "Not now" goes back ${r.backed}, sending ${r.sentAfterNo}; ` +
      `two quick taps: "${r.done}", sent ${r.sent.length} ${JSON.stringify(r.sent[0]?.body)}; then on Your coaches ${landed}, Dana Coach still listed ${listed}`);
  }

  /* Build 18: when the server says no, the app says so on that screen and nothing changes (standard 24) */
  if (want('coach-refused')) {
    reset();
    refuse = true;
    await go('/profile/coach/c1/pause', `!!document.querySelector('#coach-act-yes')`, 12000);
    await sleep(400);
    await page.tap('#coach-act-yes');
    const failed = await page.waitFor(`!!document.querySelector('#coach-act-failed')`, 5000);
    const said = await text('#coach-act-failed');
    await sleep(1500);
    const stayed = await page.eval(`location.hash === '#/profile/coach/c1/pause' && !document.querySelector('#coach-act-done') && !!document.querySelector('#coach-act-yes')`);
    await go('/profile/coach/c1', `document.querySelectorAll('.talk-msg').length === 2`, 12000);
    await hold('.talk-msg[data-msg="m2"]');
    await page.tap('.talk-msg[data-msg="m2"] .talk-edit');
    await page.eval(`(() => { const t = document.querySelector('#talk-text'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'Thank you so much!'); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await page.tap('#talk-save');
    const editFailed = await page.waitFor(`!!document.querySelector('#talk-failed')`, 5000);
    const after = await page.eval(`({ body: document.querySelector('.talk-msg[data-msg="m2"] .talk-body').textContent, box: document.querySelector('#talk-text').value, save: !!document.querySelector('#talk-save') })`);
    refuse = false;
    check('coach-refused', failed && said === copy.coaches.notSent && stayed && editFailed && after.body === 'Thank you!' && after.box === 'Thank you so much!' && after.save,
      `Pause refused by the server: "${said}", stays on the confirm ${stayed}; an edit refused: "Not sent" ${editFailed}, the message still "${after.body}", the words kept in the box "${after.box}" with Save ${after.save}`);
  }

  /* Build 18: editing your own message is real: Save sends it once, the message shows the new words marked Edited */
  if (want('message-edit')) {
    reset();
    await go('/profile/coach/c1', `document.querySelectorAll('.talk-msg').length === 2`, 12000);
    await hold('.talk-msg[data-msg="m1"]');
    const theirs = await has('.talk-menu');
    await hold('.talk-msg[data-msg="m2"]');
    const menu = await page.eval(`[...document.querySelectorAll('.talk-msg[data-msg="m2"] .talk-menu .btn')].map((b) => b.textContent)`);
    const tag = await has('.talk-msg[data-msg="m2"] .preview-tag');
    await fits('a message menu');
    await page.tap('.talk-msg[data-msg="m2"] .talk-edit');
    const inBox = await page.eval(`document.querySelector('#talk-text').value`);
    const save = await has('#talk-save');
    await page.eval(`(() => { const t = document.querySelector('#talk-text'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, 'Thank you so much!'); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await page.eval(`(() => { const b = document.querySelector('#talk-save'); b.click(); b.click(); })()`);
    await page.waitFor(`document.querySelector('.talk-msg[data-msg="m2"] .talk-body')?.textContent === 'Thank you so much!'`, 5000);
    await sleep(300);
    const shown = await page.eval(`({ body: document.querySelector('.talk-msg[data-msg="m2"] .talk-body').textContent, edited: document.querySelector('.talk-msg[data-msg="m2"] .talk-edited')?.textContent ?? null,
      box: document.querySelector('#talk-text').value, send: !!document.querySelector('#talk-send') })`);
    await sleep(3500);
    const stays = await text('.talk-msg[data-msg="m2"] .talk-body');
    const sent = calls.filter((c) => c.fn === 'edit_my_message');
    const other = calls.filter((c) => c.fn.startsWith('message-')).length;
    check('message-edit', !theirs && JSON.stringify(menu) === JSON.stringify([copy.coaches.edit, copy.coaches.delete, copy.coaches.cancel]) && !tag && inBox === 'Thank you!' && save
      && shown.body === 'Thank you so much!' && shown.edited === copy.coaches.edited && shown.box === '' && shown.send && stays === 'Thank you so much!'
      && sent.length === 1 && sent[0].body?.p_id === 'm2' && sent[0].body?.p_body === 'Thank you so much!' && other === 0,
      `the coach's message has no menu ${!theirs}; yours: ${menu.join(', ')} (a Preview label: ${tag}); Edit puts "${inBox}" in the box with Save ${save}; two quick taps on Save: "${shown.body}" (${shown.edited}), the box empty, Send back ${shown.send}; ` +
      `still "${stays}" later; sent ${sent.length} ${JSON.stringify(sent[0]?.body)}; sent as a new message ${other}`);
  }

  /* Build 18: deleting your own message is real: it asks first; Delete sends it once and the message is gone */
  if (want('message-delete')) {
    reset();
    await go('/profile/coach/c1', `document.querySelectorAll('.talk-msg').length === 2`, 12000);
    await hold('.talk-msg[data-msg="m2"]');
    await page.tap('.talk-msg[data-msg="m2"] .talk-delete');
    const sure = await text('.talk-sure .line');
    await page.tap('.talk-sure-no');
    const kept = (await text('.talk-msg[data-msg="m2"] .talk-body')) === 'Thank you!' && !(await has('.talk-sure'));
    const sentNo = calls.filter((c) => c.fn === 'delete_my_message').length;
    await hold('.talk-msg[data-msg="m2"]');
    await page.tap('.talk-msg[data-msg="m2"] .talk-delete');
    await page.tap('.talk-sure-yes');
    const gone = await page.waitFor(`!document.querySelector('.talk-msg[data-msg="m2"]') && document.querySelectorAll('.talk-msg').length === 1`, 5000);
    const said = await text('#talk-said');
    const sent = calls.filter((c) => c.fn === 'delete_my_message');
    check('message-delete', sure === copy.coaches.deleteSure && kept && sentNo === 0 && gone && said === copy.coaches.deleted && sent.length === 1 && sent[0].body?.p_id === 'm2',
      `asks "${sure}"; Cancel keeps it ${kept}, sending ${sentNo}; Delete: gone ${gone}, "${said}"; sent ${sent.length} ${JSON.stringify(sent[0]?.body)}`);
  }

  /* Send your best to your coach (Build 16, Part 3; its own check from Build 17): a part's takes, with a coach, offer it;
     it opens the send screen on the best take of that part (85%, not the newer 60%), with the coach to pick */
  if (want('part-send-best') || want('part-handles')) {
    await go('/home', `!!document.querySelector('h1')`);
    await fresh();
    const SID = 'best-song', PID = 'p-verse', now = Date.now();
    await page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
      const b = new Blob([new Uint8Array(64)], { type: 'audio/mpeg' });
      const take = (id, pct, at) => ({ id, songId: '${SID}', songTitle: 'Best song', created: at, audio: b, seconds: 20, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) },
        anyOctave: false, rightPct: pct, sendTo: [], sent: [], part: { id: '${PID}', name: 'Verse' }, owner: 'u-x' });
      await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite');
        t.objectStore('songs').put({ id: '${SID}', title: 'Best song', created: ${now}, fileName: 'b.mp3', file: b, seconds: 60, state: 'ready', voice: b, music: b, owner: 'u-x' });
        t.objectStore('takes').put(take('t-best', 85, ${now - 60000}));
        t.objectStore('takes').put(take('t-newer', 60, ${now}));
        t.oncomplete = ok; }); db.close();
      localStorage.setItem('rp.songparts.${SID}', JSON.stringify({ parts: [{ id: '${PID}', name: 'Verse', start: 0, end: 30 }, { id: 'p-chorus', name: 'Chorus', start: 30, end: 60 }], done: [], suggested: false })); })()`);
    await go('/sing/part/' + SID + '/p/' + PID, `!!document.querySelector('#part-takes')`, 15000);
    /* the picked part's two handles (Build 17, from the pictures): whole, inside their box and the phone, 44 wide, the bar showing */
    const handles = await page.eval(`[...document.querySelectorAll('.part-box[data-picked=true] .part-edge')].map((h) => {
      const r = h.getBoundingClientRect(), b = h.closest('.part-box').getBoundingClientRect(), a = getComputedStyle(h, '::after');
      const barL = r.left + (a.left !== 'auto' ? parseFloat(a.left) : r.width - parseFloat(a.right) - parseFloat(a.width));
      return { edge: h.dataset.edge, w: Math.round(r.width), inBox: r.left >= b.left - 0.5 && r.right <= b.right + 0.5, inPhone: r.left >= 0 && r.right <= innerWidth,
        bar: barL >= b.left - 0.5 && barL + parseFloat(a.width) <= b.right + 0.5 }; })`);
    if (want('part-handles')) check('part-handles', handles.length === 2 && handles.every((h) => h.w >= 44 && h.inBox && h.inPhone && h.bar), JSON.stringify(handles));
    await page.tap('#part-takes');
    const offered = await page.waitFor(`!!document.querySelector('#part-send-best')`, 8000);
    await fits('a part, Your takes');
    if (offered) await page.tap('#part-send-best');
    const opened = await page.waitFor(`location.hash === '#/sing/learn/song/${SID}/send/t-best'`, 5000);
    const ready = await page.waitFor(`!!document.querySelector('#send-go') && document.body.innerText.includes('Dana Coach')`, 8000);
    check('part-send-best', offered && opened && ready && !(await page.eval(`document.body.innerText.includes(${JSON.stringify(copy.send.noTake)})`)),
      `offered on a part's takes with a coach ${offered}; it opened ${await page.eval('location.hash')} (the 85% take, not the newer 60%) ${opened}; the send screen with Dana Coach to pick ${ready}`);
  }

  if (want('pages-360')) {
    for (const w of [390, 360]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: true });
      for (const [h, ready] of [['/home', '.coach-card'], ['/profile/coaches', '.coach-card'], ['/profile/coaches/add', '#coach-code'], ['/profile/coach/c1', '#coach-pause'], ['/profile/coach/c1/pause', '#coach-act-yes'], ['/profile/coach/c1/stop', '#coach-act-yes']]) {
        reset();
        await go(h, `!!document.querySelector(${JSON.stringify(ready)})`, 12000);
        await fits(h + ' at ' + w);
      }
    }
    check('pages-360', narrow.length === 0, narrow.length ? 'too wide: ' + narrow.join(', ') : 'Home\'s coach card, Your coaches, Add a coach, the coach\'s page and both confirms fit at 390 and 360');
  }
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
}
await env.close();
server.close();
const ALL = ['coach-blue', 'coach-ticks', 'coach-ticks-quick', 'coach-tick-no-signal', 'coach-auto-tick', 'coach-new-message', 'add-coach', 'coach-pause', 'coach-stop', 'coach-refused', 'message-edit', 'message-delete', 'part-send-best', 'part-handles', 'pages-360', 'no-page-errors'];
const missing = ALL.filter((n) => want(n) && !results.some((r) => r.name === n));
missing.forEach((n) => check(n, false, 'did not run'));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `${bad.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
