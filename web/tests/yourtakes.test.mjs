/* Robert, 2 Dec: Library gets a "Your takes" folder. One folder per kind of
   take kept (Free sing, Learn a song, Exercises; Speak it, then sing it,
   kept on the phone only; Practise a line keeps no recordings, so none),
   each kind's takes inside by name or song, date and length; tap to hear,
   Delete in each take's menu, asked first; a take's other choices offered
   there too (Sing over; Next to your Before, Make this my Before, Send to a
   coach). The takes stay where they are: Library is a second way in, not a
   move. Who can read or write anything is unchanged.

   Real voices only: the song is the separator's real output for one song
   (RP_SPLIT); every take and recording is cut from that singer's voice.
   The phone is signed in as the test singer (rp-test); a take kept goes to
   that account as it would for Robert, and every take of the test singer is
   removed at the end. Prints one line per check; exits 1 if any fails.
   ONLY=name,name runs some. */
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, password } from './test-account.mjs';
import { clearTestTakes } from './clear-test-takes.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice', 'music', 'voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice.mp3 and so on), kept outside the repo');
  process.exit(1);
}

const ALL = ['lib-door', 'lib-folders', 'lib-kinds', 'lib-still-there', 'lib-hear', 'lib-choices', 'lib-sing-over', 'lib-compare', 'lib-make-before',
  'lib-send', 'lib-delete', 'lib-delete-pair', 'lib-empty', 'lib-private', 'lib-send-any', 'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

function rest(method, path, token, body) {
  const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY),
    '-H', 'content-type: application/json', '-w', '\n%{http_code}'];
  if (body) args.push('--data', JSON.stringify(body));
  const out = execFileSync('curl', args, { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
  return { status: Number(out.slice(i + 1)), json };
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true });
const { page } = env;
await page.addInitScript(PROBE);
const S = (expr) => `window.__probe.${expr}`;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  return page.waitFor(ready, ms);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const rows = () => page.eval(`[...document.querySelectorAll('.library-takes .take-row')].map((r) => ({ id: r.dataset.take, text: r.querySelector('.take-hear').textContent,
  before: r.dataset.before === 'true', h: r.querySelector('.take-hear').getBoundingClientRect().height }))`);
const menuOf = async (id) => {
  await page.tap(`.take-row[data-take="${id}"] .take-more`);
  const m = await page.eval(`[...document.querySelectorAll('.take-row[data-take="${id}"] .take-menu button')].map((b) => b.textContent)`);
  return m;
};
const idb = (dbName, store, body) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open(${JSON.stringify(dbName)}); q.onsuccess = () => ok(q.result); q.onerror = no; });
  if (!db.objectStoreNames.contains(${JSON.stringify(store)})) { db.close(); return (${body})([]); }
  const all = await new Promise((ok) => { const q = db.transaction(${JSON.stringify(store)}).objectStore(${JSON.stringify(store)}).getAll(); q.onsuccess = () => ok(q.result); });
  db.close();
  return (${body})(all);
})()`);
const when = (ms) => page.eval(`new Date(${ms}).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })`);

/* the test phone's songs and takes */
const SONG = 'yt-test-song', TITLE = 'Your takes test song', EX = 'siren';
const HOUR = 3600e3, T0 = Date.now();
const SEED = {
  /* a song's two takes: the first kept (its Before), and a later one */
  songA: { id: 'yt-song-a', created: T0 - 3 * HOUR, songAt: 20, seconds: 6, rightPct: 64 },
  songB: { id: 'yt-song-b', created: T0 - 2 * HOUR, songAt: 22, seconds: 5, rightPct: 78 },
  free: { id: 'yt-free', created: T0 - 1 * HOUR, songAt: 0, seconds: 6, name: 'Your takes free take' },
  ex: { id: 'yt-ex', created: T0 - 4 * HOUR, songAt: 0, seconds: 5 },
  pair: { spoken: { secs: 4, made: T0 - 5 * HOUR }, sung: { secs: 4, made: T0 - 5 * HOUR + 60e3 }, start: 20, end: 24 },
};

async function seed() {
  /* the test singer's own takes and pair (Build 14: one with no owner is hidden while anyone is signed in) */
  const ME = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json?.user?.id;
  if (!ME) throw new Error('could not sign in to seed');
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
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    /* the singer's own voice, cut into short recordings */
    const ctx = new OfflineAudioContext(1, 48000 * 40, 48000);
    const buf = await ctx.decodeAudioData(await P.voice30.arrayBuffer());
    const cut = (from, secs) => buf.getChannelData(0).slice(Math.round(48000 * from), Math.round(48000 * (from + secs)));
    const wavOf = (x) => { const n = x.length, dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] || 0)) * 32767, true);
      return new Blob([dv.buffer], { type: 'audio/wav' }); };
    const line = (from, secs) => ({ t: Float32Array.from({ length: secs * 20 }, (_, i) => from + i * 0.05), m: Float32Array.from({ length: secs * 20 }, () => 60) });
    const D = ${JSON.stringify(SEED)};
    const take = (x, more) => ({ id: x.id, created: x.created, audio: wavOf(cut(8, x.seconds)), seconds: x.seconds, songAt: x.songAt,
      line: line(x.songAt, x.seconds), anyOctave: false, rightPct: x.rightPct ?? null, sendTo: [], sent: [], owner: ${JSON.stringify(ME)}, ...more });
    const song = { id: ${JSON.stringify(SONG)}, title: ${JSON.stringify(TITLE)}, created: Date.now(), fileName: 'test.mp3', file: P.voice, seconds: secs,
      state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 };
    await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite');
      t.objectStore('songs').put(song);
      t.objectStore('takes').put(take(D.songA, { songId: song.id, songTitle: song.title }));
      t.objectStore('takes').put(take(D.songB, { songId: song.id, songTitle: song.title }));
      t.objectStore('takes').put(take(D.free, { songId: 'free', songTitle: D.free.name, free: true }));
      t.objectStore('takes').put(take(D.ex, { songId: 'ex:${EX}', songTitle: ${JSON.stringify(copy.ex[EX].name)},
        exercise: { id: '${EX}', notes: [[55, 0.5, 1.2], [59, 2, 1.2], [62, 3.5, 1.2]] } }));
      t.oncomplete = ok; });
    db.close();
    /* Speak it, then sing it: the pair for the song, on this phone only */
    const said = (from, secs, made) => { const x = cut(from, secs); const s = new Int16Array(x.length); for (let i = 0; i < x.length; i++) s[i] = Math.max(-1, Math.min(1, x[i])) * 32767;
      return { rate: 48000, samples: s, seconds: secs, made }; };
    const sp = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-speak', 2);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('pairs2')) q.result.createObjectStore('pairs2', { keyPath: 'key' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    await new Promise((ok) => { const t = sp.transaction('pairs2', 'readwrite');
      t.objectStore('pairs2').put({ key: ${JSON.stringify(ME)} + '|' + song.id, owner: ${JSON.stringify(ME)}, songId: song.id, start: D.pair.start, end: D.pair.end,
        spoken: said(20, D.pair.spoken.secs, D.pair.spoken.made), sung: said(24, D.pair.sung.secs, D.pair.sung.made) });
      t.oncomplete = ok; });
    sp.close();
    delete window.__parts;
  })()`);
}

const openKind = async (k) => {
  await go('/library/takes/' + k, `!!document.querySelector('.library-takes') && (document.querySelectorAll('.library-takes .take-row').length > 0 || !!document.querySelector('#library-empty'))`);
  await sleep(300);
};

try {
  clearTestTakes();
  /* signed in as the test singer, as Robert is */
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 15000))) throw new Error('could not sign in');
  }
  /* an empty Library first */
  if (want('lib-empty')) {
    await go('/library', `!!document.querySelector('#library-switch-takes')`);
    await sleep(500);
    await page.tap('#library-switch-takes');
    await page.waitFor(`document.querySelectorAll('.folder').length === 4`, 5000);
    await page.waitFor(`[...document.querySelectorAll('.folder .folder-count')].every((x) => x.textContent)`, 5000);
    await sleep(400);
    const counts = await page.eval(`[...document.querySelectorAll('.folder .folder-count')].map((x) => x.textContent)`);
    const inside = [];
    for (const k of ['free', 'learn', 'train', 'speak']) {
      await page.tap('#folder-' + k);
      await page.waitFor(`!!document.querySelector('#library-empty')`, 5000);
      inside.push(await text('#library-empty'));
      await page.tap('.back');
      await page.waitFor(`document.querySelectorAll('.folder').length === 4`, 5000);
    }
    check('lib-empty', counts.length === 4 && counts.every((c) => c === copy.library.none) && inside.every((x) => x === copy.library.empty),
      `nothing kept: each folder under Library's "${copy.library.takesTab}" says "${counts.join('", "')}", and inside each: "${copy.library.empty}"`);
  }

  await go('/sing', `!!document.querySelector('#door-learn')`);
  await seed();

  if (want('lib-door')) {
    /* reached by tapping: Library, on Sing (it left the bottom bar in Build 15), then the folder */
    await go('/sing', `!!document.querySelector('#door-learn')`);
    await page.tap('#door-library');
    const atLib = await page.waitFor(`location.hash === '#/library' && !!document.querySelector('#library-switch-takes')`, 5000);
    await page.tap('#library-switch-takes');
    const open = await page.waitFor(`document.querySelectorAll('.folder').length === 4`, 5000);
    await page.waitFor(`[...document.querySelectorAll('.folder .folder-count')].every((x) => x.textContent)`, 5000);
    const kept = await page.eval(`[...document.querySelectorAll('.folder .folder-count')].map((x) => x.textContent)`);
    /* a folder, and Back: Library's Takes again */
    await page.tap('#folder-learn');
    /* under load, wait for the folder's own rows before tapping Back */
    await page.waitFor(`location.hash === '#/library/takes/learn' && document.querySelectorAll('.take-row').length === 2 && !!document.querySelector('.back')`, 10000);
    await page.tap('.back');
    const back = await page.waitFor(`document.querySelector('#library')?.dataset.side === 'takes' && document.querySelectorAll('.folder').length === 4`, 10000);
    check('lib-door', atLib && open && back && kept.join() === [copy.library.one, fill(copy.library.many, { n: 2 }), copy.library.one, copy.library.one].join(),
      `Library, on Sing, opens ${atLib}; its "${copy.library.takesTab}" shows a folder for each kind (${kept.join(', ')}) ${open}; Back from a folder goes back to them ${back}`);
  }

  if (want('lib-folders')) {
    await go('/library/takes', `document.querySelectorAll('.folder').length === 4`);
    await page.waitFor(`[...document.querySelectorAll('.folder .folder-count')].every((x) => x.textContent)`, 5000);
    const f = await page.eval(`[...document.querySelectorAll('.folder')].map((b) => ({ k: b.dataset.folder, name: b.querySelector('strong').textContent, n: b.querySelector('.folder-count').textContent, h: b.getBoundingClientRect().height }))`);
    const want4 = [['free', copy.library.kinds.free, copy.library.one], ['learn', copy.library.kinds.learn, fill(copy.library.many, { n: 2 })],
      ['train', copy.library.kinds.train, copy.library.one], ['speak', copy.library.kinds.speak, copy.library.one]];
    const ok = f.length === 4 && want4.every(([k, name, n], i) => f[i].k === k && f[i].name === name && f[i].n === n && f[i].h >= 44);
    const noLine = !f.some((x) => /practise/i.test(x.name));
    check('lib-folders', ok && noLine, `"${copy.library.takesTab}" holds ${f.map((x) => `${x.name} (${x.n})`).join(', ')}; no Practise a line folder (it keeps no recordings) ${noLine}`);
  }

  if (want('lib-kinds')) {
    /* each kind's own takes, and only those, newest first, by name or song, date and length */
    const out = {};
    for (const k of ['free', 'learn', 'train', 'speak']) {
      await openKind(k);
      out[k] = await rows();
    }
    const D = SEED;
    const wantText = {
      free: [fill(copy.free.row, { name: D.free.name, date: await when(D.free.created), length: '0:06' })],
      learn: [fill(copy.takes.rowSong, { song: TITLE, date: await when(D.songB.created), length: '0:05', pct: 78 }),
        fill(copy.takes.rowSong, { song: TITLE, date: await when(D.songA.created), length: '0:06', pct: 64 })],
      train: [fill(copy.takes.rowSongUnscored, { song: copy.ex[EX].name, date: await when(D.ex.created), length: '0:05' })],
      speak: [fill(copy.library.speakRow, { song: TITLE, date: await when(D.pair.sung.made) }) + fill(copy.library.speakParts, { spoken: '0:04', sung: '0:04' }) + copy.library.onPhone],
    };
    const ids = { free: [D.free.id], learn: [D.songB.id, D.songA.id], train: [D.ex.id], speak: ['pair:' + SONG] };
    const bad = Object.keys(ids).filter((k) => out[k].map((r) => r.id).join() !== ids[k].join() || !out[k].every((r, i) => r.text.startsWith(wantText[k][i])));
    const beforeOk = out.learn.find((r) => r.id === D.songA.id)?.before === true && out.learn.find((r) => r.id === D.songB.id)?.before === false;
    check('lib-kinds', !bad.length && beforeOk, Object.keys(out).map((k) => `${copy.library.kinds[k]}: ${out[k].map((r) => `"${r.text}"`).join('; ')}`).join(' | ') +
      `; the song's first take marked "${copy.takes.before}" ${beforeOk}${bad.length ? '; wrong in ' + bad.join(', ') : ''}`);
  }

  if (want('lib-still-there')) {
    /* Library is a second way in: the takes are still where they are kept */
    await go('/sing/free', `!!document.querySelector('#free-start')`);
    await page.tap('#free-open-takes');
    const free = await page.waitFor(`!!document.querySelector('.take-row[data-take="${SEED.free.id}"]')`, 5000);
    await go('/sing/learn/song/' + SONG, `!!document.querySelector('#song-play')`);
    const song = await page.waitFor(`!!document.querySelector('#your-takes .take-row[data-take="${SEED.songA.id}"]') && !!document.querySelector('#your-takes .take-row[data-take="${SEED.songB.id}"]')`, 8000);
    await go(`/train/ex/${EX}/takes`, `!!document.querySelector('.take-row[data-take="${SEED.ex.id}"]')`, 8000);
    const ex = await page.eval(`!!document.querySelector('.take-row[data-take="${SEED.ex.id}"]')`);
    /* Speak it, then sing it's pair: still in its own store on the phone, as it was */
    const pair = await idb('repertoire-speak', 'pairs2', `(all) => all.map((p) => ({ song: p.songId, spoken: p.spoken?.seconds, sung: p.sung?.seconds }))`);
    const speak = pair.length === 1 && pair[0].song === SONG && pair[0].spoken === 4 && pair[0].sung === 4;
    check('lib-still-there', free && song && ex && speak,
      `still where they are kept: Free sing's takes ${free}; the song's takes ${song}; the exercise's takes ${ex}; Speak it, then sing it's pair on the phone ${speak}`);
  }

  if (want('lib-hear')) {
    /* tapped, each plays as it does where it is kept; tapped again, it stops */
    const heard = {};
    const playOf = async (k, id) => {
      await openKind(k);
      await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="${id}"] .take-hear'); return !!b && !b.disabled; })()`, 8000);
      const n = await page.eval(S('starts.length'));
      await page.tap(`.take-row[data-take="${id}"] .take-hear`);
      const played = await page.waitFor(S(`starts.length > ${n}`), 8000);
      await sleep(700);
      const st = await page.eval(S(`starts.slice(${n}).map((x) => ({ s: +x.seconds.toFixed(1), off: +x.offset.toFixed(2), when: x.when }))`));
      const on = await page.eval(`document.querySelector('.take-row[data-take="${id}"]').dataset.playing`);
      const eq = await page.eval(S('eqNow()'));
      await page.tap(`.take-row[data-take="${id}"] .take-hear`);
      const stopped = await page.waitFor(S('live.size === 0'), 2000);
      return { played, st, on, eq, stopped };
    };
    await page.eval(`localStorage.setItem('rp.fx', JSON.stringify({ comp: 'off', eq: 'warm', echo: 'off', verb: 'off' }))`);
    heard.free = await playOf('free', SEED.free.id);
    await page.eval(`localStorage.removeItem('rp.fx')`);
    heard.learn = await playOf('learn', SEED.songB.id);
    heard.train = await playOf('train', SEED.ex.id);
    heard.speak = await playOf('speak', 'pair:' + SONG);
    const f = heard.free, l = heard.learn, t = heard.train, s = heard.speak;
    const freeOk = f.played && f.st.some((x) => Math.abs(x.s - SEED.free.seconds) < 0.2) && f.eq.find((x) => x.f === 220)?.gain === 4;
    /* a song's: the take over the song's voice and music, from where it was sung */
    const songOk = l.played && l.st.length >= 3 && l.st.some((x) => Math.abs(x.s - SEED.songB.seconds) < 0.2) && l.st.filter((x) => x.s > 25).length >= 2;
    /* an exercise's: over its own piano notes (three) */
    const exOk = t.played && t.st.some((x) => Math.abs(x.s - SEED.ex.seconds) < 0.2) && t.st.length >= 4;
    /* a pair: spoken first */
    const pairOk = s.played && Math.abs(s.st[0]?.s - SEED.pair.spoken.secs) < 0.2;
    const all = [f, l, t, s];
    check('lib-hear', freeOk && songOk && exOk && pairOk && all.every((x) => x.on === 'true' && x.stopped),
      `Free sing's: ${f.st.map((x) => x.s + ' s').join(', ')}, through the effects as set now ("${copy.free.fx.warm}": ${f.eq.map((x) => `${x.f} Hz ${x.gain}`).join(', ')}); ` +
      `a song's: ${l.st.length} sounds (${l.st.map((x) => x.s + ' s').join(', ')}), the take over the song's voice and music; ` +
      `an exercise's: ${t.st.length} sounds, over its piano notes; Speak it, then sing it: ${s.st.map((x) => x.s + ' s').join(' then ')}; ` +
      `each marked as playing ${all.map((x) => x.on).join('/')}, and stopped when tapped again ${all.map((x) => x.stopped).join('/')}`);
  }

  if (want('lib-choices')) {
    /* the same choices as where each is kept, and Delete in each menu */
    const m = {};
    await openKind('free');
    const singOver = await page.eval(`document.querySelector('.take-row[data-take="${SEED.free.id}"] .take-sing-over')?.textContent`);
    m.free = await menuOf(SEED.free.id);
    await openKind('learn');
    m.songB = await menuOf(SEED.songB.id);
    await openKind('learn');
    m.songA = await menuOf(SEED.songA.id);
    await openKind('train');
    m.ex = await menuOf(SEED.ex.id);
    await openKind('speak');
    m.pair = await menuOf('pair:' + SONG);
    const T = copy.takes;
    /* 3 Dec: every take also has Download, and song and exercise takes Hear with effects (Free sing's are always heard through them) */
    const D = copy.download.button, FX = copy.library.hearFx;
    /* Build 14: every take can be renamed (a Speak it pair is not a take) */
    const R = T.rename;
    /* Build 15: Rename, Add to playlist and Send to a coach come first, for every kind of take (the test singer has a coach); Done closes the menu */
    const P = copy.library.addTo, X = copy.library.done;
    /* Build 16: every take can be hidden, and the song's Before can be cleared */
    const H = copy.library.hide, C = T.clearBefore;
    const ok = singOver === copy.free.singOver && m.free.join() === [R, P, T.send, D, H, T.delete, X].join() && m.songB.join() === [R, P, T.send, T.compare, T.makeBefore, FX, D, H, T.delete, X].join() &&
      m.songA.join() === [R, P, T.send, C, FX, D, H, T.delete, X].join() && m.ex.join() === [R, P, T.send, FX, D, H, T.delete, X].join() && m.pair.join() === [H, T.delete, X].join();
    check('lib-choices', ok, `Free sing's take: "${singOver}" on its row, its menu ${m.free.join(', ')}; a song's take: ${m.songB.join(', ')}; ` +
      `the song's Before: ${m.songA.join(', ')}; an exercise's take: ${m.ex.join(', ')}; Speak it, then sing it: ${m.pair.join(', ')}`);
  }

  if (want('lib-sing-over')) {
    await openKind('free');
    await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="${SEED.free.id}"] .take-sing-over'); return !!b && !b.disabled; })()`, 8000);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-sing-over`);
    const there = await page.waitFor(`location.hash === '#/sing/free' && document.querySelector('#free-over')?.textContent.includes(${JSON.stringify(fill(copy.free.overNow, { name: SEED.free.name }))})`, 8000);
    await page.waitFor(`+document.querySelector('#note-map')?.dataset.before > 0`, 3000);
    const dashed = await page.eval(`+document.querySelector('#note-map')?.dataset.before || 0`);
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/library/takes/free'`, 5000);
    check('lib-sing-over', there && dashed > 0 && back, `"${copy.free.singOver}" in Library opens Free sing ready to sing over it: "${fill(copy.free.overNow, { name: SEED.free.name })}" ${there}, its line dashed (${dashed} points); Back returns to Library ${back}`);
  }

  if (want('lib-compare')) {
    await openKind('learn');
    await menuOf(SEED.songB.id);
    await page.tap(`.take-row[data-take="${SEED.songB.id}"] .take-compare`);
    const there = await page.waitFor(`location.hash === '#/sing/learn/song/${SONG}' && !!document.querySelector('#compare-play')`, 10000);
    await page.waitFor(`+document.querySelector('#note-map')?.dataset.before > 0`, 3000);
    const both = await page.eval(`+document.querySelector('#note-map')?.dataset.before || 0`);
    await page.waitFor(`!document.querySelector('#compare-play').disabled`, 10000);
    const n = await page.eval(S('starts.length'));
    await page.tap('#compare-play');
    await page.waitFor(S(`starts.length > ${n}`), 8000);
    await sleep(500);
    const st = await page.eval(S(`starts.slice(${n}).map((x) => +x.seconds.toFixed(1))`));
    await page.tap('#compare-play');
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/library/takes/learn'`, 5000);
    check('lib-compare', there && both > 0 && st.includes(SEED.songA.seconds) && st.includes(SEED.songB.seconds) && back,
      `"${copy.takes.compare}" in Library opens the song with the take next to its Before ${there}: the Before dashed on the map (${both} points), ` +
      `Play plays both over the song (${st.join(', ')} s); Back returns to Library ${back}`);
  }

  if (want('lib-make-before')) {
    await openKind('learn');
    await menuOf(SEED.songB.id);
    await page.tap(`.take-row[data-take="${SEED.songB.id}"] .take-make-before`);
    const moved = await page.waitFor(`document.querySelector('.take-row[data-take="${SEED.songB.id}"]')?.dataset.before === 'true' && document.querySelector('.take-row[data-take="${SEED.songA.id}"]')?.dataset.before === 'false'`, 8000);
    await go('/sing/learn/song/' + SONG, `!!document.querySelector('#your-takes .take-row[data-take="${SEED.songB.id}"]')`, 8000);
    const onSong = await page.waitFor(`document.querySelector('#your-takes .take-row[data-take="${SEED.songB.id}"]')?.dataset.before === 'true'`, 8000);
    /* and back as it was */
    await page.tap(`#your-takes .take-row[data-take="${SEED.songA.id}"] .take-more`);
    await page.tap(`#your-takes .take-row[data-take="${SEED.songA.id}"] .take-make-before`);
    await page.waitFor(`document.querySelector('#your-takes .take-row[data-take="${SEED.songA.id}"]')?.dataset.before === 'true'`, 8000);
    check('lib-make-before', moved && onSong, `"${copy.takes.makeBefore}" in Library: the later take is the song's Before, in Library ${moved} and on the song's page ${onSong}`);
  }

  if (want('lib-send')) {
    await openKind('learn');
    await menuOf(SEED.songB.id);
    await page.tap(`.take-row[data-take="${SEED.songB.id}"] .take-send`);
    const there = await page.waitFor(`location.hash === '#/sing/learn/song/${SONG}/send/${SEED.songB.id}'`, 8000);
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/library/takes/learn'`, 5000);
    check('lib-send', there && back, `"${copy.takes.send}" in Library opens sending that take, as on the song's page ${there}; Back returns to Library ${back}`);
  }

  if (want('lib-options')) {
    try {
      /* Build 22 (Robert, 21 Dec): Options on a takes folder: Rename, More and Delete, each asking which take */
      await openKind('free');
      const link = await page.eval(`document.querySelector('#takes-options')?.className`);
      await page.tap('#takes-options');
      await page.waitFor(`!!document.querySelector('#takes-sheet')`, 3000);
      const acts = await page.eval(`[...document.querySelectorAll('#takes-sheet [data-act]')].map((b) => b.textContent.trim())`);
      await page.tap('#takes-sheet [data-act="more"]');
      await page.waitFor(`!!document.querySelector('#takes-sheet [data-pick="${SEED.free.id}"]')`, 3000);
      await page.tap(`#takes-sheet [data-pick="${SEED.free.id}"]`);
      const menu = await page.waitFor(`!!document.querySelector('.take-row[data-take="${SEED.free.id}"] .take-menu') && !document.querySelector('#takes-sheet')`, 3000);
      await openKind('free');
      await page.tap('#takes-options');
      await page.waitFor(`!!document.querySelector('#takes-sheet')`, 3000);
      await page.tap('#takes-sheet [data-act="rename"]');
      await page.tap(`#takes-sheet [data-pick="${SEED.free.id}"]`);
      const box = await page.waitFor(`!!document.querySelector('.take-row[data-take="${SEED.free.id}"] input')`, 3000);
      await page.key('Escape');
      check('lib-options', link === 'text-link' && acts.join('|') === [copy.options.renameTake, copy.options.moreTake, copy.options.deleteTake].join('|') && menu && box,
        `link ${link}; choices ${JSON.stringify(acts)}; More opened the take's own menu ${menu}; Rename opened its name box ${box}`);
    } catch (e) {
      check('lib-options', false, e.message.slice(0, 240));
    }
  }

  if (want('lib-delete')) {
    /* Delete, asked first: "Keep it" keeps it; Delete takes it away here and where it is kept
       (with Undo, as there); and online, once the moment for Undo has passed */
    await openKind('free');
    /* online first, as a kept take is */
    let row = null;
    const tok = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
    for (let i = 0; i < 60 && !row; i++) {
      const r = rest('GET', `/rest/v1/takes?select=id,audio_path&student_id=eq.${tok.user.id}&title=eq.${encodeURIComponent(SEED.free.name)}`, tok.access_token).json ?? [];
      row = r[0] ?? null;
      if (!row) await sleep(500);
    }
    await menuOf(SEED.free.id);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-delete`);
    const asked = await text(`.take-row[data-take="${SEED.free.id}"] .take-sure-q`);
    const btns = await page.eval(`[...document.querySelectorAll('.take-row[data-take="${SEED.free.id}"] .take-sure button')].map((b) => b.textContent)`);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-keep`);
    await sleep(300);
    const kept = await page.eval(`!!document.querySelector('.take-row[data-take="${SEED.free.id}"]') && !document.querySelector('.take-sure')`);
    await menuOf(SEED.free.id);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-delete`);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-delete-yes`);
    const gone = await page.waitFor(`!document.querySelector('.take-row[data-take="${SEED.free.id}"]') && !!document.querySelector('#library-undo')`, 3000);
    await page.tap('#library-undo');
    const undone = await page.waitFor(`!!document.querySelector('.take-row[data-take="${SEED.free.id}"]')`, 3000);
    await menuOf(SEED.free.id);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-delete`);
    await page.tap(`.take-row[data-take="${SEED.free.id}"] .take-delete-yes`);
    await sleep(7000);
    const empty = await text('#library-empty');
    const onPhone = await idb('repertoire-app', 'takes', `(all) => all.some((t) => t.id === ${JSON.stringify(SEED.free.id)})`);
    await go('/sing/free', `!!document.querySelector('#free-start')`);
    await page.tap('#free-open-takes');
    const freeEmpty = await page.waitFor(`document.querySelector('#free-no-takes')?.textContent === ${JSON.stringify(copy.free.noTakes)}`, 5000);
    let online = null;
    for (let i = 0; i < 20; i++) {
      online = rest('GET', `/rest/v1/takes?select=id&student_id=eq.${tok.user.id}&title=eq.${encodeURIComponent(SEED.free.name)}`, tok.access_token).json ?? [];
      if (!online.length) break;
      await sleep(500);
    }
    check('lib-delete', !!row && asked === copy.library.sure && btns.join() === [copy.library.no, copy.library.yes].join() && kept && gone && undone &&
      empty === copy.library.empty && !onPhone && freeEmpty && online.length === 0,
      `Delete asks "${asked}" (${btns.join(' / ')}); "${copy.library.no}" keeps it ${kept}; "${copy.library.yes}": gone ${gone}, "${copy.takes.undo}" brings it back ${undone}; ` +
      `deleted for good: the folder says "${empty}", gone from the phone ${!onPhone} and from Free sing's takes ${freeEmpty}, and from the account (${row ? `was there, now ${online.length} rows` : 'never got there'})`);
  }

  if (want('lib-delete-pair')) {
    await openKind('speak');
    await menuOf('pair:' + SONG);
    await page.tap(`.take-row[data-take="pair:${SONG}"] .take-delete`);
    const asked = await text(`.take-row[data-take="pair:${SONG}"] .take-sure-q`);
    await page.tap(`.take-row[data-take="pair:${SONG}"] .take-delete-yes`);
    const gone = await page.waitFor(`!document.querySelector('.take-row[data-take="pair:${SONG}"]') && document.querySelector('#library-status')?.textContent === ${JSON.stringify(copy.library.gone)}`, 3000);
    const left = await idb('repertoire-speak', 'pairs2', `(all) => all.length`);
    check('lib-delete-pair', asked === copy.library.surePair && gone && left === 0,
      `Speak it, then sing it: Delete asks "${asked}"; "${copy.library.yes}": gone, "${copy.library.gone}" ${gone}; none left on the phone (where Speak it, then sing it keeps them) ${left === 0}`);
  }

  if (want('lib-private')) {
    /* who can read: unchanged. A take kept online is the singer's alone: the linked
       coach can't see its row or open its recording, and signed out no one can */
    const tok = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
    const coach = rest('POST', '/auth/v1/token?grant_type=password', null, { email: COACH_EMAIL, password: password(COACH_EMAIL) }).json;
    let rowsMine = [];
    for (let i = 0; i < 60; i++) {
      rowsMine = rest('GET', `/rest/v1/takes?select=id,title,coach_id,audio_path,kind&student_id=eq.${tok.user.id}`, tok.access_token).json ?? [];
      if (rowsMine.length >= 3) break;
      await sleep(500);
    }
    const coachRows = rest('GET', `/rest/v1/takes?select=id&student_id=eq.${tok.user.id}`, coach.access_token).json ?? [];
    /* signed out: no rows (since the 3 Dec security fix the table refuses outright, 401, rather than answering with none) */
    const anonRes = rest('GET', `/rest/v1/takes?select=id&student_id=eq.${tok.user.id}`, null);
    const anon = Array.isArray(anonRes.json) ? anonRes.json : [];
    const files = rowsMine.map((r) => rest('POST', `/storage/v1/object/sign/takes/${r.audio_path}`, coach.access_token, { expiresIn: 60 }).status);
    const anonFiles = rowsMine.map((r) => rest('POST', `/storage/v1/object/sign/takes/${r.audio_path}`, null, { expiresIn: 60 }).status);
    /* the Library itself reads nothing online: everything it lists is on the phone;
       and each take is on the account once (2 Dec: found written again when the page
       was opened again part way through putting it online) */
    /* the moment the fault came from, made on purpose: a take whose row is online but
       the phone never noted it (the page closed just then); opened again, it is not written twice */
    const lost = await idb('repertoire-app', 'takes', `(all) => all.find((t) => t.path && t.kept)?.id ?? null`);
    let again = null;
    if (lost) {
      await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
        await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); const st = t.objectStore('takes'); const g = st.get(${JSON.stringify(lost)});
          g.onsuccess = () => { st.put({ ...g.result, kept: false }); }; t.oncomplete = ok; }); db.close(); })()`);
      await go('/library/takes', `document.querySelectorAll('.folder').length === 4`);
      await page.waitFor(`false`, 8000);
      rowsMine = rest('GET', `/rest/v1/takes?select=id,title,coach_id,audio_path,kind&student_id=eq.${tok.user.id}`, tok.access_token).json ?? [];
      again = await idb('repertoire-app', 'takes', `(all) => all.find((t) => t.id === ${JSON.stringify(lost)})?.kept ?? null`);
    }
    const paths = new Set(rowsMine.map((r) => r.audio_path));
    check('lib-private', rowsMine.length >= 3 && paths.size === rowsMine.length && !!lost && again === true && rowsMine.every((r) => r.coach_id === null) && coachRows.length === 0 && anon.length === 0 &&
      files.every((s) => s >= 400) && anonFiles.every((s) => s >= 400),
      `the singer's takes online: ${rowsMine.map((r) => `${r.kind} "${r.title}"`).join(', ')} (${paths.size} recordings in ${rowsMine.length} rows, after a take whose row was online but not noted on the phone was opened again: noted now ${again}), none sent; the linked coach sees ${coachRows.length} of them and can open ` +
      `${files.filter((s) => s < 400).length} recordings; signed out: ${anon.length} rows (${anonRes.status}), ${anonFiles.filter((s) => s < 400).length} recordings`);
  }

  if (want('lib-send-any')) {
    /* Build 15: any kept take goes to a coach from Library, an exercise's too (before, only a song's could).
       Only the coach picked can hear it; two quick taps on Send send it once. */
    const tok = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
    const coach = rest('POST', '/auth/v1/token?grant_type=password', null, { email: COACH_EMAIL, password: password(COACH_EMAIL) }).json;
    const coachSees = () => (rest('GET', `/rest/v1/takes?select=id,title,kind,audio_path&student_id=eq.${tok.user.id}&coach_id=eq.${coach.user.id}`, coach.access_token).json ?? []);
    const before = coachSees().length;
    await openKind('train');
    await menuOf(SEED.ex.id);
    await page.tap(`.take-row[data-take="${SEED.ex.id}"] .take-send`);
    const there = await page.waitFor(`location.hash === '#/library/send/${SEED.ex.id}' && !!document.querySelector('.coach-pick input')`, 10000);
    const goOff = await page.eval(`document.querySelector('#send-go')?.disabled`);
    await page.tap('.coach-pick input');
    await page.eval(`(() => { const b = document.querySelector('#send-go'); b.click(); b.click(); })()`);
    const back = await page.waitFor(`location.hash === '#/library/takes/train'`, 8000);
    const marked = await page.waitFor(`document.querySelector('.take-row[data-take="${SEED.ex.id}"]')?.innerText.includes('Sent to Test Coach')`, 30000);
    let seen = [];
    for (let i = 0; i < 20; i++) {
      seen = coachSees();
      if (seen.length > before) break;
      await sleep(500);
    }
    const opens = seen.length ? rest('POST', `/storage/v1/object/sign/takes/${seen[0].audio_path}`, coach.access_token, { expiresIn: 60 }).status : 0;
    /* Build 15, Part 8: it is listed under "Takes you've sent" on Your coaches, with who it went to; the row opens
       that kind's takes in Library */
    await go('/profile/coaches', `!!document.querySelector('#coach-sent [data-take="${SEED.ex.id}"]')`, 15000);
    const listed = await page.eval(`(() => { const r = document.querySelector('#coach-sent [data-take="${SEED.ex.id}"]'); return r ? { head: document.querySelector('#coach-sent h2')?.textContent, says: [...r.querySelectorAll('span')].map((x) => x.textContent).join(' / '),
      n: document.querySelectorAll('#coach-sent [data-take]').length } : null; })()`);
    if (listed) await page.tap(`#coach-sent [data-take="${SEED.ex.id}"] .lib-open`);
    const toKind = await page.waitFor(`location.hash === '#/library/takes/train'`, 5000);
    /* unknown take: said plainly, with the way back */
    await go('/library/send/not-a-take', `document.body.innerText.includes(${JSON.stringify(copy.send.noTake)})`);
    const none = await page.eval(`document.body.innerText.includes(${JSON.stringify(copy.send.noTake)})`);
    check('lib-send-any', there && goOff === true && back && marked && seen.length === before + 1 && opens === 200 && none
      && listed?.head === copy.coaches.sent && listed.says.includes(fill(copy.coaches.sentTo, { names: 'Test Coach' })) && toKind,
      `an exercise take's "${copy.takes.send}" opens the coach picker ${there} (Send waits for a choice ${goOff}); sent with two quick taps: back in Library ${back}, marked "Sent to Test Coach" ${marked}; ` +
      `the coach now sees ${seen.length - before} new take and can open it (${opens}); a take that isn't there says "${copy.send.noTake}" ${none}; Your coaches lists it under "${listed?.head}": "${listed?.says}" (${listed?.n} sent), and the row opens its takes ${toKind}`);
  }

  if (want('pages-360', 'pages-words')) {
    const out = [], stray = [];
    const views = [['/library', '#library-switch-takes', null], ['/library/takes', '.folder', null], ['/library/takes/learn', '.take-row', 'menu'],
      ['/library/takes/train', '.take-row', 'sure'], ['/library/takes/free', '#library-empty', null]];
    for (const [w, h] of [[390, 844], [360, 740]]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      for (const [hash, ready, open] of views) {
        await go(hash, `!!document.querySelector(${JSON.stringify(ready)})`);
        await sleep(400);
        if (open === 'menu') await page.tap('.take-row[data-take="' + SEED.songB.id + '"] .take-more');
        if (open === 'sure') { await page.tap('.take-row .take-more'); await page.tap('.take-row .take-delete'); }
        await sleep(200);
        const r = await page.eval(`(() => { const small = [...document.querySelectorAll('main button, main input')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44); });
          return { scroll: document.documentElement.scrollWidth > innerWidth, small: small.map((e) => e.id || e.className || e.textContent).slice(0, 4) }; })()`);
        out.push({ w, hash: hash + (open ? ' (' + open + ' open)' : ''), ...r });
        if (w === 390) for (const l of await strayWords(page)) stray.push(hash + ': ' + l);
      }
    }
    await page.c.send('Emulation.clearDeviceMetricsOverride');
    const bad = out.filter((o) => o.scroll || o.small.length);
    if (want('pages-360')) check('pages-360', bad.length === 0, out.map((o) => `${o.hash} at ${o.w}: ${o.scroll ? 'scrolls sideways' : 'fits'}${o.small.length ? ', small: ' + o.small.join(', ') : ''}`).join('; '));
    if (want('pages-words')) check('pages-words', stray.length === 0, stray.length ? 'words not from the copy: ' + stray.join(' | ') : 'every word on Library, Your takes and each kind (menus and Delete open) is from the copy');
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  try {
    const t = clearTestTakes();
    console.log(`cleaned up: ${t.rows} take rows and ${t.files} recordings of the test singer`);
  } catch (e) {
    console.log('FAIL cleanup - ' + (e.message || e));
    results.push({ name: 'cleanup', ok: false });
  }
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
