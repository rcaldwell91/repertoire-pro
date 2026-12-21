/* Changing one of Your exercises (Build 20, Part 1.3), on the real server, in a real Chrome at 390 by 844, signed in as
   the test singer. The test singer is given its own test exercise ("Edit check") through its own sign-in, and the
   run removes it at the end, so nothing is left behind. Robert's own exercises are never read or touched.
   - server-owner-only: another account (rp-test2) can't see, change or delete it; signed out can't see it
   - edit-link: the exercise's page has a quiet "Edit" (a small text link, never a second main button), which opens it
   - edit-all: every element changed on the screen (name, a note up and down, what's sung on a note and on every note,
     a note's length, a note added and one removed, the start note, the climb's step, how far and back down, the
     first note on its own, the rest, the speed), Save, and the server holds exactly those changes
   - edit-hear: Hear it plays it on the piano before saving, and tapping it again stops it
   - edit-cancel: Cancel throws a change away: the server's copy and the screen are as they were
   - edit-leave: leaving partway by a tab keeps the changes on the phone; back on the screen they're there, said so,
     and "Throw them away" brings back the saved one
   - edit-sleep: the phone sleeps partway (the app hidden): nothing keeps playing, and the changes are still there after
   - edit-offline: no signal: "Not saved. No signal. Try again.", nothing lost; with signal back, Save saves it
   - edit-twice: two quick taps on Save save once
   - edit-two-phones: saved on another phone meanwhile: this one's Save is refused ("Changed on another phone"), the
     other phone's change stays, and "Show the newer one" shows it
   - delete-undo: Delete hides it at once (gone from the list), with Undo, which brings it back
   - delete-gone: once Undo has passed, it's really gone from the server
   - order: the server keeps the order (my_exercises.position, applied 19 Dec), the list offers Move up and Move down,
     a move is kept on the server and still there after a reload
   - mine-options (Build 22): Options on the list (edit, rename, reorder, delete, each asking which one), Delete with Undo,
     and a long press on one for its own choices
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. Needs RP_ONLINE=1 and MODAL_TOKEN_SECRET. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';
await import('../scripts/ai/ts-register.mjs');
const M = await import('../src/core/mine-edit.ts');

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const E = copy.mineEdit;
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: this suite runs on the real server: set RP_ONLINE=1');
  process.exit(1);
}
function rest(method, path, token, body, prefer) {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(prefer ? ['-H', 'Prefer: ' + prefer] : []),
    ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const tokenOf = (email) => rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) }).json?.access_token;
const A = tokenOf(EMAIL), B = tokenOf(OUTSIDER_EMAIL);
if (!A || !B) {
  console.log('FAIL setup: could not sign in the test accounts');
  process.exit(1);
}
const ARR = { id: 'test-edit', pattern: { steps: [0, 2, 4, 2, 0] }, sound: { syls: ['me', 'may', 'ma', 'mo', 'mu'], by: 'note' },
  key: { from: 'fixed', above: 0, note: 57 }, climb: { step: 1, below: 0, up: 2, back: true }, rhythm: { beats: [1, 1, 1, 1, 2], lead: 1, gap: 1 }, tempo: 120 };
const TITLE = 'Edit check';
let rowId = null;
const make = () => {
  const r = rest('POST', '/rest/v1/my_exercises', A, { owner_id: '662f56dd-298e-4003-8a14-bd14cb9e4e53', title: TITLE, kind: 'exercise', arrangements: [ARR], source_label: null }, 'return=representation');
  rowId = r.json?.[0]?.id ?? null;
  if (!rowId) throw new Error('could not give the test singer its test exercise: ' + r.status + ' ' + JSON.stringify(r.json).slice(0, 200));
  return rowId;
};
const rowAs = (tok, id = rowId, extra = '') => rest('GET', `/rest/v1/my_exercises?id=eq.${id}&select=id,title,arrangements,hidden,updated_at${extra}`, tok).json?.[0] ?? null;
const reset = () => rest('PATCH', `/rest/v1/my_exercises?id=eq.${rowId}`, A, { title: TITLE, arrangements: [ARR], hidden: false }, 'return=minimal');
/* the test exercises this run made, gone at the end however it ends (the owner's own delete) */
const cleanUp = () => rest('DELETE', `/rest/v1/my_exercises?title=in.(%22${encodeURIComponent(TITLE)}%22,%22Other%20phone%22,%22Changed%20name%22)&owner_id=eq.662f56dd-298e-4003-8a14-bd14cb9e4e53`, A, null, 'return=representation');

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: true, allowMic: true });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 12000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' :: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
  await sleep(300);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const val = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.value ?? null`);
/* a typed value and a picked choice, as the phone gives them to the screen */
const setValue = (sel, v) => page.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)});
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(String(v))});
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); })()`);
const step = async (name, fn) => {
  if (!want(name)) return;
  try {
    await fn();
  } catch (e) {
    check(name, false, e.message.slice(0, 240));
  }
};
const EDIT = () => '/train/mine/' + rowId + '/edit';
const openEdit = async () => {
  await go(EDIT(), `!!document.querySelector('#mine-save, #mine-edit-none, #mine-edit-offline')`);
  if (!(await page.eval(`!!document.querySelector('#mine-save')`))) throw new Error('the edit screen did not open: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
};
const saidNow = () => text('#mine-edit-said');

try {
  cleanUp();
  make();
  await go('/home', `!!document.querySelector('main')`);
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    if (!(await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 20000))) throw new Error('could not sign in');
  }
  await page.eval(`localStorage.setItem('rp.tour.done', '1'); localStorage.setItem('rp.hello', '1')`);

  await step('server-owner-only', async () => {
    const seen = rest('GET', `/rest/v1/my_exercises?id=eq.${rowId}&select=id`, B).json;
    const changed = rest('PATCH', `/rest/v1/my_exercises?id=eq.${rowId}`, B, { title: 'Taken over' }, 'return=representation').json;
    const gone = rest('DELETE', `/rest/v1/my_exercises?id=eq.${rowId}`, B, null, 'return=representation').json;
    const hid = rest('PATCH', `/rest/v1/my_exercises?id=eq.${rowId}`, B, { hidden: true }, 'return=representation').json;
    const stolen = rest('PATCH', `/rest/v1/my_exercises?id=eq.${rowId}`, A, { owner_id: '7e63fb0d-36ef-4638-9d57-7dc6f986f365' }, 'return=representation');
    const out = rest('GET', `/rest/v1/my_exercises?id=eq.${rowId}&select=id`, null);
    const after = rowAs(A);
    check('server-owner-only', Array.isArray(seen) && !seen.length && Array.isArray(changed) && !changed.length && Array.isArray(gone) && !gone.length &&
      Array.isArray(hid) && !hid.length && stolen.status >= 400 && (!Array.isArray(out.json) || !out.json.length) && after?.title === TITLE && after?.hidden === false,
      `another account sees ${JSON.stringify(seen)}, changes ${JSON.stringify(changed)}, deletes ${JSON.stringify(gone)}, hides ${JSON.stringify(hid)}; ` +
      `handing it to someone else: ${stolen.status}; signed out: ${out.status} ${JSON.stringify(out.json).slice(0, 80)}; the owner's copy: ${after?.title}, hidden ${after?.hidden}`);
  });

  await step('edit-link', async () => {
    reset();
    await go('/train/ex/mine-' + rowId, `!!document.querySelector('#ex-start')`);
    const link = await page.eval(`(() => { const b = document.querySelector('#ex-edit'); if (!b) return null; const r = b.getBoundingClientRect(); const s = getComputedStyle(b);
      return { text: b.textContent, cls: b.className, w: Math.round(r.width), border: s.borderTopWidth, bg: s.backgroundImage + ' ' + s.backgroundColor }; })()`);
    await page.tap('#ex-edit');
    const opened = await page.waitFor(`!!document.querySelector('#mine-save')`, 8000);
    check('edit-link', !!link && link.text === E.edit && link.cls === 'text-link' && link.w < 195 && link.border === '0px' && opened && (await val('#mine-name')) === TITLE,
      `${JSON.stringify(link)}; opened ${opened}`);
  });

  await step('edit-all', async () => {
    reset();
    await openEdit();
    let d = M.draftOf(ARR);
    await setValue('#mine-name', 'Changed name');
    await page.tap('#mine-note-1'); await page.tap('#mine-note-up'); await page.tap('#mine-note-up'); d = M.moveNote(M.moveNote(d, 1, 1), 1, 1);
    await page.tap('#mine-note-3'); await page.tap('#mine-note-down'); d = M.moveNote(d, 3, -1);
    await setValue('#mine-note-sound', 'ah'); d = M.setSound(d, 3, 'ah');
    await setValue('#mine-note-length', '2'); d = M.setLength(d, 3, 2);
    await page.tap('#mine-note-add'); d = M.addNote(d, 3);
    await page.tap('#mine-note-up'); d = M.moveNote(d, 4, 1);
    await page.tap('#mine-note-0'); await page.tap('#mine-note-remove'); d = M.removeNote(d, 0);
    await page.tap('#mine-note-0'); await setValue('#mine-note-sound', 'nee'); await page.tap('#mine-sound-all'); d = M.setSoundAll(M.setSound(d, 0, 'nee'), 'nee');
    await page.tap('#mine-key-higher'); await page.tap('#mine-key-higher'); d = M.setKeyNote(d, 59);
    await page.tap('#mine-step-more'); d = M.setClimb(d, { step: 2 });
    await page.tap('#mine-far-more'); await page.tap('#mine-far-more'); d = M.setClimb(d, { up: 4 });
    await page.tap('#mine-back'); d = M.setClimb(d, { back: false });
    await setValue('#mine-lead', '2'); d = M.setLead(d, 2);
    await setValue('#mine-gap', '0.5'); d = M.setGap(d, 0.5);
    await page.tap('#mine-faster'); await page.tap('#mine-faster'); d = M.setTempo(d, 128);
    const screen = await page.eval(`({ chips: [...document.querySelectorAll('#mine-note-chips .note-chip strong')].map((s) => s.textContent).join(' '), key: document.querySelector('#mine-key-name')?.textContent,
      rounds: document.querySelector('#mine-rounds')?.textContent, bpm: document.querySelector('#mine-bpm')?.textContent })`);
    await page.tap('#mine-save');
    await page.waitFor(`document.querySelector('#mine-edit-said')?.textContent === ${JSON.stringify(E.saved)}`, 10000);
    const said = await saidNow();
    const row = rowAs(A);
    const want = M.finished(d);
    const got = row?.arrangements?.[0];
    const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((j) => [j, v[j]])) : v));
    const same = canon(got) === canon(want);
    check('edit-all', said === E.saved && row?.title === 'Changed name' && same && screen.chips === want.pattern.scale && screen.key === 'B3' &&
      screen.rounds === fill(E.rounds, { n: 3 }) && screen.bpm === fill(E.bpm, { n: 128 }),
      `said ${said}; name ${row?.title}; the server holds ${same ? 'exactly the changes' : JSON.stringify(got).slice(0, 400) + ' :: wanted ' + JSON.stringify(want).slice(0, 400)}; ` +
      `screen ${JSON.stringify(screen)}`);
  });

  await step('edit-hear', async () => {
    reset();
    await openEdit();
    await page.eval(`window.__probe.reset?.()`);
    await page.tap('#mine-hear');
    await sleep(1500);
    const on = await page.eval(`({ pressed: document.querySelector('#mine-hear').getAttribute('aria-pressed'), label: document.querySelector('#mine-hear').textContent.trim(), quiet: window.__probe.quiet() })`);
    await page.tap('#mine-hear');
    await sleep(600);
    const off = await page.eval(`({ pressed: document.querySelector('#mine-hear').getAttribute('aria-pressed'), quiet: window.__probe.quiet() })`);
    check('edit-hear', on.pressed === 'true' && on.label === E.stop && !on.quiet && off.pressed === 'false' && off.quiet, `playing ${JSON.stringify(on)}; stopped ${JSON.stringify(off)}`);
  });

  await step('edit-cancel', async () => {
    reset();
    await openEdit();
    await setValue('#mine-name', 'Not this');
    await page.tap('#mine-faster');
    await page.tap('#mine-cancel');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
    const where = await page.eval('location.hash');
    await openEdit();
    const back = { name: await val('#mine-name'), bpm: await text('#mine-bpm'), restored: await page.eval(`!!document.querySelector('#mine-edit-restored')`) };
    const row = rowAs(A);
    check('edit-cancel', where === '#/train/ex/mine-' + rowId && back.name === TITLE && back.bpm === fill(E.bpm, { n: 120 }) && !back.restored && row.title === TITLE && row.arrangements[0].tempo === 120,
      `back to ${where}; the screen ${JSON.stringify(back)}; the server ${row.title} at ${row.arrangements[0].tempo}`);
  });

  await step('edit-leave', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-faster');
    await page.tap('#mine-note-2'); await page.tap('#mine-note-up');
    await go('/train', `!!document.querySelector('#train-switch')`);
    await openEdit();
    const kept = { restored: await text('#mine-edit-restored'), bpm: await text('#mine-bpm'), chips: await page.eval(`[...document.querySelectorAll('#mine-note-chips strong')].map((s) => s.textContent).join(' ')`) };
    await page.tap('#mine-edit-drop');
    await sleep(300);
    const dropped = { bpm: await text('#mine-bpm'), restored: await page.eval(`!!document.querySelector('#mine-edit-restored')`) };
    check('edit-leave', kept.restored?.startsWith(E.restored) && kept.bpm === fill(E.bpm, { n: 124 }) && kept.chips === '1 2 4 2 1' && dropped.bpm === fill(E.bpm, { n: 120 }) && !dropped.restored && rowAs(A).arrangements[0].tempo === 120,
      `came back to ${JSON.stringify(kept)}; thrown away: ${JSON.stringify(dropped)}`);
  });

  await step('edit-sleep', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-slower');
    await page.tap('#mine-hear');
    await sleep(800);
    const wake = await env.hide();
    await sleep(1500);
    const quiet = await page.eval(`window.__probe.quiet()`);
    await wake();
    await sleep(800);
    const after = { bpm: await text('#mine-bpm'), dirty: await page.eval(`document.querySelector('#mine-edit')?.dataset.dirty`) };
    await go(EDIT(), `!!document.querySelector('#mine-save')`);
    const reopened = await text('#mine-bpm');
    check('edit-sleep', quiet && after.bpm === fill(E.bpm, { n: 116 }) && after.dirty === '1' && reopened === fill(E.bpm, { n: 116 }),
      `quiet while hidden ${quiet}; after ${JSON.stringify(after)}; opened again ${reopened}`);
    await page.tap('#mine-edit-drop');
  });

  await step('edit-offline', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-faster');
    await page.cutOff('*supabase.co/rest/*');
    await page.tap('#mine-save');
    await page.waitFor(`!!document.querySelector('#mine-edit-said')`, 10000);
    const off = { said: await saidNow(), bpm: await text('#mine-bpm') };
    await page.cutOff(null);
    await sleep(700);
    await page.tap('#mine-save');
    await page.waitFor(`document.querySelector('#mine-edit-said')?.textContent === ${JSON.stringify(E.saved)}`, 10000);
    const on = await saidNow();
    check('edit-offline', off.said === E.offline && off.bpm === fill(E.bpm, { n: 124 }) && on === E.saved && rowAs(A).arrangements[0].tempo === 124,
      `no signal: ${JSON.stringify(off)}; signal back: ${on}; the server ${rowAs(A).arrangements[0].tempo}`);
  });

  await step('edit-twice', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-faster');
    const sent = [];
    await page.c.send('Network.enable');
    const seen = (p) => { if (p.request.method === 'PATCH' && p.request.url.includes('/rest/v1/my_exercises')) sent.push(p.request.url); };
    page.c.on('Network.requestWillBeSent', seen);
    await page.tap('#mine-save');
    await page.tap('#mine-save');
    await page.waitFor(`document.querySelector('#mine-edit-said')?.textContent === ${JSON.stringify(E.saved)}`, 10000);
    await sleep(1200);
    check('edit-twice', sent.length === 1 && (await saidNow()) === E.saved, `saves sent: ${sent.length}`);
  });

  await step('edit-two-phones', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-faster');
    /* the other phone saves first */
    rest('PATCH', `/rest/v1/my_exercises?id=eq.${rowId}`, A, { title: 'Other phone', updated_at: new Date(Date.now() + 1000).toISOString() }, 'return=minimal');
    await page.tap('#mine-save');
    await page.waitFor(`!!document.querySelector('#mine-edit-said')`, 10000);
    const said = await saidNow();
    const row = rowAs(A);
    await page.tap('#mine-edit-newer');
    await page.waitFor(`document.querySelector('#mine-name')?.value === 'Other phone'`, 8000);
    const shown = { name: await val('#mine-name'), bpm: await text('#mine-bpm') };
    check('edit-two-phones', said?.startsWith(E.changed) && row.title === 'Other phone' && row.arrangements[0].tempo === 120 && shown.name === 'Other phone' && shown.bpm === fill(E.bpm, { n: 120 }),
      `said ${said}; the server ${row.title} at ${row.arrangements[0].tempo}; newer shown ${JSON.stringify(shown)}`);
  });

  await step('delete-undo', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-delete');
    await page.waitFor(`!!document.querySelector('#mine-removed')`, 10000);
    const said = await text('#mine-removed');
    const listed = await page.eval(`!!document.querySelector('[data-mine-row="${rowId}"]')`);
    const hidden = rowAs(A)?.hidden;
    await page.tap('#mine-undo');
    await page.waitFor(`!!document.querySelector('[data-mine-row="${rowId}"]')`, 10000);
    const back = rowAs(A)?.hidden;
    await sleep(9000);
    const stays = rowAs(A);
    check('delete-undo', said?.startsWith(fill(E.deleted, { name: TITLE })) && !listed && hidden === true && back === false && stays?.hidden === false,
      `said ${said}; still listed ${listed}; hidden on the server ${hidden}; after Undo ${back}; after the Undo window ${stays?.hidden}`);
  });

  await step('delete-gone', async () => {
    reset();
    await openEdit();
    await page.tap('#mine-delete');
    await page.waitFor(`!!document.querySelector('#mine-removed')`, 10000);
    await sleep(9500);
    const left = rest('GET', `/rest/v1/my_exercises?id=eq.${rowId}&select=id,hidden`, A).json;
    const undo = await page.eval(`!!document.querySelector('#mine-undo')`);
    check('delete-gone', Array.isArray(left) && !left.length && !undo, `left on the server ${JSON.stringify(left)}; Undo still offered ${undo}`);
    if (!left?.length) make();
  });

  await step('order', async () => {
    reset();
    const column = rest('GET', '/rest/v1/my_exercises?select=position&limit=1', A).status === 200;
    const second = rest('POST', '/rest/v1/my_exercises', A, { owner_id: '662f56dd-298e-4003-8a14-bd14cb9e4e53', title: TITLE, kind: 'warmup', arrangements: [ARR] }, 'return=representation').json?.[0]?.id;
    await go('/train/mine/list', `!!document.querySelector('[data-mine-row]')`);
    await sleep(800);
    const offered = await page.eval(`!!document.querySelector('[id^=mine-down-]')`);
    if (!column || !offered) {
      /* applied 19 Dec (2026-12-18-my-exercises-position.sql): the server keeps the order, so Move up and down must be there */
      check('order', false, `the server keeps the order: ${column ? 'yes' : 'NO (column missing)'}; Move up and down ${offered ? 'offered' : 'NOT offered'}`);
      return;
    }
    const before = await page.eval(`[...document.querySelectorAll('[data-mine-row]')].map((r) => r.dataset.mineRow)`);
    const i = before.indexOf(second);
    await page.tap(i > 0 ? `#mine-up-${second}` : `#mine-down-${second}`);
    await sleep(2500);
    const after = await page.eval(`[...document.querySelectorAll('[data-mine-row]')].map((r) => r.dataset.mineRow)`);
    await go('/train/mine/list', `!!document.querySelector('[data-mine-row]')`);
    await sleep(800);
    const reloaded = await page.eval(`[...document.querySelectorAll('[data-mine-row]')].map((r) => r.dataset.mineRow)`);
    const moved = after.indexOf(second) === (i > 0 ? i - 1 : i + 1);
    check('order', offered && moved && JSON.stringify(after) === JSON.stringify(reloaded), `before ${before.indexOf(second)}, after ${after.indexOf(second)}, after a reload ${reloaded.indexOf(second)}`);
  });

  await step('mine-options', async () => {
    /* Build 22 (Robert, 21 Dec): Options on Your exercises (edit, rename, reorder, delete), each asking which one; a long
       press on one opens its own choices; Delete from Options has Undo */
    reset();
    await go('/train/mine/list', `!!document.querySelector('[data-mine-row="${rowId}"]')`);
    const link = await page.eval(`document.querySelector('#mine-options')?.className`);
    await page.tap('#mine-options');
    await page.waitFor(`!!document.querySelector('#mine-sheet')`, 3000);
    const acts = await page.eval(`[...document.querySelectorAll('#mine-sheet [data-act]')].map((b) => b.dataset.act)`);
    await page.tap('#mine-sheet [data-act="delete"]');
    await page.waitFor(`!!document.querySelector('#mine-sheet [data-pick="${rowId}"]')`, 3000);
    await page.tap(`#mine-sheet [data-pick="${rowId}"]`);
    const said = await page.waitFor(`!!document.querySelector('#mine-removed')`, 10000);
    const hidden = rowAs(A)?.hidden;
    await page.tap('#mine-undo');
    await page.waitFor(`!!document.querySelector('[data-mine-row="${rowId}"]')`, 10000);
    const back = rowAs(A)?.hidden;
    await page.eval(`document.querySelector('[data-mine-row="${rowId}"]').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))`);
    await page.waitFor(`!!document.querySelector('#mine-sheet')`, 3000);
    const one = await page.eval(`[...document.querySelectorAll('#mine-sheet [data-act]')].map((b) => b.dataset.act)`);
    await page.tap('#mine-sheet [data-act="edit"]');
    const opened = await page.waitFor(`location.hash.includes('/train/mine/${rowId}/edit')`, 5000);
    check('mine-options', link === 'text-link' && ['edit', 'rename', 'reorder', 'delete'].every((a) => acts.includes(a)) && said && hidden === true && back === false
      && one.includes('edit') && one.includes('up') && !one.includes('reorder') && opened,
      `link ${link}; choices ${JSON.stringify(acts)}; deleted ${said} (server hidden ${hidden}), Undo ${back === false}; long press ${JSON.stringify(one)}; Edit opened ${opened}`);
  });

  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message.slice(0, 300));
} finally {
  const gone = cleanUp();
  console.log(`cleaned up: ${Array.isArray(gone.json) ? gone.json.length : '?'} test exercise(s) removed (${gone.status})`);
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
