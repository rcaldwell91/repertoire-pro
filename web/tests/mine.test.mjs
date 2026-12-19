/* Your exercises (Build 19, Part 5), in a real Chrome at 390 by 844. The server's answers are given here, the way
   the server gives them (rows only to their owner; none signed out; an error when the table isn't there), so nothing
   reads or writes any real account.
   - mine-shows: an account the server returns exercises for sees a third side on Train, "Your exercises", listing
     each with where it came from
   - mine-none: an account with none sees only Warm-ups and Exercises
   - mine-out: signed out, there's no third side, and the app never asks the server for anyone's
   - mine-missing: when the table isn't there (the server answers with an error), Train works as before, no third side,
     and an address of one says it isn't here (never "no signal")
   - mine-open: an entry opens the normal exercise page: its name, the "Your exercises" tag, the credit line "From a
     video Robert added", no link when none is stored, a link only to an https address
   - mine-runs: Start plays it on the standard note map, the lead note first, every note the arrangement holds at its
     own time (the piano's starts compared with the notes built from the arrangement), the rounds counted
   - mine-leave: leaving partway by a tab stops the sound and the mic
   - mine-hidden: the app hidden partway (the phone sleeps): nothing keeps playing, the rounds sung give a result
   - mine-reload: its address opened straight (a reload, or coming back later) waits for the list, then opens it
   - mine-offline: no signal: "Can't reach your exercises. Try again soon." with Try again, which opens it once
     the signal is back; never "not found"
   - mine-twice: two quick taps on an entry open it once
   - mine-switch: signing out on this phone takes the list away at once, without a reload, and its address no longer
     opens (the next person on the phone never sees the last one's)
   - mine-order: the list's own screen offers Move up and down only once the server keeps the order, and a move is
     written for every row (Build 20)
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';
/* the arrangement builder imports without file endings: read it through the same hooks the AI scripts use */
await import('../scripts/ai/ts-register.mjs');
const { buildArrangements } = await import('../src/core/arrangement.ts');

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
const T = copy.train;
const LABEL = 'From a video Robert added';

/* two exercises as the server would hold them for their owner: one with no link, one with a link */
const RUN = { id: 'video-t', pattern: { steps: [0, 2, 4, 2, 0] }, sound: { syls: ['me', 'may', 'ma', 'mo', 'mu'], by: 'note' },
  key: { from: 'fixed', above: 0, note: 57 }, climb: { step: 1, below: 0, up: 2, back: true }, rhythm: { beats: [1, 1, 1, 1, 2], lead: 1, gap: 1 }, tempo: 120 };
const ROWS = [
  { id: '00000000-0000-4000-8000-000000000001', title: 'Test run', kind: 'exercise', arrangements: [RUN], source_label: LABEL, source_link: null },
  { id: '00000000-0000-4000-8000-000000000002', title: 'Test warm-up', kind: 'warmup', arrangements: [{ ...RUN, id: 'video-w', tempo: 100 }], source_label: LABEL, source_link: 'https://example.com/a' },
  { id: '00000000-0000-4000-8000-000000000003', title: 'Bad link', kind: 'exercise', arrangements: [RUN], source_label: LABEL, source_link: 'javascript:alert(1)' },
];
const MINE1 = '/train/ex/mine-' + ROWS[0].id;

const { server, URL_APP } = await serve(REPO, APP);
/* a recorded voice as the mic (RP_MIC), so a round sung gives a result as it does for a singer */
if (!process.env.RP_MIC) {
  console.log('FAIL setup: set RP_MIC (a recorded voice, kept outside the repo)');
  process.exit(1);
}
const env = await launch({ online: false, mic: process.env.RP_MIC, allowMic: true });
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
const texts = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => e.textContent)`);

const auth = `localStorage.setItem('sb-' + new URL(${JSON.stringify(SUPABASE_URL)}).hostname.split('.')[0] + '-auth-token', JSON.stringify({ access_token: 'x', refresh_token: 'x',
  expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user: { id: 'u-x', email: 'rp-test@example.com', user_metadata: { display_name: 'X Person' } } }));`;
const setUp = (signedIn) => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.tour.done', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));
  localStorage.setItem('rp.start.u-x', JSON.stringify({ done: true })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));
  ${signedIn ? auth : ''}`);

/* the server: `mode` is what my_exercises answers */
let mode = 'rows';
const pos = {};
const asked = [];
const answer = (r) => {
  const u = r.url;
  if (u.includes('/auth/v1/user')) return { body: { id: 'u-x', email: 'rp-test@example.com', user_metadata: { display_name: 'X Person' } } };
  if (u.includes('/rest/v1/my_exercises')) {
    asked.push(r.method + ' ' + (r.headers.Authorization || r.headers.authorization || '').slice(0, 12));
    if (mode === 'none') return { body: [] };
    if (mode === 'missing') return { status: 404, body: { code: 'PGRST205', message: "Could not find the table 'public.my_exercises' in the schema cache" } };
    if (mode === 'offline') return { fail: true };
    /* the list's order, kept the way the server keeps it once my_exercises.position is there (Build 20) */
    if (r.method === 'PATCH') {
      const id = /id=eq\.([0-9a-f-]+)/.exec(u)?.[1];
      const b = r.body || {};
      if (id && typeof b.position === 'number') pos[id] = b.position;
      return { body: [] };
    }
    if (u.includes('select=position')) return mode === 'ordered' ? { body: [] } : { status: 400, body: { code: '42703', message: 'column my_exercises.position does not exist' } };
    if (mode === 'ordered') return { body: ROWS.map((x, i) => ({ ...x, position: pos[x.id] ?? i })).sort((a, b) => a.position - b.position) };
    return { body: ROWS };
  }
  if (u.includes('/rpc/')) return { body: null };
  return { body: [] };
};
/* a check that throws fails under its own name, and the rest still run (a check that never ran is a failed check) */
const step = async (name, fn) => {
  if (!want(name)) return;
  try {
    await fn();
  } catch (e) {
    check(name, false, e.message.slice(0, 200));
  }
};
const sides = () => texts('#train-switch [role=radio], #train-switch button');

try {
  await page.fake('*supabase.co/*', answer);
  await go('/home', `!!document.querySelector('h1')`);

  await step('mine-shows', async () => {
    mode = 'rows';
    await setUp(true);
    await go('/train', `!!document.querySelector('#train-switch')`);
    await page.waitFor(`document.querySelectorAll('#train-switch [role=radio], #train-switch button').length === 3`, 8000);
    const s = await sides();
    await page.tap(`#train-switch [role=radio]:nth-child(3), #train-switch button:nth-child(3)`);
    await page.waitFor(`!!document.querySelector('#mine-list')`, 4000);
    const rows = await page.eval(`[...document.querySelectorAll('#mine-list [data-mine]')].map((b) => b.innerText.replace(/\\s+/g, ' ').trim())`);
    check('mine-shows', s.length === 3 && s[2] === T.mine && rows.length === 3 && rows[0] === 'Test run ' + LABEL && rows[1] === 'Test warm-up ' + LABEL,
      `sides ${JSON.stringify(s)}; rows ${JSON.stringify(rows)}`);
  });

  await step('mine-none', async () => {
    mode = 'none';
    await setUp(true);
    await go('/train', `!!document.querySelector('#train-switch')`);
    await sleep(1500);
    const s = await sides();
    check('mine-none', s.length === 2 && !(await has('#mine-list')), JSON.stringify(s));
  });

  await step('mine-out', async () => {
    mode = 'rows';
    asked.length = 0;
    await setUp(false);
    await go('/train', `!!document.querySelector('#train-switch')`);
    await sleep(1500);
    const s = await sides();
    await go(MINE1, `!!document.querySelector('.problem, #ex-start')`);
    const page1 = await page.eval(`({ problem: document.querySelector('.problem')?.textContent ?? null, start: !!document.querySelector('#ex-start') })`);
    check('mine-out', s.length === 2 && !asked.length && !page1.start && page1.problem === T.missing,
      `sides ${JSON.stringify(s)}; asked the server ${asked.length} times; the address: ${JSON.stringify(page1)}`);
  });

  await step('mine-missing', async () => {
    mode = 'missing';
    await setUp(true);
    await go('/train', `!!document.querySelector('#train-switch')`);
    await sleep(1500);
    const s = await sides();
    const cards = await page.eval(`document.querySelectorAll('#cat-cards > *').length`);
    await go(MINE1, `!!document.querySelector('.problem, #ex-start')`);
    const addr = await page.eval(`({ problem: document.querySelector('.problem')?.textContent ?? null, offline: !!document.querySelector('#mine-offline') })`);
    check('mine-missing', s.length === 2 && cards > 0 && !page.errors.length && addr.problem === T.missing && !addr.offline,
      `sides ${JSON.stringify(s)}; groups ${cards}; errors ${page.errors.length}; its address ${JSON.stringify(addr)}`);
  });

  await step('mine-open', async () => {
    mode = 'rows';
    await setUp(true);
    await go('/train', `document.querySelectorAll('#train-switch [role=radio], #train-switch button').length === 3`);
    await page.tap(`#train-switch [role=radio]:nth-child(3), #train-switch button:nth-child(3)`);
    await page.waitFor(`!!document.querySelector('#mine-list [data-mine]')`, 4000);
    await page.tap(`#mine-list [data-mine]`);
    await page.waitFor(`!!document.querySelector('#ex-start')`, 6000);
    const a = await page.eval(`({ hash: location.hash, h1: document.querySelector('h1')?.textContent, credit: document.querySelector('#ex-credit')?.textContent,
      link: !!document.querySelector('#ex-credit-link'), tag: document.querySelector('#ex-tags .tag')?.textContent })`);
    await go('/train/ex/mine-' + ROWS[1].id, `!!document.querySelector('#ex-start')`);
    const b = await page.eval(`({ href: document.querySelector('#ex-credit-link')?.getAttribute('href') ?? null, text: document.querySelector('#ex-credit-link')?.textContent ?? null })`);
    await go('/train/ex/mine-' + ROWS[2].id, `!!document.querySelector('#ex-start')`);
    const c = await has('#ex-credit-link');
    check('mine-open', a.hash === '#' + MINE1 && a.h1 === 'Test run' && a.credit === LABEL && !a.link && a.tag === T.mine
      && b.href === 'https://example.com/a' && b.text === T.mineLink && !c, `${JSON.stringify(a)}; with a link ${JSON.stringify(b)}; a javascript link shown ${c}`);
  });

  await step('mine-runs', async () => {
    mode = 'rows';
    await setUp(true);
    await go(MINE1, `!!document.querySelector('#ex-start')`);
    await page.eval(`window.__probe.starts.length = 0`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    const built = buildArrangements([RUN], { lo: 48, hi: 67 });
    /* a round, its lead and the gap: the first round and a bit of the next */
    const beat = 60 / RUN.tempo;
    await sleep((RUN.rhythm.lead + RUN.rhythm.beats.reduce((x, y) => x + y, 0) + RUN.rhythm.gap + RUN.rhythm.lead + 1) * beat * 1000 + 1500);
    const got = await page.eval(`({ starts: window.__probe.starts.filter((s) => s.seconds > 0.2).map((s) => s.when), map: !!document.querySelector('.map-slot, .sing-map'),
      round: document.querySelector('#ex-round-of')?.textContent ?? null, dots: document.querySelectorAll('#ex-dots .dot').length })`);
    /* the piano's note starts, from its first, against the arrangement's played notes, from its first */
    const want0 = built.played.map((n) => n.t);
    const at = got.starts.map((w) => w - got.starts[0]);
    const exp = want0.map((t) => t - want0[0]).filter((t) => t <= (at[at.length - 1] ?? 0) + 0.01);
    const off = exp.map((t, i) => Math.abs((at[i] ?? 99) - t));
    const worst = Math.max(...off);
    const leadFirst = built.played[0].lead === true;
    check('mine-runs', got.map && exp.length >= 7 && worst < 0.03 && leadFirst && (got.dots > 0 || got.round),
      `notes compared ${exp.length}, worst ${worst.toFixed(3)} s; lead first ${leadFirst}; map ${got.map}; rounds shown ${got.dots || got.round}; heard ${at.slice(0, 9).map((x) => x.toFixed(2))} vs ${exp.slice(0, 9).map((x) => x.toFixed(2))}`);
    await page.eval(`document.querySelector('#ex-close')?.click()`);
    await sleep(500);
  });

  await step('mine-leave', async () => {
    mode = 'rows';
    await setUp(true);
    await go(MINE1, `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(2500);
    const before = await page.eval(`window.__probe.live.size + window.__probe.micLive()`);
    await page.eval(`window.__probe.mark()`);
    await page.tap('nav [href="#/home"], nav a:first-child, #tab-home');
    await sleep(1500);
    const q = await page.eval(`({ quiet: window.__probe.quiet(), hash: location.hash })`);
    check('mine-leave', before > 0 && q.quiet && q.hash.startsWith('#/home'), `sounding before ${before}; after ${JSON.stringify(q)}`);
  });

  await step('mine-hidden', async () => {
    mode = 'rows';
    await setUp(true);
    await go(MINE1, `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(9000);
    const back = await env.hide();
    await sleep(2000);
    const quiet = await page.eval(`window.__probe.quiet()`);
    await back();
    await sleep(2000);
    const shown = await page.eval(`({ result: !!document.querySelector('#ex-score, #ex-result, .ex-result'), run: !!document.querySelector('#ex-run') })`);
    check('mine-hidden', quiet && shown.result && !shown.run, `quiet while hidden ${quiet}; ${JSON.stringify(shown)}`);
  });

  await step('mine-reload', async () => {
    mode = 'rows';
    await setUp(true);
    await go(MINE1, `!!document.querySelector('#ex-start, [role=status], .problem')`);
    await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
    const h1 = await text('h1');
    check('mine-reload', h1 === 'Test run', `opened straight: ${h1}`);
  });

  await step('mine-offline', async () => {
    mode = 'offline';
    await setUp(true);
    await go(MINE1, `!!document.querySelector('#mine-offline, #ex-start, .problem')`, 12000);
    const off = await page.eval(`({ line: document.querySelector('#mine-offline')?.textContent ?? null, retry: document.querySelector('#mine-retry')?.textContent ?? null,
      missing: document.querySelector('.problem')?.textContent === ${JSON.stringify(T.missing)} })`);
    mode = 'rows';
    if (off.retry) await page.tap('#mine-retry');
    const opened = await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
    check('mine-offline', off.line === T.mineOffline && off.retry === T.tryAgain && !off.missing && opened && (await text('h1')) === 'Test run',
      `${JSON.stringify(off)}; opened after Try again ${opened}`);
  });

  await step('mine-twice', async () => {
    mode = 'rows';
    await setUp(true);
    await go('/train', `document.querySelectorAll('#train-switch [role=radio], #train-switch button').length === 3`);
    await page.tap(`#train-switch [role=radio]:nth-child(3), #train-switch button:nth-child(3)`);
    await page.waitFor(`!!document.querySelector('#mine-list [data-mine]')`, 4000);
    const len = await page.eval(`history.length`);
    await page.eval(`(() => { const b = document.querySelector('#mine-list [data-mine]'); b.click(); b.click(); })()`);
    await sleep(1200);
    const after = await page.eval(`({ len: history.length, hash: location.hash, start: !!document.querySelector('#ex-start') })`);
    check('mine-twice', after.len === len + 1 && after.hash === '#' + MINE1 && after.start, `history ${len} -> ${after.len}; ${after.hash}`);
  });

  await step('mine-switch', async () => {
    mode = 'rows';
    await setUp(true);
    await go('/train', `document.querySelectorAll('#train-switch [role=radio], #train-switch button').length === 3`);
    /* to Account inside the app (no reload), so the list the phone holds is the one signed out of */
    await page.eval(`location.hash = '#/profile/account'`);
    await page.waitFor(`!!document.querySelector('#sign-out')`, 8000);
    mode = 'none';
    await page.tap('#sign-out');
    await page.waitFor(`!document.querySelector('#sign-out')`, 8000);
    await page.eval(`location.hash = '#/train'`);
    await page.waitFor(`!!document.querySelector('#train-switch')`, 5000);
    await sleep(800);
    const s = await sides();
    await page.eval(`location.hash = '#${MINE1}'`);
    await sleep(1500);
    const opened = await has('#ex-start');
    check('mine-switch', s.length === 2 && !opened, `after signing out: sides ${JSON.stringify(s)}; the address opened ${opened}`);
  });

  await step('mine-order', async () => {
    /* the list's own screen: Move up and Move down only once the server keeps the order; a move writes every row's place */
    mode = 'rows';
    await setUp(true);
    await go('/train/mine/list', `!!document.querySelector('[data-mine-row]')`);
    await sleep(800);
    const without = await has('[id^=mine-down-]');
    mode = 'ordered';
    await go('/train/mine/list', `!!document.querySelector('[id^=mine-down-]')`);
    const first = ROWS[0].id;
    await page.tap('#mine-down-' + first);
    await sleep(1200);
    const order = await page.eval(`[...document.querySelectorAll('[data-mine-row]')].map((r) => r.dataset.mineRow)`);
    check('mine-order', !without && order[1] === first && order[0] === ROWS[1].id && pos[first] === 1 && pos[ROWS[1].id] === 0,
      `without the column: Move offered ${without}; after moving the first down: ${JSON.stringify(order.map((x) => x.slice(-1)))}; kept ${JSON.stringify(pos)}`);
  });

  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('ran', false, e.message);
}
await env.close();
server.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
