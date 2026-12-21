/* Build 13, Part 4 (Robert hit these on his phone, 10 Dec): the song list's basics, and a split that stopped partway.
   Online, signed in as the test singer only (RP_ONLINE=1). The separator is never called for real: its answers are
   given here (page.fake), so no song is sent anywhere and nothing is counted.
   - list-rename: a song is renamed on the list, and keeps its name after a reload
   - list-reorder: a song is moved down one place, and keeps its place after a reload
   - list-remove-undo: a removed song goes at once, and Undo brings it back
   - list-remove-gone: a removed song, once Undo has run out, is gone from the phone (after a reload too)
   - add-clean-name: a picked file named like "YTDown.com YouTube Media Jolene 009 128k (1).mp3" is offered as "Jolene"
   - add-robert-name (Build 20): Robert's own file keeps every word (dashes as spaces), in a box he can change
   - list-two-lines (Build 20): a long name shows at most 2 lines on the list, then "…"
   - library-add (Build 15): Library's + picks a song file and opens Add a song with its cleaned name
   - resume-first30: a song whose first 30 seconds arrived, then the app was closed: on reopening it carries on by
     itself with the same job and finishes, with no new upload
   - resume-gone: the same, but the separator no longer has the job: it starts again from the beginning by itself
     (the separator counts no new song for the same file: services/separator/tests/test_api.py) and finishes
   - split-stop (Build 14, Robert 11 Dec): a split under way has Stop; two quick taps are one stop; the song is kept and
     says it stopped; with no signal the separator is told later, when the app opens again, and the stopped split is
     never carried on by itself; Split now starts it again and it finishes (the separator counts no new song for the same
     file: services/separator/tests/test_api.py)
   - finish-shown: a half-split song that can't carry on right now shows a way to finish it on its screen
   - takes-own (Part 5): on a shared phone, another account's take is neither listed nor put up to this account
   - take-delete-later (Part 5): a take deleted with no signal is removed online once the phone is back, and the
     account's copy never brings it back (the server's answers are given here: nothing real is deleted)
   - change-password (Part 5): signed in, a new password can be set (too short is refused on the spot); the
     account's answer is given here, so the test account's password never changes
   - signout-reminders (Part 5): signing out turns this phone's reminders off for the account first (the browser has
     no push service, so its sign-up for reminders is a stand-in here; the account's row is answered here too)
   - setup-own (Part 5): on a shared phone, the last person's set-up answers are never shown to, or saved for, this account
   - change-names (Build 14, Robert 11 Dec): signed in, the name and username are changed in Profile and kept: on the
     account, on the profile coaches see, and after a reload; a bad username is refused on the spot; the account not
     answering says so and keeps what was typed; two quick taps save once. The test account's own name is put back.
   - take-rename (Build 14, Robert 11 Dec): a take is renamed from its menu, as a song is; kept after a reload; Escape
     leaves it as it was; an empty name puts the first one back
   - take-rename-everywhere (Build 15, Robert 13 Dec): a take renamed on one phone has its new name on the account and
     on a second phone signed in as the same account; another account cannot rename it; renamed with no signal, the
     name goes up once the phone is back; an empty name puts the first one back on the account too
   - ownerless-hidden (Build 14, Robert 11 Dec): a take and a Speak it pair with no owner (made signed out, or before
     11 Dec and never sent; a pair kept before the owner mark, carried over) are hidden while anyone is signed in and
     never put up to the account; this account's own pair shows; signed out, the ownerless ones show again
   - too-long-recheck (Build 22, Robert 21 Dec): a 10:16 song marked too long under the old 10-minute cap opens with the
     normal Split this song, and is a new song again on the phone; a song truly over today's 15 minutes keeps its mark
   - reclean-names (Build 22): a name an older app made from the file is cleaned again at start, with every word kept;
     a name the person typed is left as it was
   - options-sheet (Build 22, Robert 21 Dec): a small Options link where Edit the list was, and no "..." on any card; its
     sheet has Rename, Reorder, Move off the list, Split again and Delete; each asks which song; the dimmed page closes it
   - options-longpress (Build 22): a long press on a song opens that song's own choices, with nothing to pick
   - options-split-again (Build 22): Split a song again from Options asks the separator again (answers given here) and
     the song is ready again
   Prints one line per check; exits 1 if any fails. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';
import { execFileSync } from 'node:child_process';
import { EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...ns) => !ONLY.length || ns.some((n) => ONLY.includes(n));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
/* songs put on the phone as the app keeps them (IndexedDB), with small stand-in parts */
const putSongs = (songs) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const blob = () => new Blob([new Uint8Array(64)], { type: 'audio/mpeg' });
  const songs = ${JSON.stringify(songs)}.map((s) => ({ fileName: s.id + '.mp3', file: blob(), seconds: 200, ...s,
    ...(s.half ? { voice30: blob(), music30: blob() } : {}), ...(s.full ? { voice: blob(), music: blob() } : {}) }));
  await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); for (const s of songs) { delete s.half; delete s.full; t.objectStore('songs').put(s); } t.oncomplete = ok; });
  db.close();
})()`);
const getSong = (id) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const s = await new Promise((ok) => { const r = db.transaction('songs').objectStore('songs').get(${JSON.stringify(id)}); r.onsuccess = () => ok(r.result ?? null); });
  db.close();
  return s ? { id: s.id, title: s.title, state: s.state, order: s.order ?? null, removedAt: s.removedAt ?? null, full: !!(s.voice && s.music), job: s.job?.id ?? null,
    problem: s.problem ?? null, stoppedJob: s.stoppedJob ?? null } : null;
})()`);
const clearSongs = () => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').clear(); t.oncomplete = ok; });
  db.close();
})()`);
/* Build 22: the list's Options sheet: a choice, then the song it is for (none for Reorder) */
const option = async (act, song) => {
  await page.tap('#songs-options');
  if (!(await page.waitFor(`!!document.querySelector('#songs-sheet [data-act="${act}"]')`, 3000))) throw new Error('no ' + act + ' in Options');
  await page.tap(`#songs-sheet [data-act="${act}"]`);
  if (song) {
    if (!(await page.waitFor(`!!document.querySelector('#songs-sheet [data-pick="${song}"]')`, 3000))) throw new Error('no ' + song + ' to pick');
    await page.tap(`#songs-sheet [data-pick="${song}"]`);
  }
  await sleep(250);
};
const longPress = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)}).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))`);
const rowIds = () => page.eval(`[...document.querySelectorAll('[data-song]')].map((b) => b.dataset.song)`);
const fill = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${JSON.stringify(v)});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.blur(); })()`);

try {
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
  }
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');

  /* ---- the list's basics ---- */
  await clearSongs();
  const now = Date.now();
  await putSongs([{ id: 'list-a', title: 'Song A', created: now - 3000, state: 'ready', full: true },
    { id: 'list-b', title: 'Song B', created: now - 2000, state: 'ready', full: true },
    { id: 'list-c', title: 'Song C', created: now - 1000, state: 'ready', full: true }]);
  await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
  const first = await rowIds();
  if (want('list-rename')) {
    await option('rename', 'list-b');
    await page.waitFor(`!!document.querySelector('#rename-list-b')`, 3000);
    await fill('#rename-list-b', 'My favourite song');
    await page.tap('#rename-list-b-save');
    await sleep(500);
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
    const shown = await page.eval(`document.querySelector('[data-song="list-b"] strong')?.textContent`);
    check('list-rename', shown === 'My favourite song' && (await getSong('list-b'))?.title === 'My favourite song', `after a reload the list says "${shown}"`);
  }
  if (want('list-reorder')) {
    await option('reorder');
    await page.waitFor(`!!document.querySelector('#down-' + ${JSON.stringify(first[0])})`, 3000);
    await page.tap('#down-' + first[0]);
    await sleep(600);
    await page.tap('#songs-reorder-done');
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
    const after = await rowIds();
    check('list-reorder', JSON.stringify(after) === JSON.stringify([first[1], first[0], first[2]]), `before ${first.join(',')}; after moving the first down and a reload ${after.join(',')}`);
  }
  if (want('list-remove-undo', 'list-remove-gone')) {
    await option('delete', 'list-c');
    await page.waitFor(`!!document.querySelector('#song-undo')`, 3000);
    await sleep(300);
    const gone = !(await rowIds()).includes('list-c');
    const said = await page.eval(`document.querySelector('#song-removed')?.textContent ?? ''`);
    await page.tap('#song-undo');
    await sleep(600);
    const back = (await rowIds()).includes('list-c');
    if (want('list-remove-undo')) check('list-remove-undo', gone && said.startsWith(copy.songs.removed) && back && !(await getSong('list-c'))?.removedAt,
      `gone at once ${gone}; said "${said}"; Undo brought it back ${back}`);
    await option('delete', 'list-c');
    await sleep(9500);
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length >= 1`);
    await sleep(800);
    if (want('list-remove-gone')) check('list-remove-gone', !(await rowIds()).includes('list-c') && (await getSong('list-c')) === null, `on the phone after Undo ran out: ${JSON.stringify(await getSong('list-c'))}`);
  }
  if (want('options-sheet')) {
    try {
      /* Build 22 (Robert, 21 Dec): a small Options link where Edit the list was, no "..." on any card; its sheet has the
         five choices, each asks which song; the dimmed page closes it */
      await go('/sing/learn', `document.querySelectorAll('[data-song]').length >= 2`);
      const link = await page.eval(`(() => { const b = document.querySelector('#songs-options'); if (!b) return null; const r = b.getBoundingClientRect();
        return { cls: b.className, h: Math.round(r.height), w: Math.round(r.width), text: b.textContent.trim() }; })()`);
      const more = await page.eval(`document.querySelectorAll('[data-song] .take-more, [data-song] [aria-label*="More"], #songs-edit').length`);
      await page.tap('#songs-options');
      await page.waitFor(`!!document.querySelector('#songs-sheet')`, 3000);
      const acts = await page.eval(`[...document.querySelectorAll('#songs-sheet [data-act]')].map((b) => b.textContent.trim())`);
      await page.tap('#songs-sheet [data-act="rename"]');
      await sleep(200);
      const picks = await page.eval(`document.querySelectorAll('#songs-sheet [data-pick]').length`);
      const rows = await page.eval(`document.querySelectorAll('[data-song]').length`);
      await page.eval(`document.querySelector('#songs-sheet-scrim').click()`);
      await sleep(200);
      const closed = await page.eval(`!document.querySelector('#songs-sheet')`);
      const want5 = [copy.songs.rename, copy.songs.reorder, copy.songs.moveOff, copy.songs.splitAgain, copy.songs.delete];
      check('options-sheet', link?.cls === 'text-link' && link.text === copy.songs.options && more === 0 && want5.every((w) => acts.includes(w)) && acts.length === 5 && picks === rows && closed,
        `link ${JSON.stringify(link)}; "..." or Edit the list on the page ${more}; choices ${JSON.stringify(acts)}; songs to pick ${picks} of ${rows}; the dimmed page closed it ${closed}`);
    } catch (e) {
      check('options-sheet', false, e.message.slice(0, 240));
    }
  }
  if (want('options-longpress')) {
    try {
      /* a long press on one song: its own choices, nothing to pick; Move off the list does it at once */
      await go('/sing/learn', `!!document.querySelector('[data-song="list-b"]')`);
      const path0 = await page.eval(`location.hash`);
      await longPress('[data-song="list-b"]');
      await page.waitFor(`!!document.querySelector('#songs-sheet')`, 3000);
      const title = await page.eval(`document.querySelector('#songs-sheet h2')?.textContent`);
      const acts = await page.eval(`[...document.querySelectorAll('#songs-sheet [data-act]')].map((b) => b.dataset.act)`);
      const stayed = (await page.eval(`location.hash`)) === path0;
      await page.tap('#songs-sheet [data-act="off"]');
      await sleep(500);
      const picks = await page.eval(`document.querySelectorAll('#songs-sheet [data-pick]').length`);
      const off = (await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
        const s = await new Promise((ok) => { const r = db.transaction('songs').objectStore('songs').get('list-b'); r.onsuccess = () => ok(r.result); }); db.close(); return !!s.offList; })()`));
      await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
        await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); const st = t.objectStore('songs'); const r = st.get('list-b'); r.onsuccess = () => { st.put({ ...r.result, offList: false }); }; t.oncomplete = ok; }); db.close(); })()`);
      check('options-longpress', !!title && (title.includes('My favourite song') || title.includes('Song B')) && stayed && acts.includes('rename') && acts.includes('up') && acts.includes('delete') && !acts.includes('reorder') && picks === 0 && off,
        `sheet title "${title}"; choices ${JSON.stringify(acts)}; stayed on the list ${stayed}; nothing to pick ${picks === 0}; moved off ${off}`);
    } catch (e) {
      check('options-longpress', false, e.message.slice(0, 240));
    }
  }
  if (want('options-split-again')) {
    try {
      /* Split a song again: the separator's answers given here; the song's parts keep playing until the new ones arrive */
      const sent = [];
      await page.fake('*modal.run*', (r) => {
        const path = new URL(r.url).pathname;
        sent.push(r.method + ' ' + path);
        if (r.method === 'POST' && path === '/jobs') return { status: 202, body: { job: 'job-again', expires_in: 2700 } };
        if (/\/jobs\/job-again\/\w+$/.test(path)) return { status: 200, body: {} };
        if (path === '/jobs/job-again') return { status: 200, body: { stage: 'done', progress: 1, ready_s: 200, seconds: 200, first30_ready: true, ready: ['voice', 'music'], expires_in: 1000 } };
        return { status: 404, body: { error: 'no' } };
      });
      await putSongs([{ id: 'again-a', title: 'Again', created: Date.now(), state: 'ready', full: true }]);
      await go('/sing/learn', `!!document.querySelector('[data-song="again-a"]')`);
      await option('again', 'again-a');
      const opened = await page.waitFor(`location.hash.includes('again-a')`, 3000);
      let back = null;
      for (let i = 0; i < 40 && !(back?.state === 'ready' && back?.full && sent.includes('POST /jobs')); i++) { await sleep(300); back = await getSong('again-a'); }
      await page.fake(null);
      check('options-split-again', opened && sent.includes('POST /jobs') && back?.state === 'ready' && back.full,
        `opened the song ${opened}; the separator was asked ${JSON.stringify(sent.slice(0, 3))}; the song now ${JSON.stringify(back && { state: back.state, full: back.full })}`);
    } catch (e) {
      check('options-split-again', false, e.message.slice(0, 240));
    }
  }
  if (want('add-clean-name')) {
    const dir = mkdtempSync(join(tmpdir(), 'rp-songname-'));
    const f = join(dir, 'YTDown.com YouTube Media Jolene 009 128k (1).mp3');
    writeFileSync(f, Buffer.alloc(64));
    await go('/sing/learn', `!!document.querySelector('#pick-song')`);
    await page.setFiles('#pick-song', [f]);
    await page.waitFor(`!!document.querySelector('#song-title')`, 5000);
    const offered = await page.eval(`document.querySelector('#song-title')?.value`);
    check('add-clean-name', offered === 'Jolene', `the name offered: "${offered}"`);
  }

  if (want('add-robert-name')) {
    /* Build 20 (Robert, 18 Dec): his own file's name lost "Daily" and "VOCAL"; every word kept now, dashes as spaces,
       in a box he can change before saving */
    const dir = mkdtempSync(join(tmpdir(), 'rp-songname-'));
    const f = join(dir, 'YTDown.com_YouTube_Media_1XHXezdnL0A_10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles_008_128k.m4a');
    writeFileSync(f, Buffer.alloc(64));
    await go('/sing/learn', `!!document.querySelector('#pick-song')`);
    await page.setFiles('#pick-song', [f]);
    await page.waitFor(`!!document.querySelector('#song-title')`, 5000);
    const offered = await page.eval(`document.querySelector('#song-title')?.value`);
    const box = await page.eval(`(() => { const el = document.querySelector('#song-title'); return { input: el.tagName === 'INPUT', readOnly: el.readOnly, disabled: el.disabled }; })()`);
    await page.eval(`(() => { const el = document.querySelector('#song-title'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'Daily vocal workout'); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(200);
    const changed = await page.eval(`document.querySelector('#song-title')?.value`);
    check('add-robert-name', offered === '10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles' && box.input && !box.readOnly && !box.disabled && changed === 'Daily vocal workout',
      `offered "${offered}"; the box ${JSON.stringify(box)}; changed to "${changed}"`);
  }
  if (want('too-long-recheck')) {
    await putSongs([{ id: 'b22-long', title: 'Workout', created: Date.now(), state: 'problem', problem: 'too-long', seconds: 616 },
      { id: 'b22-over', title: 'Too long now', created: Date.now() - 1, state: 'problem', problem: 'too-long', seconds: 960 }]);
    await go('/sing/learn/song/b22-long', `!!document.querySelector('h1')`);
    const freed = await page.waitFor(`[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === ${JSON.stringify(copy.song.splitNow)})`, 6000);
    const said = await page.eval(`document.body.innerText.includes(${JSON.stringify(copy.song.tooLong)})`);
    const kept = await getSong('b22-long');
    await go('/sing/learn/song/b22-over', `!!document.querySelector('h1')`);
    await sleep(1500);
    const over = await page.eval(`document.body.innerText.includes(${JSON.stringify(copy.song.tooLong)})`);
    const overSong = await getSong('b22-over');
    check('too-long-recheck', freed && !said && kept?.state === 'new' && kept?.problem === null && over && overSong?.problem === 'too-long',
      `10:16: Split this song ${freed}, still says too long ${said}, stored ${JSON.stringify(kept && { state: kept.state, problem: kept.problem })}; 16:00 still too long ${over} (${overSong?.problem})`);
  }
  if (want('reclean-names')) {
    const raw = 'YTDown.com_YouTube_Media_1XHXezdnL0A_10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles_008_128k.m4a';
    await putSongs([{ id: 'b22-name', title: '10-Minute- -WORKOUT-Vocal-Exercise-subtitles', fileName: raw, created: Date.now(), state: 'ready', full: true },
      { id: 'b22-typed', title: 'My own name', fileName: raw, created: Date.now() - 1, state: 'ready', full: true }]);
    await go('/sing/learn', `!!document.querySelector('[data-song="b22-name"]')`);
    await page.waitFor(`document.querySelector('[data-song="b22-name"] strong')?.textContent === '10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles'`, 5000);
    const a = await getSong('b22-name');
    const b = await getSong('b22-typed');
    const shown = await page.eval(`document.querySelector('[data-song="b22-name"] strong')?.textContent`);
    check('reclean-names', a?.title === '10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles' && shown === a?.title && b?.title === 'My own name',
      `cleaned "${a?.title}", shown "${shown}"; typed kept "${b?.title}"`);
  }
  if (want('list-two-lines')) {
    /* a long name shows at most 2 lines on the list, then "…" */
    await putSongs([{ id: 'list-long', title: 'A very long song name that goes on and on and on, past any phone, with more words still to come after that', created: Date.now(), state: 'ready', full: true }]);
    await go('/sing/learn', `!!document.querySelector('[data-song="list-long"] strong')`);
    const m = await page.eval(`(() => { const el = document.querySelector('[data-song="list-long"] strong'); const cs = getComputedStyle(el);
      const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2; const r = el.getBoundingClientRect();
      return { lines: Math.round(r.height / line), clamp: cs.webkitLineClamp, cut: el.scrollHeight > el.clientHeight + 1, overflow: cs.overflow, full: el.textContent.length }; })()`);
    check('list-two-lines', m.lines === 2 && m.clamp === '2' && m.cut, JSON.stringify(m));
  }
  if (want('library-add')) {
    /* Build 15: Library's + adds a song too: the same picker, the same next step */
    const dir = mkdtempSync(join(tmpdir(), 'rp-libadd-'));
    const f = join(dir, 'YTDown.com YouTube Media Jolene 009 128k (1).mp3');
    writeFileSync(f, Buffer.alloc(64));
    await go('/library', `!!document.querySelector('#library-add')`);
    const label = await page.eval(`document.querySelector('#library-add').getAttribute('aria-label')`);
    await page.setFiles('#library-pick-song', [f]);
    const there = await page.waitFor(`location.hash === '#/sing/learn/add' && !!document.querySelector('#song-title')`, 5000);
    const offered = await page.eval(`document.querySelector('#song-title')?.value`);
    check('library-add', label === copy.library.addSong && there && offered === 'Jolene', `Library's + ("${label}"): a picked file opens Add a song ${there} with the name offered: "${offered}"`);
  }

  /* ---- Part 5: a take that belongs to someone else on this phone ---- */
  if (want('takes-own')) {
    const putTakes = (takes) => page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      const line = { t: new Float32Array(0), m: new Float32Array(0) };
      await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
        for (const x of ${JSON.stringify(takes)}) t.objectStore('takes').put({ songId: 'free', songTitle: x.id, created: Date.now(), audio: new Blob([new Uint8Array(64)], { type: 'audio/wav' }),
          seconds: 1, songAt: 0, line, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true, ...x });
        t.oncomplete = ok; });
      db.close();
    })()`);
    const getTake = (id) => page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      const s = await new Promise((ok) => { const r = db.transaction('takes').objectStore('takes').get(${JSON.stringify(id)}); r.onsuccess = () => ok(r.result ?? null); });
      db.close(); return s ? { path: s.path ?? null, progress: s.progress ?? null } : null; })()`);
    const delTakes = (ids) => page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); for (const id of ${JSON.stringify(ids)}) t.objectStore('takes').delete(id); t.oncomplete = ok; });
      db.close(); })()`);
    const meNow = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : null; })()`);
    /* take-old: this account's own, sent before the owner mark was kept (its recording is under this account's id) */
    await putTakes([{ id: 'take-other', owner: '00000000-0000-4000-8000-000000000000' }, { id: 'take-old', path: meNow + '/take-old.wav', kept: true }]);
    await go('/library/takes/free', `!!document.querySelector('main h1')`);
    await page.waitFor(`!!document.querySelector('[data-take="take-old"]')`, 5000);
    const shown = await page.eval(`[...document.querySelectorAll('[data-take]')].map((x) => x.dataset.take)`);
    /* nothing is really put online: the takes store and table are answered here, everything else goes through */
    const ups = [];
    await page.fake('*supabase.co*', (r) => {
      if (r.url.includes('/storage/v1/object/') && r.url.includes('takes')) { ups.push(r.method + ' ' + r.url); return { status: 200, body: { Key: 'x' } }; }
      if (r.url.includes('/rest/v1/takes') && r.method !== 'GET') { ups.push(r.method + ' ' + r.url); return { status: 201, body: [] }; }
      return { pass: true };
    });
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await sleep(4000);
    await page.fake(null);
    const other = await getTake('take-other');
    await delTakes(['take-other', 'take-old']);
    check('takes-own', shown.includes('take-old') && !shown.includes('take-other') && other && !other.path && other.progress == null && !ups.some((u) => u.includes('take-other')),
      `listed ${shown.join(', ')}; the other account's take after a sync: ${JSON.stringify(other)}; put online: ${ups.length}`);
  }

  if (want('take-delete-later')) {
    const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : null; })()`);
    const path = me + '/deleted-offline.wav';
    await page.eval(`localStorage.setItem('rp.takes.removed', JSON.stringify([${JSON.stringify(path)}]))`);
    const asked = [];
    await page.fake('*supabase.co*', (r) => {
      /* the account has the row until it is deleted, as the real one does */
      if (r.url.includes('/rest/v1/takes') && r.method === 'GET') return { status: 200, body: asked.includes('row') ? [] : [{ id: 'x1', audio_path: path, coach_id: null, title: 'Deleted offline', duration: 1,
        notes: { app: 'free', songId: 'free', songTitle: 'Deleted offline', songAt: 0, created: Date.now() - 1e6, rightPct: null, anyOctave: false, t: [], m: [] } }] };
      if (r.url.includes('/rest/v1/takes') && r.method === 'DELETE') { asked.push('row'); return { status: 204, body: null }; }
      if (r.url.includes('/storage/v1/object/takes') && r.method === 'DELETE') { asked.push('file'); return { status: 200, body: [] }; }
      return { pass: true };
    });
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    /* the sync runs now, or at its next turn (every 20 seconds) */
    await page.waitFor(`localStorage.getItem('rp.takes.removed') === '[]'`, 30000);
    await sleep(1500);
    await page.fake(null);
    const back = await page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      const all = await new Promise((ok) => { const r = db.transaction('takes').objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); });
      db.close(); return all.some((t) => t.path === ${JSON.stringify(path)}); })()`);
    const left = await page.eval(`localStorage.getItem('rp.takes.removed')`);
    check('take-delete-later', !back && asked.includes('row') && asked.includes('file') && left === '[]', `came back ${back}; removed online: ${asked.join(', ')}; still to remove ${left}`);
  }

  if (want('setup-own')) {
    /* the last person's answers, kept on the phone the way the app kept them before (one key for everyone) */
    await page.eval(`localStorage.setItem('rp.setup', JSON.stringify({ where: 'PLANTED by the last person', goals: ['air'] }))`);
    await go('/profile/setup', `!!document.querySelector('main h1')`);
    await sleep(2000);
    const shown = await page.eval(`document.body.innerText.includes('PLANTED by the last person') || [...document.querySelectorAll('input, textarea')].some((x) => x.value.includes('PLANTED'))`);
    const mine = await page.eval(`Object.keys(localStorage).filter((k) => k.startsWith('rp.setup.')).map((k) => localStorage.getItem(k)).join(' ')`);
    await page.eval(`localStorage.removeItem('rp.setup')`);
    check('setup-own', !shown && !mine.includes('PLANTED'), `the last person's answers shown ${shown}; in this account's copy ${mine.includes('PLANTED')}`);
  }

  /* ---- a split that stopped partway (the separator's answers given here) ---- */
  await clearSongs();
  const seen = [];
  const gone = new Set(['job-gone']);
  await page.fake('*modal.run*', (r) => {
    const path = new URL(r.url).pathname;
    seen.push(r.method + ' ' + path);
    if (r.method === 'POST' && path === '/jobs') return { status: 202, body: { job: 'job-new', expires_in: 2700 } };
    const m = /^\/jobs\/([^/]+)(\/(\w+))?$/.exec(path);
    if (!m) return { status: 404, body: { error: 'no' } };
    if (gone.has(m[1])) return { status: 404, body: { error: 'no such job' } };
    if (m[1] === 'job-busy') return { status: 503, body: { error: 'busy' } };
    if (m[3]) return { status: 200, body: {} };
    return { status: 200, body: { stage: 'done', progress: 1, ready_s: 200, seconds: 200, first30_ready: true, ready: ['voice', 'music'], expires_in: 1000 } };
  });
  const at = Date.now() - 60e3;
  await putSongs([{ id: 'half-on', title: 'Half song', created: at, state: 'first30', half: true, job: { id: 'job-on', at } },
    { id: 'half-gone', title: 'Half song, job gone', created: at - 1, state: 'first30', half: true, job: { id: 'job-gone', at } }]);
  /* the app opened again (a fresh load is a reopen: the split code is new) */
  await go('/sing', `!!document.querySelector('main h1')`);
  const done = await page.waitFor(`(async () => true)()`, 100) && (await (async () => {
    for (let i = 0; i < 40; i++) {
      const a = await getSong('half-on'), b = await getSong('half-gone');
      if (a?.state === 'ready' && b?.state === 'ready') return true;
      await sleep(500);
    }
    return false;
  })());
  const a = await getSong('half-on'), b = await getSong('half-gone');
  const uploads = seen.filter((x) => x === 'POST /jobs').length;
  if (want('resume-first30')) check('resume-first30', a?.state === 'ready' && a.full && seen.includes('GET /jobs/job-on') && seen.includes('GET /jobs/job-on/voice'),
    `carried on by itself: ${JSON.stringify(a)}`);
  if (want('resume-gone')) check('resume-gone', done && b?.state === 'ready' && b.full && uploads === 1 && seen.includes('GET /jobs/job-gone') && seen.includes('GET /jobs/job-new'),
    `the job was gone: ${JSON.stringify(b)}; uploads ${uploads}; asked ${[...new Set(seen)].join(', ')}`);
  if (want('finish-shown')) {
    await putSongs([{ id: 'half-busy', title: 'Half song, busy', created: at - 2, state: 'first30', half: true, job: { id: 'job-busy', at: Date.now() } }]);
    await go('/sing/learn/song/half-busy', `!!document.querySelector('main h1')`);
    await page.waitFor(`!!document.querySelector('#line-finish') || !!document.querySelector('#line-try-again')`, 15000);
    const way = await page.eval(`document.querySelector('#line-finish')?.id ?? document.querySelector('#line-try-again')?.id ?? null`);
    check('finish-shown', !!way, `the song's screen offers: ${way}`);
  }
  if (want('split-stop')) {
    const asked = [];
    let deleteAnswers = false;                         /* no signal for the first stop */
    await page.fake('*modal.run*', (r) => {
      const path = new URL(r.url).pathname;
      asked.push(r.method + ' ' + path);
      if (r.method === 'POST' && path === '/jobs') return { status: 202, body: { job: 'job-again', expires_in: 2700 } };
      if (r.method === 'DELETE') return deleteAnswers ? { status: 200, body: { cancelled: true } } : { status: 503, body: { error: 'busy' } };
      if (path === '/jobs/job-stop') return { status: 200, body: { stage: 'separating', progress: 0.3, ready_s: 40, seconds: 200, first30_ready: false, ready: [], expires_in: 2000 } };
      if (/^\/jobs\/job-again\/\w+$/.test(path)) return { status: 200, body: {} };
      if (path === '/jobs/job-again') return { status: 200, body: { stage: 'done', progress: 1, ready_s: 200, seconds: 200, first30_ready: true, ready: ['voice', 'music'], expires_in: 1000 } };
      return { status: 404, body: { error: 'no such job' } };
    });
    await putSongs([{ id: 'stop-me', title: 'Song to stop', created: Date.now() - 5, state: 'splitting', job: { id: 'job-stop', at: Date.now() } }]);
    await go('/sing/learn/song/stop-me', `!!document.querySelector('main h1')`);
    const shown = await page.waitFor(`!!document.querySelector('#line-stop')`, 15000);
    await page.eval(`(() => { const b = document.querySelector('#line-stop'); b.click(); b.click(); })()`);
    const said = await page.waitFor(`document.querySelector('#song-line')?.textContent.includes(${JSON.stringify(copy.song.stopped)}) && !!document.querySelector('#line-split')`, 8000);
    await sleep(1500);
    const afterStop = await getSong('stop-me');
    /* the app opened again, now with signal: the separator is told, and the split is not carried on */
    deleteAnswers = true;
    asked.length = 0;
    await go('/sing', `!!document.querySelector('main h1')`);
    await sleep(4000);
    const afterReopen = await getSong('stop-me');
    const pollsAfter = asked.filter((x) => x === 'GET /jobs/job-stop').length;
    const deletes = asked.filter((x) => x === 'DELETE /jobs/job-stop').length;
    /* split again when the singer chooses */
    await go('/sing/learn/song/stop-me', `!!document.querySelector('#line-split')`);
    await page.tap('#line-split');
    let again = null;
    for (let i = 0; i < 30; i++) {
      again = await getSong('stop-me');
      if (again?.state === 'ready') break;
      await sleep(500);
    }
    check('split-stop', shown && said && afterStop?.state === 'problem' && afterStop.problem === 'stopped' && afterStop.stoppedJob === 'job-stop'
      && afterReopen?.state === 'problem' && afterReopen.stoppedJob === null && deletes === 1 && pollsAfter === 0
      && again?.state === 'ready' && again.full && asked.filter((x) => x === 'POST /jobs').length === 1,
      `Stop shown ${shown}; said stopped ${said}; after the stop (no signal) ${JSON.stringify(afterStop)}; reopened: told ${deletes}, carried on ${pollsAfter}, `
      + `${JSON.stringify(afterReopen)}; split again: ${JSON.stringify(again)}`);
  }
  await page.fake(null);
  if (want('change-password')) {
    const sent = [];
    /* answered with the signed-in account as it is, so the session stays this account for the checks after */
    const realUser = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return JSON.parse(localStorage.getItem(k)).user; })()`);
    await page.fake('*auth/v1/user*', (r) => {
      if (r.method === 'PUT') { sent.push(r.body); return { status: 200, body: realUser }; }
      return { pass: true };
    });
    await go('/profile/account', `!!document.querySelector('#new-pass')`);
    await fill('#new-pass', 'short');
    await page.tap('#save-pass');
    await page.waitFor(`!!document.querySelector('#pass-said')`, 3000);
    const short = await page.eval(`document.querySelector('#pass-said')?.textContent`);
    await fill('#new-pass', 'a-new-pass-123');
    await page.tap('#save-pass');
    await page.waitFor(`document.querySelector('#pass-said')?.textContent === ${JSON.stringify(copy.account.passChanged)}`, 5000);
    const said = await page.eval(`document.querySelector('#pass-said')?.textContent`);
    await page.fake(null);
    check('change-password', short === copy.account.badPassword && sent.length === 1 && sent[0]?.password === 'a-new-pass-123' && said === copy.account.passChanged,
      `too short: "${short}"; sent ${sent.length} (${sent[0]?.password ? 'with the new password' : 'none'}); then "${said}"`);
  }
  if (want('change-names')) {
    const val = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.value ?? null`);
    const said = () => page.eval(`document.querySelector('#names-said')?.textContent ?? null`);
    const profileName = () => page.eval(`(async () => {
      const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); const s = JSON.parse(localStorage.getItem(k));
      const r = await fetch(${JSON.stringify(SUPABASE_URL)} + '/rest/v1/profiles?select=display_name&id=eq.' + s.user.id,
        { headers: { apikey: ${JSON.stringify(SUPABASE_KEY)}, authorization: 'Bearer ' + s.access_token } });
      return (await r.json())[0]?.display_name ?? null; })()`);
    await go('/profile/account', `!!document.querySelector('#edit-name')`);
    await page.waitFor(`!!document.querySelector('#edit-username')?.value`, 5000);
    const was = { name: await val('#edit-name'), username: await val('#edit-username') };
    /* a bad username: refused here, nothing sent */
    const sent = [];
    await page.fake('*auth/v1/user*', (r) => { if (r.method === 'PUT') sent.push(r.body); return { pass: true }; });
    await fill('#edit-username', 'ab');
    await page.tap('#save-names');
    const bad = await page.waitFor(`!!document.querySelector('#bad-edit-username')`, 3000);
    const sentBad = sent.length;
    /* the account doesn't answer: it says so, and what was typed stays */
    await page.fake('*auth/v1/user*', (r) => (r.method === 'PUT' ? { status: 503, body: { message: 'unavailable' } } : { pass: true }));
    await fill('#edit-name', 'RP Test Renamed');
    await fill('#edit-username', 'rp_test_renamed');
    await page.tap('#save-names');
    await page.waitFor(`!!document.querySelector('#names-said')`, 8000);
    const noSignal = { said: await said(), name: await val('#edit-name'), username: await val('#edit-username') };
    /* for real, two quick taps: saved once */
    const puts = [];
    await page.fake('*auth/v1/user*', (r) => { if (r.method === 'PUT') puts.push(r.body); return { pass: true }; });
    await page.eval(`(() => { const b = document.querySelector('#save-names'); b.click(); b.click(); })()`);
    await page.waitFor(`document.querySelector('#names-said')?.textContent === ${JSON.stringify(copy.account.namesSaved)}`, 10000);
    const saved = await said();
    await page.fake(null);
    const onProfile = await profileName();
    /* after a reload: from the account */
    await go('/profile/account', `!!document.querySelector('#edit-name')`);
    await page.waitFor(`document.querySelector('#edit-username')?.value === 'rp_test_renamed'`, 8000);
    const after = { name: await val('#edit-name'), username: await val('#edit-username') };
    /* the test account's own name back (it had no username before 11 Dec, and an empty one can't be saved: rp_test) */
    await fill('#edit-name', 'Repertoire Test');
    await fill('#edit-username', 'rp_test');
    await page.tap('#save-names');
    const back = await page.waitFor(`document.querySelector('#names-said')?.textContent === ${JSON.stringify(copy.account.namesSaved)}`, 10000);
    check('change-names', bad && sentBad === 0 && noSignal.said === copy.account.namesNotSaved && noSignal.name === 'RP Test Renamed' && noSignal.username === 'rp_test_renamed'
      && puts.length === 1 && saved === copy.account.namesSaved && onProfile === 'RP Test Renamed' && after.name === 'RP Test Renamed' && after.username === 'rp_test_renamed' && back,
      `bad username refused ${bad}, sent ${sentBad}; no answer: "${noSignal.said}", kept ${noSignal.name}/${noSignal.username}; two taps sent ${puts.length}, "${saved}"; `
      + `profile name "${onProfile}"; after a reload ${after.name}/${after.username}; was ${was.name}/${was.username}, put back to Repertoire Test/rp_test: ${back}`);
  }
  if (want('take-rename')) {
    /* nothing is put online: the takes store and table are answered here */
    await page.fake('*supabase.co*', (r) => {
      if (r.url.includes('/storage/v1/object/') && r.url.includes('takes')) return { status: 200, body: { Key: 'x' } };
      if (r.url.includes('/rest/v1/takes') && r.method !== 'GET') return { status: 201, body: [] };
      return { pass: true };
    });
    const meNow = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : null; })()`);
    await go('/library/takes/free', `!!document.querySelector('main h1')`);
    await page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
        t.objectStore('takes').put({ id: 'take-rename', songId: 'free', songTitle: 'Free sing 1', created: Date.now(), audio: new Blob([new Uint8Array(64)], { type: 'audio/wav' }),
          seconds: 1, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true,
          owner: ${JSON.stringify(meNow)} });
        t.oncomplete = ok; });
      db.close(); })()`);
    const row = () => page.eval(`document.querySelector('[data-take="take-rename"] .take-hear')?.textContent ?? ''`);
    const open = async () => {
      await page.waitFor(`!!document.querySelector('[data-take="take-rename"] .take-more')`, 8000);
      await page.tap('[data-take="take-rename"] .take-more');
      await page.waitFor(`!!document.querySelector('[data-take="take-rename"] .take-rename-go')`, 3000);
      await page.tap('[data-take="take-rename"] .take-rename-go');
      return page.waitFor(`!!document.querySelector('#take-name-take-rename')`, 3000);
    };
    await go('/library/takes/free', `!!document.querySelector('[data-take="take-rename"]')`);
    const boxed = await open();
    await fill('#take-name-take-rename', 'My best take');
    await page.waitFor(`!document.querySelector('#take-name-take-rename')`, 3000);
    await sleep(500);
    const renamed = await row();
    await go('/library/takes/free', `!!document.querySelector('[data-take="take-rename"]')`);
    const afterReload = await row();
    /* Escape: as it was */
    await open();
    await page.eval(`(() => { const r = document.querySelector('#take-name-take-rename'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(r, 'Not this'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); })()`);
    await sleep(500);
    const escaped = await row();
    /* empty: the first name back */
    await open();
    await fill('#take-name-take-rename', '');
    await sleep(800);
    const emptied = await row();
    await page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); t.objectStore('takes').delete('take-rename'); t.oncomplete = ok; }); db.close(); })()`);
    await page.fake(null);
    check('take-rename', boxed && renamed.includes('My best take') && afterReload.includes('My best take') && escaped.includes('My best take') && !escaped.includes('Not this')
      && emptied.includes('Free sing 1') && !emptied.includes('My best take'),
      `renamed: "${renamed}"; after a reload: "${afterReload}"; Escape: "${escaped}"; emptied: "${emptied}"`);
  }
  /* the ownerless recordings, signed in (the signed-out half follows the sign-out below) */
  let ownerless = null;
  const seeOwnerless = async () => {
    await go('/library/takes/free', `!!document.querySelector('main h1')`);
    await sleep(1500);
    const takes = await page.eval(`[...document.querySelectorAll('[data-take]')].map((x) => x.dataset.take)`);
    await go('/library/takes/speak', `!!document.querySelector('main h1')`);
    await sleep(1500);
    const pairs = await page.eval(`[...document.querySelectorAll('[data-take]')].map((x) => x.dataset.take)`);
    return { takes, pairs };
  };
  if (want('take-rename-everywhere')) {
    /* Build 15, Part 1 (Robert, 13 Dec): a take's new name holds on every phone. A take put on the test account
       for this check (its own row, as the app writes one; removed at the end through the account's own delete) is
       renamed here; the account's row has the new name; a second browser signing in as the same account shows it;
       another account cannot rename it; renamed with no signal, the name goes up when the phone is back; an empty
       name puts the first one back. */
    const curl = (method, path, token, body) => {
      const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'prefer: return=representation',
        ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
      const i = out.lastIndexOf('\n');
      let json = null;
      try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
      return { status: Number(out.slice(i + 1)), json };
    };
    const mine = curl('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
    const theirs = curl('POST', '/auth/v1/token?grant_type=password', null, { email: OUTSIDER_EMAIL, password: password(OUTSIDER_EMAIL) }).json;
    const stamp = Date.now().toString(36);
    const TID = 'ren-' + stamp, FIRST = 'Rename test take';
    const PATH = mine.user.id + '/' + TID + '.wav', Q = '/rest/v1/takes?select=id,title&audio_path=eq.' + encodeURIComponent(PATH);
    const onAccount = () => (curl('GET', Q, mine.access_token).json ?? []).map((r) => r.title).join('|');
    const made = curl('POST', '/rest/v1/takes', mine.access_token, { student_id: mine.user.id, coach_id: null, title: FIRST, note: '', audio_path: PATH, duration: 1, kind: 'free',
      notes: { app: 'free', songId: 'free', songTitle: FIRST, songAt: 0, created: Date.now(), rightPct: null, anyOctave: false, t: [], m: [] } });
    const first = onAccount();
    const row = (pg) => pg.eval(`document.querySelector('[data-take="${TID}"] .take-hear')?.textContent ?? ''`);
    const rename = async (pg, to) => {
      await pg.waitFor(`!!document.querySelector('[data-take="${TID}"] .take-more')`, 15000);
      await pg.tap(`[data-take="${TID}"] .take-more`);
      await pg.waitFor(`!!document.querySelector('[data-take="${TID}"] .take-rename-go')`, 3000);
      await pg.tap(`[data-take="${TID}"] .take-rename-go`);
      await pg.waitFor(`!!document.querySelector('#take-name-${TID}')`, 3000);
      await pg.eval(`(() => { const r = document.querySelector('#take-name-${TID}'); r.focus();
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${JSON.stringify(to)});
        r.dispatchEvent(new Event('input', { bubbles: true })); r.blur(); })()`);
      await pg.waitFor(`!document.querySelector('#take-name-${TID}')`, 3000);
    };
    const until = async (f, ms = 30000) => { const end = Date.now() + ms; let v = f(); while (!(await v) && Date.now() < end) { await sleep(700); v = f(); } return v; };
    await go('/library/takes/free', `!!document.querySelector('[data-take="${TID}"]')`, 30000);
    /* 1. renamed on this phone: the account has it */
    const A = 'Everywhere ' + stamp;
    await rename(page, A);
    const up = await until(() => onAccount() === A);
    /* 2. a second phone, signed in as the same account, shows it */
    const env2 = await launch({ online: true });
    let seen = '', seenLater = '';
    const B = 'Later ' + stamp;
    let held = '', sentLater = false, other = { status: 0, rows: -1 }, afterOther = '';
    try {
      const p2 = env2.page;
      await p2.goto(URL_APP + '?load=b1#/profile/account');
      await p2.waitFor(`!!document.querySelector('#email')`, 15000);
      await p2.tap('#email'); await p2.type(EMAIL); await p2.tap('#password'); await p2.type(password(EMAIL)); await p2.tap('#sign-in');
      await p2.waitFor(`!!document.querySelector('#sign-out')`, 15000);
      await p2.goto(URL_APP + '?load=b2#/library/takes/free');
      await until(async () => (await row(p2)).includes(A), 30000);
      seen = await row(p2);
      /* 3. another account cannot rename it */
      const r = curl('PATCH', '/rest/v1/takes?audio_path=eq.' + encodeURIComponent(PATH), theirs.access_token, { title: 'Not yours' });
      other = { status: r.status, rows: Array.isArray(r.json) ? r.json.length : -1 };
      afterOther = onAccount();
      /* 4. renamed with no signal: kept on the phone, sent when it is back */
      await page.cutOff('*supabase.co/rest/v1/takes*');
      await rename(page, B);
      await sleep(2500);
      held = onAccount();
      await page.cutOff(null);
      await page.eval(`window.dispatchEvent(new Event('online'))`);
      sentLater = await until(() => onAccount() === B, 40000);
      /* the second phone, already holding the take, takes the new name when it next looks */
      await p2.goto(URL_APP + '?load=b3#/library/takes/free');
      await until(async () => (await row(p2)).includes(B), 40000);
      seenLater = await row(p2);
    } finally {
      await env2.close();
    }
    /* 5. an empty name puts the first one back, on the account too */
    await go('/library/takes/free', `!!document.querySelector('[data-take="${TID}"]')`, 30000);
    await rename(page, '');
    const back = await until(() => onAccount() === first);
    /* the check's own take, removed: its row on the account (the account's own delete), and its copy on this phone */
    curl('DELETE', '/rest/v1/takes?audio_path=eq.' + encodeURIComponent(PATH), mine.access_token);
    const left = onAccount();
    await page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); t.objectStore('takes').delete(${JSON.stringify(TID)}); t.oncomplete = ok; }); db.close(); })()`);
    check('take-rename-everywhere', made.status === 201 && first === FIRST && left === '' && !!up && seen.includes(A) && other.rows === 0 && afterOther === A && held === A && !!sentLater && seenLater.includes(B) && !!back,
      `a take put on the account for this (status ${made.status}), named "${first}", and removed afterwards (left: "${left}"); renamed here, on the account ${!!up}; a second phone shows "${seen}"; another account's try changed ${other.rows} rows (status ${other.status}), the name still "${afterOther}"; `
      + `renamed with no signal, the account still had "${held}", and got it once back: ${!!sentLater}; the second phone then shows "${seenLater}"; emptied, the account has the first name back: ${!!back}`);
  }
  if (want('ownerless-hidden')) {
    const meNow = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : null; })()`);
    /* a pair kept before the owner mark, in the first store: on a fresh phone (a second browser, never opened the app),
       then the app opens there and carries it over, with no owner; signed out there, it shows */
    const env2 = await launch({ online: false });
    let carried = null, freshList = [];
    try {
      /* made as the page loads, before the app's own code runs (the app's first open waits for it) */
      await env2.page.addInitScript(`(() => {
        if (localStorage.getItem('rp.test.oldpair')) return;
        localStorage.setItem('rp.test.oldpair', '1');
        const q = indexedDB.open('repertoire-speak', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('pairs', { keyPath: 'songId' });
        q.onsuccess = () => { const db = q.result; const said = { rate: 8000, samples: new Int16Array(800), seconds: 0.1, made: Date.now() - 86400000 };
          const t = db.transaction('pairs', 'readwrite'); t.objectStore('pairs').put({ songId: 'song-old-pair', start: 0, end: 2, spoken: said, sung: said });
          t.oncomplete = () => db.close(); };
      })()`);
      await env2.page.goto(URL_APP + '?load=fresh#/library/takes/speak');
      await env2.page.waitFor(`!!document.querySelector('main h1')`, 15000);
      await env2.page.waitFor(`!!document.querySelector('[data-take]')`, 5000);
      freshList = await env2.page.eval(`[...document.querySelectorAll('[data-take]')].map((x) => x.dataset.take)`);
      carried = await env2.page.eval(`(async () => {
        const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-speak'); q.onsuccess = () => ok(q.result); q.onerror = no; });
        const p = await new Promise((ok) => { const q = db.transaction('pairs2').objectStore('pairs2').get('|song-old-pair'); q.onsuccess = () => ok(q.result ?? null); });
        db.close(); return p ? { owner: p.owner ?? null, spoken: !!p.spoken, sung: !!p.sung, listed: true } : null; })()`);
      if (carried) carried.listed = freshList.includes('pair:song-old-pair');
    } finally {
      await env2.close();
    }
    /* on this phone, signed in: a pair with no owner (as carried over), this account's own pair, and a take with no owner */
    await go('/library/takes/speak', `!!document.querySelector('main h1')`);
    await sleep(1000);
    await page.eval(`(async () => {
      const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-speak'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      const said = { rate: 8000, samples: new Int16Array(800), seconds: 0.1, made: Date.now() };
      await new Promise((ok) => { const t = db.transaction('pairs2', 'readwrite');
        t.objectStore('pairs2').put({ key: '|song-old-pair', songId: 'song-old-pair', start: 0, end: 2, spoken: said, sung: said });
        t.objectStore('pairs2').put({ key: ${JSON.stringify(meNow)} + '|song-my-pair', owner: ${JSON.stringify(meNow)}, songId: 'song-my-pair', start: 0, end: 2, spoken: said, sung: said });
        t.oncomplete = ok; });
      db.close();
      const app = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = app.transaction('takes', 'readwrite');
        t.objectStore('takes').put({ id: 'take-none', songId: 'free', songTitle: 'take-none', created: Date.now(), audio: new Blob([new Uint8Array(64)], { type: 'audio/wav' }),
          seconds: 1, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true });
        t.oncomplete = ok; });
      app.close();
    })()`);
    /* the take with no owner is never put up: the takes store and table are answered here */
    const ups = [];
    await page.fake('*supabase.co*', (r) => {
      if (r.url.includes('/storage/v1/object/') && r.url.includes('takes')) { ups.push(r.method + ' ' + r.url); return { status: 200, body: { Key: 'x' } }; }
      if (r.url.includes('/rest/v1/takes') && r.method !== 'GET') { ups.push(r.method + ' ' + r.url); return { status: 201, body: [] }; }
      return { pass: true };
    });
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await sleep(4000);
    await page.fake(null);
    const signedIn = await seeOwnerless();
    ownerless = { carried, signedIn, ups: ups.filter((u) => u.includes('take-none')).length };
  }
  /* last, as it signs out */
  if (want('signout-reminders')) {
    await page.addInitScript(`(() => { const sub = { endpoint: 'https://push.example/stand-in', unsubscribe: async () => { localStorage.setItem('rp.test.unsub', '1'); return true; } };
      try { Object.defineProperty(navigator.serviceWorker, 'getRegistration', { value: async () => ({ pushManager: { getSubscription: async () => sub } }) }); } catch {} })()`);
    const asked = [];
    await page.fake('*supabase.co*', (r) => {
      if (r.url.includes('/rest/v1/push_subs')) { asked.push(r.method); return { status: 204, body: null }; }
      return { pass: true };
    });
    await go('/profile/account', `!!document.querySelector('#sign-out')`);
    await page.eval(`localStorage.removeItem('rp.test.unsub')`);
    await page.tap('#sign-out');
    const out = await page.waitFor(`!!document.querySelector('#email')`, 8000);
    await page.fake(null);
    const unsub = await page.eval(`localStorage.getItem('rp.test.unsub')`);
    check('signout-reminders', out && unsub === '1' && asked.includes('PATCH'), `signed out ${out}; this phone's reminders off ${unsub === '1'}; the account told ${asked.join(', ')}`);
  }
  if (want('ownerless-hidden') && ownerless) {
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await page.eval(`!!document.querySelector('#sign-out')`)) {
      await page.tap('#sign-out');
      await page.waitFor(`!!document.querySelector('#email')`, 8000);
    }
    const out = await page.eval(`!!document.querySelector('#email')`);
    const signedOut = await seeOwnerless();
    const { carried, signedIn, ups } = ownerless;
    check('ownerless-hidden', !!carried && carried.owner === null && carried.spoken && carried.sung && carried.listed
      && !signedIn.takes.includes('take-none') && signedIn.pairs.includes('pair:song-my-pair') && !signedIn.pairs.includes('pair:song-old-pair') && ups === 0
      && out && signedOut.takes.includes('take-none') && signedOut.pairs.includes('pair:song-old-pair') && !signedOut.pairs.includes('pair:song-my-pair'),
      `carried over: ${JSON.stringify(carried)}; signed in: takes ${signedIn.takes.join(', ') || 'none'}, pairs ${signedIn.pairs.join(', ') || 'none'}; put online ${ups}; `
      + `signed out ${out}: takes ${signedOut.takes.join(', ') || 'none'}, pairs ${signedOut.pairs.join(', ') || 'none'}`);
  }
  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  /* a check that never ran is a failed check, never a silent pass */
  const ALL = ['list-rename', 'list-reorder', 'list-remove-undo', 'list-remove-gone', 'add-clean-name', 'add-robert-name', 'list-two-lines', 'library-add', 'resume-first30', 'resume-gone', 'split-stop', 'finish-shown', 'takes-own', 'take-delete-later', 'setup-own', 'change-password', 'change-names', 'take-rename', 'take-rename-everywhere', 'ownerless-hidden', 'signout-reminders', 'no-page-errors'];
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
  check('setup', false, e.message);
} finally {
  await page.fake(null).catch(() => null);
  await clearSongs().catch(() => null);
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
