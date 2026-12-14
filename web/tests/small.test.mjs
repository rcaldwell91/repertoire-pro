/* The nine small items (Robert, 14 Dec, Build 16, Part 6), in a real Chrome at phone size. Signed out with the sign-in
   service cut off, except the checks that need the account (RP_ONLINE=1), which sign in as the test singer.
   - hide-take: Hide in a take's menu takes it out of its folder; "Hidden (1)" at the bottom of Takes lists it; Show
     brings it back; a reload keeps it hidden (leave and come back)
   - lesson-not-done: a done lesson's More menu has "Mark not done"; it is not done any more (its topic's count and
     its row too), a reload keeps that, and nothing kept is deleted
   - clear-before: the Before's menu has "Clear Before"; then no take is the Before (not even the first), and
     "Make this my Before" makes one again; a reload keeps it cleared
   - programs-past: the Programs page has Current and Past; Start again on a past one starts it (asked first when
     another is under way, and "No" keeps the one under way); Start again tapped twice starts one
   - canta-setting: Settings > Canta: "Change my plan by itself" or "Ask me first"; mid-program the program under
     way changes at once; a reload keeps it
   - past-weeks: Your progress > Past weeks: every week that ended, newest first, with its days practiced and
     that week's check-ins
   - staff-close: on Team (the server's answers faked: no test account is staff), Close on an open question asks
     the server to close it, and it leaves the list
   - let-back-in: on Team, a looked-up account that is stopped shows "Let back in", which asks the server to let it
     back in (p_stop false); a stopped account is not shown it when the person can't stop accounts
   - picture-offline: with no signal, a chosen photo says "Not sent." with Try again; nothing is shown as saved
   - picture (online): Choose a photo shows it in the corner; the account has it; a reload on a phone that never
     had it brings it back from the account; Remove picture removes it from the account
   - withdraw (online): Help > Your questions: Withdraw on the singer's own open question closes it on the account
   - pages-360, no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { lessonById } from '../src/core/lessons.ts';
import { PROGRAMS } from '../src/core/programs.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const ONLINE = process.env.RP_ONLINE === '1';
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
function rest(method, path, token, body, prefer) {
  const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY),
    '-H', 'content-type: application/json', '-w', '\n%{http_code}'];
  if (prefer) args.push('-H', 'prefer: ' + prefer);
  if (body) args.push('--data', JSON.stringify(body));
  const out = execFileSync('curl', args, { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
  return { status: Number(out.slice(i + 1)), json };
}
const ALL = ['hide-take', 'lesson-not-done', 'clear-before', 'programs-past', 'canta-setting', 'past-weeks', 'plan-delete', 'staff-close', 'let-back-in', 'picture-offline',
  ...(ONLINE ? ['picture', 'withdraw'] : []), 'pages-360', 'no-page-errors'];

const T0 = new Date().toISOString();
/* a small photo to choose (a 1 by 1 red dot) */
const DIR = mkdtempSync(join(tmpdir(), 'rp-small-'));
const PNG = join(DIR, 'me.png');
writeFileSync(PNG, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64'));

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: ONLINE });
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
const ls = (k) => page.eval(`JSON.parse(localStorage.getItem(${JSON.stringify(k)}) || 'null')`);
const narrow = [];
const fits = async (what) => {
  const wide = await page.eval(`document.documentElement.scrollWidth > window.innerWidth + 1`);
  if (wide) narrow.push(what);
};
const fresh = (extra = '') => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); ${extra}`);
/* takes on the phone: a Free sing take, and two of one song (the first is its Before) */
const TAKES = `(async () => { await new Promise((ok) => { const q = indexedDB.open('repertoire-app');
  q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
  q.onsuccess = () => { const db = q.result; const t = db.transaction(['takes'], 'readwrite'); const st = t.objectStore('takes'); st.clear();
    const b = new Blob([new Uint8Array(64)], { type: 'audio/wav' });
    const base = { audio: b, seconds: 2, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [] };
    st.put({ ...base, id: 'take-free', songId: 'free', songTitle: 'Free sing', created: Date.now() - 9000, free: true });
    st.put({ ...base, id: 'take-s1', songId: 'song-a', songTitle: 'Song one', created: Date.now() - 8000, rightPct: 70 });
    st.put({ ...base, id: 'take-s2', songId: 'song-a', songTitle: 'Song one', created: Date.now() - 7000, rightPct: 80 });
    t.oncomplete = () => { db.close(); ok(); }; }; }); })()`;
/* signed in, as far as the phone knows (the account's answers are faked by each check) */
const AUTH = `localStorage.setItem('sb-' + new URL(${JSON.stringify(SUPABASE_URL)}).hostname.split('.')[0] + '-auth-token', JSON.stringify({ access_token: 'x', refresh_token: 'x',
  expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user: { id: 'u-x', email: 'x@example.com', user_metadata: { display_name: 'X Person' } } }));`;
const USER = { id: 'u-x', email: 'x@example.com', user_metadata: { display_name: 'X Person' } };
const before = () => page.eval(`[...document.querySelectorAll('.take-row')].filter((r) => r.dataset.before === 'true').map((r) => r.dataset.take)`);
const openMenu = async (id) => {
  await page.tap(`.take-row[data-take="${id}"] .take-more`);
  await page.waitFor(`!!document.querySelector('.take-row[data-take="${id}"] .take-menu')`, 3000);
};

try {
  if (!ONLINE) await page.cutOff('*supabase.co*');
  await go('/home', `!!document.querySelector('h1')`);

  if (want('hide-take')) {
    await fresh();
    await page.eval(TAKES);
    await go('/library/takes/free', `!!document.querySelector('.take-row[data-take="take-free"]')`);
    await openMenu('take-free');
    const hideLabel = await page.eval(`document.querySelector('.take-row[data-take="take-free"] .take-hide')?.textContent`);
    await page.tap('.take-row[data-take="take-free"] .take-hide');
    await sleep(300);
    const goneHere = !(await has('.take-row[data-take="take-free"]'));
    /* leave and come back: still hidden */
    await go('/library', `!!document.querySelector('h1')`);
    await page.eval(`sessionStorage.setItem('rp.library.side', 'takes')`);
    await go('/library', `!!document.querySelector('#takes-hidden')`, 6000);
    const row = await page.eval(`document.querySelector('#takes-hidden')?.textContent`);
    const freeCount = await page.eval(`document.querySelector('#folder-free .folder-count')?.textContent`);
    await page.tap('#takes-hidden');
    await page.waitFor(`!!document.querySelector('#takes-hidden-list [data-take="take-free"]')`, 3000);
    const listed = await page.eval(`document.querySelector('#takes-hidden-list [data-take="take-free"]')?.textContent`);
    await fits('Takes, with Hidden open');
    await page.tap('#takes-hidden-list [data-take="take-free"] .take-show');
    await sleep(300);
    const rowGone = !(await has('#takes-hidden'));
    const countBack = await page.eval(`document.querySelector('#folder-free .folder-count')?.textContent`);
    await go('/library/takes/free', `!!document.querySelector('.take-row[data-take="take-free"]')`, 5000);
    const back = await has('.take-row[data-take="take-free"]');
    check('hide-take', hideLabel === copy.library.hide && goneHere && row === fill(copy.library.hiddenRow, { n: 1 }) && freeCount === copy.library.none
      && !!listed?.includes('Free sing') && rowGone && countBack === copy.library.one && back,
      `menu has "${hideLabel}"; hidden, gone from its folder ${goneHere}; after leaving, Takes shows "${row}", Free sing's count "${freeCount}"; listed "${listed}"; Show: the row goes ${rowGone}, the count "${countBack}", back in its folder ${back}`);
  }

  if (want('lesson-not-done')) {
    const L = lessonById('highlow');
    const res = (at) => `{ id: 'r-' + Math.random(), kind: 'practice', label: ${JSON.stringify(L.title)}, app_ex_id: 'lesson-highlow', score: 4, out_of: 4, pct: 100, created_at: '${at}', online: false }`;
    await fresh(`localStorage.setItem('rp.results', JSON.stringify([${res(new Date(Date.now() - 60000).toISOString())}]));`);
    await go('/learn/' + L.area, `!!document.querySelector('#lesson-highlow')`);
    const doneBefore = await page.eval(`!!document.querySelector('#lesson-highlow .lesson-done')`);
    await go('/learn/lesson/highlow', `!!document.querySelector('#lesson-more')`);
    await page.tap('#lesson-more');
    await page.waitFor(`!!document.querySelector('#lesson-not-done')`, 3000);
    const label = await page.eval(`document.querySelector('#lesson-not-done')?.textContent`);
    await fits('A lesson, its More menu open');
    await page.tap('#lesson-not-done');
    await sleep(300);
    const menuGone = !(await has('#lesson-more'));
    await go('/learn/' + L.area, `!!document.querySelector('#lesson-highlow')`);
    const doneAfter = await page.eval(`!!document.querySelector('#lesson-highlow .lesson-done')`);
    await go('/learn', `!!document.querySelector('#area-${L.area}')`);
    const count = await page.eval(`document.querySelector('#area-${L.area}')?.dataset.done`);
    const kept = (await ls('rp.results'))?.length;
    /* a new result after it: done again */
    await page.eval(`(() => { const a = JSON.parse(localStorage.getItem('rp.results')); a.push(${res(new Date(Date.now() + 1000).toISOString())}); localStorage.setItem('rp.results', JSON.stringify(a)); })()`);
    await go('/learn/' + L.area, `!!document.querySelector('#lesson-highlow')`);
    const doneAgain = await page.eval(`!!document.querySelector('#lesson-highlow .lesson-done')`);
    check('lesson-not-done', doneBefore && label === copy.learn.notDone && menuGone && !doneAfter && count === '0' && kept === 1 && doneAgain,
      `done at first ${doneBefore}; menu "${label}"; then: no More menu ${menuGone}; its row done ${doneAfter}; the topic's count ${count}; results kept ${kept}; a new check after it counts done again ${doneAgain}`);
  }

  if (want('clear-before')) {
    await fresh();
    await page.eval(TAKES);
    await go('/library/takes/learn', `document.querySelectorAll('.take-row').length === 2`);
    await sleep(400);
    const first = await before();
    await openMenu('take-s1');
    const clearLabel = await page.eval(`document.querySelector('.take-row[data-take="take-s1"] .take-clear-before')?.textContent`);
    const otherHasClear = await page.eval(`!!document.querySelector('.take-row[data-take="take-s2"] .take-clear-before')`);
    await page.tap('.take-row[data-take="take-s1"] .take-clear-before');
    await sleep(500);
    const none = await before();
    const kept = await page.eval(`localStorage.getItem('rp.before.Song one')`);
    await go('/library/takes/learn', `document.querySelectorAll('.take-row').length === 2`);
    await sleep(400);
    const stillNone = await before();
    await openMenu('take-s2');
    const canMake = await has('.take-row[data-take="take-s2"] .take-make-before');
    await page.tap('.take-row[data-take="take-s2"] .take-make-before');
    await sleep(500);
    const made = await before();
    check('clear-before', JSON.stringify(first) === '["take-s1"]' && clearLabel === copy.takes.clearBefore && !otherHasClear && !none.length && kept === 'none'
      && !stillNone.length && canMake && JSON.stringify(made) === '["take-s2"]',
      `Before at first ${JSON.stringify(first)}; its menu "${clearLabel}" (not on another take: ${!otherHasClear}); cleared: Before ${JSON.stringify(none)}, kept as "${kept}"; after a reload ${JSON.stringify(stillNone)}; "Make this my Before" offered ${canMake}, then ${JSON.stringify(made)}`);
  }

  if (want('programs-past')) {
    const [A, B] = PROGRAMS;
    const past = { id: undefined, program: A.id, started_on: '2026-11-01', adjust: 'auto', moves: {}, baseline: {}, ended_at: '2026-11-20T10:00:00Z' };
    await fresh(`localStorage.setItem('rp.program.past.signed-out', JSON.stringify([${JSON.stringify(past)}]));`);
    await go('/profile/programs', `!!document.querySelector('#programs-past')`);
    const noCurrent = !(await has('#programs-current'));
    const row = await page.eval(`document.querySelector('#programs-past .past-program')?.innerText.replace(/\\s+/g, ' ')`);
    await fits('Programs, Past');
    /* Start again tapped twice: one program, started once */
    await page.eval(`(() => { const b = document.querySelector('#programs-past .past-again'); b.click(); b.click(); })()`);
    await page.waitFor(`location.hash.startsWith('#/home')`, 5000);
    const run1 = await ls('rp.program.signed-out');
    /* with one under way: asked first; No keeps it */
    await page.eval(`localStorage.setItem('rp.program.past.signed-out', JSON.stringify([${JSON.stringify({ ...past, program: B.id })}]))`);
    await go('/profile/programs', `!!document.querySelector('#programs-past') && !!document.querySelector('#programs-current')`);
    await page.tap('#programs-past .past-again');
    await page.waitFor(`!!document.querySelector('.past-again-sure')`, 3000);
    const asked = await page.eval(`document.querySelector('.past-again-sure .take-sure-q')?.textContent`);
    await page.tap('.past-again-no');
    await sleep(200);
    const kept = (await ls('rp.program.signed-out'))?.program;
    await page.tap('#programs-past .past-again');
    await page.waitFor(`!!document.querySelector('.past-again-yes')`, 3000);
    await page.tap('.past-again-yes');
    await page.waitFor(`location.hash.startsWith('#/home')`, 5000);
    const run2 = await ls('rp.program.signed-out');
    const pastNow = (await ls('rp.program.past.signed-out')) ?? [];
    check('programs-past', noCurrent && !!row?.includes(A.name) && !!row?.includes(fill(copy.program.endedOn, { date: 'Nov 20' })) && run1?.program === A.id && !run1?.ended_at
      && asked === fill(copy.program.endsOther, { name: A.name }) && kept === A.id && run2?.program === B.id && pastNow.some((r) => r.program === A.id && r.ended_at),
      `no Current with none under way ${noCurrent}; Past row "${row}"; Start again (tapped twice) started ${run1?.program}; with one under way it asks "${asked}"; No keeps ${kept}; Yes starts ${run2?.program}, and the one it ended is in Past ${pastNow.some((r) => r.program === A.id && r.ended_at)}`);
  }

  if (want('canta-setting')) {
    await fresh();
    await go('/profile/settings', `!!document.querySelector('#canta-setting')`);
    const none = await page.eval(`[...document.querySelectorAll('#canta-setting [role=radio]')].map((b) => b.getAttribute('aria-checked'))`);
    const labels = await page.eval(`[...document.querySelectorAll('#canta-setting [role=radio]')].map((b) => b.textContent)`);
    await page.tap('#canta-ask');
    await sleep(200);
    const kept = await ls('rp.canta.adjust.signed-out');
    /* mid-program: the program under way changes at once */
    await page.eval(`localStorage.setItem('rp.program.signed-out', JSON.stringify({ program: ${JSON.stringify(PROGRAMS[0].id)}, started_on: '2026-12-10', adjust: 'ask', moves: {}, baseline: {} }))`);
    await go('/profile/settings', `!!document.querySelector('#canta-setting')`);
    const shows = await page.eval(`document.querySelector('#canta-ask')?.getAttribute('aria-checked')`);
    await page.tap('#canta-auto');
    await sleep(300);
    const run = await ls('rp.program.signed-out');
    await go('/profile/settings', `!!document.querySelector('#canta-setting')`);
    const after = await page.eval(`document.querySelector('#canta-auto')?.getAttribute('aria-checked')`);
    /* the Programs page starts with the pick made here */
    await page.eval(`localStorage.removeItem('rp.program.signed-out')`);
    await go('/profile/programs', `!!document.querySelector('#program-pick')`);
    await page.tap('#choose-' + PROGRAMS[0].id);
    await page.waitFor(`!!document.querySelector('#program-adjust')`, 3000);
    const picked = await page.eval(`document.querySelector('#adjust-auto')?.getAttribute('aria-checked')`);
    check('canta-setting', JSON.stringify(none) === '["false","false"]' && JSON.stringify(labels) === JSON.stringify([copy.profile.cantaAuto, copy.profile.cantaAsk]) && kept === 'ask'
      && shows === 'true' && run?.adjust === 'auto' && after === 'true' && picked === 'true',
      `at first ${JSON.stringify(none)} (${labels.join(' / ')}); "Ask me first" kept ${kept}; mid-program it shows the program's own (${shows}); "by itself" changes the program under way to ${run?.adjust}; after a reload ${after}; Programs starts with it picked ${picked}`);
  }

  if (want('past-weeks')) {
    const day = (n) => new Date(Date.now() - n * 86400e3).toISOString();
    const dayOnly = (n) => day(n).slice(0, 10);
    const rs = [22, 20, 15, 9, 8, 2].map((n) => ({ id: 'w' + n, kind: 'practice', label: 'Hum', app_ex_id: 'hum', score: 1, out_of: 1, pct: 90, created_at: day(n), online: false }));
    const cs = [{ day: dayOnly(20), felt: 'good', throat: 'fine' }, { day: dayOnly(9), felt: 'bad', throat: 'tired', note: 'long day' }];
    await fresh(`localStorage.setItem('rp.results', ${JSON.stringify(JSON.stringify(rs))}); localStorage.setItem('rp.checkins.signed-out', ${JSON.stringify(JSON.stringify(cs))});`);
    await go('/profile/progress', `!!document.querySelector('#go-past-weeks')`);
    await page.tap('#go-past-weeks');
    await page.waitFor(`document.querySelectorAll('.past-week').length > 0`, 6000);
    const weeks = await page.eval(`[...document.querySelectorAll('.past-week')].map((w) => +w.dataset.week)`);
    await page.eval(`document.querySelectorAll('.past-week').forEach((d) => d.open = true)`);
    await fits('Past weeks');
    const all = await page.eval(`[...document.querySelectorAll('.past-week')].map((w) => w.innerText.replace(/\\s+/g, ' '))`);
    const checkins = await page.eval(`document.querySelectorAll('.past-week-checkins li').length`);
    const withNote = all.some((t) => t.includes('long day') && t.includes(copy.checkin.bad) && t.includes(copy.checkin.tired));
    const newestFirst = weeks.length >= 2 && weeks.every((w, i) => i === 0 || w < weeks[i - 1]);
    check('past-weeks', weeks.length === 3 && newestFirst && checkins === 2 && withNote && all.every((t) => t.includes('practiced')),
      `weeks ${JSON.stringify(weeks)} (newest first ${newestFirst}); check-ins shown ${checkins}; the one with a note ${withNote}; ${all.map((t) => t.slice(0, 70)).join(' | ')}`);
  }

  if (want('plan-delete')) {
    /* a plan Canta built, on this phone for a signed-in singer (the account's answers faked) */
    const id = '11111111-2222-4333-8444-555555555555';
    const plan = { program: { ...PROGRAMS[0], id: 'ai-' + id, name: 'Canta plan for the check' }, research: [], coach: '', by: 'u-x', version: 1 };
    const sent = [];
    let runRow = null;
    await fresh(AUTH + `localStorage.setItem('rp.aiplans', ${JSON.stringify(JSON.stringify([plan]))});`);
    await page.fake('*supabase.co/*', (r) => {
      if (r.url.includes('/auth/v1/user')) return { body: USER };
      if (r.url.includes('/rest/v1/ai_plans') && r.method === 'PATCH') { sent.push({ url: decodeURIComponent(r.url), body: r.body }); return { body: [{ id }] }; }
      if (r.url.includes('/rest/v1/program_runs') && r.method === 'GET' && r.url.includes('ended_at=is.null')) return { body: runRow ? [runRow] : [] };
      if (r.url.includes('/rpc/')) return { body: null };
      return { body: [] };
    });
    await go('/profile/programs', `!!document.querySelector('#program-made #made-delete')`, 8000);
    await page.tap('#made-delete');
    await page.waitFor(`!!document.querySelector('#made-delete-sure')`, 3000);
    const asked = await page.eval(`document.querySelector('#made-delete-sure .take-sure-q')?.textContent`);
    await page.tap('#made-delete-no');
    const keptOnNo = await has('#program-made');
    await page.tap('#made-delete');
    await page.waitFor(`!!document.querySelector('#made-delete-yes')`, 3000);
    await page.tap('#made-delete-yes');
    await page.waitFor(`!document.querySelector('#program-made')`, 4000);
    await sleep(800);
    const gone = !(await has('#program-made'));
    /* on the account straight away, not only the next time the page opens */
    const hidAtOnce = !!sent.find((x) => x.url.includes(id) && x.body?.hidden_at);
    await go('/profile/programs', `!!document.querySelector('#program-pick')`, 8000);
    await sleep(600);
    const goneAfter = !(await has('#program-made'));
    const hid = sent.find((x) => x.url.includes(id) && x.body?.hidden_at);
    /* not offered on the plan under way */
    runRow = { id: 'r1', program: 'ai-' + id, started_on: '2026-12-10', adjust: 'auto', moves: {}, baseline: {}, ended_at: null };
    await page.eval(`localStorage.removeItem('rp.aiplans.hidden.u-x'); localStorage.setItem('rp.aiplans', ${JSON.stringify(JSON.stringify([plan]))});
      localStorage.setItem('rp.program.u-x', JSON.stringify({ id: 'r1', program: 'ai-${id}', started_on: '2026-12-10', adjust: 'auto', moves: {}, baseline: {} }))`);
    await go('/profile/programs', `!!document.querySelector('#program-made')`, 8000);
    const notOnCurrent = !(await has('#made-delete'));
    await page.fake(null);
    await page.eval(`localStorage.clear()`);
    if (!ONLINE) await page.cutOff('*supabase.co*');
    check('plan-delete', asked === copy.program.deleteSure && keptOnNo && gone && goneAfter && !!hid && hidAtOnce && notOnCurrent,
      `asks "${asked}"; No keeps it ${keptOnNo}; Yes: gone ${gone}, still gone after a reload ${goneAfter}; hidden on the account (not deleted) straight away ${hidAtOnce}: ${hid ? JSON.stringify(hid.body) : 'no'}; not offered on the plan under way ${notOnCurrent}`);
  }

  /* staff (faked server: no test account is the owner or an admin) */
  const calls = [];
  const asStaff = (role, powers, extra = {}) => page.fake('*supabase.co/*', (r) => {
    if (r.url.includes('/rpc/')) {
      const fn = r.url.split('/rpc/')[1].split('?')[0];
      calls.push({ fn, body: r.body });
      if (fn === 'my_role') return { body: { role, powers } };
      if (fn in extra) return { body: extra[fn] };
      return { body: [] };
    }
    if (r.url.includes('/auth/v1/user')) return { body: USER };
    return { body: [] };
  });
  if (want('staff-close')) {
    await fresh(AUTH);
    let open = [{ id: 'h1', question: 'How do I find my range?', reason: 'asked_person', created_at: T0, who: 'Test Singer' }];
    calls.length = 0;
    await page.fake('*supabase.co/*', (r) => {
      if (r.url.includes('/auth/v1/user')) return { body: USER };
      if (!r.url.includes('/rpc/')) return { body: [] };
      const fn = r.url.split('/rpc/')[1].split('?')[0];
      calls.push({ fn, body: r.body });
      if (fn === 'my_role') return { body: { role: 'admin', powers: ['help_users'] } };
      if (fn === 'help_requests_open') return { body: open };
      if (fn === 'close_help') { open = []; return { body: null }; }
      return { body: [] };
    });
    await go('/profile/team', `!!document.querySelector('.help-request[data-id="h1"] .help-close')`, 8000);
    const label = await page.eval(`document.querySelector('.help-close')?.textContent`);
    await fits('Team, a help request');
    await page.tap('.help-request[data-id="h1"] .help-close');
    await page.waitFor(`!document.querySelector('.help-request[data-id="h1"]')`, 4000);
    const asked = calls.find((c) => c.fn === 'close_help');
    const gone = !(await has('.help-request[data-id="h1"]'));
    await page.fake(null);
    if (!ONLINE) await page.cutOff('*supabase.co*');
    check('staff-close', label === copy.ai.closeRequest && asked?.body?.p_id === 'h1' && gone, `"${label}" asks the server close_help(${JSON.stringify(asked?.body)}); it leaves the list ${gone}`);
  }
  if (want('let-back-in')) {
    await fresh(AUTH);
    const lookAs = async (powers) => {
      calls.length = 0;
      await asStaff('admin', powers, { admin_look: { email: 'someone@example.com', stopped: true }, admin_stop: null });
      await go('/profile/team', `!!document.querySelector('#team-email')`, 8000);
      await page.tap('#team-email');
      await page.type('someone@example.com');
      await page.tap('#team-look');
      await page.waitFor(`!!document.querySelector('#team-looked')`, 4000);
      await sleep(200);
    };
    await lookAs(['help_users', 'remove_users']);
    const shown = await page.eval(`document.querySelector('#team-let-in')?.textContent`);
    await page.tap('#team-let-in');
    await sleep(600);
    const asked = calls.find((c) => c.fn === 'admin_stop');
    await lookAs(['help_users']);
    const notForThem = !(await has('#team-let-in'));
    await page.fake(null);
    if (!ONLINE) await page.cutOff('*supabase.co*');
    check('let-back-in', shown === copy.team.letIn && asked?.body?.p_stop === false && asked?.body?.p_email === 'someone@example.com' && notForThem,
      `a stopped account shows "${shown}", which asks admin_stop(${JSON.stringify(asked?.body)}); not shown to someone who can't stop accounts ${notForThem}`);
  }

  if (want('picture-offline')) {
    await fresh();
    /* signed in as far as the phone knows, with no signal: the account can't be reached */
    await page.fake('*supabase.co/*', (r) => (r.url.includes('/auth/v1/user') ? { body: USER } : { status: 503, body: {} }));
    await page.eval(AUTH);
    await go('/profile', `!!document.querySelector('#picture-open')`, 8000);
    await page.tap('#picture-open');
    await page.waitFor(`!!document.querySelector('#picture-choices')`, 3000);
    const choices = await page.eval(`[...document.querySelectorAll('#picture-choices button')].map((b) => b.textContent)`);
    await fits('The profile, picture choices open');
    await page.setFiles('#picture-choose-file', [PNG]);
    await page.waitFor(`!!document.querySelector('#picture-failed')`, 8000);
    const said = await page.eval(`document.querySelector('#picture-failed')?.textContent`);
    const retry = await has('#picture-retry');
    const notShown = await page.eval(`document.querySelector('#profile-head .avatar')?.dataset.picture`);
    await page.fake(null);
    await page.eval(`localStorage.clear()`);
    if (!ONLINE) await page.cutOff('*supabase.co*');
    check('picture-offline', JSON.stringify(choices) === JSON.stringify([copy.profile.takePhoto, copy.profile.choosePhoto]) && !!said?.startsWith(copy.profile.pictureFailed) && retry && notShown === 'no',
      `choices ${JSON.stringify(choices)} (no Remove with none); no signal: "${said}", Try again ${retry}; not shown as saved: picture ${notShown}`);
  }

  if (ONLINE && (want('picture') || want('withdraw'))) {
    await page.eval(`localStorage.clear(); localStorage.setItem('rp.hello', '1')`);
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await has('#email')) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 20000))) throw new Error('could not sign in as the test singer');
    }
    const token = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json?.access_token;
    const me = await page.eval(`(() => { for (const k of Object.keys(localStorage)) if (k.includes('auth-token')) return JSON.parse(localStorage.getItem(k)).user.id; return null; })()`);
    const onAccount = () => rest('GET', `/rest/v1/profiles?select=picture&id=eq.${me}`, token).json?.[0]?.picture ?? null;

    if (want('picture')) {
      await go('/profile', `!!document.querySelector('#picture-open')`, 8000);
      await page.tap('#picture-open');
      await page.waitFor(`!!document.querySelector('#picture-choices')`, 3000);
      await page.setFiles('#picture-choose-file', [PNG]);
      const shown = await page.waitFor(`document.querySelector('#profile-head .avatar')?.dataset.picture === 'yes'`, 10000);
      const there = onAccount();
      /* another phone: nothing kept here, brought back from the account */
      await page.eval(`localStorage.removeItem('rp.picture.${me}')`);
      await go('/home', `!!document.querySelector('#go-profile')`);
      const corner = await page.waitFor(`document.querySelector('#go-profile .avatar')?.dataset.picture === 'yes'`, 10000);
      await go('/profile', `!!document.querySelector('#picture-open')`, 8000);
      await page.tap('#picture-open');
      await page.waitFor(`!!document.querySelector('#picture-remove')`, 3000);
      await page.tap('#picture-remove');
      const removed = await page.waitFor(`document.querySelector('#profile-head .avatar')?.dataset.picture === 'no'`, 10000);
      const after = onAccount();
      check('picture', shown && !!there?.startsWith('data:image/jpeg') && there.length < 200000 && corner && removed && after === null,
        `chosen: shown ${shown}; on the account ${there ? there.slice(0, 22) + '… (' + there.length + ' characters)' : there}; on a phone that never had it, the corner shows it ${corner}; Remove picture: shown ${removed}, the account ${after}`);
    }

    if (want('withdraw')) {
      const q = rest('POST', '/rest/v1/help_requests', token, { question: 'small-test question ' + Date.now(), reason: 'asked_person' }, 'return=representation').json?.[0];
      await go('/profile/help', `!!document.querySelector('.help-withdraw')`, 10000);
      const label = await page.eval(`document.querySelector('.help-withdraw')?.textContent`);
      await page.tap('.help-withdraw');
      await page.waitFor(`!document.querySelector('.help-withdraw') && !!document.querySelector('.help-closed')`, 6000);
      const status = rest('GET', `/rest/v1/help_requests?select=status&id=eq.${q?.id}`, token).json?.[0]?.status;
      const again = rest('POST', '/rest/v1/rpc/withdraw_help', token, { p_id: q?.id });
      check('withdraw', !!q && label === copy.ai.withdraw && status === 'closed' && again.status >= 400,
        `"${label}" on the singer's open question; on the account now ${status}; withdrawn twice ${again.status}`);
    }
    /* clean-up through the app's own test clean-up (rule 7) */
    if (token) rest('POST', '/rest/v1/rpc/clear_my_test_programs', token, { since: T0 });
  }

  if (want('pages-360')) check('pages-360', !narrow.length, narrow.join(', '));
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
}
await env.close();
server.close();
const missing = ALL.filter((n) => want(n) && !results.some((r) => r.name === n));
missing.forEach((n) => check(n, false, 'did not run'));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `${bad.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
