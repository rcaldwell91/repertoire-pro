/* The Train tab, on the built app, in a real Chrome made to behave like
   Chrome on Android (tests/harness.mjs). The singer is a real voice: one
   steady sung note from the separator's real output for one song
   (RP_SPLIT), found by the test's own pitch reader and shifted onto each
   note an exercise asks for (tests/voice.mjs), given to the mic the moment
   the speaker plays the exercise (the mirror). Never a tone.

   Prints one line per check; exits 1 if any fails. ONLY=name,name runs
   some; APP_DIR points it at another build. RP_ONLINE=1 also checks a
   result reaches the account, signed in as the test singer (RULEBOOK 1d). */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { ANDROID, MIRROR, PROBE, serve } from './harness.mjs';
import { firstNote, followVoice, pcm, pitchTrack, restingSlides, singNotes, steadyNote } from './voice.mjs';
import { copy, fill } from '../src/core/copy.ts';
/** a list row's level: its own difficulty, then its level span (Robert, 22 Nov) */
/* a row's level text (Big build 9): the span of its levels, or its one level; no own difficulty beside it */
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, clearTestResults, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const ONLINE = process.env.RP_ONLINE === '1';
const PREFIX = process.env.RP_SPLIT || '';
const SOURCE = `${PREFIX}-voice30.mp3`;
if (!existsSync(SOURCE)) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice30.mp3), kept outside the repo');
  process.exit(1);
}

const ALL = ['train-tab', 'quiet-only', 'tab-bar', 'category', 'routines-page', 'preview', 'articulation', 'syllables', 'sound-sheet', 'more-about', 'titles', 'count-in-sound', 'start-only', 'narrow-controls', 'lead-pause', 'lead-line', 'lead-levels', 'levels', 'last-hold', 'one-zoom', 'short-piano', 'singing-screen',
  'ladder-sung', 'ladder-wrong', 'any-octave', 'hold', 'timed', 'cycle', 'guided', 'range-check', 'range-used', 'mic-refused', 'close', 'routine',
  'pause-resume', 'ex-take', 'ex-takes-page', 'ex-takes-empty', 'restart', 'pause-gear', 'pause-others',
  'content', 'interval', 'interval-view', 'interval-level', 'match', 'hold-note', 'long-soft', 'bay-results',
  'page-layout', 'levels', 'climb', 'line-only', 'cue-line', 'tension-ticks', 'tension-early', 'reminders',
  'next-moves-on', 'no-silent-taps', 'menu-everywhere', 'menu-leave', 'rounds-sung', 'stop-early', 'match-wait', 'match-window', 'match-blind', 'hold-map', 'match-tone',
  'hiss-best', 'vfe-goal', 'cycle-grow', 'range-was', 'routine-review', 'interval-cue', 'on-notes', 'note-timing', 'rest-note', 'trill-advanced', 'new-four', 'row-tags', 'progress-phone', 'progress-online', 'level-online', 'ex-take-offline', 'ex-take-online', 'tension-online', 'vibrato', 'vibrato-again', 'vibrato-online', 'ex-draft-kept', 'ex-draft-save', 'ex-draft-throw', 'result-version', 'lib-fx-any', 'wireless-note', 'wireless-wired', 'no-page-errors'];
/* the old app's groups, and how many exercises each has (CHECKLIST 5) */
/* Train's groups (Build 15, Part 5): three warm-up groups, then the six skill groups, in Robert's order */
const GROUPS = { body: 3, lips: 6, hum: 5, breath: 6, tone: 13, pitch: 7, range: 6, agility: 12, words: 7 }; /* pitch: 5, and the two harmony drafts (Big build 8, Part 9) */
const COLOURS = { body: 'warmup', lips: 'warmup', hum: 'warmup', breath: 'breath', tone: 'tone', pitch: 'pitch', range: 'pitch', agility: 'pitch', words: 'words' };
const WARM = ['body', 'lips', 'hum'];
const SKILLS = ['breath', 'tone', 'pitch', 'range', 'agility', 'words'];
const groupTitle = (id) => copy.train.warmGroups[id] ?? copy.cats[id];
/** the count-in beep: the one short sound the app makes itself */
const isBeep = (x) => Math.abs(x.seconds - 0.08) < 0.01;
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

/* the singer: one steady note of a real voice, and its pitch */
const tmp = mkdtempSync(join(tmpdir(), 'rp-train-'));
const SILENCE = join(tmp, 'silence.wav');
spawnSync(FFMPEG, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '30', SILENCE]);
const STEADY = steadyNote(pcm(FFMPEG, SOURCE));
if (!STEADY || !existsSync(SILENCE)) {
  console.log('FAIL setup: no steady sung note found in the recording, or no silence made (FFMPEG)');
  process.exit(1);
}
const HOME = Math.round(STEADY.m);
/* the range the checks sing in: around the singer's own note */
const RANGE = { lo: HOME - 4, hi: HOME + 5 };

/* the old app's ladder (next.html 3706-3740), for the notes the singer must sing.
   Robert, 20 Nov, written here as he said it (not read from the app): before
   every round a beat's quiet and the round's first note alone, and each note
   sung and checked 0.14 s after the piano plays it (from his takes). Robert,
   23 Nov: every note of a round the same length, the lead as long as one of
   them; Mum climbs a half step every round to the top and back down.
   `piano` is when the piano plays it. */
const LAG = 0.14;
const PATTERNS = { five: { deg: [0, 2, 4, 5, 7, 5, 4, 2, 0], span: 7 } };
function ladder(pattern, bpm, range, { andBack = false } = {}) {
  const p = PATTERNS[pattern], beat = 60 / bpm, lead = beat;
  const lo = range.lo + 1, top = range.hi - p.span;
  let roots = [];
  for (let r = lo; r <= top; r++) roots.push(r);
  if (!roots.length) roots = [lo];
  if (andBack) roots = [...roots, ...roots.slice(0, -1).reverse()];
  const notes = [];
  let t = 0;
  roots.forEach((root, r) => {
    if (r) t += beat;
    t += lead;
    p.deg.forEach((dg) => { notes.push({ m: root + dg, t: t + LAG, d: beat, piano: t, lead: t - lead }); t += beat; });
  });
  return notes;
}
/** a key's name, as the app writes it (core/notemap) */
const keyNameOf = (m) => ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
/** a recording of the singer, as base64, for the mirror */
const b64 = (v) => v.buffer.toString('base64');
const sing = (notes, opts) => b64(singNotes(FFMPEG, SOURCE, STEADY, notes, tmp, opts));
const MUM = ladder('five', 120, RANGE, { andBack: true });
/* Match the note: each try sung on the note the piano played just before it (not on the note the app
   scores, so a round that scores another note than it plays is caught) */
const onPlayed = async (targets) => {
  const played = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.played)`);
  return targets.map((n) => ({ ...n, m: played.filter(([, t]) => t <= n.t + 1e-6).pop()[0] }));
};
/* the Intermediate warm-up's steps, for its La-Ga */
/* the exercise after each in its group's list (core/exercises' order) */
/* every exercise, as the app lists them (core/exercises) */
/* the app's own exercise list, bundled once for these checks (Node can't load it from the source as it is) */
const CORE_JS = join(tmp, 'core-exercises.mjs');
spawnSync('npx', ['rolldown', join(WEB, 'src/core/exercises.ts'), '--platform', 'node', '--format', 'esm', '-o', CORE_JS], { cwd: WEB });
const CORE = await import(pathToFileURL(CORE_JS).href);
const EXERCISES_ALL = CORE.EXERCISES.map((e) => e.id);
/* a routine's listed length, worked out as the app does for the range the checks sing in (Robert, 4 Nov) */
const minsOf = (key, tensionDone = true) => CORE.routineMins(CORE.routineSteps(key, tensionDone), RANGE, !!CORE.ROUTINES[key].down);
/* since 16 Nov Find your resting note comes straight after the tension check */
const NEXT_AFTER = { tensioncheck: 'restnote', posture: 'neckrelease' };
const ROUTINE_INTERMEDIATE = ['hiss', 'farinelli', 'liptrill', 'descend', 'mum', 'mee', 'tongueout', 'laga', 'nay', 'wah', 'staccato', 'ninetone'];

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: SILENCE, allowMic: true, online: ONLINE });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(ANDROID);
await page.addInitScript(MIRROR);
await page.addInitScript(PROBE);
/* what reaches the speaker, recorded while asked (to hear which note played) */
await page.addInitScript(`(() => {
  const R = window.__rec = { on: false, chunks: [], rate: 48000 };
  const connect = AudioNode.prototype.connect, taps = new Map();
  const tap = (ctx) => { if (taps.has(ctx)) return taps.get(ctx);
    const g = ctx.createGain(), sp = ctx.createScriptProcessor(4096, 1, 1);
    connect.call(g, sp); connect.call(sp, ctx.destination); R.rate = ctx.sampleRate;
    sp.onaudioprocess = (e) => { if (R.on) R.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
    taps.set(ctx, g); return g; };
  AudioNode.prototype.connect = function (to, ...r) {
    if (to instanceof AudioDestinationNode && !(this instanceof ScriptProcessorNode)) connect.call(this, tap(this.context));
    return connect.call(this, to, ...r); };
  R.take = () => { let n = 0; R.chunks.forEach((c) => (n += c.length)); const out = new Float32Array(n); let k = 0;
    R.chunks.forEach((c) => { out.set(c, k); k += c.length; });
    const b = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s); };
})();`);
const P = (expr) => `window.__probe.${expr}`;
let loads = 0;

async function go(route, range = RANGE) {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + route);
  await page.waitFor(`!!document.querySelector('main h1') || !!document.querySelector('#ex-run')`, 8000);
  if (range) {
    await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...range, at: '2026-10-23T00:00:00Z', by: 'test' }))})`);
  }
}
/** an exercise's preview, fresh, with the range set */
async function openEx(id, range = RANGE) {
  await go('/train', range);
  await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/' + id);
  await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
}
/** Mum at Intermediate, today's 120 a minute, as MUM is sung (Robert, 21 Nov:
    each exercise opens at its lowest level until another is picked) */
async function openMum() {
  await go('/train');
  await page.eval(`localStorage.setItem('rp.level.mum', '2')`);
  await openEx('mum');
}
/** signed in as the test singer, on this browser */
async function signIn() {
  await page.goto(URL_APP + '?load=' + ++loads + '#/profile/account');
  await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 8000);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 15000);
  }
}
/** signed out on this browser; says whether it was signed in */
async function signOut() {
  await page.goto(URL_APP + '?load=' + ++loads + '#/profile/account');
  await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 8000);
  const wasIn = await page.eval(`!!document.querySelector('#sign-out')`);
  if (wasIn) {
    await page.tap('#sign-out');
    await page.waitFor(`!!document.querySelector('#email')`, 8000);
  }
  return wasIn;
}
const quietNow = () => page.eval(`(() => { const P = window.__probe; return P.live.size === 0 && P.micLive() === 0; })()`);
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
/** give the singer this recording, from the exercise's first note (or at once) */
async function singer(b64data, atOnce = false) {
  await page.eval(`window.__mirror.on = true; window.__mirror.atOnce = ${atOnce}; window.__mirror.load(${JSON.stringify(b64data)})`);
}
const noSinger = () => page.eval(`window.__mirror.on = false; window.__mirror.atOnce = false`);
/** the result, once it is shown */
const result = (ms) => page.waitFor(`!!document.querySelector('#ex-result')`, ms);
const scoreOf = async () => {
  const s = (await text('#ex-score')) || '';
  const m = /(\d+) of (\d+)/.exec(s);
  return m ? { hits: +m[1], n: +m[2] } : null;
};
const exLength = (notes) => Math.max(...notes.map((n) => n.t + n.d));
/** when this run began: what it put online since then is its own */
const RUN_FROM = new Date(Date.now() - 60000).toISOString();
/** the test singer's own key for the database, as the app would hold it */
/** a test account's own key and id */
const signedIn = (email) => JSON.parse(execFileSync('curl', ['-sS', '-X', 'POST', SUPABASE_URL + '/auth/v1/token?grant_type=password', '-H', 'apikey: ' + SUPABASE_KEY,
  '-H', 'content-type: application/json', '--data', JSON.stringify({ email, password: password(email) })], { encoding: 'utf8' }));
/** the database's own answer to a request, as that person (or no one) */
const rest = (method, path, token, body) => {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + '/rest/v1/' + path, '-H', 'apikey: ' + SUPABASE_KEY,
    '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY), '-H', 'content-type: application/json', '-H', 'prefer: return=representation',
    ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const at = out.lastIndexOf('\n');
  let data = null;
  try { data = JSON.parse(out.slice(0, at)); } catch { /* not JSON */ }
  return { status: +out.slice(at + 1), data };
};
const singerToken = () => JSON.parse(execFileSync('curl', ['-sS', '-X', 'POST', SUPABASE_URL + '/auth/v1/token?grant_type=password', '-H', 'apikey: ' + SUPABASE_KEY,
  '-H', 'content-type: application/json', '--data', JSON.stringify({ email: EMAIL, password: password(EMAIL) })], { encoding: 'utf8' })).access_token;
/** what the phone keeps in a store of the app's own database */
const idb = (store, body) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const all = await new Promise((ok) => { const q = db.transaction(${JSON.stringify(store)}).objectStore(${JSON.stringify(store)}).getAll(); q.onsuccess = () => ok(q.result); });
  db.close();
  return (${body})(all);
})()`);
/** the exercise takes kept on this phone, newest first */
const exTakes = (id) => idb('takes', `(all) => all.filter((t) => t.songId === 'ex:${id}').sort((a, b) => b.created - a.created)
  .map((t) => ({ id: t.id, title: t.songTitle, seconds: t.seconds, songAt: t.songAt, path: t.path || null, rightPct: t.rightPct, exercise: t.exercise ?? null }))`);
/** the count-in's number while it shows; null after */
const countNow = () => page.eval(`document.querySelector('#count-in')?.textContent || null`);
/** the 3-2-1 seen, and the first moment after it: where the map stands */
async function countThenNow(ms = 8000) {
  const seen = new Set();
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const c = await countNow();
    if (c) seen.add(c);
    else if (seen.size && (await page.eval(P('starts.some((x) => x.seconds > 1)')))) break;
    await sleep(25);
  }
  const at = await page.eval(`+(document.querySelector('#bubbles')?.dataset.now ?? NaN)`);
  return { counted: ['3', '2', '1'].every((x) => seen.has(x)), at };
}

try {
  /* 1. Train (Robert, 13 Dec, Build 15, Part 5): your level, the switch Warm-ups | Exercises (Warm-ups first),
        "Quiet only", then the groups as cards in their colours. Nothing from a program, Canta or a coach. */
  if (want('train-tab', 'quiet-only', 'tab-bar')) {
    await go('/train');
    await page.eval(`sessionStorage.removeItem('rp.train.side'); localStorage.removeItem('rp.train.quiet')`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#train-switch')`, 8000);
    const cardsNow = () => page.eval(`[...document.querySelectorAll('.cat-card')].map((c) => c.id.replace('cat-', ''))`);
    const first = await page.eval(`({ side: document.querySelector('#cat-cards')?.dataset.side, picked: document.querySelector('#train-switch [aria-selected=true]')?.textContent,
      switch: [...document.querySelectorAll('#train-switch [role=tab]')].map((b) => b.textContent), names: [...document.querySelectorAll('.cat-card strong')].map((e) => e.textContent) })`);
    const warmCards = await cardsNow();
    await page.tap('#train-switch-ex');
    await page.waitFor(`document.querySelector('#cat-cards')?.dataset.side === 'ex'`, 3000);
    const t = await page.eval(`(() => {
      const cards = [...document.querySelectorAll('.cat-card')];
      const col = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      const rgb = (c) => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
      const main = document.querySelector('main');
      return {
        order: [...main.children].map((el) => el.id || el.tagName.toLowerCase()),
        /* what left Train (today's card, More sessions, Programs, the wrap-up, the program's day) */
        gone: ['#today', '#more-routines', '#go-programs', '#wrapup-ready', '#program-day', '#go-coach'].filter((q) => document.querySelector(q)),
        cats: cards.map((c) => c.id.replace('cat-', '')),
        names: cards.map((c) => c.querySelector('strong').textContent),
        colours: cards.map((c) => getComputedStyle(c.querySelector('svg')).color === rgb(col('--' + c.dataset.colour)) ? c.dataset.colour : 'wrong'),
        shades: cards.map((c) => getComputedStyle(c.querySelector('svg')).color),
        pictures: cards.filter((c) => c.querySelector('svg')).length,
        agility: (() => {
          /* a quick run on a staff (Robert, 27 Oct): five faint lines, five solid dots on different heights, one curve */
          const svg = document.querySelector('#cat-agility svg');
          if (!svg) return 'none';
          const lines = [...svg.querySelectorAll('[data-part=staff] line')], dots = [...svg.querySelectorAll('[data-part=dots] circle')];
          const faint = lines.every((l) => Math.abs(parseFloat(getComputedStyle(l).strokeOpacity) - 0.35) < 0.01);
          const solid = dots.every((d) => getComputedStyle(d).fill === getComputedStyle(svg).color && parseFloat(getComputedStyle(d).fillOpacity) === 1);
          const heights = new Set(dots.map((d) => d.getAttribute('cy')));
          const curve = svg.querySelectorAll('[data-part=run]').length === 1 && /C/.test(svg.querySelector('[data-part=run]').getAttribute('d'));
          /* the run at the full stroke, the staff at half of it (Robert, 28 Oct) */
          const weight = parseFloat(getComputedStyle(svg).strokeWidth) === 2 && lines.every((l) => parseFloat(getComputedStyle(l).strokeWidth) === 1);
          return lines.length === 5 && faint && dots.length === 5 && solid && heights.size === 5 && curve && weight ? 'run'
            : 'wrong (' + JSON.stringify({ lines: lines.length, faint, dots: dots.length, solid, heights: heights.size, curve, weight }) + ')';
        })(),
        rows: document.querySelectorAll('.ex-row').length,
        tabs: !!document.querySelector('.tabs') };
    })()`);
    if (want('train-tab')) {
      /* one colour means one thing: Pitch, Range and Agility share blue (blue is pitch) and no other two alike */
      const [breath, tone, pitch, range, agility, words] = t.shades;
      const distinct = new Set([breath, tone, agility, words]).size === 4 && range === agility && pitch === agility;
      /* the side is kept for this visit (Back from a group returns to it); a new visit opens on Warm-ups */
      await page.tap('#cat-tone');
      await page.waitFor(`!!document.querySelector('#ex-mum')`, 5000);
      await page.tap('.back');
      await page.waitFor(`!!document.querySelector('#train-switch')`, 5000);
      const keptSide = await page.eval(`document.querySelector('#cat-cards')?.dataset.side`);
      await page.eval(`sessionStorage.clear()`);
      await page.goto(URL_APP + '?load=' + ++loads + '#/train');
      await page.waitFor(`!!document.querySelector('#train-switch')`, 8000);
      const newVisit = await page.eval(`document.querySelector('#cat-cards')?.dataset.side`);
      /* the old one list of warm-ups: its address opens Train, on Warm-ups */
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/warmup');
      const moved = await page.waitFor(`location.hash === '#/train' && document.querySelector('#cat-cards')?.dataset.side === 'warm'`, 5000);
      check('train-tab', JSON.stringify(t.order) === JSON.stringify(['go-profile', 'h1', 'level-card', 'train-switch', 'quiet-only-row', 'cat-cards']) && t.gone.length === 0 &&
        first.side === 'warm' && first.picked === copy.train.warmups && JSON.stringify(first.switch) === JSON.stringify([copy.train.warmups, copy.train.exercises]) &&
        JSON.stringify(warmCards) === JSON.stringify(WARM) && JSON.stringify(first.names) === JSON.stringify(WARM.map(groupTitle)) &&
        JSON.stringify(t.cats) === JSON.stringify(SKILLS) && JSON.stringify(t.names) === JSON.stringify(SKILLS.map(groupTitle)) &&
        JSON.stringify(t.colours) === JSON.stringify(SKILLS.map((k) => COLOURS[k])) &&
        distinct && t.pictures === 6 && t.agility === 'run' && t.rows === 0 && t.tabs && keptSide === 'ex' && newVisit === 'warm' && moved,
        `on the page: ${t.order.join(', ')}; still on Train that left it: ${t.gone.join(', ') || 'nothing'}; opens on "${first.picked}" with ${warmCards.join(', ')}; ` +
        `Exercises: ${t.cats.join(', ')} in ${t.colours.join(', ')} (Pitch and Range as Agility ${distinct}), ${t.pictures} with a picture, Agility's a ${t.agility}; exercise rows on it: ${t.rows}; ` +
        `after a group and Back still on ${keptSide}; a new visit opens on ${newVisit}; the old warm-up list's address lands on Warm-ups ${moved}`);
    }
    /* "Quiet only" (Robert, 13 Dec): only the groups, and in a group only the rows, that work at hum volume; kept on the phone */
    if (want('quiet-only')) {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train');
      await page.waitFor(`!!document.querySelector('#quiet-only')`, 8000);
      const label = await page.eval(`document.querySelector('#quiet-only-row span')?.textContent`);
      await page.tap('#quiet-only');
      await page.waitFor(`document.querySelector('#quiet-only')?.checked === true`, 3000);
      const warmQuiet = await cardsNow();
      await page.tap('#train-switch-ex');
      await sleep(200);
      const exQuiet = await cardsNow();
      const rowsOf = async (id) => {
        await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/' + id);
        await page.waitFor(`!!document.querySelector('.cat-page')`, 5000);
        await sleep(200);
        return page.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ id: r.id.replace(/^ex-/, ''), quiet: r.dataset.quiet === '1', tag: r.querySelector('.ex-tags')?.textContent ?? '' }))`);
      };
      const toneQuiet = await rowsOf('tone');
      const on = await page.eval(`document.querySelector('#quiet-only')?.checked`);
      /* switched off inside the group: every row again, the quiet ones still marked */
      await page.tap('#quiet-only');
      await page.waitFor(`document.querySelector('#quiet-only')?.checked === false`, 3000);
      const toneAll = await page.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ id: r.id.replace(/^ex-/, ''), quiet: r.dataset.quiet === '1', tag: r.querySelector('.ex-tags')?.textContent ?? '' }))`);
      const breathAll = await rowsOf('breath');
      const marked = (list) => list.every((r) => r.quiet === (r.tag === copy.train.quietMark));
      const by = (list, id) => list.find((r) => r.id === id);
      check('quiet-only', label === copy.train.quietOnly && warmQuiet.length > 0 && warmQuiet.every((k) => WARM.includes(k)) && exQuiet.length > 0 && exQuiet.every((k) => SKILLS.includes(k)) &&
        on === true && toneQuiet.length > 0 && toneQuiet.every((r) => r.quiet) && toneQuiet.length < toneAll.length && toneAll.length === GROUPS.tone && marked(toneAll) && marked(breathAll) &&
        /* the quiet session's exercises count as quiet, marked so or not: Steady hiss and the Farinelli breath are in it */
        by(breathAll, 'hiss')?.quiet && by(breathAll, 'farinelli')?.quiet && by(toneAll, 'mum')?.quiet,
        `"${label}"; on: warm-up groups ${warmQuiet.join(', ')}, exercise groups ${exQuiet.join(', ')}; Tone shows ${toneQuiet.length} of ${toneAll.length}, all quiet ${toneQuiet.every((r) => r.quiet)}, ` +
        `still on inside the group ${on}; off again ${toneAll.length} rows; every quiet row says Quiet ${marked(toneAll) && marked(breathAll)}; Steady hiss quiet ${by(breathAll, 'hiss')?.quiet}`);
      await page.eval(`localStorage.removeItem('rp.train.quiet')`);
      await page.goto(URL_APP + '?load=' + ++loads + '#/train');
      await page.waitFor(`!!document.querySelector('#train-switch')`, 8000);
    }
    if (want('tab-bar')) {
      if (!(await page.eval(`!!document.querySelector('#cat-tone')`))) await page.tap('#train-switch-ex');
      await page.waitFor(`!!document.querySelector('#cat-tone')`, 3000);
      await page.tap('#cat-tone');
      await page.waitFor(`!!document.querySelector('#ex-mum')`, 5000);
      const onList = await page.eval(`!!document.querySelector('.tabs')`);
      await page.tap('#ex-mum');
      await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
      /* on an exercise too, since 13 Nov (Robert: anywhere in one tap) */
      const shown = await page.eval(`!!document.querySelector('.tabs')`);
      await page.tap('.back');
      await page.waitFor(`!!document.querySelector('#train-switch')`, 5000);
      const back = await page.eval(`!!document.querySelector('.tabs')`);
      check('tab-bar', t.tabs && onList && shown && back, `on Train ${t.tabs}; on a group's list ${onList}; on an exercise ${shown}; back on Train ${back}`);
    }
  }

  /* 1b. A group's list: its name in its colour, the rows with the level,
         Quiet and what is measured; in Range, the range check's row shows your range */
  if (want('category')) {
    const seen = {};
    for (const id of Object.keys(GROUPS)) {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/' + id);
      await page.waitFor(`document.querySelectorAll('.ex-row').length > 0`, 5000);
      seen[id] = await page.eval(`(() => {
        const col = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
        const rgb = (c) => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
        const page = document.querySelector('.cat-page');
        return { title: page.querySelector('h1').textContent, coloured: getComputedStyle(page.querySelector('h1')).color === rgb(col('--' + page.dataset.colour)),
          rows: [...page.querySelectorAll('.ex-row')].map((r) => r.querySelector('.ex-tags')?.textContent ?? ''), range: document.querySelector('#range-value')?.textContent ?? null,
          /* each row has Start; for a singer with every level (the test's), no "Level N" and no lock */
          starts: [...page.querySelectorAll('.ex-row .ex-go')].filter((b) => b.textContent === ${JSON.stringify(copy.train.start)}).length, levels: page.querySelectorAll('.ex-row .ex-level').length,
          side: page.dataset.side, quietSwitch: !!page.querySelector('#quiet-only') };
      })()`);
    }
    const mum = seen.tone.rows[0];
    const ok = Object.entries(GROUPS).every(([id, n]) => seen[id].title === groupTitle(id) && seen[id].coloured && seen[id].rows.length === n && seen[id].starts === n && seen[id].levels === 0 &&
        seen[id].side === (WARM.includes(id) ? 'warm' : 'ex') && seen[id].quietSwitch) &&
      /* Build 16: a row's only tag is Quiet; a row that is not quiet has none (and no difficulty line anywhere) */
      mum === copy.train.quietMark && Object.values(seen).every((v) => v.rows.every((r) => r === '' || r === copy.train.quietMark || r === v.range)) && seen.range.range === fill(copy.train.rangeIs, { lo: 'G♯3', hi: 'F4' }).replace('G♯3', keyNameOf(RANGE.lo)).replace('F4', keyNameOf(RANGE.hi));
    check('category', ok, Object.entries(seen).map(([id, v]) => `${v.title} (${v.coloured ? 'in its colour' : 'wrong colour'}): ${v.rows.length} rows, ${v.starts} with Start`).join('; ') +
      `; Mum's row "${mum}"; the range check's row "${seen.range.range}" (want ${keyNameOf(RANGE.lo)} to ${keyNameOf(RANGE.hi)}); titles ${Object.values(seen).map((v) => v.title).join(', ')}`);
  }

  /* 1c. The ready-made sessions came off (Robert, 14 Dec, Build 16): their address lands on Home; the daily warm-up,
         open to everyone, is a row on Train's warm-ups and opens its first step paused */
  if (want('routines-page')) {
    await page.goto(URL_APP + '?load=' + ++loads + '#/home/sessions');
    const home = await page.waitFor(`location.hash === '#/home'`, 5000);
    const list = await page.eval(`!!document.querySelector('#more-routines-list')`);
    /* Warm-ups (the side is kept for the visit), with "Quiet only" off */
    await page.eval(`sessionStorage.setItem('rp.train.side', 'warm'); localStorage.removeItem('rp.train.quiet')`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#train-daily')`, 5000);
    const label = await text('#train-daily strong');
    await page.tap('#train-switch-ex');
    await sleep(200);
    const onEx = await page.eval(`!!document.querySelector('#train-daily')`);
    await page.tap('#train-switch-warm');
    await page.waitFor(`!!document.querySelector('#train-daily')`, 3000);
    await page.tap('#train-daily');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    await sleep(800);
    const at = await page.eval('location.hash');
    const quiet = await page.eval(`window.__probe.started === 0 && !!document.querySelector('#step-end')`);
    check('routines-page', home && !list && label === copy.routineNames.daily && !onEx && at === '#/train/routine/daily/0' && quiet,
      `the old sessions address lands on Home ${home} (a list shown ${list}); Train's warm-ups: "${label}" (on Exercises too ${onEx}); it opened ${at}, paused ${quiet}`);
  }

  /* 2. The exercise page (Robert, 24 Oct): back, the name, its group alone
        as a tag, the pattern card, Goal, How, Start. The card's notes play
        only on its button, with no mic; the current bar lights and the
        syllable shows under the card; a second tap stops them */
  if (want('preview')) {
    await openMum();
    const v = await page.eval(`({ back: !!document.querySelector('.back'), name: document.querySelector('#ex-name')?.textContent,
      tags: [...document.querySelectorAll('#ex-tags .tag')].map((t) => t.textContent), bars: document.querySelectorAll('#pattern .pdash').length,
      lit: document.querySelectorAll('#pattern .pdash[data-now]').length, syl: document.querySelector('#pattern-syl')?.textContent,
      dashes: [...document.querySelectorAll('#pattern .pdash i')].map((d) => { const r = d.getBoundingClientRect(); return { top: r.top, h: r.height, w: r.width }; }),
      gap: document.querySelector('.ex-label').getBoundingClientRect().top - document.querySelector('#pattern').getBoundingClientRect().bottom,
      goal: document.querySelector('#ex-goal')?.textContent, how: [...document.querySelectorAll('#ex-how li')].map((l) => l.textContent),
      start: document.querySelector('#ex-start')?.textContent, more: document.querySelector('#ex-more')?.textContent,
      sheet: !!document.querySelector('#sound-sheet'), anyOctave: !!document.querySelector('#any-octave'), started: window.__probe.started })`);
    await sleep(1500);
    const still = await page.eval(P('started'));
    await page.tap('#pattern-play');
    const played = await page.waitFor(P('started > 0'), 5000);
    const litUp = await page.waitFor(`document.querySelectorAll('#pattern .pdash[data-now]').length === 1`, 3000);
    const sylShown = await text('#pattern-syl');
    const gum = await page.eval(P('gum'));
    await page.tap('#pattern-play');
    const stopped = await page.waitFor(`window.__probe.live.size === 0`, 3000);
    await sleep(200);
    const sylGone = await text('#pattern-syl');
    /* a melody line (Robert, 25 Oct): the top note's dash highest, the first and last (the same note) lowest and level,
       every dash short; every dash as wide as the others, as every note is as long (Robert, 23 Nov); nothing between the card and Goal */
    const d = v.dashes;
    const melody = d.length === 9 && d[4].top < Math.min(...d.filter((_, i) => i !== 4).map((x) => x.top)) && Math.abs(d[0].top - d[8].top) < 1 &&
      d[0].top >= Math.max(...d.map((x) => x.top)) - 1 && d.every((x) => x.h <= 10) && d.every((x) => Math.abs(x.w - d[0].w) < 1);
    check('preview', v.back && v.name === copy.ex.mum.name && v.tags.join('|') === copy.cats.tone && melody && v.gap <= 30 && v.bars === 9 && v.lit === 0 && v.syl === '' &&
      v.goal === copy.ex.mum.goal && JSON.stringify(v.how) === JSON.stringify(CORE.stepsFor('mum')) && v.start === copy.train.start && v.more === copy.train.moreAbout && !v.sheet && !v.anyOctave &&
      v.started === 0 && still === 0 && played && litUp && sylShown === copy.ex.mum.syl && gum === 0 && stopped && sylGone === '',
      `"${v.name}", tags ${v.tags.join(' / ')}; ${v.bars} dashes as a melody line ${melody} (${v.gap.toFixed(0)} px to Goal), none lit; "${v.goal}"; ${v.how.length} steps; "${v.start}", "${v.more}"; ` +
      `the sheet closed ${!v.sheet}, Any octave off the page ${!v.anyOctave}; nothing played before the tap (${still}); on the button: played ${played}, a bar lit ${litUp}, ` +
      `"${sylShown}" under the card, mic asked ${gum}; a second tap stops it ${stopped}, the syllable goes ${sylGone === ''}`);
  }

  /* 2a. Articulation (Robert, 25 Oct): the five vowels on one held note (five
         level dashes), the syllable under the dashes changing note by note */
  if (want('articulation')) {
    await openEx('vowels');
    const v = await page.eval(`({ tag: document.querySelector('#ex-tags .tag')?.textContent, colour: document.querySelector('#ex-tags .tag')?.dataset.colour,
      tops: [...document.querySelectorAll('#pattern .pdash i')].map((d) => d.getBoundingClientRect().top) })`);
    await noSinger();
    await page.tap('#pattern-play');
    const seen = [];
    const end = Date.now() + 6000;
    while (Date.now() < end && seen.length < 5) {
      const s = await text('#pattern-syl');
      if (s && seen[seen.length - 1] !== s) seen.push(s);
      await sleep(40);
    }
    await page.waitFor(P('live.size === 0'), 6000);
    check('articulation', v.tag === copy.cats.words && v.colour === 'words' && v.tops.length === 5 && v.tops.every((t) => Math.abs(t - v.tops[0]) < 1) &&
      JSON.stringify(seen) === JSON.stringify(copy.ex.vowels.syls),
      `"${v.tag}" in its own colour ${v.colour === 'words'}; ${v.tops.length} level dashes ${v.tops.every((t) => Math.abs(t - v.tops[0]) < 1)}; under them, in turn: ${seen.join(', ')}`);
  }

  /* 2a'. Syllables per note (Robert, 27 Oct): La-Ga alternates la, ga a note, as the old app's "la-ga la-ga" */
  if (want('syllables')) {
    /* at Intermediate, the five-note scale (La-Ga opens at Beginner's three notes since 3 Nov) */
    await openEx('laga');
    await page.eval(`localStorage.setItem('rp.level.laga', '2')`);
    await openEx('laga');
    await noSinger();
    await page.tap('#pattern-play');
    const seen = [];
    const end = Date.now() + 6000;
    while (Date.now() < end && seen.length < 9) {
      const i = await page.eval(`[...document.querySelectorAll('#pattern .pdash')].findIndex((d) => d.dataset.now)`);
      const s = await text('#pattern-syl');
      if (i >= 0 && s && (seen.length === 0 || seen[seen.length - 1].i !== i)) seen.push({ i, s });
      await sleep(30);
    }
    await page.waitFor(P('live.size === 0'), 6000);
    const want9 = ['la', 'ga', 'la', 'ga', 'la', 'ga', 'la', 'ga', 'la'];
    const ok = seen.length >= 7 && seen.every(({ i, s }) => s === want9[i]);
    await page.eval(`localStorage.removeItem('rp.level.laga')`);
    check('syllables', ok, `La-Ga's card at Intermediate, note by note: ${seen.map(({ i, s }) => i + 1 + ' ' + s).join(', ')}`);
  }

  /* 2b. The gear's sound sheet: Any octave (off at first, remembered for
         this exercise alone), Count-in sound, Hear yourself and its volume */
  if (want('sound-sheet')) {
    await openMum();
    await page.eval(`Object.keys(localStorage).filter((k) => k.startsWith('rp.anyOctave')).forEach((k) => localStorage.removeItem(k))`);
    await openMum();
    await page.tap('#ex-gear');
    const opened = await page.waitFor(`!!document.querySelector('#sound-sheet')`, 3000);
    const sheet = await page.eval(`({ any: document.querySelector('#sound-sheet #any-octave')?.checked ?? null, count: document.querySelector('#sound-sheet #count-in-sound')?.checked ?? null,
      hear: document.querySelector('#sound-sheet #hear-yourself')?.checked ?? null, vol: document.querySelector('#sound-sheet #monitor-volume')?.value ?? null })`);
    await page.tap('#any-octave');
    await openMum();
    await page.tap('#ex-gear');
    const mumAgain = await page.eval(`document.querySelector('#any-octave')?.checked ?? null`);
    await openEx('mee');
    await page.tap('#ex-gear');
    const mee = await page.eval(`document.querySelector('#any-octave')?.checked ?? null`);
    await page.tap('#ex-gear');
    const closed = await page.eval(`!document.querySelector('#sound-sheet')`);
    await openMum();
    await page.tap('#ex-gear');
    await page.tap('#any-octave');
    check('sound-sheet', opened && sheet.any === false && sheet.count === true && sheet.hear === false && sheet.vol === '70' && mumAgain === true && mee === false && closed,
      `the gear opens it ${opened}: Any octave ${sheet.any}, Count-in sound ${sheet.count}, Hear yourself ${sheet.hear} at ${sheet.vol}; ` +
      `Any octave on for Mum is remembered for Mum ${mumAgain} and not for Mee ${mee === false}; the gear closes it ${closed}`);
  }

  /* 2c. "More about this" opens the old app's why, watch for and care */
  if (want('more-about')) {
    await openMum();
    const before = await page.eval(`!!document.querySelector('#ex-about')`);
    await page.tap('#ex-more');
    const after = await page.waitFor(`!!document.querySelector('#ex-about')`, 3000);
    const a = await page.eval(`({ labels: [...document.querySelectorAll('#ex-about .ex-label')].map((l) => l.textContent), text: document.querySelector('#ex-about').textContent })`);
    await page.tap('#ex-more');
    const gone = await page.eval(`!document.querySelector('#ex-about')`);
    /* Robert, 3 Nov: doing it right, then watch out (its care points at the end), then why it helps */
    const order = a.text.indexOf(copy.about.mum.right) < a.text.indexOf(copy.about.mum.watch) &&
      a.text.indexOf(copy.about.mum.watch) < a.text.indexOf(copy.about.mum.care) && a.text.indexOf(copy.about.mum.care) < a.text.indexOf(copy.about.mum.why);
    check('more-about', !before && after && JSON.stringify(a.labels) === JSON.stringify([copy.train.right, copy.train.watchOut, copy.train.whyHelps]) &&
      order && a.text.includes(copy.about.mum.why) && a.text.includes(copy.about.mum.watch) && a.text.includes(copy.about.mum.care) && gone,
      `closed at first ${!before}; opened ${after} with ${a.labels.join(', ')}, in that order with the care points at the end of watch out ${order}; closed again ${gone}`);
  }

  /* 2c'. The proper name is the title, the plain name a small line under it, on the page and in the list; no "Also called" (Robert, 28 Oct) */
  if (want('titles')) {
    const NAMES = { vfe: ['Vocal Function Exercises', 'Long soft notes'], messa: ['Messa di voce', 'Soft, loud, soft'], penta: ['Pentatonic run', 'Skipping run'],
      chrom: ['Chromatic run', 'Half-step run'], arp19: ['Octave-and-a-half arpeggio', 'Big climb'], staccato: ['Staccato', 'Short bouncy notes'],
      farinelli: ['Farinelli breath', 'Breath counts'], ninetone: ['Nine-tone scale', 'Nine-note scale'] };
    const seen = [];
    for (const [id, [title, plain]] of Object.entries(NAMES)) {
      await openEx(id);
      const got = await page.eval(`(() => { const h = document.querySelector('#ex-name'), p = document.querySelector('#ex-plain');
        return { title: h?.textContent, plain: p?.textContent, under: !!h && h.nextElementSibling === p,
          small: !!h && !!p && parseFloat(getComputedStyle(p).fontSize) < parseFloat(getComputedStyle(h).fontSize) }; })()`);
      if (await page.eval(`!!document.querySelector('#ex-more')`)) await page.tap('#ex-more');
      const also = await page.eval(`/Also called/i.test(document.body.textContent)`);
      seen.push({ id, ok: got.title === title && got.plain === plain && got.under && got.small && !also, got });
    }
    await go('/train');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/breath');
    await page.waitFor(`!!document.querySelector('#ex-vfe')`, 5000);
    const row = await page.eval(`[...document.querySelectorAll('#ex-vfe .ex-text > *')].map((x) => x.textContent)`);
    check('titles', seen.every((x) => x.ok) && row[0] === 'Vocal Function Exercises' && row[1] === 'Long soft notes',
      seen.map((x) => `${x.got.title} / ${x.got.plain}${x.ok ? '' : ' (wrong: ' + JSON.stringify(x.got) + ')'}`).join('; ') + `; in the list: ${row.slice(0, 2).join(' / ')}`);
  }

  /* 2d. The count-in sound (Robert, 24 Oct): a short beep on each of 3, 2,
         1, before the notes; none when off; remembered; nothing after Close */
  if (want('count-in-sound')) {
    const countIn = async () => {
      await noSinger();
      await page.tap('#ex-start');
      await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
      const st = await page.eval(P('starts'));
      const first = st.findIndex((x) => x.seconds > 1);
      await page.tap('#ex-close');
      await page.waitFor(P('live.size === 0'), 3000);
      return { before: st.slice(0, first).filter(isBeep).length, all: st.filter(isBeep).length };
    };
    await openMum();
    const on = await countIn();
    await openMum();
    await page.tap('#ex-gear');
    await page.tap('#count-in-sound');
    const off = await countIn();
    await openMum();
    await page.tap('#ex-gear');
    const remembered = await page.eval(`document.querySelector('#count-in-sound').checked`);
    await page.tap('#count-in-sound');
    await page.tap('#ex-gear');
    /* Close during the count-in: no more beeps, nothing plays */
    await page.tap('#ex-start');
    await page.waitFor(P('starts.length >= 1'), 8000);
    await page.eval(P('mark()'));
    await page.tap('#ex-close');
    const n = await page.eval(P('starts.length'));
    await sleep(2500);
    const later = await page.eval(P('starts.length'));
    const quiet = await quietNow();
    check('count-in-sound', on.before === 3 && on.all === 3 && off.all === 0 && remembered === false && n >= 1 && later === n && quiet,
      `on: ${on.before} beeps before the first note (${on.all} in all); off: ${off.all}; off remembered ${remembered === false}; ` +
      `after Close during the count-in: ${later - n} more sounds, quiet ${quiet}`);
  }

  /* 3. Robert, 1 Oct: nothing starts until Start; the 3-2-1 count-in; the controls while singing (28 Oct): Close, Pause, Restart, the gear */
  if (want('start-only')) {
    await openMum();
    await sleep(2000);
    const before = await page.eval(`({ s: window.__probe.started, gum: window.__probe.gum })`);
    await noSinger();
    await page.tap('#ex-start');
    const counts = new Set();
    const end = Date.now() + 6000;
    while (Date.now() < end) {
      const c = await text('#count-in');
      if (c) counts.add(c);
      if (await page.eval(P('starts.some((x) => x.seconds > 1)'))) break;
      await sleep(60);
    }
    const controls = await page.eval(`[...document.querySelectorAll('#ex-run button')].map((b) => b.id)`);
    await page.tap('#ex-close');
    check('start-only', before.s === 0 && before.gum === 0 && ['3', '2', '1'].every((x) => counts.has(x)) &&
      JSON.stringify(controls) === JSON.stringify(['ex-close', 'ex-pause', 'ex-restart', 'ex-gear-run']),
      `before Start: notes ${before.s}, mic asked ${before.gum}; counted ${[...counts].join(', ')}; controls while singing: ${controls.join(', ')}`);
  }

  /* 3a. On a narrow phone (360 px), every control along the bottom inside the screen (3 Nov) */
  if (want('narrow-controls')) {
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
    await openMum();
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 3000);
    const fits = await page.eval(`(() => { const w = document.documentElement.clientWidth;
      return ['#ex-pause', '#ex-restart', '#ex-gear-run', '#ex-close'].map((q) => { const r = document.querySelector(q)?.getBoundingClientRect();
        return { q, ok: !!r && r.left >= 0 && r.right <= w && r.width >= 44 }; }); })()`);
    await page.tap('#ex-close');
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    check('narrow-controls', fits.every((f) => f.ok), fits.map((f) => `${f.q} ${f.ok ? 'inside' : 'OFF THE SCREEN'}`).join(', '));
  }

  /* Robert, 20 Nov: before every round the piano plays its first note alone
     (the lead), and each bubble starts, is checked and meets the white line
     0.14 s after its piano note. The piano heard: every lead note at its
     place, the round's first note, never a bubble of its own; the white line
     reaching each bubble's start 0.14 s after its note sounded */
  if (want('lead-pause')) {
    await openMum();
    await noSinger();
    await page.eval(`window.__probe.starts.length = 0`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 3000);
    /* the white line's moment as each bubble becomes the one to sing */
    const seen = await page.eval(`new Promise((ok) => { const cv = () => document.querySelector('#bubbles'); const out = {}; let last = -1;
      const t0 = performance.now(); const tick = () => { const c = cv(); if (c) { const k = +c.dataset.current; if (k >= 0 && k !== last && out[k] == null) out[k] = +c.dataset.now; last = k; }
        if (performance.now() - t0 < 14000) requestAnimationFrame(tick); else ok(out); }; tick(); })`);
    const starts = await page.eval(P('starts.filter((x) => x.seconds > 0.2).map((x) => ({ when: x.when, rate: x.rate, stopAt: x.stopAt ?? null }))'));
    const bubbles = await page.eval(`+document.querySelector('#bubbles').dataset.visible`);
    await page.tap('#ex-close');
    /* the piano, from its first sound: leads and notes in order */
    const z = starts.length ? starts[0].when : 0;
    const heard = starts.map((s) => ({ at: s.when - z, rate: s.rate }));
    const want2 = [];
    MUM.slice(0, 18).forEach((n, i) => { if (i % 9 === 0) want2.push({ at: n.lead, m: n.m, lead: true }); want2.push({ at: n.piano, m: n.m }); });
    const placed = want2.every((w, i) => heard[i] && Math.abs(heard[i].at - w.at) < 0.02);
    /* the lead is the round's first note: the same sample at the same rate */
    const sameNote = want2.every((w, i) => !w.lead || (heard[i] && heard[i + 1] && Math.abs(heard[i].rate - heard[i + 1].rate) < 1e-6));
    /* each bubble the one to sing when the line reaches it: 0.14 s after the piano */
    const lags = Object.entries(seen).filter(([k]) => +k < 18).map(([k, at]) => at - MUM[+k].piano);
    const onLine = lags.length >= 10 && lags.every((d) => d >= LAG - 0.04 && d <= LAG + 0.04);
    check('lead-pause', placed && sameNote && onLine && bubbles > 0,
      `the piano's first ${want2.length} sounds at ${heard.slice(0, want2.length).map((h) => h.at.toFixed(2)).join(' ')} s, wanted ${want2.map((w) => (w.lead ? 'lead ' : '') + w.at.toFixed(2)).join(' ')} ${placed}; ` +
      `each lead the round's own first note ${sameNote}; the line meets each bubble ${lags.map((d) => d.toFixed(2)).join(' ')} s after its note (wanted ${LAG}) ${onLine}`);
  }

  /* 20 Nov: a note held longer than its piano recording (about 3 s) lasts
     its whole length: the run ends when Sustain's last 8 s hold is let go,
     not when its recording runs out 3 s in (it then never counted) */
  if (want('last-hold')) {
    await go('/train', RANGE);
    await page.eval(`localStorage.setItem('rp.level.sustain', '1')`);
    await openEx('sustain');
    await noSinger();
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano)`);
    const last = Math.max(...round.map(([, t, d]) => t + d));
    await page.eval(`window.__probe.starts.length = 0`);
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 0.2)'), 12000);
    const t0 = Date.now();
    await result(last * 1000 + 15000);
    const ran = (Date.now() - t0) / 1000;
    await page.eval(`localStorage.removeItem('rp.level.sustain')`);
    check('last-hold', ran >= last - 0.3 && ran <= last + 2,
      `the last hold let go at ${last.toFixed(1)} s; the run ended ${ran.toFixed(1)} s after the first piano note (its recording alone runs out about 5 s sooner)`);
  }

  /* Robert, 21 Nov: the level sets how exact and how fast. Mum, which had
     one level: three in the gear, remembered; at Beginner its bubbles 1.3
     rows tall and a notch slower (96 a minute), at Advanced 0.7 rows and a
     notch faster (144); sung right at Advanced by a real voice, it counts,
     and the result says the level and keeps it. Hold the note's bubble is
     its own band (0.35 either side at Intermediate), what it scores. */
  if (want('levels')) {
    const look = async (id, level) => {
      await go('/train');
      await page.eval(`localStorage.setItem('rp.level.${id}', '${level}')`);
      await openEx(id);
      const piano = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano).filter((n) => !n[3])`);
      return { piano, beat: +(piano[1][1] - piano[0][1]).toFixed(3) };
    };
    await go('/train');
    await page.eval(`localStorage.removeItem('rp.level.mum')`);
    await openEx('mum');
    await page.tap('#ex-gear');
    const options = await page.eval(`[...document.querySelectorAll('#jump-level .choice')].map((b) => b.textContent + (b.getAttribute('aria-checked') === 'true' ? '*' : ''))`);
    await page.tap('#level-3');
    const kept = await page.eval(`localStorage.getItem('rp.level.mum')`);
    const seen = {};
    for (const level of [1, 3]) {
      const { piano, beat } = await look('mum', level);
      await noSinger();
      await page.tap('#ex-start');
      await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 9000);
      const d = await page.eval(`(() => { const x = document.querySelector('#bubbles').dataset; return { bubble: +x.bubble, row: +x.row, within: +x.within }; })()`);
      await page.tap('#ex-close');
      seen[level] = { beat, ...d, piano };
    }
    /* sung right at Advanced, at the arrival a singer's takes show */
    await look('mum', 3);
    await singer(sing(seen[3].piano.map(([m, t, d]) => ({ m, t: t + 0.09, d }))));
    await page.tap('#ex-start');
    await result(exLength(seen[3].piano.map(([m, t, d]) => ({ m, t, d }))) * 1000 + 15000);
    const sc = await scoreOf();
    const said = await text('#ex-level');
    const row = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]').find((r) => r.app_ex_id === 'mum')`);
    /* Hold the note at Intermediate: the bubble is the 0.35 band it scores */
    await go('/train');
    await page.eval(`localStorage.setItem('rp.level.holdnote', '2')`);
    await openEx('holdnote');
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`+(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 9000);
    const hold = await page.eval(`(() => { const x = document.querySelector('#bubbles').dataset; return { bubble: +x.bubble, row: +x.row, within: +x.within }; })()`);
    await page.tap('#ex-close');
    for (const id of ['mum', 'holdnote']) await page.eval(`localStorage.removeItem('rp.level.${id}')`);
    const near = (a, b) => Math.abs(a - b) <= 0.15;
    check('levels', options.join('|') === 'Beginner*|Intermediate|Advanced' && kept === '3' &&
      seen[1].beat === 0.625 && near(seen[1].bubble, seen[1].row * 1.3) && Math.abs(seen[3].beat - 60 / 144) < 0.002 && near(seen[3].bubble, seen[3].row * 0.7) &&
      !!sc && sc.hits >= sc.n * 0.85 && said === 'Sung at Advanced' && row?.level === 3 && row?.label === 'Mum' &&
      near(hold.within, 0.35) && near(hold.bubble, hold.row * 0.7),
      `the gear offers ${options.join(', ')}, Advanced picked and kept ${kept === '3'}; Beginner: a beat ${seen[1].beat} s, bubbles ${seen[1].bubble} px on ${seen[1].row} px rows; ` +
      `Advanced: a beat ${seen[3].beat} s, bubbles ${seen[3].bubble} px; sung right at Advanced ${sc ? sc.hits + ' of ' + sc.n : '-'}, the result says "${said}", kept as ${row?.label} (level ${row?.level}); ` +
      `Hold the note at Intermediate: bubbles ${hold.bubble} px on ${hold.row} px rows`);
  }

  /* Robert, 21 Nov: the lead note isn't scored, but the singer's line draws
     while it plays, so the note can be found before the round starts. A
     real voice sings each lead note and nothing else: before each of the
     first two rounds' first sung note, the line has drawn on the map, and
     nothing has been scored. */
  if (want('lead-line')) {
    await openMum();
    const all = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano)`);
    const leads = all.filter((n) => n[3]).map(([m, t, d]) => ({ m, t, d }));
    const sungAt = all.filter((n) => !n[3]).map((n) => n[1]);
    /* each round's first sung note: the first piano note after each lead */
    const firstSung = leads.map((l) => sungAt.find((t) => t >= l.t + l.d - 1e-6));
    await singer(sing(leads.map((l) => ({ ...l, t: l.t + 0.05, d: l.d - 0.1 }))));
    await page.eval(`window.__seen = []; (function tick() { const c = document.querySelector('#bubbles'); if (c) window.__seen.push({ now: +c.dataset.now, you: +c.dataset.you, hits: +c.dataset.hits }); requestAnimationFrame(tick); })()`);
    await page.tap('#ex-start');
    await page.waitFor(`(window.__seen || []).some((x) => x.now > ${(firstSung[1] ?? 0) + 0.2})`, 20000);
    const seen = await page.eval(`window.__seen`);
    await page.tap('#ex-close');
    /* the line drawn by the end of each of the first two leads (just before its round's first note), and drawn more during the second */
    const by = (t) => seen.filter((x) => x.now < t - 0.05).pop() ?? { you: 0, hits: 0 };
    const r1 = by(firstSung[0]), endR1 = by(leads[1].t), r2 = by(firstSung[1]);
    check('lead-line', r1.you > 0 && r2.you > endR1.you && r1.hits === 0,
      `a real voice singing only the lead notes: ${r1.you} points of the line drawn before round 1's first note, ${r2.you - endR1.you} more during round 2's lead; scored by then: ${r1.hits}`);
  }

  /* Robert, 20 Nov: one zoom everywhere, the same on every exercise and
     every round; a round too tall for it is followed, never zoomed; the
     bubbles exactly the band that counts. Five-note scales, the octave,
     the biggest pattern (19 half steps), a held note, Match the note */
  if (want('one-zoom')) {
    const views = [];
    for (const [id, level] of [['mum', 1], ['arp19', 3], ['sustain', 1], ['straw', 3], ['guh', 2], ['matchtone', 1]]) {
      await go('/train', RANGE);
      await page.eval(`localStorage.setItem('rp.level.${id}', '${level}')`);
      await openEx(id);
      await noSinger();
      await page.tap('#ex-start');
      await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 9000);
      const look = [];
      for (let k = 0; k < 8; k++) {
        look.push(await page.eval(`(() => { const d = document.querySelector('#bubbles').dataset; return { lo: +d.viewLo, hi: +d.viewHi, zoom: +d.zoom, bubble: +d.bubble, row: +d.row, within: +d.within, now: +d.now,
          map: document.querySelector('#bubbles').getBoundingClientRect().height }; })()`));
        await sleep(450);
      }
      await page.tap('#ex-close');
      views.push({ id, look });
    }
    /* the levels set back as they were, for the checks after */
    await page.eval(`['mum', 'arp19', 'sustain', 'straw', 'guh', 'matchtone'].forEach((id) => localStorage.removeItem('rp.level.' + id))`);
    const all = views.flatMap((v) => v.look);
    /* one spacing between notes: 30 px a half step on every map, whatever its height */
    const oneZoom = all.every((v) => Math.abs(v.row - 30) <= 0.3);
    /* each bubble the band at its level (Robert, 21 Nov): 2 x within rows tall */
    const bands = all.every((v) => Math.abs(v.bubble - v.row * 2 * v.within) <= 0.15);
    /* the biggest pattern: the view moves to follow it */
    const big = views.find((v) => v.id === 'arp19').look;
    const follows = Math.max(...big.map((v) => v.lo)) - Math.min(...big.map((v) => v.lo)) >= 1;
    check('one-zoom', oneZoom && bands && follows,
      views.map((v) => `${v.id}: ${[...new Set(v.look.map((x) => x.row.toFixed(1)))].join('/')} px a half step, ${[...new Set(v.look.map((x) => x.zoom.toFixed(1)))].join('/')} half steps in view, view from ${v.look.map((x) => x.lo.toFixed(1)).join(' ')}`).join('; ') +
      `; one zoom ${oneZoom}; every bubble one row tall ${bands}; the biggest pattern followed ${follows}`);
  }

  /* Robert, 23 Nov: "short notes must not be chopped": Bwoop's, Staccato's
     and Consonant pops' piano keys are held for their whole note, each let
     go as the next is pressed (one after another at the pattern's timing),
     while the bubbles stay a quarter second at most (20 Nov); a long note as
     long as its beat. The fade every key is let go with is the engine's own,
     one for every note (unit:web-engine, and the waveforms of tests/lab-audio) */
  if (want('short-piano')) {
    const lens = {};
    for (const id of ['bwoop', 'staccato', 'pops', 'mum']) {
      await openEx(id);
      await noSinger();
      await page.eval(`window.__probe.starts.length = 0`);
      const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
      const leads = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano).map((n) => n[3] === 1)`);
      await page.tap('#ex-start');
      await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 9000);
      await sleep(2500);
      const st = await page.eval(P('starts.filter((x) => x.seconds > 0.2 && x.stopAt != null).map((x) => [x.when, x.stopAt])'));
      await page.tap('#ex-close');
      /* the engine stops a source 0.3 s after letting it go (the fade's room): its key is down for what is left */
      const keys = st.filter((_, i) => !leads[i]).slice(0, 5);
      lens[id] = { piano: keys.map(([w, s]) => +(s - 0.3 - w).toFixed(3)), next: keys.slice(1).map(([w], k) => +(w - keys[k][0]).toFixed(3)),
        bubbles: round.slice(0, 5).map((n) => +n[2].toFixed(3)) };
    }
    const whole = ['bwoop', 'staccato', 'pops', 'mum'].every((id) => lens[id].piano.length >= 5 && lens[id].next.every((d, k) => Math.abs(d - lens[id].piano[k]) < 0.01));
    const shortSung = ['bwoop', 'staccato', 'pops'].every((id) => lens[id].bubbles.every((x) => x <= 0.25 + 0.001) && lens[id].piano.every((x) => x > 0.3));
    const long = lens.mum.piano.every((x) => x >= 0.49) && lens.mum.bubbles.every((x) => x >= 0.49);
    check('short-piano', whole && shortSung && long, Object.entries(lens).map(([id, v]) => `${id}: keys down ${v.piano.join(' ')} s, the next pressed after ${v.next.join(' ')} s, bubbles ${v.bubbles.join(' ')} s`).join('; '));
  }

  /* Robert, 23 Nov: the lead note lasts exactly as long as one note of the
     round at the level picked, so it is shorter at Advanced: for a round
     starting on C, C on its own, then the round from C */
  if (want('lead-levels')) {
    const out = [];
    for (const level of [1, 2, 3]) {
      await go('/train');
      await page.eval(`localStorage.setItem('rp.level.mum', '${level}')`);
      await openEx('mum');
      await noSinger();
      await page.eval(`window.__probe.starts.length = 0`);
      const marks = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano).map((n) => n[3] === 1)`);
      await page.tap('#ex-start');
      await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 9000);
      await sleep(2000);
      const st = await page.eval(P('starts.filter((x) => x.seconds > 0.2 && x.stopAt != null).map((x) => [x.when, x.stopAt, x.rate])'));
      await page.tap('#ex-close');
      const len = ([w, s]) => s - 0.3 - w;
      out.push({ level, lead: len(st[0]), first: len(st[1]), second: len(st[2]), same: Math.abs(st[0][2] - st[1][2]) < 1e-6, isLead: marks[0] && !marks[1], butted: Math.abs(st[1][0] - st[0][1] + 0.3) < 0.005 });
    }
    await page.eval(`localStorage.removeItem('rp.level.mum')`);
    const ok = out.every((o) => o.isLead && o.same && o.butted && Math.abs(o.lead - o.first) < 0.005 && Math.abs(o.first - o.second) < 0.005) &&
      out[0].lead > out[1].lead && out[1].lead > out[2].lead;
    check('lead-levels', ok, out.map((o) => `level ${o.level}: the lead ${o.lead.toFixed(3)} s, the round's first note ${o.first.toFixed(3)} s and second ${o.second.toFixed(3)} s; the lead its first note ${o.same}, the round right after it ${o.butted}`).join('; '));
  }

  /* 3b. The singing screen (Robert, 24 Oct): the note map fills the screen,
         the ladder of note names at the left, every bubble with its syllable,
         the current one no bigger, the dots along the bottom one per rung */
  if (want('singing-screen')) {
    await openMum();
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(600);
    const look = () => page.eval(`(() => {
      const run = document.querySelector('#ex-run').getBoundingClientRect(), cv = document.querySelector('#bubbles'), c = cv.getBoundingClientRect();
      const bar = document.querySelector('#ex-pause')?.getBoundingClientRect();
      return { top: run.top, height: run.height, inner: innerHeight, canvas: c.height, ...cv.dataset, bar: bar ? Math.round(bar.bottom) : null,
        barTop: bar ? Math.round(bar.top) : null, mapEnd: Math.round(c.bottom),
        dots: document.querySelectorAll('#ex-dots .dot').length, done: document.querySelectorAll('#ex-dots .dot[data-done]').length,
        now: [...document.querySelectorAll('#ex-dots .dot')].findIndex((d) => d.dataset.now) };
    })()`);
    const a = await look();
    /* the current bubble measured while a note is current (none is during the lead) */
    await page.waitFor(`+document.querySelector('#bubbles').dataset.current >= 0`, 8000);
    const n = await look();
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 12000);
    const b = await look();
    await sleep(1500);
    const c = await look();
    await page.tap('#ex-close');
    const rungs = MUM.length / 9;
    /* one zoom (Robert, 20 Nov): 30 px a half step, as many as the map holds, on every rung, centred on
       the first rung's notes, then gliding up a half step with the second, never in one jump */
    const r0 = MUM.slice(0, 9), r1 = MUM.slice(9, 18);
    const near = (x, y) => Math.abs(+x - y) <= 0.3;
    const mid = (r) => (Math.min(...r.map((n) => n.m)) + Math.max(...r.map((n) => n.m))) / 2;
    const zoomed = [a, c].every((v) => near(+v.viewHi - +v.viewLo, (v.canvas - 12) / 30) && Math.abs(+v.row - 30) <= 0.3) && near((+a.viewLo + +a.viewHi) / 2, mid(r0)) && near((+c.viewLo + +c.viewHi) / 2, mid(r1));
    const glided = +c.viewStep > 0 && +c.viewStep <= 0.3;
    /* each bubble exactly the band that counts: one row, within half a half step either side; the current one no taller */
    /* the line at each note broken around a syllable inside it, so no word looks crossed out */
    const band = Math.abs(+a.bubble - +a.row * 2 * +a.within) <= 0.15 && +n.current >= 0 && +n.nowBubble === +n.bubble && +a.crossed === 0 && +c.crossed === 0;
    /* at 30 px a row there is room for every white key's name: as many names as white keys in view */
    let whites = 0;
    for (let m = Math.ceil(+a.viewLo); m <= Math.floor(+a.viewHi); m++) if (![1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) whites++;
    /* the map smaller, to make room for the controls along the bottom (Robert, 28 Oct), and still the larger part of the screen */
    /* above the menu, which stays on every screen since 13 Nov (Robert); the bubbles a little smaller for it (44 px at 390 x 844 before, 39 after), and back to 40 on 16 Nov, inside rows of 42 px or more */
    const parts = { top: a.top <= 1, tall: a.height >= a.inner - 70, map: a.canvas >= 0.55 * a.inner, above: a.mapEnd != null && a.bar != null && a.mapEnd < a.barTop && a.bar <= a.inner,
      labelled: +a.visible > 0 && a.labelled === a.visible, names: +a.names >= 6 && +a.names === whites, band, row: +a.row >= 20, dots: a.dots === rungs && a.now === 0 && a.done === 0 && b.done === 1 && b.now === 1, zoomed, glided };
    const wrong = Object.keys(parts).filter((k) => !parts[k]);
    check('singing-screen', wrong.length === 0,
      `fills the screen above the menu: top ${a.top}, ${a.height} of ${a.inner} px, the map ${a.canvas} px down to ${a.mapEnd}, the controls under it from ${a.barTop} to ${a.bar} px; ${a.labelled} of ${a.visible} bubbles with their syllable; ` +
      `${a.names} note names for ${whites} white keys in view; bubbles ${a.bubble} px on ${a.row} px rows, the current ${n.nowBubble} px (note ${n.current}), ${a.crossed} syllables crossed by the note's line; ${a.dots} dots for ${rungs} rungs, the first current; later ${b.done} done, the second current ${b.now === 1}; ` +
      `the view ${a.viewLo}-${a.viewHi} on the first rung, ${c.viewLo}-${c.viewHi} on the second ${zoomed}, in steps of at most ${c.viewStep} of a semitone ${glided}` + (wrong.length ? `; NOT: ${wrong.join(', ')}` : ''));
  }

  /* 4. Sung right, by a real voice: the bubbles fill and the score says so */
  if (want('ladder-sung')) {
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    const shown = await result(exLength(MUM) * 1000 + 12000);
    const s = await scoreOf();
    const saved = await page.waitFor(`!!document.querySelector('#ex-saved')`, 8000) ? await text('#ex-saved') : null;
    check('ladder-sung', shown && s && s.n === MUM.length && s.hits >= Math.ceil(0.8 * s.n) && /Saved/.test(saved || ''),
      `${MUM.length} notes sung by a real voice: "${await text('#ex-score')}"; "${saved}"`);
  }

  /* 5. Sung three semitones off: the score says so */
  if (want('ladder-wrong')) {
    await openMum();
    await singer(sing(MUM, { shift: 3 }));
    await page.tap('#ex-start');
    await result(exLength(MUM) * 1000 + 12000);
    const s = await scoreOf();
    check('ladder-wrong', s && s.hits <= Math.floor(0.2 * s.n), `the same voice three semitones off: "${await text('#ex-score')}"`);
  }

  /* 6. An octave down: wrong, octave exact; right with Any octave */
  if (want('any-octave')) {
    const low = sing(MUM, { shift: -12 });
    await openMum();
    await page.eval(`localStorage.removeItem('rp.anyOctave.mum')`);
    await openMum();
    await singer(low);
    await page.tap('#ex-start');
    await result(exLength(MUM) * 1000 + 12000);
    const exact = await scoreOf();
    await openMum();
    await page.tap('#ex-gear');
    await page.tap('#any-octave');
    await page.tap('#ex-gear');
    await singer(low);
    await page.tap('#ex-start');
    await result(exLength(MUM) * 1000 + 12000);
    const any = await scoreOf();
    await page.eval(`localStorage.removeItem('rp.anyOctave.mum')`);
    check('any-octave', exact && any && exact.hits <= Math.floor(0.2 * exact.n) && any.hits >= Math.ceil(0.8 * any.n),
      `an octave down: exact "${exact ? exact.hits + ' of ' + exact.n : '-'}", with Any octave "${any ? any.hits + ' of ' + any.n : '-'}"`);
  }

  /* 7. A held note (Sustained note, 8 s): five notes through the range, each held by a real voice */
  if (want('hold')) {
    const a = RANGE.lo + 3, b = Math.max(a, RANGE.hi - 3);
    const notes = Array.from({ length: 5 }, (_, i) => ({ m: Math.round(a + ((b - a) * i) / 4), t: i * 11, d: 8 }));
    await openEx('sustain');
    await singer(sing(notes));
    await page.tap('#ex-start');
    await result(exLength(notes) * 1000 + 15000);
    const s = await scoreOf();
    check('hold', s && s.n === 5 && s.hits >= 4, `five held notes, sung: "${await text('#ex-score')}"`);
  }

  /* 8. The timed hiss: times itself from the first sound, stops after a second of quiet, the result stays */
  if (want('timed')) {
    const held = sing([{ m: HOME, t: 0, d: 6 }], { lead: 6, tail: 4 });
    await openEx('hiss');
    await singer(held, true);
    await page.tap('#ex-start');
    const shown = await result(25000);
    const secs = parseFloat((await text('#ex-score')) || 'NaN');
    await sleep(2500);
    const stays = await page.eval(`!!document.querySelector('#ex-result')`);
    const quiet = await quietNow();
    check('timed', shown && Math.abs(secs - 6) <= 0.6 && stays && quiet,
      `six seconds of real voice: "${await text('#ex-score')}"; the result stays ${stays}; silence and the mic closed ${quiet}`);
  }

  /* 9. The breath cycle: in, suspend, out, at a count a second; Done, and nothing scored */
  if (want('cycle')) {
    await openEx('farinelli');
    await page.tap('#ex-start');
    await sleep(500);
    const a = await text('#ex-phase');
    await sleep(4200);
    const b = await text('#ex-phase');
    const mic = await page.eval(P('gum'));
    await page.tap('#ex-done');
    await result(3000);
    const un = await text('#ex-unscored');
    check('cycle', a === copy.train.cycleIn && b === copy.train.cycleHold && mic === 0 && un === copy.train.notScored,
      `"${a}", then "${b}"; mic asked ${mic}; after Done: "${un}"`);
  }

  /* 10. A guided exercise, the Posture check (Robert, 3 Nov): its steps and a clock, no pitch line; Done; not scored */
  if (want('guided')) {
    await openEx('posture');
    const need = await text('#ex-needs');
    await page.tap('#ex-start');
    await sleep(2200);
    const clock = await text('#ex-clock');
    const run = await page.eval(`({ steps: document.querySelectorAll('#ex-run .ex-steps li').length, map: !!document.querySelector('#bubbles'), mic: window.__probe.gum,
      line: document.querySelector('#ex-cue')?.textContent ?? null })`);
    await page.tap('#ex-done');
    await result(3000);
    const un = await text('#ex-unscored');
    check('guided', clock === '0:02' && un === copy.train.notScored && need === copy.ex.posture.need && run.steps === copy.about.posture.steps.length &&
      !run.map && run.mic === 0 && run.line === null,
      `Posture check: "You'll need: ${need}"; while doing it: ${run.steps} steps, the clock at ${clock}, a pitch line ${run.map}, mic asked ${run.mic}, a reminder ${run.line}; after Done: "${un}"`);
  }

  /* 13 Nov, Robert's phone: after the tension check, Next took him to Posture check, and
     there Next did nothing. Signed in, on the phone-sized Android Chrome: each Next moves on to
     the next exercise in the group, and a tap on it always leads somewhere new. */
  if (want('next-moves-on')) {
    if (ONLINE) await signIn();
    await openEx('tensioncheck');
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
    await page.tap('#ex-close');
    await result(3000);
    const ticks = await page.eval(`!!document.querySelector('#tension-ticks')`);
    await page.tap('#ex-next');
    await sleep(800);
    const after1 = await page.eval(`({ hash: location.hash, name: document.querySelector('#ex-name')?.textContent })`);
    await openEx('posture');
    await page.tap('#ex-start');
    await sleep(600);
    await page.tap('#ex-done');
    await result(3000);
    await page.tap('#ex-next');
    await sleep(800);
    const after2 = await page.eval(`({ hash: location.hash, name: document.querySelector('#ex-name')?.textContent, result: !!document.querySelector('#ex-result') })`);
    check('next-moves-on', ticks && after1.hash.endsWith('/train/ex/' + NEXT_AFTER.tensioncheck) && after2.hash.endsWith('/train/ex/' + NEXT_AFTER.posture) && !after2.result,
      `signed in ${ONLINE}; the tension check's result (ticks ${ticks}), Next: ${after1.hash} "${after1.name}"; Posture check done, Next: ${after2.hash} "${after2.name}", ` +
      `still on its result ${after2.result}`);
  }

  /* 11. The range check: four seconds low, four high, by a real voice; kept, and shown on Train */
  if (want('range-check', 'range-used')) {
    const lowM = HOME - 7, highM = HOME + 8;
    const voice = sing([{ m: lowM, t: 0, d: 5.5 }, { m: highM, t: 5.5, d: 6 }], { lead: 5, tail: 2 });
    await go('/train', null);
    await page.eval(`localStorage.removeItem('rp.range'); localStorage.removeItem('rp_range')`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/range');
    await page.waitFor(`!!document.querySelector('#range-value')`, 5000);
    const before = await text('#range-value');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/rangecheck');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const rangeRows = () => page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]').filter((r) => r.app_ex_id === 'rangecheck').length`);
    const rowsBefore = await rangeRows();
    await singer(voice, true);
    await page.tap('#ex-start');
    const shown = await result(30000);
    await sleep(500);
    /* one range test, one result (Big build 8, Part 2: it saved two, and the week counted both) */
    const newRows = (await rangeRows()) - rowsBefore;
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.range') || 'null')`);
    const said = await text('#ex-score');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/range');
    await page.waitFor(`!!document.querySelector('#range-value')`, 5000);
    const after = await text('#range-value');
    if (want('range-check')) {
      check('range-check', before === copy.train.notMeasured && shown && kept && Math.abs(kept.lo - lowM) <= 1 && Math.abs(kept.hi - highM) <= 1 && kept.by === 'test' &&
        after && after !== copy.train.notMeasured && newRows === 1,
        `before: "${before}"; sung ${lowM} low and ${highM} high: kept ${kept ? kept.lo + '-' + kept.hi + ' by ' + kept.by : 'nothing'}; said "${said}"; Train now "${after}"; results saved ${newRows}`);
    }
    if (want('range-used') && kept) {
      /* the ladder now climbs that range: its first note, as heard at the
         speaker and read by the test's own pitch reader, is one above the bottom */
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/mum');
      await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
      await noSinger();
      await page.eval(`Object.assign(window.__rec, { on: true, chunks: [] })`);
      await page.tap('#pattern-play');
      await page.waitFor(P('live.size > 0'), 5000);
      await sleep(400);
      await page.eval(`window.__rec.on = false`);
      await page.tap('#pattern-play');
      const raw = join(tmp, 'heard.f32');
      writeFileSync(raw, Buffer.from(await page.eval(`window.__rec.take()`), 'base64'));
      const heardPcm = pcm(FFMPEG, raw, [], ['-f', 'f32le', '-ar', String(await page.eval(`window.__rec.rate`)), '-ac', '1']);
      const heard = firstNote(heardPcm, 0.1);
      if (process.env.DEBUG) console.log(pitchTrack(heardPcm).filter((_, i) => i % 5 === 0).map((v) => (Number.isFinite(v) ? v.toFixed(1) : '-')).join(' '));
      check('range-used', !!heard && Math.abs(heard.m - (kept.lo + 1)) < 0.3,
        `the range kept ${kept.lo}-${kept.hi}: the first note heard at ${heard ? heard.m.toFixed(2) : '?'}; one above the bottom is ${kept.lo + 1}`);
    }
  }

  /* 12. Mic refused (a browser that has been told no): the exercise plays
         on, "Carry on without it", and nothing is scored */
  if (want('mic-refused')) {
    const no = await launch({ mic: SILENCE, allowMic: false });
    try {
      await no.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'denied', origin: ORIGIN });
      const p = no.page;
      await p.addInitScript(ANDROID);
      await p.addInitScript(PROBE);
      await p.goto(URL_APP + '#/train');
      await p.waitFor(`!!document.querySelector('#train-switch')`, 8000);
      await p.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...RANGE, at: '2026-10-23T00:00:00Z', by: 'test' }))})`);
      await p.goto(URL_APP + '?again=1#/train/ex/mum');
      await p.waitFor(`!!document.querySelector('#ex-start')`, 8000);
      await p.tap('#ex-start');
      const said = await p.waitFor(`document.querySelector('#mic-line')?.textContent.includes(${JSON.stringify(copy.song.micRefused)})`, 8000);
      const carry = await p.eval(`!!document.querySelector('#carry-on')`);
      const plays = await p.waitFor(`window.__probe.started > 0`, 6000);
      await p.waitFor(`!!document.querySelector('#ex-result')`, exLength(MUM) * 1000 + 12000);
      await sleep(1500);
      /* Build 19, Part 1, item 2: the result with no mic is one line only, "Done, not scored: no microphone." */
      const lines = await p.eval(`[...document.querySelectorAll('#ex-result p')].filter((x) => x.offsetParent !== null).map((x) => x.textContent)`);
      /* a sung exercise carries on by itself with the notes playing: no "Carry on without it" to tap (Build 18, Part 2, item 9) */
      check('mic-refused', said && !carry && plays && JSON.stringify(lines) === JSON.stringify([copy.step.doneNoScore]) && p.errors.length === 0,
        `said ${said}, "Carry on without it" shown ${carry} (none: it carries on by itself); the notes played ${plays}; the result's lines: ${JSON.stringify(lines)}`);
    } finally {
      await no.close();
    }
  }

  /* 13. Close: silence and the mic closed at once, back to the preview */
  if (want('close')) {
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    await page.waitFor(P('live.size > 0'), 8000);
    await sleep(1000);
    await page.eval(P('mark()'));
    await page.tap('#ex-close');
    const quiet = await page.waitFor(P('quietAt !== null'), 2000);
    const ms = quiet ? await page.eval(`Math.round(window.__probe.quietAt - window.__probe.actionAt)`) : null;
    const preview = await page.eval(`!!document.querySelector('#ex-start')`);
    check('close', quiet && ms >= 0 && ms <= 300 && preview, quiet ? `silence and the mic closed in ${ms} ms; back to the preview ${preview}` : 'still playing, or the mic still open, 2 s after closing');
  }

  /* 14. A routine never moves on by itself; each step opens paused; End session */
  if (want('routine')) {
    await go('/train');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/cooldown/0');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const step1 = await text('#step-of');
    const label = await text('#step-label');
    /* Straw is sung now (Robert, 3 Nov), at the Cool-down's level, 1-2-3-2-1: sung through, then its result */
    /* a routine's step shows no pattern card (Build 18: nothing else on a step): its first round's notes, from Start */
    const strawLevel = await page.eval(`Number(document.querySelector('#ex-start')?.dataset.pattern ?? 0)`);
    await noSinger();
    await page.tap('#ex-start');
    await result(60000);
    const next = await text('#ex-next');
    await sleep(3000);
    const stayed = await page.eval(`location.hash`);
    await page.tap('#ex-next');
    await page.waitFor(`document.querySelector('#ex-name')?.textContent === ${JSON.stringify(copy.ex.hum.name)}`, 5000);
    await sleep(1500);
    const paused = await page.eval(`({ s: window.__probe.started, live: window.__probe.live.size, start: !!document.querySelector('#ex-start'), end: !!document.querySelector('#step-end') })`);
    await page.tap('#step-end');
    const home = await page.waitFor(`location.hash === '#/train'`, 3000);
    check('routine', label === copy.routineNames.cooldown && (step1 || '').startsWith('Step 1 of 3 · ') && strawLevel === 5 && next === fill(copy.step.next, { name: copy.ex.hum.name }) &&
      stayed === '#/train/routine/cooldown/0' && paused.live === 0 && paused.start && paused.end && home,
      `"${step1}", Straw at the Cool-down's level (${strawLevel} notes, 1-2-3-2-1); after it: "${next}", and three seconds later still on that step ${stayed === '#/train/routine/cooldown/0'}; ` +
      `the next step paused (playing ${paused.live}, Start ${paused.start}, End session ${paused.end}); End session back to Train ${home}`);
  }

  /* 3 Nov (Robert's spec). The exercise page: title, plain line, You'll
     need, How to do it as numbered steps, Start; behind More about this,
     doing it right, watch out (care at its end), why it helps */
  if (want('page-layout')) {
    await openEx('laga');
    const v = await page.eval(`(() => {
      const main = document.querySelector('main');
      const order = ['#ex-name', '#ex-goal', '#ex-needs', '#ex-how', '#ex-start'].map((q) => document.querySelector(q));
      const tops = order.map((el) => (el ? el.getBoundingClientRect().top : NaN));
      return { title: order[0]?.textContent, line: order[1]?.textContent, need: order[2]?.textContent,
        steps: [...document.querySelectorAll('#ex-how li')].map((l) => l.textContent), numbered: document.querySelector('#ex-how')?.tagName,
        inOrder: tops.every((t, i) => i === 0 || t > tops[i - 1]), labels: [...main.querySelectorAll('.ex-label')].map((l) => l.textContent) };
    })()`);
    await page.tap('#ex-more');
    const a = await page.eval(`[...document.querySelectorAll('#ex-about .ex-label')].map((l) => l.textContent)`);
    const ok = v.title === copy.ex.laga.name && v.line === copy.ex.laga.goal && v.need === copy.ex.laga.need && v.numbered === 'OL' &&
      JSON.stringify(v.steps) === JSON.stringify(CORE.stepsFor('laga')) && v.inOrder && JSON.stringify(v.labels) === JSON.stringify([copy.train.need, copy.train.howTo]) &&
      JSON.stringify(a) === JSON.stringify([copy.train.right, copy.train.watchOut, copy.train.whyHelps]);
    check('page-layout', ok, `"${v.title}", "${v.line}", You'll need "${v.need}", ${v.steps.length} numbered steps, then Start, in that order ${v.inOrder}; ` +
      `on the page: ${v.labels.join(', ')}; behind More about this: ${a.join(', ')}`);
  }

  /* 3 Nov: levels inside La-Ga, Bratty Nay and Straw, picked in the gear's
     sheet and remembered for that exercise; the list row shows the span; a
     routine uses its own level */
  if (want('levels')) {
    await openEx('laga');
    await page.eval(`localStorage.removeItem('rp.level.laga'); localStorage.removeItem('rp.level.nay')`);
    await openEx('laga');
    /* the first round's notes: the pattern card's dashes, or (a routine's step has no card: Build 18) Start's own count */
    const dashes = () => page.eval(`document.querySelector('#pattern') ? document.querySelectorAll('#pattern .pdash').length : Number(document.querySelector('#ex-start')?.dataset.pattern ?? 0)`);
    const first = await dashes();
    await page.tap('#ex-gear');
    const options = await page.eval(`[...document.querySelectorAll('#jump-level [role=radio]')].map((b) => b.textContent)`);
    await page.tap('#level-3');
    const top = await dashes();
    await openEx('laga');
    const kept = await dashes();
    await openEx('nay');
    const nay = await dashes();
    await page.tap('#ex-gear');
    const nayOptions = await page.eval(`[...document.querySelectorAll('#jump-level [role=radio]')].map((b) => b.textContent)`);
    await go('/train');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/agility');
    await page.waitFor(`!!document.querySelector('#ex-laga')`, 5000);
    const row = await page.eval(`document.querySelector('#ex-laga .ex-tags')?.textContent`);
    /* the Intermediate warm-up sings La-Ga's five-note scale, whatever was picked on its page */
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/intermediate/' + ROUTINE_INTERMEDIATE.indexOf('laga'));
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const inRoutine = await dashes();
    /* a routine's step has no gear on its page at all (Build 18): nothing to pick a level with */
    if (await page.eval(`!!document.querySelector('#ex-gear')`)) await page.tap('#ex-gear');
    const noPicker = await page.eval(`!document.querySelector('#jump-level')`);
    await page.eval(`localStorage.removeItem('rp.level.laga')`);
    check('levels', first === 5 && JSON.stringify(options) === JSON.stringify([copy.levels[1], copy.levels[2], copy.levels[3]]) && top === 11 && kept === 11 &&
      nay === 9 && JSON.stringify(nayOptions) === JSON.stringify([copy.levels[1], copy.levels[2], copy.levels[3]]) &&
      row === copy.train.quietMark &&
      inRoutine === 9 && noPicker,
      `La-Ga at first ${first} notes (1-2-3-2-1); levels ${options.join(', ')}; Advanced ${top} notes, remembered ${kept}; Bratty Nay ${nay} notes (${nayOptions.join(', ')}); ` +
      `the list row "${row}"; in the Intermediate warm-up ${inRoutine} notes, no level picker there ${noPicker}`);
  }

  /* 3 Nov: these exercises climb a half step every round, however many rounds */
  if (want('climb')) {
    const wide = { lo: HOME - 12, hi: HOME + 12 };
    await openEx('laga', wide);
    await page.eval(`localStorage.removeItem('rp.level.laga')`);
    await openEx('laga', wide);
    const lagaRounds = await page.eval(`(() => { const r = JSON.parse(document.querySelector('#ex-start').dataset.rounds || '[]'); return r; })()`);
    await openEx('mum', wide);
    const mumRounds = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.rounds || '[]')`);
    const steps = (r) => r.every((x, i) => i === 0 || x - r[i - 1] === 1);
    /* Mum as his course's (Robert, 23 Nov): a half step a round to the top, then back down to where it began */
    const up = wide.hi - 7 - (wide.lo + 1) + 1;
    const mumOk = mumRounds.length === 2 * up - 1 && mumRounds[0] === wide.lo + 1 && steps(mumRounds.slice(0, up)) &&
      JSON.stringify(mumRounds.slice(up - 1)) === JSON.stringify(mumRounds.slice(0, up).reverse());
    check('climb', lagaRounds.length === wide.hi - 4 - wide.lo && lagaRounds[0] === wide.lo + 1 && steps(lagaRounds) && mumOk,
      `a two-octave range: La-Ga ${lagaRounds.length} rounds, from ${lagaRounds[0]} a half step each ${steps(lagaRounds)}; Mum a half step a round up and back down ${mumOk} (${mumRounds.length} rounds, ${mumRounds[0]} to ${Math.max(...mumRounds)})`);
  }

  /* 3 Nov: Cheek puffs (and Straw, Chew and hum, the tension check): the line shown, not scored */
  if (want('line-only')) {
    await go('/train');
    /* the four live in the three warm-up groups now (Build 15, Part 5) */
    const rows = {};
    for (const [g, ids] of [['hum', ['straw', 'chewhum']], ['lips', ['cheekpuffs']], ['body', ['tensioncheck']]]) {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/' + g);
      await page.waitFor(`!!document.querySelector('#ex-${ids[0]}')`, 5000);
      Object.assign(rows, await page.eval(`Object.fromEntries(${JSON.stringify(ids)}.map((id) => [id, document.querySelector('#ex-' + id + ' .ex-tags')?.textContent]))`));
    }
    /* Chew and hum: the line shown, not scored (Robert, 3 Nov) */
    await openEx('chewhum');
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const notes = round.map(([m, t, d]) => ({ m, t, d }));
    await singer(sing(notes));
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(4000);
    const during = await page.eval(`({ map: !!document.querySelector('#bubbles'), you: +document.querySelector('#bubbles').dataset.you, fill: document.querySelector('#bubbles').dataset.fill })`);
    await result(exLength(notes) * 1000 + 15000);
    const r = await page.eval(`({ score: document.querySelector('#ex-score')?.textContent ?? null, un: document.querySelector('#ex-unscored')?.textContent ?? null,
      take: !!document.querySelector('#ex-take-save') })`);
    /* Straw and Cheek puffs scored since Robert's real-straw test on his phone (13 Nov) */
    await openEx('cheekpuffs');
    const cround = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const cnotes = cround.map(([m, t, d]) => ({ m, t, d }));
    await singer(sing(cnotes));
    await page.tap('#ex-start');
    await result(exLength(cnotes) * 1000 + 15000);
    const puffs = await scoreOf();
    /* Big build 9: a row says its level (and Quiet), no longer what it measures; what is scored is shown by the result below */
    const tag = (id) => (rows[id] || '') === copy.train.quietMark;
    const scoredTag = (id) => (rows[id] || '') === copy.train.quietMark;
    check('line-only', tag('chewhum') && tag('tensioncheck') && scoredTag('straw') && scoredTag('cheekpuffs') && during.map && during.you > 0 &&
      during.fill.split(',').every((f) => +f === 0) && r.score === null && r.un === copy.train.lineOnly && r.take && puffs && puffs.hits >= puffs.n - 2,
      `the list rows: ${Object.entries(rows).map(([k, x]) => k + ' "' + x + '"').join(', ')}; Chew and hum sung by a real voice: the line drawn (${during.you} points), ` +
      `no bubble filled ${during.fill.split(',').every((f) => +f === 0)}; at the end no score, "${r.un}", Save take ${r.take}; Cheek puffs sung: "${puffs ? puffs.hits + ' of ' + puffs.n : '-'}"`);
  }

  /* 3 Nov: the movement cue, one line above the map from the moment the singing screen opens; the map never jumps */
  if (want('cue-line')) {
    const cueOn = async (id) => {
      await openEx(id);
      await noSinger();
      await page.tap('#ex-start');
      await page.waitFor(`!!document.querySelector('#ex-run')`, 3000);
      const a = await page.eval(`({ cue: document.querySelector('#ex-cue')?.textContent ?? null, h: document.querySelector('#bubbles')?.getBoundingClientRect().height ?? 0,
        lines: (() => { const c = document.querySelector('#ex-cue'); return c ? Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(c).lineHeight)) : 0; })() })`);
      await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
      await sleep(800);
      const b = await page.eval(`({ cue: document.querySelector('#ex-cue')?.textContent ?? null, h: document.querySelector('#bubbles')?.getBoundingClientRect().height ?? 0 })`);
      await page.tap('#ex-close');
      return { id, a, b };
    };
    const got = [];
    for (const id of ['mum', 'straw', 'cheekpuffs', 'chewhum', 'tonguefwd']) got.push(await cueOn(id));
    const ok = got.every(({ id, a, b }) => a.cue === copy.ex[id].cue && b.cue === a.cue && Math.abs(a.h - b.h) < 1);
    check('cue-line', ok, got.map(({ id, a, b }) => `${id}: "${a.cue}" (${a.lines} line${a.lines === 1 ? '' : 's'}), the map ${a.h.toFixed(0)} px before the count-in, ${b.h.toFixed(0)} px singing`).join('; '));
  }

  /* 3 Nov: the "Ah" tension check: after the last round, the tick list;
     each tick kept on the phone as it is tapped; a new check replaces the old */
  if (want('tension-ticks', 'reminders')) {
    await openEx('tensioncheck');
    await page.eval(`localStorage.setItem('rp.tension', JSON.stringify({ spots: ['chin', 'jaw', 'wide', 'face', 'tongue', 'neck'] }))`);
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const notes = round.map(([m, t, d]) => ({ m, t, d }));
    await singer(sing(notes));
    await page.tap('#ex-start');
    await result(exLength(notes) * 1000 + 15000);
    const list = await page.eval(`({ head: document.querySelector('#tension-ticks legend')?.textContent, labels: [...document.querySelectorAll('#tension-ticks .tick-row span')].map((x) => x.textContent),
      ticked: document.querySelectorAll('#tension-ticks input:checked').length, kept: JSON.parse(localStorage.getItem('rp.tension') || '{}').spots })`);
    await page.tap('#tick-jaw');
    await page.tap('#tick-face');
    await sleep(300);
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.tension') || '{}').spots`);
    if (want('tension-ticks')) {
      const labels = ['chin', 'jaw', 'wide', 'face', 'tongue', 'neck'].map((k) => copy.train.tension[k]);
      check('tension-ticks', list.head === copy.train.tensionHead && JSON.stringify(list.labels) === JSON.stringify(labels) && list.ticked === 0 &&
        JSON.stringify(list.kept) === '[]' && JSON.stringify(kept) === JSON.stringify(['jaw', 'face']),
        `after the last round: "${list.head}" with ${list.labels.join(', ')}; none ticked, and the old six cleared ${JSON.stringify(list.kept) === '[]'}; ` +
        `ticked Jaw and Face: kept on the phone at once ${JSON.stringify(kept)}`);
    }
    /* the reminders: one line, rotating, never one that contradicts the exercise */
    if (want('reminders')) {
      const lineOn = async (id) => {
        await openEx(id);
        await noSinger();
        await page.tap('#ex-start');
        await page.waitFor(`!!document.querySelector('#ex-run')`, 3000);
        const l = await page.eval(`document.querySelector('#ex-cue')?.textContent ?? null`);
        await page.tap('#ex-close');
        return l;
      };
      await page.eval(`localStorage.setItem('rp.tension.turn', '0')`);
      const mee1 = await lineOn('mee'), mee2 = await lineOn('mee'), mee3 = await lineOn('mee');
      const chew = await lineOn('chewhum');
      const interval = await lineOn('interval');
      /* only reminders that contradict Bratty Nay ticked (its wide mouth, its acting face): none there */
      await page.eval(`localStorage.setItem('rp.tension', JSON.stringify({ spots: ['wide', 'face'] }))`);
      const nay = await lineOn('nay');
      await page.eval(`localStorage.setItem('rp.tension', JSON.stringify({ spots: [] }))`);
      const none = await lineOn('mee');
      const r = copy.train.remind;
      check('reminders', mee1 === r.jaw && mee2 === r.face && mee3 === r.jaw && nay === null && chew === copy.ex.chewhum.cue && interval === null && none === null,
        `with Jaw and Face ticked, Mee each start: "${mee1}", "${mee2}", "${mee3}"; Chew and hum its cue "${chew}"; Sing the interval ${interval}; ` +
        `with only Mouth going wide and Face ticked, Bratty Nay (a wide mouth, an acting face) ${nay}; with none ticked ${none}`);
    }
  }

  /* 3 Nov: stopped before the last round, the tick list still, once a round was sung; not before */
  if (want('tension-early')) {
    await openEx('tensioncheck');
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(500);
    await page.tap('#ex-close');
    const tooSoon = await page.eval(`({ list: !!document.querySelector('#tension-ticks'), page: !!document.querySelector('#ex-start') })`);
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
    await page.tap('#ex-close');
    const after = await page.waitFor(`!!document.querySelector('#tension-ticks')`, 3000);
    check('tension-early', !tooSoon.list && tooSoon.page && after, `closed in the first round: back to the page, no list ${!tooSoon.list}; closed after a round: the tick list ${after}`);
  }

  /* 14a. Pause, Resume and the take (Robert, 28 Oct), by a real voice: Pause
          is silence and the mic closed at once; Resume counts in again and
          carries on from the start of the repeat it was in; nothing scored is
          lost; the take is the voice of both stretches, saved on the phone */
  let savedTake = null;
  if (want('pause-resume', 'ex-take', 'ex-takes-page')) {
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
    await sleep(900);
    await page.eval(P('mark()'));
    await page.tap('#ex-pause');
    const quiet = await page.waitFor(P('quietAt !== null'), 2000);
    const ms = quiet ? await page.eval(`Math.round(window.__probe.quietAt - window.__probe.actionAt)`) : null;
    const paused = await page.eval(`({ label: document.querySelector('#ex-pause')?.textContent, run: !!document.querySelector('#ex-run'),
      done: document.querySelectorAll('#ex-dots .dot[data-done]').length, hits: +document.querySelector('#bubbles').dataset.hits })`);
    /* nothing reaches the speaker while paused (a note's scheduled end counts as a stop to the probe, so the speaker is listened to) */
    await sleep(1000);                     /* the speaker's tap remembers the last 0.7 s */
    await page.eval(`window.__probe.outPeak = 0`);
    await sleep(1500);
    const peak = await page.eval(`window.__probe.outPeak`);
    const still = (await quietNow()) && peak < 0.005 && (await page.eval(`!!document.querySelector('#ex-run')`));
    /* the singer sings on from the second repeat's start, as asked: from its lead note (Robert, 20 Nov) */
    const from = MUM[9].lead;
    await singer(sing(MUM.slice(9).map((n) => ({ ...n, t: n.t - from }))));
    await page.tap('#ex-pause');
    const back = await countThenNow();
    await result(exLength(MUM) * 1000 + 12000);
    const s = await scoreOf();
    const ok = quiet && ms <= 300 && paused.label === copy.train.resume && paused.run && paused.done === 1 && paused.hits >= 7 && still &&
      back.counted && back.at >= from - 0.05 && back.at <= from + 0.6 && s && s.n === MUM.length && s.hits >= Math.ceil(0.8 * s.n);
    if (want('pause-resume')) {
      check('pause-resume', ok,
        `paused in the second repeat: silence and the mic closed in ${ms} ms, "${paused.label}", still on the singing screen ${paused.run}, ${paused.done} repeat done with ${paused.hits} notes hit; ` +
        `quiet 1.5 s later ${still} (loudest at the speaker ${peak.toFixed(4)}); Resume counted in ${back.counted} and carried on at ${back.at.toFixed(2)} s (the second repeat's lead note at ${from} s); ` +
        `in the end "${await text('#ex-score')}" of ${MUM.length}`);
    }
    /* Save take on the result (quiet), then the one big Next and a small Try again (Build 18, Part 2, item 4) */
    const actions = await page.eval(`[...document.querySelectorAll('#ex-result button, #pin-main button')].map((b) => b.id)`);
    const before = (await exTakes('mum')).length;
    if (actions.includes('ex-take-save')) await page.tap('#ex-take-save');
    await page.waitFor(`document.querySelector('#ex-take-save')?.textContent === ${JSON.stringify(copy.train.takeSaved)}`, 3000);
    await sleep(500);
    const kept = await exTakes('mum');
    savedTake = kept.length > before ? kept[0] : null;
    const t = savedTake;
    /* both stretches in it: from the first note to the last, in one take */
    const whole = t && t.songAt <= 0.6 && t.seconds >= exLength(MUM) - 1.5 && t.seconds <= exLength(MUM) + 1.5;
    if (want('ex-take')) {
      check('ex-take', JSON.stringify(actions) === JSON.stringify(['ex-take-save', 'ex-next', 'ex-again']) && !!t && t.title === copy.ex.mum.name && whole &&
        t.exercise?.id === 'mum' && t.exercise.notes.length === MUM.length && t.rightPct === Math.round((100 * s.hits) / s.n),
        `at the end: ${actions.join(', ')}; kept on the phone ${!!t}: "${t?.title}", ${t?.seconds.toFixed(1)} s from ${t?.songAt.toFixed(2)} s (the exercise is ${exLength(MUM).toFixed(1)} s) ${!!whole}; ` +
        `with its ${t?.exercise?.notes.length} piano notes, ${t?.rightPct}% right`);
    }
  }

  /* 14a'. "Your takes" on the exercise page: the take heard over the exercise's piano notes */
  if (want('ex-takes-empty')) {
    /* an exercise with no takes: its takes page says so, never a blank page (Build 16, Part 9, screen test 10) */
    await go('/train/ex/hiss/takes');
    const said = await page.waitFor(`!!document.querySelector('#takes-empty')`, 5000);
    const line = await text('#takes-empty');
    check('ex-takes-empty', said && line === copy.takes.none, `an exercise with no takes: "${line}"`);
  }
  if (want('ex-takes-page')) {
    await openMum();
    await page.waitFor(`!!document.querySelector('#ex-takes')`, 5000);
    const line = await text('#ex-takes');
    if (line) await page.tap('#ex-takes');
    const opened = await page.waitFor(`location.hash === '#/train/ex/mum/takes' && !!document.querySelector('.take-row')`, 5000);
    const goal = await page.eval(`!!document.querySelector('main h1')`);
    const rowsNow = await page.eval(`[...document.querySelectorAll('.take-row')].map((r) => ({ id: r.dataset.take, menu: !!r.querySelector('.take-more') }))`);
    await page.waitFor(`!!document.querySelector('.take-row .take-hear:not([disabled])')`, 5000);
    await noSinger();
    await page.eval(P('mark()'));
    await page.tap('.take-row .take-hear');
    await page.waitFor(P('starts.length >= 2'), 6000);
    await sleep(500);
    const st = await page.eval(P('starts'));
    const voice = savedTake ? st.filter((x) => Math.abs(x.seconds - savedTake.seconds) < 0.3).length : 0;
    const piano = st.filter((x) => x.seconds > 1 && !(savedTake && Math.abs(x.seconds - savedTake.seconds) < 0.3)).length;
    await page.tap('.take-row .take-hear');
    await page.waitFor(P('live.size === 0'), 3000);
    check('ex-takes-page', line === copy.train.yourTakes && opened && goal && rowsNow.length >= 1 && rowsNow[0].id === savedTake?.id && !rowsNow[0].menu &&
      voice === 1 && piano >= MUM.length,
      `"${line}" on the page; opens its takes ${opened}: ${rowsNow.length} take(s), the newest the one just saved ${rowsNow[0]?.id === savedTake?.id}, no send or delete ${!rowsNow[0]?.menu}; ` +
      `heard: the voice ${voice}, over ${piano} piano notes`);
  }

  /* 14a''. Restart: from the first repeat, the score cleared */
  if (want('restart')) {
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
    await sleep(500);
    const hitsBefore = await page.eval(`+document.querySelector('#bubbles').dataset.hits`);
    await page.tap('#ex-restart');
    await sleep(150);
    await sleep(250);
    const cleared = await page.eval(`({ hits: +document.querySelector('#bubbles').dataset.hits, done: document.querySelectorAll('#ex-dots .dot[data-done]').length })`);
    const again = await countThenNow();
    await result(exLength(MUM) * 1000 + 12000);
    const s = await scoreOf();
    check('restart', hitsBefore >= 7 && cleared.hits === 0 && cleared.done === 0 && again.counted && again.at <= 0.6 && s && s.n === MUM.length &&
      s.hits >= Math.ceil(0.8 * s.n),
      `${hitsBefore} notes hit before Restart; after it ${cleared.hits} and ${cleared.done} repeats done; counted in ${again.counted}, from ${again.at.toFixed(2)} s; ` +
      `sung through again: "${await text('#ex-score')}"`);
  }

  /* 14a'''. The gear while paused: the same sound sheet; what is set there holds when it resumes */
  if (want('pause-gear')) {
    await openMum();
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(800);
    await page.tap('#ex-pause');
    await page.waitFor(P('live.size === 0'), 2000);
    await page.tap('#ex-gear-run');
    const sheet = await page.eval(`(() => { const s = document.querySelector('#ex-run #sound-sheet');
      return s ? ['any-octave', 'count-in-sound', 'hear-yourself', 'monitor-volume'].filter((id) => s.querySelector('#' + id)) : []; })()`);
    const wasOn = await page.eval(`document.querySelector('#count-in-sound')?.checked ?? null`);
    await page.tap('#count-in-sound');
    await page.tap('#ex-gear-run');
    const closed = await page.eval(`!document.querySelector('#sound-sheet')`);
    const n0 = await page.eval(P('starts.length'));
    await page.tap('#ex-pause');
    const back = await countThenNow();
    const st = (await page.eval(P('starts'))).slice(n0);
    const beeps = st.filter(isBeep).length;
    /* carried on: the notes played again, and the map moving on (a note's scheduled end counts as a stop to the probe, so not live.size) */
    await sleep(1500);
    const playing = (await page.eval(P('starts'))).slice(n0).filter((x) => x.seconds > 1).length >= MUM.length &&
      (await page.eval(`+document.querySelector('#bubbles').dataset.now`)) > back.at + 1;
    await page.tap('#ex-close');
    /* the count-in sound back on, as it was */
    await openMum();
    await page.tap('#ex-gear');
    if (!(await page.eval(`document.querySelector('#count-in-sound').checked`))) await page.tap('#count-in-sound');
    check('pause-gear', JSON.stringify(sheet) === JSON.stringify(['any-octave', 'count-in-sound', 'hear-yourself', 'monitor-volume']) && wasOn === true && closed &&
      back.counted && beeps === 0 && playing,
      `paused, the gear opens the sound sheet with ${sheet.join(', ')}; Count-in sound switched off there, the sheet closed ${closed}; ` +
      `Resume counted in ${back.counted} with ${beeps} beeps, and carried on ${playing}`);
  }

  /* 14a''''. Pause elsewhere: a part starts again from its own start; a breath count's clock waits */
  if (want('pause-others')) {
    await openEx('holdnote');
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(1500);
    const partA = await text('#ex-part-at');
    await page.tap('#ex-pause');
    await page.waitFor(P('live.size === 0'), 2000);
    const quietPart = await quietNow();
    const n0 = await page.eval(P('starts.length'));
    await page.tap('#ex-pause');
    const back = await countThenNow();
    const partB = await text('#ex-part-at');
    const replayed = (await page.eval(P('starts'))).slice(n0).filter((x) => x.seconds > 1).length;
    await page.tap('#ex-close');
    await openEx('farinelli');
    await page.tap('#ex-start');
    await sleep(1600);
    await page.tap('#ex-pause');
    const c1 = await text('#ex-count'), p1 = await text('#ex-phase');
    await sleep(2200);
    const c2 = await text('#ex-count'), p2 = await text('#ex-phase');
    await page.tap('#ex-pause');
    await sleep(1300);
    const c3 = await text('#ex-count');
    await page.tap('#ex-close');
    check('pause-others', quietPart && back.counted && partA === partB && partA === fill(copy.train.noteOf, { i: 1, n: 10 }) && replayed >= 1 &&
      c1 === c2 && p1 === p2 && c3 !== c1,
      `Hold the note paused on "${partA}": quiet ${quietPart}; Resume counted in ${back.counted} and played "${partB}" again (${replayed} note); ` +
      `Breath counts paused at ${c1} (${p1}), 2 s later still ${c2}; carried on to ${c3}`);
  }

  /* 14b. The content round (Robert, 28 Oct): the straw line, Loo, a true octave leap, twisters that fit, Bratty Bay gone */
  if (want('content')) {
    const card = async (id) => {
      await openEx(id);
      return page.eval(`({ n: document.querySelectorAll('#pattern .pdash').length, pitches: [...document.querySelectorAll('#pattern .pdash')].map((d) => +d.dataset.pitch),
        needs: document.querySelector('#ex-needs')?.textContent ?? null, name: document.querySelector('#ex-name')?.textContent })`);
    };
    const sylsOn = async () => {
      await noSinger();
      await page.tap('#pattern-play');
      const seen = [];
      const end = Date.now() + 9000;
      while (Date.now() < end) {
        const i = await page.eval(`[...document.querySelectorAll('#pattern .pdash')].findIndex((d) => d.dataset.now)`);
        const s = await text('#pattern-syl');
        if (i >= 0 && s && seen[i] === undefined) seen[i] = s;
        if (i < 0 && seen.length && !(await page.eval(P('live.size > 0')))) break;
        await sleep(30);
      }
      await page.waitFor(P('live.size === 0'), 8000);
      return seen;
    };
    await openEx('straw');
    const straw = await page.eval(`document.querySelector('#ex-needs')?.textContent ?? null`);
    const loo = await card('loo');
    const leap = await card('octleap');
    const red = await card('redleather');
    const redSyls = await sylsOn();
    const ny = await card('uniqueny');
    const nySyls = await sylsOn();
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/bay');
    await page.waitFor(`!!document.querySelector('main p.problem')`, 5000);
    const bay = await text('main p.problem');
    const ok = straw === copy.ex.straw.need && loo.name === 'Loo' && leap.n === 3 && leap.pitches[1] - leap.pitches[0] === 12 && leap.pitches[2] === leap.pitches[0] &&
      red.n === copy.ex.redleather.syls.length && JSON.stringify(redSyls) === JSON.stringify(copy.ex.redleather.syls) &&
      ny.n === copy.ex.uniqueny.syls.length && JSON.stringify(nySyls) === JSON.stringify(copy.ex.uniqueny.syls) && bay === copy.train.missing;
    check('content', ok, `straw: "${straw}"; "${loo.name}"; Octave leaps ${leap.pitches.join(', ')}; Red leather ${red.n} notes: ${redSyls.join(' ')}; ` +
      `Unique New York ${ny.n} notes: ${nySyls.join(' ')}; Bratty Bay: "${bay}"`);
  }

  /* 14c. Sing the interval, by a real voice (Robert, 28 Oct): a note plays, the
          shape is shown in words, the singer sings its notes from it; the
          map shows the whole turn at once */
  if (want('interval', 'interval-view', 'interval-level')) {
    await openEx('interval');
    await page.eval(`localStorage.setItem('rp.interval.level', '2')`);
    await openEx('interval');
    /* the targets worked out by the test itself: each note heard, moved by its shape's own notes */
    const DEGS = { step: [2], third: [4], fourth: [5], fifth: [7], chord: [4, 7], sixth: [9], seventh: [11], octave: [12] };
    const WORDS = { step: 'A step up', third: 'A third up', fifth: 'A fifth up', chord: 'Up the chord: 1, 3, 5', octave: 'An octave up' };
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const played = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.played)`);
    const shapes = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.shapes)`);
    const want2 = shapes.flatMap((sh, k) => (DEGS[sh.id] ?? [NaN]).map((d) => played[k][0] + (sh.down ? -d : d)));
    const targets = round.map(([, t, d], i) => ({ m: want2[i], t, d }));
    const fits = want2.length === round.length && round.every(([m], i) => m === want2[i]);
    /* each turn: the note heard, then its shape's notes in order */
    let at = 0;
    const turns = shapes.map((sh, k) => {
      const n = (DEGS[sh.id] ?? []).length, notes = round.slice(at, at + n);
      at += n;
      return { k, n, from: played[k][1], ms: [played[k][0], ...notes.map(([m]) => m)], end: Math.max(...notes.map(([, t, d]) => t + d)) };
    });
    if (want('interval', 'interval-view')) {
      await singer(sing(targets));
      await page.tap('#ex-start');
      const shown = new Set();
      const views = [];
      const end = Date.now() + exLength(targets) * 1000 + 15000;
      while (Date.now() < end && !(await page.eval(`!!document.querySelector('#ex-result')`))) {
        const v = await page.eval(`(() => { const d = document.querySelector('#bubbles')?.dataset || {}; return { j: document.querySelector('#ex-jump')?.textContent || '',
          now: +d.now, t0: +d.viewT0, t1: +d.viewT1, lo: +d.viewLo, hi: +d.viewHi, vis: +d.visible, heard: +d.heardShown,
          count: !!document.querySelector('#count-in') }; })()`);
        if (v.j) shown.add(v.j);
        if (!v.count) views.push(v);
        await sleep(200);
      }
      const right = await scoreOf();
      /* the view fits the turn being sung: from the note heard to the last note of the shape, every note in it */
      const heardAt = (k) => turns[k].from;
      const judged = views.filter((v) => Number.isFinite(v.now)).map((v) => {
        let k = 0;
        turns.forEach((x) => { if (heardAt(x.k) <= v.now + 0.01) k = x.k; });
        const x = turns[k], settled = v.now - heardAt(k) > 0.8;
        return v.t0 <= heardAt(k) && v.t1 >= x.end && v.vis === x.n && v.heard === 1 &&
          (!settled || (v.lo <= Math.min(...x.ms) && v.hi >= Math.max(...x.ms)));
      });
      const fitted = judged.filter(Boolean).length;
      if (want('interval')) {
        await openEx('interval');
        await singer(sing(targets, { shift: 3 }));
        await page.tap('#ex-start');
        await result(exLength(targets) * 1000 + 15000);
        const wrong = await scoreOf();
        const names = [...shown];
        /* a turn the voice never reached is left out, not counted as a miss (Robert, 4 and 13 Nov) */
        check('interval', fits && right && right.n >= targets.length - 2 && right.hits >= Math.ceil(0.8 * right.n) && wrong && wrong.hits <= Math.floor(0.2 * wrong.n) &&
          names.length >= 2 && names.every((n) => Object.values(WORDS).includes(n)) && shapes.every((sh) => sh.id in WORDS && !sh.down),
          `ten shapes at Intermediate (${shapes.map((x) => x.id).join(', ')}), their notes as the test works them out ${fits}; sung by a real voice: ` +
          `"${right ? right.hits + ' of ' + right.n : '-'}"; three semitones off: "${wrong ? wrong.hits + ' of ' + wrong.n : '-'}"; shown: ${names.join(', ')}`);
      }
      if (want('interval-view')) {
        check('interval-view', judged.length >= 20 && fitted >= 0.9 * judged.length,
          `${fitted} of ${judged.length} looks while singing showed the whole turn: the note heard (hollow) and every note of the shape, from its start to its end`);
      }
    }
    if (want('interval-level')) {
      await openEx('interval');
      await page.tap('#ex-gear');
      await page.tap('#level-3');
      const r3 = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.shapes)`);
      await openEx('interval');
      await page.tap('#ex-gear');
      const kept = await page.eval(`document.querySelector('#level-3').getAttribute('aria-checked')`);
      const r3b = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.shapes)`);
      await page.tap('#level-2');
      check('interval-level', kept === 'true' && r3.length === 10 && r3b.length === 10,
        `the level picked in the sound sheet: Advanced remembered ${kept === 'true'}; a round of ${r3b.length} shapes: ${r3b.map((x) => x.id + (x.down ? ' down' : '')).join(', ')}`);
    }
  }

  /* 14d. Match the note, by a real voice */
  if (want('match')) {
    /* the old Match the note: random notes, now its Intermediate level, with five seconds each (Robert, 4 Nov) */
    await go('/train');
    await page.eval(`localStorage.setItem('rp.level.match', '2')`);
    await openEx('match');
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const targets = round.map(([m, t, d]) => ({ m, t, d }));
    await singer(sing(await onPlayed(targets)));
    await page.tap('#ex-start');
    await result(exLength(targets) * 1000 + 15000);
    const right = await scoreOf();
    await page.eval(`localStorage.removeItem('rp.level.match')`);
    check('match', right && right.n >= 9 && right.hits >= 8 && targets.every((n) => n.m >= RANGE.lo + 1 && n.m <= RANGE.hi - 1),
      `ten notes in the range, sung back by a real voice: "${right ? right.hits + ' of ' + right.n : '-'}"`);
  }

  /* 14e. Hold the note, by a real voice: each note waits for Next */
  if (want('hold-note')) {
    await openEx('holdnote');
    const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    let waited = true;
    for (let i = 0; i < parts.length; i++) {
      await singer(sing([{ m: parts[i], t: 0, d: 6.4 }]));
      await page.tap(i === 0 ? '#ex-start' : '#ex-next-part');
      await page.waitFor(`!!document.querySelector('#ex-next-part')`, 20000);
      if (i === 0) {
        await sleep(2000);
        waited = await page.eval(`!!document.querySelector('#ex-next-part') && window.__probe.live.size === 0`);
      }
    }
    await page.tap('#ex-next-part');
    await result(5000);
    const s = await scoreOf();
    check('hold-note', s && s.n === 10 && s.hits >= 7 && waited, `ten notes held by a real voice: "${await text('#ex-score')}"; after each, it waited for Next ${waited}`);
  }

  /* 14f. Long soft notes (Stemple's four steps), by a real voice: the holds timed */
  if (want('long-soft')) {
    await openEx('vfe');
    const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    const lower = parts[0] === 53;
    /* the readout while holding (Robert, 28 Oct): the note being sung and how close */
    const readouts = async (ms) => {
      const seen = [];
      const end = Date.now() + ms;
      while (Date.now() < end && !(await page.eval(`!!document.querySelector('#ex-next-part')`))) {
        const r = await page.eval(`(() => { const r = document.querySelector('#ex-readout'); return r ? r.querySelector('strong').textContent + ' ' + r.querySelector('span').textContent : null; })()`);
        if (r) seen.push(r);
        await sleep(100);
      }
      return seen;
    };
    let readOk = 0, longs = 0;
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] == null) {
        /* a slide: sung from the moment the mic opens, after the count-in */
        await singer(sing([{ m: HOME, t: 0, d: 2 }], { lead: 3.4 }), true);
      } else {
        await singer(sing([{ m: parts[i], t: 1.5, d: 3 }]));
      }
      await page.tap(i === 0 ? '#ex-start' : '#ex-next-part');
      const seen = await readouts(25000);
      if (parts[i] != null) {
        longs++;
        if (seen.includes(keyNameOf(parts[i]) + ' ' + copy.train.readOn)) readOk++;
      }
    }
    await page.tap('#ex-next-part');
    await result(5000);
    const h1 = await text('#ex-held1'), h4 = await text('#ex-held4');
    const secs = (s) => [...(s || '').matchAll(/(\d+\.\d) s/g)].map((m) => +m[1]);
    const a = secs(h1), b = secs(h4);
    /* sung a little high, then a little low: the readout says so */
    const offBy = async (shift) => {
      await openEx('vfe');
      await singer(sing([{ m: parts[0], t: 1.5, d: 3 }], { shift }));
      await page.tap('#ex-start');
      const seen = await readouts(7000);
      await page.tap('#ex-close');
      return seen;
    };
    const high = await offBy(0.8), low = await offBy(-0.8);
    const highOk = high.includes(keyNameOf(parts[0] + 1) + ' ' + copy.train.readHigh), lowOk = low.includes(keyNameOf(parts[0] - 1) + ' ' + copy.train.readLow);
    check('long-soft', lower && parts.length === 16 && a.length === 2 && b.length === 10 && [...a, ...b].every((x) => Math.abs(x - 3) <= 0.7) &&
      readOk === longs && highOk && lowOk,
      `for this range, the lower notes ${lower} (F3, from C3); ${parts.length} parts; "${h1}"; "${h4}"; ` +
      `the readout said the note and "${copy.train.readOn}" on ${readOk} of ${longs} holds; sung high: "${high.slice(-1)[0]}" ${highOk}; sung low: "${low.slice(-1)[0]}" ${lowOk}`);
  }

  /* 14g. Bratty Bay's saved results stay in the results list */
  if (want('bay-results')) {
    await go('/train');
    await page.eval(`localStorage.setItem('rp.results', JSON.stringify([{ kind: 'practice', label: 'Bratty Bay', app_ex_id: 'bay', score: 9, out_of: 10, pct: 90,
      created_at: '2026-10-20T10:00:00Z', online: false }, ...JSON.parse(localStorage.getItem('rp.results') || '[]')]))`);
    await openEx('pulses');
    await page.tap('#ex-start');
    await sleep(500);
    await page.tap('#ex-done');
    await page.waitFor(`!!document.querySelector('#ex-saved')`, 8000);
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]').filter((r) => r.app_ex_id === 'bay')`);
    check('bay-results', kept.length === 1 && kept[0].score === 9, `a Bratty Bay result saved before: still in the results list after a new one ${kept.length === 1}`);
  }

  /* 15. Saved on the phone straight away, with only what was measured */
  if (want('progress-phone')) {
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]')`);
    const mum = kept.find((r) => r.app_ex_id === 'mum' && r.out_of != null);
    const straw = kept.find((r) => r.app_ex_id === 'pulses');
    check('progress-phone', !!mum && mum.score >= 0 && mum.out_of === MUM.length && mum.pct === Math.round((100 * mum.score) / mum.out_of) && !!straw && straw.score == null,
      `kept on the phone: ${kept.length}; Mum ${mum ? mum.score + ' of ' + mum.out_of + ', ' + mum.pct + '%' : 'missing'}; Breath pulses with no number ${!!straw && straw.score == null}`);
  }

  /* 16. Signed in as the test singer: the result reaches the account (RP_ONLINE=1) */
  if (want('progress-online') && ONLINE) {
    await signIn();
    const t0 = new Date(Date.now() - 5000).toISOString();
    await openEx('pulses');
    await page.tap('#ex-start');
    await sleep(500);
    await page.tap('#ex-done');
    await page.waitFor(`!!document.querySelector('#ex-saved')`, 10000);
    const saidWhere = await text('#ex-saved');
    const token = singerToken();
    const rows = JSON.parse(execFileSync('curl', ['-sS', SUPABASE_URL + `/rest/v1/results?select=app_ex_id,kind,label,score,created_at&app_ex_id=eq.pulses&created_at=gte.${encodeURIComponent(t0)}`,
      '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + token], { encoding: 'utf8' }));
    check('progress-online', saidWhere === copy.train.saved && rows.length >= 1 && rows[0].label === copy.ex.pulses.name && rows[0].score == null,
      `said "${saidWhere}"; on the account: ${rows.length} row(s) ${rows[0] ? JSON.stringify({ label: rows[0].label, kind: rows[0].kind, score: rows[0].score }) : ''}`);
  }

  /* 16b. Robert, 22 Nov: the level a result was sung at reaches the results
          table's own level column, and its name stays plain (RP_ONLINE=1) */
  if (want('level-online') && ONLINE) {
    await signIn();
    const t0 = new Date(Date.now() - 5000).toISOString();
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    await result(exLength(MUM) * 1000 + 12000);
    await page.waitFor(`!!document.querySelector('#ex-saved')`, 10000);
    const saidWhere = await text('#ex-saved');
    const rows = JSON.parse(execFileSync('curl', ['-sS', SUPABASE_URL + `/rest/v1/results?select=app_ex_id,label,level,score,created_at&app_ex_id=eq.mum&created_at=gte.${encodeURIComponent(t0)}`,
      '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + singerToken()], { encoding: 'utf8' }));
    check('level-online', saidWhere === copy.train.saved && rows.length === 1 && rows[0].label === copy.ex.mum.name && rows[0].level === 2 && rows[0].score > 0,
      `said "${saidWhere}"; on the account: ${rows.length} row(s) ${rows[0] ? JSON.stringify({ label: rows[0].label, level: rows[0].level, score: rows[0].score }) : JSON.stringify(rows).slice(0, 200)}`);
  }

  /* 17. An exercise's take, signed in as the test singer (RP_ONLINE=1): saved
         with no signal it stays on the phone; back online it goes up, into
         the takes table with its kind set to exercise, private to the singer */
  /* 3 Dec, Part 6: an exercise take left unsaved is kept on the phone until
     saved or thrown away; every result carries the exercise's version; any
     take can be heard through the effects; wireless headphones get a note */
  if (want('ex-draft-kept', 'ex-draft-save', 'ex-draft-throw', 'result-version', 'lib-fx-any')) {
    const singOnce = async () => {
      await openMum();
      await singer(sing(MUM));
      await page.tap('#ex-start');
      await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
      return result(exLength(MUM) * 1000 + 12000);
    };
    await go('/train');
    const before = (await exTakes('mum')).length;
    const sung = await singOnce();
    const rs = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]')[0] ?? null`);
    if (want('result-version')) check('result-version', sung && rs?.app_ex_id === 'mum' && /^[0-9a-f]{8}$/.test(rs?.details?.v ?? ''), JSON.stringify(rs?.details ?? null));
    /* left without Save */
    await go('/train');
    await openEx('mum');
    const kept = await page.waitFor(`!!document.querySelector('#ex-draft')`, 5000);
    if (want('ex-draft-kept')) check('ex-draft-kept', sung && kept && (await text('#ex-draft .line')) === copy.train.draftWaiting);
    if (kept) await page.tap('#ex-draft-save');
    const saidSaved = kept && (await page.waitFor(`document.querySelector('#ex-draft-said')?.textContent === ${JSON.stringify(copy.train.draftSaved)}`, 5000));
    await sleep(1500);
    const after = await exTakes('mum');
    await go('/train');
    await openEx('mum');
    await sleep(800);
    const gone = !(await page.eval(`!!document.querySelector('#ex-draft')`));
    if (want('ex-draft-save')) check('ex-draft-save', saidSaved && after.length === before + 1 && after[0]?.seconds > 1 && after[0]?.exercise?.id === 'mum' && gone,
      `said "${saidSaved}"; takes ${before} -> ${after.length}; seconds ${after[0]?.seconds}; exercise ${after[0]?.exercise?.id}; asked again after saving: ${!gone}`);
    /* any take through the effects: an exercise's take in Library */
    if (want('lib-fx-any')) {
      await go('/library/takes/train');
      await page.waitFor(`document.querySelectorAll('.take-row').length > 0`, 8000);
      await page.tap('.take-more');
      const offered = await page.waitFor(`!!document.querySelector('.take-fx')`, 3000);
      if (offered) await page.tap('.take-fx');
      const heard = offered && (await page.waitFor(P('playing().some((p) => p.seconds > 1)'), 5000));
      check('lib-fx-any', offered && heard, `offered ${offered}, heard ${heard}`);
      await page.eval(`document.querySelector('.take-row')?.click()`);
      await sleep(300);
    }
    /* thrown away */
    const sung2 = await singOnce();
    await go('/train');
    await openEx('mum');
    const kept2 = await page.waitFor(`!!document.querySelector('#ex-draft')`, 5000);
    if (kept2) await page.tap('#ex-draft-throw');
    const saidGone = kept2 && (await page.waitFor(`document.querySelector('#ex-draft-said')?.textContent === ${JSON.stringify(copy.train.draftGone)}`, 5000));
    const n2 = (await exTakes('mum')).length;
    await go('/train');
    await openEx('mum');
    await sleep(800);
    const gone2 = !(await page.eval(`!!document.querySelector('#ex-draft')`));
    if (want('ex-draft-throw')) check('ex-draft-throw', sung2 && saidGone && n2 === after.length && gone2, `kept ${kept2}; takes ${after.length} -> ${n2}; asked again: ${!gone2}`);
  }
  if (want('wireless-note', 'wireless-wired')) {
    /* Build 22 (Robert, 21 Dec): the note shows only when the sound really goes out through Bluetooth, as the phone says;
       a quiet line above the map, never on it; at most once a day; closed with a tap */
    const fakeList = (list) => page.eval(`(() => { navigator.mediaDevices.enumerateDevices = async () => ${JSON.stringify(list)}; })()`);
    const onEx = async () => {
      await page.eval(`localStorage.removeItem('rp.wireless.day'); location.hash = '#/home'`);
      await sleep(300);
      await page.eval(`location.hash = '#/train/ex/mum'`);
      await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
      await page.tap('#ex-start');
      await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
      await sleep(1200);
      return page.eval(`(() => { const n = document.querySelector('#wireless-note'), m = document.querySelector('#bubbles');
        if (!n) return { shown: false };
        const a = n.getBoundingClientRect(), b = m ? m.getBoundingClientRect() : null;
        /* whole: not cut off at the top, and clear of the instruction line under it (Build 22, at 375 by 667) */
        const head = n.parentElement.getBoundingClientRect(), pr = document.querySelector('.sing-prompt')?.getBoundingClientRect();
        const whole = a.top >= Math.max(0, head.top) - 1 && (!pr || a.bottom <= pr.top + 1) && n.scrollHeight <= n.clientHeight + 1
          && (!pr || !b || pr.bottom <= b.top + 1);
        return { shown: n.textContent === ${JSON.stringify(copy.sound.wireless)}, above: !!b && a.bottom <= b.top + 1 && whole, close: !!document.querySelector('#wireless-close') }; })()`);
    };
    const leave = () => page.eval(`document.querySelector('#ex-close')?.click()`).catch(() => {});
    /* a short phone (Build 22): 375 by 667, where the space above the map is tightest */
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 1, mobile: true });
    await go('/home');
    /* wired headphones in and the car joined by Bluetooth (Robert's phone); a Bluetooth device only listed; the phone not saying */
    await fakeList([{ kind: 'audiooutput', label: 'Default - Wired headset', deviceId: 'default', groupId: 'w' }, { kind: 'audiooutput', label: 'Car Bluetooth', deviceId: 'car', groupId: 'c' }, { kind: 'audioinput', label: 'Car Bluetooth', deviceId: 'car2', groupId: 'c' }]);
    const wired = await onEx(); await leave();
    await fakeList([{ kind: 'audiooutput', label: 'Default - Speaker', deviceId: 'default', groupId: 's' }, { kind: 'audiooutput', label: 'Bluetooth headset', deviceId: 'bt', groupId: 'bt' }]);
    const listed = await onEx(); await leave();
    await fakeList([{ kind: 'audiooutput', label: 'Default', deviceId: 'default', groupId: 'd' }, { kind: 'audiooutput', label: 'AirPods Pro', deviceId: 'a', groupId: 'a' }]);
    const unsure = await onEx(); await leave();
    if (want('wireless-wired')) check('wireless-wired', !wired.shown && !listed.shown && !unsure.shown,
      `wired in, car on Bluetooth: ${wired.shown}; Bluetooth only listed: ${listed.shown}; the phone not saying: ${unsure.shown}`);
    /* the sound going out through Bluetooth: shown above the map; closed with a tap; not again the same day */
    await fakeList([{ kind: 'audiooutput', label: 'Default - AirPods Pro (Bluetooth)', deviceId: 'default', groupId: 'a' }]);
    const bt = await onEx();
    let closed = false;
    if (bt.close) { await page.tap('#wireless-close'); await sleep(300); closed = !(await page.eval(`!!document.querySelector('#wireless-note')`)); }
    await leave();
    await page.eval(`location.hash = '#/train/ex/mum'`);
    await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(1200);
    const again = await page.eval(`!!document.querySelector('#wireless-note')`);
    await leave();
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    if (want('wireless-note')) check('wireless-note', bt.shown && bt.above && closed && !again,
      `at 375 by 667, Bluetooth in use: shown ${bt.shown}, whole and above the map ${bt.above}, closed by a tap ${closed}; shown again the same day: ${again}`);
  }
  if (want('ex-take-offline', 'ex-take-online') && ONLINE) {
    await signIn();
    await openMum();
    await singer(sing(MUM));
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    const NET = (offline) => page.c.send('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await NET(true);
    await result(exLength(MUM) * 1000 + 12000);
    await page.tap('#ex-take-save');
    await sleep(3000);
    const t = (await exTakes('mum'))[0];
    await page.eval(`location.hash = '#/train/ex/mum/takes'`);
    await page.waitFor(`!!document.querySelector('.take-row')`, 5000);
    const offRow = await page.eval(`document.querySelector('.take-row[data-take=${JSON.stringify(t?.id ?? '')}] .take-where')?.textContent ?? null`);
    if (want('ex-take-offline')) {
      check('ex-take-offline', !!t && !t.path && offRow === copy.takes.onPhone, `saved with no signal: on the phone ${!!t}, online ${!!t?.path}; listed as "${offRow}"`);
    }
    await NET(false);
    const wentUp = await page.waitFor(`document.querySelector('.take-row[data-take=${JSON.stringify(t?.id ?? '')}] .take-where')?.textContent === ${JSON.stringify(copy.takes.saved)}`, 60000);
    const up = (await exTakes('mum')).find((x) => x.id === t?.id);
    /* what the phone held if it never went up: every take waiting, oldest first, and what the row said */
    const waiting = wentUp ? '' : JSON.stringify(await idb('takes', `(all) => ({ online: navigator.onLine, takes: all.sort((a, b) => a.created - b.created)
      .map((x) => ({ id: x.id.slice(0, 8), song: x.songId, path: !!x.path, kept: !!x.kept, progress: x.progress ?? null, bytes: x.audio?.size ?? null })) })`)) +
      ' row: ' + (await page.eval(`document.querySelector('.take-row[data-take=${JSON.stringify(t?.id ?? '')}] .take-where')?.textContent ?? null`));
    if (want('ex-take-online')) {
      const token = singerToken();
      const rows = up?.path ? JSON.parse(execFileSync('curl', ['-sS', SUPABASE_URL + `/rest/v1/takes?select=kind,coach_id,title,notes&audio_path=eq.${encodeURIComponent(up.path)}`,
        '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + token], { encoding: 'utf8' })) : [];
      const status = (url, auth) => execFileSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', url, '-H', 'apikey: ' + SUPABASE_KEY,
        ...(auth ? ['-H', 'authorization: Bearer ' + auth] : [])], { encoding: 'utf8' });
      const open = up?.path ? status(`${SUPABASE_URL}/storage/v1/object/public/takes/${up.path}`) : '-';
      const own = up?.path ? status(`${SUPABASE_URL}/storage/v1/object/authenticated/takes/${up.path}`, token) : '-';
      await page.eval(`location.hash = '#/sing/learn'`);
      await page.waitFor(`!!document.querySelector('#your-takes') || !!document.querySelector('main h1')`, 8000);
      await sleep(1500);
      const inSongs = await page.eval(`!!document.querySelector('[data-take=${JSON.stringify(t?.id ?? '')}]')`);
      const r = rows[0];
      check('ex-take-online', rows.length === 1 && r.kind === 'exercise' && r.coach_id === null && r.title === copy.ex.mum.name && r.notes?.app === 'train' &&
        r.notes?.exercise === 'mum' && r.notes?.piano?.length === MUM.length && open !== '200' && own === '200' && !inSongs,
        `back online it went up: ${rows.length} row ${r ? JSON.stringify({ kind: r.kind, coach: r.coach_id, title: r.title, app: r.notes?.app, exercise: r.notes?.exercise }) : ''}; ` +
        `the recording without signing in: ${open}, as the singer: ${own}; in the Sing tab's song takes ${inSongs}` + (waiting ? `; not up after 60 s: ${waiting}` : ''));
    }
  }

  /* 18. The tension ticks on the account (RP_ONLINE=1): only the singer can
         read or change them, the database's rule; tried as the singer's own
         linked coach, the second test account, and as no one */
  if (want('tension-online') && ONLINE) {
    await signIn();
    await openEx('tensioncheck');
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    await noSinger();
    await page.tap('#ex-start');
    await result(exLength(round.map(([m, t, d]) => ({ m, t, d }))) * 1000 + 15000);
    await page.tap('#tick-chin');
    await page.tap('#tick-neck');
    const said = await page.waitFor(`!!document.querySelector('#tension-saved')`, 8000) ? await text('#tension-saved') : null;
    await sleep(1500);
    const me = signedIn(EMAIL), coach = signedIn(COACH_EMAIL);
    const own = rest('GET', `tension_spots?select=spots&user_id=eq.${me.user.id}`, me.access_token);
    const coachRead = rest('GET', `tension_spots?select=spots&user_id=eq.${me.user.id}`, coach.access_token);
    const coachEdit = rest('PATCH', `tension_spots?user_id=eq.${me.user.id}`, coach.access_token, { spots: ['tongue'] });
    const coachAdd = rest('POST', 'tension_spots', coach.access_token, { user_id: me.user.id, spots: ['tongue'] });
    const nobody = rest('GET', `tension_spots?select=spots&user_id=eq.${me.user.id}`, null);
    const after = rest('GET', `tension_spots?select=spots&user_id=eq.${me.user.id}`, me.access_token);
    /* a new phone: the account's ticks come back */
    await page.eval(`localStorage.removeItem('rp.tension')`);
    await go('/train');
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    const back = await page.waitFor(`(JSON.parse(localStorage.getItem('rp.tension') || 'null')?.spots || []).join() === 'chin,neck'`, 8000);
    /* the test singer's row, and only it, removed again */
    const gone = rest('DELETE', `tension_spots?user_id=eq.${me.user.id}`, me.access_token);
    const ok = said === copy.train.tensionSaved && JSON.stringify(own.data) === JSON.stringify([{ spots: ['chin', 'neck'] }]) &&
      Array.isArray(coachRead.data) && coachRead.data.length === 0 && Array.isArray(coachEdit.data) && coachEdit.data.length === 0 && coachAdd.status >= 400 &&
      (nobody.status >= 400 || (Array.isArray(nobody.data) && nobody.data.length === 0)) && JSON.stringify(after.data) === JSON.stringify(own.data) && back &&
      gone.status < 300;
    check('tension-online', ok, `"${said}"; the singer reads ${JSON.stringify(own.data)}; their coach reads ${JSON.stringify(coachRead.data)}, ` +
      `changes ${JSON.stringify(coachEdit.data)}, adds one for them: ${coachAdd.status}; no one signed in: ${nobody.status} ${JSON.stringify(nobody.data)}; ` +
      `still ${JSON.stringify(after.data)}; on a new phone they come back ${back}; removed after ${gone.status}`);
  }

  /* ---------------------------------------------------------------- */
  /* Robert's 4 Nov review, his 13 Nov answers, and his 13 Nov phone finds */

  /* the menu at the bottom on every screen (Robert, 13 Nov): the exercise
     page, its takes, a routine step and the singing screen, fitting at
     360 px with Pause, Restart, the gear and the map, nothing moving */
  if (want('menu-everywhere')) {
    const has = () => page.eval(`(() => { const t = document.querySelector('.tabs'); if (!t) return null; const r = t.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight, on: document.querySelector('#tab-train')?.getAttribute('aria-current') }; })()`);
    await openMum();
    const page1 = await has();
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/quiet/0');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const step = await has();
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/mum/takes');
    await page.waitFor(`!!document.querySelector('main h1')`, 5000);
    const takesPage = await has();
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
    await openEx('straw');
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 3000);
    const box = (sel) => page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect();
      return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height) }; })()`);
    const before = await box('#bubbles');
    await page.waitFor(`!document.querySelector('#count-in')`, 6000);
    await sleep(800);
    const during = await box('#bubbles');
    /* Straw's three notes at the same zoom as everything else (Robert, 20 Nov): the same rows as Mum's, each bubble its own level's band (21 Nov) */
    const straw = await page.eval(`(() => { const x = document.querySelector('#bubbles')?.dataset ?? {}; return { bubble: +(x.bubble ?? 0), row: +(x.row ?? 0), within: +(x.within ?? 0) }; })()`);
    const strawBubble = straw.bubble;
    const tabs = await box('.tabs');
    const ctrls = await Promise.all(['#ex-pause', '#ex-restart', '#ex-gear-run', '#ex-close', '#ex-cue'].map(box));
    const fits = ctrls.every((b) => b && b.l >= 0 && b.r <= 360 && b.b <= tabs.t) && tabs.b <= 740 && during.b <= tabs.t;
    await page.tap('#ex-close');
    /* Mum at 360 x 740: bubbles one row tall, easy to see (Robert, 20 Nov: they replace 16 Nov's 40 px) */
    await openMum();
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 8000);
    const narrow = await page.eval(`({ bubble: +document.querySelector('#bubbles').dataset.bubble, row: +document.querySelector('#bubbles').dataset.row, within: +document.querySelector('#bubbles').dataset.within })`);
    await page.tap('#ex-close');
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    check('menu-everywhere', !!page1 && !!step && !!takesPage && page1.on === 'page' && fits && before && during && before.h === during.h && before.t === during.t &&
      Math.abs(narrow.bubble - narrow.row * 2 * narrow.within) <= 0.15 && narrow.bubble >= 20 && Math.abs(straw.row - narrow.row) <= 0.15 && Math.abs(strawBubble - straw.row * 2 * straw.within) <= 0.15,
      `the menu on an exercise page ${!!page1} (Train lit ${page1?.on}), a routine step ${!!step}, an exercise's takes ${!!takesPage}; ` +
      `at 360 px singing: the controls and the cue inside and above the menu ${fits}; the map ${before?.h} px before the count-in, ${during?.h} px singing, ` +
      `the same place ${before?.t === during?.t}; Mum's bubbles at 360 x 740 ${narrow.bubble} px on ${narrow.row} px rows, Straw's ${strawBubble} px on ${straw.row} px rows (its band ${straw.within})`);
  }

  /* leaving a running exercise by the menu: the sound and the mic stop at
     once, the rounds sung are kept as a result, and Train opens its list */
  if (want('menu-leave')) {
    await openMum();
    await page.eval(`localStorage.removeItem('rp.results')`);
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const notes = round.map(([m, t, d]) => ({ m, t, d }));
    const starts = notes.map((n, i) => i).filter((i) => i === 0 || notes[i].m < notes[i - 1].m && notes[i - 1].m === notes[0].m);
    await singer(sing(notes));
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
    /* still listening (between rounds the piano can be silent) */
    const playingBefore = await page.eval(`window.__probe.micLive() > 0`);
    await page.tap('#tab-train');
    await sleep(150);
    const quick = await quietNow();
    await sleep(1500);
    const still = await quietNow();
    const where = await page.eval(`({ hash: location.hash, list: !!document.querySelector('#train-switch'), result: !!document.querySelector('#ex-result') })`);
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]').filter((r) => r.app_ex_id === 'mum')`);
    check('menu-leave', playingBefore && quick && still && where.hash === '#/train' && where.list && !where.result && kept.length === 1 && kept[0].out_of > 0 &&
      kept[0].out_of < notes.length,
      `singing Mum, a round sung, then the Train tab: silence and the mic closed within 150 ms ${quick}, and after 1.5 s ${still}; ` +
      `on ${where.hash}, the Train list ${where.list}; the rounds sung kept as a result, not shown: ${kept.length ? kept[0].score + ' of ' + kept[0].out_of : 'none'} ` +
      `(of ${notes.length} notes in all)`);
  }

  /* rounds you didn't sing don't count; Close once a round is sung shows the result for the rounds sung */
  if (want('rounds-sung', 'stop-early')) {
    await openMum();
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const rounds = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.rounds)`);
    const notes = round.map(([m, t, d]) => ({ m, t, d }));
    const per = notes.length / rounds.length;
    /* the first round sung, the second silent */
    await singer(sing(notes.slice(0, per)));
    await page.tap('#ex-start');
    await result(exLength(notes) * 1000 + 15000);
    const s1 = await scoreOf();
    const line1 = await text('#ex-rounds');
    if (want('rounds-sung')) {
      check('rounds-sung', s1 && s1.n === per && s1.hits >= per - 2 && line1 === fill(copy.train.roundsSung, { k: 1, n: rounds.length }),
        `Mum, ${rounds.length} rounds, only the first sung: "${s1 ? s1.hits + ' of ' + s1.n : '-'}", "${line1}"`);
    }
    if (want('stop-early')) {
      /* a fresh page, so the test's voice plays again from the first note */
      await openMum();
      await singer(sing(notes));
      await page.tap('#ex-start');
      await page.waitFor(`document.querySelectorAll('#ex-dots .dot[data-done]').length >= 1`, 20000);
      const before = await page.eval(`({ hits: document.querySelector('#bubbles')?.dataset.hits, you: document.querySelector('#bubbles')?.dataset.you })`);
      await page.tap('#ex-close');
      const shown = await result(3000);
      const after = await page.eval(`({ preview: !!document.querySelector('#ex-start'), run: !!document.querySelector('#ex-run') })`);
      const s2 = await scoreOf();
      const quiet = await quietNow();
      const save = await page.eval(`!!document.querySelector('#ex-take-save')`);
      check('stop-early', shown && s2 && s2.n >= per && s2.n < notes.length && quiet && save,
        `Close after a round: the result for the rounds sung "${s2 ? s2.hits + ' of ' + s2.n : '-'}" (of ${notes.length} notes), "${await text('#ex-rounds')}"; ` +
        `silent ${quiet}; Save take offered ${save}; before Close ${JSON.stringify(before)}, after ${JSON.stringify(after)}`);
    }
  }

  /* Match the note's three levels (Robert, 4 Nov) */
  if (want('match-wait')) {
    await go('/train');
    await page.eval(`localStorage.setItem('rp.level.match', '1')`);
    await openEx('match');
    const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    /* the first sung and held; the second: Next without a sound; the third sung off then Next */
    await singer(sing([{ m: parts[0], t: 1.6, d: 3 }]));
    await page.tap('#ex-start');
    const held = await page.waitFor(`document.querySelector('#ex-part-result')?.textContent === ${JSON.stringify(copy.train.heldIt)}`, 15000);
    const map = await page.eval(`!!document.querySelector('#bubbles')`);
    const waited = await page.eval(`!!document.querySelector('#ex-next-part') && window.__probe.live.size === 0`);
    await noSinger();
    const playedBefore = await page.eval(`window.__probe.starts.length`);
    await page.tap('#ex-next-part');
    /* the note playing (past the count-in), then five seconds with no timer */
    await page.waitFor(`window.__probe.starts.length > ${playedBefore} + 3`, 12000);
    await sleep(5000);
    const noTimer = await page.eval(`!!document.querySelector('#ex-wait-next') && !document.querySelector('#ex-next-part')`);
    await page.tap('#ex-wait-next');
    await page.waitFor(`!!document.querySelector('#ex-next-part')`, 3000);
    await singer(sing([{ m: parts[2] + 3, t: 1.6, d: 2 }]));
    const played2 = await page.eval(`window.__probe.starts.length`);
    await page.tap('#ex-next-part');
    await page.waitFor(`window.__probe.starts.length > ${played2} + 3`, 12000);
    await sleep(4500);
    await page.tap('#ex-wait-next');
    await page.waitFor(`!!document.querySelector('#ex-next-part')`, 3000);
    await page.tap('#ex-close');
    await result(3000);
    const s = await scoreOf();
    const first = await text('#ex-first-on');
    check('match-wait', held && map && waited && noTimer && s && s.hits === 1 && s.n === 2 && !!first,
      `Beginner: ${parts.slice(0, 3).join(', ')}... in order a half step apart ${parts[1] - parts[0] === 1}; held once on it 1.2 s ${held}, its bubble and line on the map ${map}, ` +
      `then waits for Next ${waited}; the next waited 5 s with no timer ${noTimer}; skipped silent, then one sung off: "${s ? s.hits + ' of ' + s.n : '-'}" ` +
      `(the silent one not counted); "${first}"`);
  }
  if (want('match-window', 'match-blind')) {
    for (const [lvl, name] of [['2', 'match-window'], ['3', 'match-blind']]) {
      if (!want(name)) continue;
      await go('/train');
      await page.eval(`localStorage.setItem('rp.level.match', '${lvl}')`);
      await openEx('match');
      const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
      const targets = round.map(([m, t, d]) => ({ m, t, d }));
      /* each sung a second late, then held: a slide onto it, as the steps ask */
      await singer(sing((await onPlayed(targets)).map((n) => ({ ...n, t: n.t + 0.4, d: Math.min(n.d - 0.4, 2.2) }))));
      await page.tap('#ex-start');
      let hidden = 0, shownLater = 0;
      if (name === 'match-blind') {
        /* the first note playing (past the count-in), then into its hidden try */
        await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
        await sleep(2500);
        hidden = Number(await page.eval(`document.querySelector('#bubbles')?.dataset.hidden ?? 0`));
        await sleep(3200);
        shownLater = Number(await page.eval(`document.querySelector('#bubbles')?.dataset.you ?? 0`));
      }
      await result(exLength(targets) * 1000 + 20000);
      const s = await scoreOf();
      const lines = await page.eval(`[...document.querySelectorAll('#ex-landed p')].map((p) => p.textContent)`);
      if (name === 'match-window') {
        /* a turn the voice never reached is left out (Robert, 4 and 13 Nov) */
        check(name, targets.every((n) => n.d === 5) && s && s.n >= 9 && s.hits >= s.n - 1 && lines.length >= 3,
          `Intermediate: five seconds a note ${targets.every((n) => n.d === 5)}; sung back by a real voice: "${s ? s.hits + ' of ' + s.n : '-'}"; ${lines.join(' / ')}`);
      } else {
        check(name, targets.every((n) => n.d === 3) && hidden > 0 && shownLater > 0 && s && s.n >= 9 && s.hits >= s.n - 2,
          `Advanced: three seconds a note ${targets.every((n) => n.d === 3)}; while singing, ${hidden} points of the line hidden; after the note again, ` +
          `${shownLater} drawn; "${s ? s.hits + ' of ' + s.n : '-'}"; ${lines.join(' / ')}`);
      }
    }
    await page.eval(`localStorage.removeItem('rp.level.match')`);
  }

  /* Hold the note: the note's bubble and your line on the map (Robert, 13 Nov) */
  if (want('hold-map')) {
    await openEx('holdnote');
    const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    await singer(sing([{ m: parts[0], t: 0, d: 6.4 }]));
    await page.tap('#ex-start');
    await page.waitFor(P('starts.some((x) => x.seconds > 1)'), 12000);
    await sleep(3500);
    const drawn = await page.eval(`({ map: !!document.querySelector('#bubbles'), you: Number(document.querySelector('#bubbles')?.dataset.you ?? 0),
      visible: Number(document.querySelector('#bubbles')?.dataset.visible ?? 0) })`);
    await page.tap('#ex-close');
    check('hold-map', drawn.map && drawn.you > 0 && drawn.visible === 1, `holding: the map ${drawn.map}, the note's bubble ${drawn.visible}, your line ${drawn.you} points`);
  }

  /* Match the tone (Robert, 20 Nov): scored now, 4 s holds after 2 s to
     find the tone, Beginner in order; how each hold landed, beside last
     time; the tone heard by the mic is called out */
  if (want('match-tone')) {
    await page.eval(`localStorage.setItem('rp.level.matchtone', '1')`);
    await openEx('matchtone');
    const need = await text('#ex-needs');
    const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    const inOrder = parts.length === 10 && parts.every((m, i) => i === 0 || m - parts[i - 1] === 2 || m < parts[i - 1]);
    /* a voice on the note: no warning, and a score for the hold */
    await singer(sing([{ m: parts[0], t: 0.5, d: 5.5 }]));
    await page.tap('#ex-start');
    await page.waitFor(`window.__probe.starts.some((x) => x.seconds > 5)`, 8000);
    const tone = await page.eval(`window.__probe.starts.find((x) => x.seconds > 5)?.seconds ?? 0`);
    await page.waitFor(`!!document.querySelector('#ex-next-part')`, 16000);
    const voiceWarned = await page.eval(`!!document.querySelector('#tone-heard')`);
    const scoredLine = await text('#ex-part-result');
    /* the tone itself in the mic, as a speaker without headphones would give it: warned */
    const sr = 48000, n = sr * 10, amp = 0.2, f = 440 * Math.pow(2, (parts[1] - 69) / 12);
    const x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = amp * Math.sin((2 * Math.PI * f * i) / sr);
    const { wav: toWav } = await import('./voice.mjs');
    await singer(toWav(x, join(tmp, 'tone.wav')).buffer.toString('base64'));
    await page.tap('#ex-next-part');
    const warned = await page.waitFor(`!!document.querySelector('#tone-heard')`, 12000);
    const words = await text('#tone-heard');
    await page.tap('#ex-close');
    await result(3000);
    const score = await text('#ex-score');
    const landed = await page.eval(`!!document.querySelector('#ex-landed #ex-first-on')`);
    /* Intermediate: at random; Advanced: at random, your line hidden until the tone stops */
    await page.eval(`localStorage.setItem('rp.level.matchtone', '2')`);
    await openEx('matchtone');
    const random = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    await page.eval(`localStorage.setItem('rp.level.matchtone', '3')`);
    await openEx('matchtone');
    const hiddenParts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
    await singer(sing([{ m: hiddenParts[0], t: 0.5, d: 5.5 }]));
    await page.tap('#ex-start');
    await page.waitFor(`window.__probe.starts.some((x) => x.seconds > 5)`, 8000);
    await sleep(3500);
    const hiddenYou = await page.eval(`+(document.querySelector('#bubbles')?.dataset.you ?? -1)`);
    await page.waitFor(`!!document.querySelector('#ex-next-part')`, 16000);
    await sleep(600);
    const shownYou = await page.eval(`+(document.querySelector('#bubbles')?.dataset.you ?? -1)`);
    await page.tap('#ex-close');
    await page.eval(`localStorage.removeItem('rp.level.matchtone')`);
    const atRandom = (p) => p.length === 10 && !p.every((m, i) => i === 0 || m - p[i - 1] === 2 || m < p[i - 1]);
    check('match-tone', need === copy.ex.matchtone.need && inOrder && tone >= 5.9 && tone < 6.5 && !voiceWarned && /\d+%/.test(scoredLine) && warned &&
      words === copy.train.toneHeard.join(' ') && /\d+ of \d+/.test(score) && landed && atRandom(random) && atRandom(hiddenParts) && hiddenYou === 0 && shownYou > 0,
      `"You'll need: ${need}"; Beginner's notes ${parts.join(' ')} in order ${inOrder}; a plain tone played for ${tone.toFixed(1)} s; sung by a real voice: no warning ${!voiceWarned}, ` +
      `the hold "${scoredLine}"; the tone itself in the mic: "${words}"; at the end "${score}", how it landed shown ${landed}; ` +
      `Intermediate ${random.join(' ')}, Advanced ${hiddenParts.join(' ')} at random; at Advanced your line hidden while singing (${hiddenYou} points drawn), shown once the tone stopped (${shownYou})`);
  }

  /* your best Steady hiss, not a set target; the goal it sets for Vocal Function Exercises */
  if (want('hiss-best', 'vfe-goal')) {
    /* signed out, so only this phone's results count: a clean slate (the test account keeps earlier runs' hisses) */
    await page.goto(URL_APP + '?load=' + ++loads + '#/profile/account');
    await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 8000);
    const wasIn = await page.eval(`!!document.querySelector('#sign-out')`);
    if (wasIn) {
      await page.tap('#sign-out');
      await page.waitFor(`!!document.querySelector('#email')`, 8000);
    }
    await go('/train');
    await page.eval(`localStorage.removeItem('rp.results')`);
    const hiss = async (secs) => {
      await openEx('hiss');
      await singer(sing([{ m: HOME, t: 0, d: secs }], { lead: 4, tail: 3 }), true);
      await page.tap('#ex-start');
      await result(25000);
      await sleep(600);
      return text('#ex-best');
    };
    const first = await hiss(3);
    const second = await hiss(5);
    const third = await hiss(3);
    if (want('hiss-best')) {
      check('hiss-best', first === copy.train.firstBest && /^Your best: [45]\.\d seconds A new best\.$/.test(second || '') && /^Your best: [45]\.\d seconds$/.test(third || '') &&
        !(await page.eval(`document.body.textContent.includes('Aiming')`)),
        `three hisses of 3, 5 and 3 seconds: "${first}", "${second}", "${third}"; no "Aiming for"`);
    }
    if (want('vfe-goal')) {
      await openEx('vfe');
      const parts = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)`);
      await singer(sing([{ m: parts[0], t: 0, d: 4 }]));
      await page.tap('#ex-start');
      await page.waitFor(`!!document.querySelector('#ex-goal-time')`, 8000);
      const goal = await text('#ex-goal-time');
      await page.waitFor(`!!document.querySelector('#ex-next-part')`, 15000);
      await page.tap('#ex-close');
      await result(3000);
      await page.waitFor(`document.querySelectorAll('#ex-days li').length > 0`, 10000);
      const days = await page.eval(`[...document.querySelectorAll('#ex-days li')].map((x) => x.textContent)`);
      check('vfe-goal', /^Goal: [45]\.\d s$/.test(goal || '') && days.length === 1, `holding "ee": "${goal}" (the best hiss); stopped after one hold, by day: ${days.join(', ')}`);
    }
    if (wasIn) await signIn();
  }

  /* breath counts grow, 4 then 5 ... up to 8 */
  if (want('cycle-grow')) {
    await openEx('farinelli');
    await page.tap('#ex-start');
    await sleep(500);
    const r1 = await text('#ex-round');
    await sleep(12200);
    const r2 = await text('#ex-round');
    const phase = await text('#ex-phase');
    await page.tap('#ex-done');
    check('cycle-grow', r1 === fill(copy.train.cycleRound, { k: 1, c: 4 }) && r2 === fill(copy.train.cycleRound, { k: 2, c: 5 }) && phase === copy.train.cycleIn,
      `"${r1}", twelve seconds later "${r2}", "${phase}"; the pause says "${copy.train.cycleHold}"`);
  }

  /* the old range beside the new one */
  if (want('range-was')) {
    const lowM = HOME - 7, highM = HOME + 8;
    const voice = sing([{ m: lowM, t: 0, d: 5.5 }, { m: highM, t: 5.5, d: 6 }], { lead: 5, tail: 2 });
    await go('/train', { lo: 40, hi: 64 });
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/rangecheck');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    await singer(voice, true);
    await page.tap('#ex-start');
    await result(30000);
    const was = await text('#ex-range-was');
    check('range-was', was === fill(copy.train.rangeWas, { lo: keyNameOf(40), hi: keyNameOf(64) }), `a new range found; under it "${was}"`);
  }

  /* the Cool-down steps down from the middle; the Advanced warm-up's straw and lip trills at Beginner; the daily warm-up's tension check, first, fixed */
  if (want('routine-review')) {
    await go('/train', { lo: 45, hi: 69 });
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/cooldown/0');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const cool = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.rounds)`);
    const coolLast = await page.eval(`[...document.querySelectorAll('#ex-how li')].pop()?.textContent`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/advanced/1');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const straw = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round).slice(0, 5).map((x) => x[0])`);
    await page.eval(`localStorage.removeItem('rp.tension'); sessionStorage.clear()`);
    /* every length the card ever shows, from the first frame: never a stand-in first (24 Nov: 8 exercises, then 9) */
    await page.addInitScript(`window.__lens = []; new MutationObserver(() => { const v = document.querySelector('#train-daily .hint')?.textContent;
      if (v && window.__lens[window.__lens.length - 1] !== v) window.__lens.push(v); }).observe(document, { subtree: true, childList: true, characterData: true });`);
    /* the daily warm-up's row is on Train's warm-ups now (Build 16: the sessions list came off) */
    await page.eval(`sessionStorage.setItem('rp.train.side', 'warm'); localStorage.removeItem('rp.train.quiet')`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#train-daily')`, 5000);
    await new Promise((r) => setTimeout(r, 1500));
    const lens = await page.eval(`window.__lens`);
    const card = lens.join(' then ');
    await page.tap('#train-daily');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const s0 = await text('#ex-name');
    /* the check finished: its record kept; the next step is still Steady hiss */
    await page.eval(`localStorage.setItem('rp.tension', JSON.stringify({ spots: [] }))`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/routine/daily/1');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
    const s1 = await text('#ex-name');
    const of = await text('#step-of');
    check('routine-review', cool[0] === 55 && cool.slice(1).every((r, k) => r === cool[k] - 1) && cool[cool.length - 1] === 46 && coolLast === copy.stepLines.stopAny &&
      JSON.stringify(straw) === JSON.stringify([46, 48, 50, 48, 46]) && s0 === copy.ex.tensioncheck.name && s1 === copy.ex.hiss.name && lens.length === 1 && /9 exercises/.test(card) &&
      /^Step 2 of 9 · /.test(of || ''),
      `Cool-down straw from ${cool[0]} down to ${cool[cool.length - 1]} a half step a round, its last step "${coolLast}"; the Advanced warm-up's straw sings ` +
      `${straw.join('-')}; never done the tension check: "${card}", step 1 "${s0}", and after it step 2 "${s1}" ("${of}")`);
  }

  /* Sing the interval: a song cue the first three times a shape comes; more time at Beginner */
  if (want('interval-cue')) {
    await go('/train');
    await page.eval(`Object.keys(localStorage).filter((k) => k.startsWith('rp.cue.')).forEach((k) => localStorage.removeItem(k)); localStorage.setItem('rp.interval.level', '1')`);
    await openEx('interval');
    await page.eval(`localStorage.setItem('rp.interval.level', '1')`);
    await openEx('interval');
    const round = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    const shapes = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.shapes)`);
    await noSinger();
    await page.tap('#ex-start');
    const seen = [];
    for (let k = 0; k < 40 && seen.length < 4; k++) {
      await sleep(400);
      const pair = await page.eval(`[document.querySelector('#ex-jump')?.textContent || '', document.querySelector('#ex-jump-cue')?.textContent || '']`);
      if (pair[0] && !seen.some((x) => x[0] === pair[0] && x[1] === pair[1])) seen.push(pair);
    }
    await page.tap('#ex-close');
    const cues = copy.train.cues;
    const known = seen.filter(([, c]) => Object.values(cues).includes(c));
    check('interval-cue', round.every(([, , d]) => d === 5) && known.length >= 2 && shapes.length === 10,
      `Beginner: five seconds a note ${round.every(([, , d]) => d === 5)}; ${seen.map(([j, c]) => j + ' / ' + (c || '(none)')).join('; ')}`);
  }

  /* Tongue-out with a crescendo and Blah, on notes with the microphone */
  if (want('on-notes')) {
    await openEx('tonguecresc', { lo: 45, hi: 69 });
    const holds = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round).map((x) => x[0])`);
    await openEx('blah');
    const blah = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round).length`);
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#bubbles')`, 5000);
    const mic = await page.waitFor(`window.__probe.gum > 0`, 6000);
    await page.tap('#ex-close');
    check('on-notes', holds.length === 5 && Math.max(...holds) <= 64 && blah > 9 && mic,
      `Tongue-out with a crescendo: five held notes ${holds.join(', ')}, the top five half steps under A4 (69); Blah: ${blah} notes on the map, the mic asked ${mic}`);
  }

  /* the timing measurement (Robert, 13 Nov): from a saved take, how long after each piano note the voice arrived; a voice 0.25 s late reads 0.25 s */
  if (want('note-timing')) {
    const { arrivals, spread } = await import('../src/core/timing.ts');
    const out = [];
    for (const late of [0, 0.25]) {
      await openMum();
      /* the voice placed on the piano's notes (the lead notes left out), as the take keeps them */
      const piano = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano).filter((n) => !n[3])`);
      const notes = piano.map(([m, t, d]) => ({ m, t, d }));
      await singer(sing(notes.map((n) => ({ ...n, t: n.t + late }))));
      await page.tap('#ex-start');
      await result(exLength(notes) * 1000 + 15000);
      await page.tap('#ex-take-save');
      await sleep(800);
      const take = await page.eval(`new Promise((ok) => { const r = indexedDB.open('repertoire-app'); r.onsuccess = () => { try { const tx = r.result.transaction('takes', 'readonly');
        const all = tx.objectStore('takes').getAll(); all.onsuccess = () => { const t = all.result.filter((x) => x.exercise).sort((a, b) => b.created - a.created)[0];
        ok(t ? { t: [...t.line.t], m: [...t.line.m], piano: t.exercise.notes, delays: t.delays ?? null } : null); }; } catch (e) { ok(null); } }; r.onerror = () => ok(null); })`);
      const s = take ? spread(arrivals(take.piano, take.t, take.m)) : null;
      out.push({ late, median: s?.at.median, reached: s?.reached, n: s?.notes, delays: take?.delays });
    }
    check('note-timing', out.every((o) => o.median != null && Math.abs(o.median - o.late) <= 0.08 && o.reached >= o.n * 0.8 && o.delays),
      out.map((o) => `a voice ${o.late} s late: median arrival ${o.median?.toFixed(2)} s, ${o.reached} of ${o.n} notes reached; the phone's delays kept ${JSON.stringify(o.delays)}`).join('; '));
  }

  /* 13 Nov, after Robert's silent Next: no button in Train can be tapped
     and do nothing. On every exercise's page each button is tapped; on one
     exercise of every kind, every control while singing and on the result.
     After a tap something must change: the screen, the route, or the sound
     or the mic. A button that can't act is disabled and the screen says
     what to do instead. */
  if (want('no-silent-taps')) {
    const snap = () => page.eval(`JSON.stringify({ h: location.hash, t: document.querySelector('main')?.innerText + '|' + (document.querySelector('#ex-run')?.innerText || ''),
      x: [...document.querySelectorAll('[aria-expanded]')].map((e) => e.getAttribute('aria-expanded')).join(), s: window.__probe.starts.length,
      l: window.__probe.live.size, g: window.__probe.gum, p: document.querySelector('#ex-run')?.dataset.paused || '' })`);
    const silent = [];
    const tapAll = async (where, sels) => {
      for (const sel of sels) {
        const there = await page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && !e.disabled; })()`);
        if (!there) continue;
        const a = await snap();
        await page.tap(sel);
        await sleep(700);
        const b = await snap();
        if (a === b) silent.push(where + ' ' + sel);
      }
    };
    const disabledUnsaid = [];
    /* every exercise's page: the gear, More about this, the pattern's play button */
    for (const e of EXERCISES_ALL) {
      await openEx(e);
      await noSinger();
      await tapAll(e + ' page', ['#ex-gear', '#ex-more', '.pattern button', '#ex-gear']);
    }
    /* one of each kind: every control singing, then the result's buttons */
    for (const e of ['mum', 'sustain', 'hiss', 'farinelli', 'siren', 'posture', 'neckrelease', 'rangecheck', 'interval', 'match', 'holdnote', 'matchtone', 'vfe', 'tensioncheck']) {
      await openEx(e);
      await noSinger();
      await page.tap('#ex-start');
      await page.waitFor(`!!document.querySelector('#ex-run')`, 4000);
      await sleep(e === 'posture' || e === 'farinelli' || e === 'neckrelease' || e === 'siren' ? 300 : 4200);
      await tapAll(e + ' singing', ['#ex-gear-run', '#ex-gear-run', '#ex-pause', '#ex-pause', '#ex-restart']);
      const off = await page.eval(`[...document.querySelectorAll('#ex-run button:disabled')].map((b) => b.id)`);
      if (off.length && !(await page.eval(`!!document.querySelector('#ex-wait-hint')`))) disabledUnsaid.push(e + ': ' + off.join(','));
      const done = await page.eval(`!!document.querySelector('#ex-done')`);
      if (done) await tapAll(e + ' singing', ['#ex-done']);
      else await tapAll(e + ' singing', ['#ex-close']);
      if (await page.eval(`!!document.querySelector('#ex-result')`)) await tapAll(e + ' result', ['#ex-next']);
    }
    /* Match the note at Beginner, a note held: the moment it waits for Next, with nothing to pause */
    await go('/train');
    await page.eval(`localStorage.setItem('rp.level.match', '1')`);
    await openEx('match');
    const firstPart = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.parts)[0]`);
    await singer(sing([{ m: firstPart, t: 1.6, d: 3 }]));
    await page.tap('#ex-start');
    await page.waitFor(`document.querySelector('#ex-part-result')?.textContent === ${JSON.stringify(copy.train.heldIt)}`, 15000);
    await noSinger();
    const offHeld = await page.eval(`[...document.querySelectorAll('#ex-run button:disabled')].map((b) => b.id)`);
    if (offHeld.length && !(await page.eval(`!!document.querySelector('#ex-wait-hint')`))) disabledUnsaid.push('match held: ' + offHeld.join(','));
    await tapAll('match held', ['#ex-gear-run', '#ex-gear-run', '#ex-next-part']);
    await page.tap('#ex-close');
    await page.eval(`localStorage.removeItem('rp.level.match')`);
    check('no-silent-taps', silent.length === 0 && disabledUnsaid.length === 0,
      `taps that changed nothing: ${silent.length ? silent.join('; ') : 'none'}; disabled with nothing said: ${disabledUnsaid.length ? disabledUnsaid.join('; ') : 'none'}`);
  }

  /* Find your resting note (Robert, 16 Nov), by a real voice: two slides that
     come to rest, on C3 and B2, and one that never settles; each named as it
     ends, then the result in his words */
  if (want('rest-note')) {
    await openEx('restnote');
    const voice = restingSlides(FFMPEG, SOURCE, STEADY, [{ t: 4, from: 56, to: 48, secs: 1.2, hold: 1.2 }, { t: 8.5, from: 55, to: 47, secs: 1.2, hold: 1.2 },
      { t: 13, from: 54, to: 49, secs: 2.6, hold: 0 }], tmp);
    await singer(b64(voice), true);
    await page.tap('#ex-start');
    const mapOnly = await page.waitFor(`!!document.querySelector('#bubbles') && +(document.querySelector('#bubbles').dataset.visible ?? 0) === 0`, 8000);
    const said = (k, note) => fill(copy.train.restSlide, { k, note });
    const first = await page.waitFor(`document.querySelector('#ex-rest-now')?.textContent === ${JSON.stringify(said(1, 'C3'))}`, 15000);
    const second = await page.waitFor(`document.querySelector('#ex-rest-now')?.textContent === ${JSON.stringify(said(2, 'B2'))}`, 10000);
    const unsettled = await page.waitFor(`document.querySelector('#ex-rest-now')?.textContent === ${JSON.stringify(copy.train.restNone.join(' '))}`, 12000);
    await page.tap('#ex-done');
    await page.waitFor(`!!document.querySelector('#ex-rest')`, 5000);
    const r = await page.eval(`({ text: document.querySelector('#ex-rest').textContent, notes: document.querySelector('#ex-rest').dataset.notes,
      unscored: !!document.querySelector('#ex-unscored') })`);
    await noSinger();
    const want1 = fill(copy.train.restResult, { notes: fill(copy.train.listAnd, { a: 'C3', b: 'B2' }) });
    check('rest-note', mapOnly && first && second && unsettled && r.text === want1 && r.notes === '[48,47,null]' && !r.unscored,
      `the map with your line only ${mapOnly}; "${said(1, 'C3')}" ${first}, "${said(2, 'B2')}" ${second}, then "${copy.train.restNone.join(' ')}" ${unsettled}; ` +
      `at Done "${r.text}" (each slide ${r.notes})`);
  }

  /* Tongue trill at Advanced (Robert, 16 Nov): picked in the gear, its own step 3 and doing-right line; the list says "Intermediate to Advanced" */
  if (want('trill-advanced')) {
    await go('/train');
    await page.eval(`localStorage.removeItem('rp.level.tonguetrill')`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/lips');
    await page.waitFor(`document.querySelectorAll('.ex-row').length > 0`, 5000);
    const row = await page.eval(`document.querySelector('#ex-tonguetrill .ex-tags')?.textContent`);
    await openEx('tonguetrill');
    const step3 = () => page.eval(`[...document.querySelectorAll('#ex-how li')][2]?.textContent`);
    const right = async () => {
      if (!(await page.eval(`!!document.querySelector('#ex-about')`))) await page.tap('#ex-more');
      return page.eval(`document.querySelector('#ex-right')?.textContent`);
    };
    const mid = { step: await step3(), right: await right() };
    await page.eval(`localStorage.setItem('rp.level.tonguetrill', '3')`);
    await openEx('tonguetrill');
    const top = { step: await step3(), right: await right() };
    await page.eval(`localStorage.removeItem('rp.level.tonguetrill')`);
    /* Build 16: no difficulty line on the row; the trill is not quiet, so it has no tag */
    check('trill-advanced', (row === copy.train.quietMark) /* the row: the Quiet mark only (Build 16) */ &&
      mid.step === copy.about.tonguetrill.steps[2] && mid.right === copy.about.tonguetrill.right &&
      top.step === copy.about.tonguetrill.byLevel[3].steps[3] && top.right === copy.about.tonguetrill.byLevel[3].right,
      `the row "${row}"; Intermediate: "${mid.step}" / "${mid.right}"; Advanced: "${top.step}" / "${top.right}"`);
  }

  /* Robert, 22 Nov: each exercise's own difficulty beside its level span,
     so the list still shows which are harder on their own */
  if (want('row-tags')) {
    const tagsOf = async (cat) => {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/' + cat);
      await page.waitFor(`document.querySelectorAll('.ex-row').length > 0`, 5000);
      return page.eval(`Object.fromEntries([...document.querySelectorAll('.ex-row')].map((r) => [r.id.replace(/^ex-/, ''), r.querySelector('.ex-tags')?.textContent ?? '']))`);
    };
    const rng = await tagsOf('range'), agil = await tagsOf('agility'), tone = await tagsOf('tone');
    /* Build 16 (Robert, 14 Dec): rows drop the difficulty line; only a Quiet mark is left */
    const want = { octleap: '', ninetone: '', chrom: copy.train.quietMark, mum: copy.train.quietMark, yawnsigh: copy.train.quietMark };
    const got = { octleap: rng.octleap, ninetone: agil.ninetone, chrom: agil.chrom, mum: tone.mum, yawnsigh: tone.yawnsigh };
    check('row-tags', Object.keys(want).every((k) => got[k] === want[k]), Object.entries(got).map(([k, v]) => `${k} "${v}"${v === want[k] ? '' : ' (wanted "' + want[k] + '")'}`).join('; '));
  }

  /* the four new ones on their lists (Robert, 16 Nov), each in its place with its level, and how each runs */
  /* pictures for the report, where RP_SHOTS names a folder outside the repo */
  const SHOTS = process.env.RP_SHOTS || '';
  const shot = async (name) => writeFileSync(join(SHOTS, name), await page.screenshot());
  /* Vibrato (Robert, 16 Nov; built 24 Nov): its row and page, the vowel in
     the gear, and a real voice singing three rounds through the mic: the
     turns, then on the held note a known wobble (5.5 a second, 80 cents top
     to bottom), then a steady hold, then turns carried on through the hold.
     Each hold measured from the line's own readings, numbers beside the
     typical ranges, never a verdict; last time's kept on this phone */
  let vibPiano = null;
  /* again: from the result, by Try again, without leaving the page */
  const vibratoRun = async (holds, again = false) => {
    if (!again) await openEx('vibrato');
    const piano = again ? vibPiano : await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.piano)`);
    vibPiano = piano;
    /* each round: its lead, its turns, and its held note (the longest) */
    const rounds = [];
    for (const [m, t, d, lead] of piano) {
      if (lead) rounds.push({ notes: [] });
      else rounds[rounds.length - 1].notes.push({ m, t, d });
    }
    const end = rounds[holds.length - 1].notes.at(-1);
    const want = (time) => {
      for (let r = 0; r < holds.length; r++) {
        const ns = rounds[r].notes;
        for (let k = 0; k < ns.length; k++) {
          const n = ns[k], from = n.t + LAG, to = n.t + n.d + LAG;
          if (time < from || time >= to) continue;
          if (k < ns.length - 1) return n.m;
          const h = holds[r], into = time - from;
          if (h.kind === 'wobble') return n.m + (h.width / 200) * Math.sin(2 * Math.PI * h.rate * into);
          if (h.kind === 'turns') return n.m + (Math.floor(into * h.per * 2) % 2);
          return n.m;
        }
      }
      return NaN;
    };
    await singer(b64(followVoice(FFMPEG, SOURCE, STEADY, want, end.t + end.d + LAG + 0.5, tmp)));
    await page.tap(again ? '#ex-again' : '#ex-start');
    /* the run's clock: wait out the rounds sung, then Close (with RP_SHOTS, a
       picture of the map during the first round's hold, after the count-in) */
    await page.waitFor(`!!document.querySelector('#ex-close')`, 8000);
    const hold1 = rounds[0].notes.at(-1);
    /* three seconds into the first hold (after the count-in): your line as the map last drew it, its newest second */
    const shotAt = hold1.t + LAG + 3.2 + 3;
    await new Promise((r) => setTimeout(r, shotAt * 1000));
    if (SHOTS && holds[0].kind === 'wobble') await shot('vibrato-3-hold.png');
    const swing = await page.eval(`(() => {
      const p = (window.__youPath || []).slice(-20).map((q) => q[1]);
      let turns = 0;
      for (let i = 2; i < p.length; i++) if ((p[i] - p[i - 1]) * (p[i - 1] - p[i - 2]) < 0 && Math.abs(p[i] - p[i - 1]) >= 3) turns++;
      return { range: p.length ? Math.max(...p) - Math.min(...p) : 0, turns, n: p.length };
    })()`);
    await new Promise((r) => setTimeout(r, (end.t + end.d + LAG + 4.5 - shotAt) * 1000));
    await page.tap('#ex-close');
    const shown = await page.waitFor(`!!document.querySelector('#ex-wobble')`, 10000);
    if (SHOTS) await shot(holds.length > 1 ? 'vibrato-4-result.png' : 'vibrato-5-again.png');
    await noSinger();
    const got = await page.eval(`({ holds: JSON.parse(document.querySelector('#ex-wobble')?.dataset.holds ?? '[]'),
      speed: document.querySelector('#ex-wobble-speed')?.textContent ?? null, width: document.querySelector('#ex-wobble-width')?.textContent ?? null,
      typical: [document.querySelector('#ex-typical-speed')?.textContent, document.querySelector('#ex-typical-width')?.textContent],
      /* where last time came from: marked on the result (Build 14: its line "Last time kept on this phone." went: the line check) */
      rounds: [...document.querySelectorAll('#ex-wobble-rounds li')].map((x) => x.textContent), kept: !!document.querySelector('#ex-wobble')?.dataset.lastFrom,
      keptText: document.querySelector('#ex-wobble-kept')?.textContent ?? null, keptFrom: document.querySelector('#ex-wobble')?.dataset.lastFrom || null,
      text: document.querySelector('#ex-result')?.textContent ?? '' })`);
    return { shown, got, rounds, swing };
  };
  if (want('vibrato') || want('vibrato-again')) {
    /* the points of your line as the map draws them (its one gradient stroke), for the checks */
    await page.addInitScript(`(() => {
      const P = CanvasRenderingContext2D.prototype, bp = P.beginPath, mt = P.moveTo, lt = P.lineTo, st = P.stroke;
      let cur = [];
      P.beginPath = function () { cur = []; return bp.apply(this, arguments); };
      P.moveTo = function (x, y) { cur.push([x, y]); return mt.apply(this, arguments); };
      P.lineTo = function (x, y) { cur.push([x, y]); return lt.apply(this, arguments); };
      P.stroke = function () { if (this.strokeStyle instanceof CanvasGradient && this.canvas && this.canvas.id === 'bubbles') window.__youPath = cur.slice(); return st.apply(this, arguments); };
    })()`);
  }
  /* the phone's own last time is checked signed out (Robert, 25 Nov: from the account only when signed in) */
  const vibWasIn = want('vibrato') || want('vibrato-again') ? await signOut() : false;
  if (want('vibrato')) {
    await go('/train/cat/tone');
    await page.waitFor(`!!document.querySelector('#ex-vibrato')`, 5000);
    const row = await page.eval(`({ tags: document.querySelector('#ex-vibrato .ex-tags')?.textContent, last: [...document.querySelectorAll('.ex-row')].pop()?.id })`);
    await page.eval(`localStorage.removeItem('rp.vowel.vibrato'); localStorage.removeItem('rp.wobble.vibrato')`);
    await openEx('vibrato');
    const page1 = await page.eval(`({ steps: [...document.querySelectorAll('#ex-how li')].map((x) => x.textContent), syls: JSON.parse(document.querySelector('#ex-start').dataset.syls),
      rounds: JSON.parse(document.querySelector('#ex-start').dataset.rounds) })`);
    if (SHOTS) await shot('vibrato-1-page.png');
    await page.tap('#ex-gear');
    await page.waitFor(`!!document.querySelector('#sound-sheet')`, 3000);
    if (SHOTS) await shot('vibrato-2-gear.png');
    const sheet = await page.eval(`({ vowels: [...document.querySelectorAll('#vowel .choice')].map((x) => x.textContent), on: document.querySelector('#vowel [aria-checked="true"]')?.id,
      any: !!document.querySelector('#any-octave'), level: !!document.querySelector('#jump-level') })`);
    await page.tap('#vowel-ee');
    const ee = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.syls)`);
    await openEx('vibrato');
    const eeKept = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.syls)`);
    await page.eval(`localStorage.removeItem('rp.vowel.vibrato')`);
    const { shown, got, swing } = await vibratoRun([{ kind: 'wobble', rate: 5.5, width: 80 }, { kind: 'steady' }, { kind: 'turns', per: 2 }]);
    const keptNow = JSON.parse((await page.eval(`localStorage.getItem('rp.wobble.vibrato')`)) || 'null');
    const [w, st, tu] = got.holds;
    const rightKinds = got.holds.length === 3 && w?.[1] === 'wobble' && st?.[1] === 'none' && tu?.[1] === 'turns';
    const close = !!w && Math.abs(w[2] - 5.5) < 0.3 && Math.abs(w[3] - 80) < 15;
    const steps = [...copy.about.vibrato.steps, copy.stepLines.stopEasy];
    const verdict = /good|great|correct|well done|should/i.test(got.text);
    check('vibrato', !row.tags /* no difficulty line on a row (Build 16) */ && row.last === 'ex-vibrato' &&
      JSON.stringify(page1.steps) === JSON.stringify(steps) && JSON.stringify(page1.syls) === '["ah"]' && page1.rounds[0] === RANGE.lo + 2 &&
      sheet.vowels.join(' ') === '"ah" "oh" "ee"' && sheet.on === 'vowel-ah' && !sheet.any && !sheet.level &&
      JSON.stringify(ee) === '["ee"]' && JSON.stringify(eeKept) === '["ee"]' &&
      shown && rightKinds && close && got.typical[0] === copy.train.typicalSpeed && got.typical[1] === copy.train.typicalWidth && !got.kept && !verdict &&
      !!keptNow && Math.abs(keptNow.rate - w[2]) < 1e-9 && Math.abs(keptNow.width - w[3]) < 1e-9 && swing.range >= 20 && swing.turns >= 4,
      /* 20 px: two-thirds of a half step (30 px); the 80 cents sung show as about 23 px, the median of five flattens them to about 13 (24 Nov) */
      `row "${row.tags}", last in Tone ${row.last === 'ex-vibrato'}; steps as written ${JSON.stringify(page1.steps) === JSON.stringify(steps)}; on ${JSON.stringify(page1.syls)}, ` +
      `first round on ${page1.rounds[0]}; the gear: ${JSON.stringify(sheet.vowels)} (${sheet.on}), Any octave ${sheet.any}, level ${sheet.level}; "ee" picked: ${JSON.stringify(ee)}, kept ${JSON.stringify(eeKept)}; ` +
      `sung (a 5.5/s 80-cent wobble, a steady hold, turns): ${JSON.stringify(got.holds)}; "${got.speed}", "${got.width}"; ${JSON.stringify(got.rounds)}; a verdict anywhere ${verdict}; ` +
      `kept on this phone ${JSON.stringify(keptNow)}; the map's line over the newest second of the hold swings ${swing.range.toFixed(0)} px, turning ${swing.turns} times`);
  }
  if (want('vibrato-again')) {
    /* the next time: last time's numbers (kept on this phone) beside this time's, then this time's kept */
    await go('/train');
    await page.eval(`localStorage.setItem('rp.wobble.vibrato', JSON.stringify({ at: '2026-11-23T10:00:00Z', rate: 5.2, width: 70 }))`);
    const { got } = await vibratoRun([{ kind: 'wobble', rate: 6, width: 60 }]);
    const w = got.holds[0];
    const keptNow = JSON.parse((await page.eval(`localStorage.getItem('rp.wobble.vibrato')`)) || 'null');
    check('vibrato-again', got.kept && got.keptFrom === 'phone' && got.keptText === null && got.speed === fill(copy.train.lastTime, { line: fill(copy.train.wobbleSpeed, { r: '6.0' }), was: fill(copy.train.lastSpeed, { r: '5.2' }) }) &&
      /last time 70 cents\)$/.test(got.width || '') && !!w && w[1] === 'wobble' && Math.abs(w[2] - 6) < 0.3 && Math.abs(w[3] - 60) < 15 &&
      !!keptNow && Math.abs(keptNow.rate - w[2]) < 1e-9,
      `signed out, last time on this phone 5.2 a second and 70 cents; now "${got.speed}", "${got.width}", "${got.keptText}", ${JSON.stringify(got.holds)}; then kept ${JSON.stringify(keptNow)}`);
  }
  if (vibWasIn) await signIn();

  /* Robert, 25 Nov: Vibrato's speed and width saved to the account (the
     results table's own two columns), so they follow the singer to a new
     phone; last time from the account when signed in. Who may read and
     write results is unchanged: the singer's linked coach (the second test
     account) reads them, and not once unlinked; no one else, and the coach
     can't write any (RP_ONLINE=1) */
  if (want('vibrato-online') && ONLINE) {
    await signIn();
    const me = signedIn(EMAIL), coach = signedIn(COACH_EMAIL);
    const t0 = new Date(Date.now() - 5000).toISOString();
    /* last time on the account: a session of 4.8 a second and 95 cents, saved as the app saves one */
    const planted = rest('POST', 'results', me.access_token, { student_id: me.user.id, kind: 'practice', label: copy.ex.vibrato.name, app_ex_id: 'vibrato', wobble_rate: 4.8, wobble_width: 95 });
    /* this phone remembers a different last time, and none of the account's results: as a new phone, or one used signed out */
    await go('/train');
    await page.eval(`localStorage.setItem('rp.wobble.vibrato', JSON.stringify({ at: '2026-11-23T10:00:00Z', rate: 5.2, width: 70 })); localStorage.removeItem('rp.results')`);
    const { got } = await vibratoRun([{ kind: 'wobble', rate: 6, width: 60 }]);
    await page.waitFor(`!!document.querySelector('#ex-saved')`, 10000);
    const saidWhere = await text('#ex-saved');
    const w = got.holds[0];
    const q = `results?select=label,app_ex_id,level,score,wobble_rate,wobble_width,created_at&student_id=eq.${me.user.id}&app_ex_id=eq.vibrato&created_at=gte.${encodeURIComponent(t0)}&order=created_at.desc`;
    const own = rest('GET', q, me.access_token);
    const row = Array.isArray(own.data) ? own.data[0] : null;
    const coachRead = rest('GET', q, coach.access_token);
    const nobody = rest('GET', q, null);
    const coachAdd = rest('POST', 'results', coach.access_token, { student_id: me.user.id, kind: 'practice', label: copy.ex.vibrato.name, app_ex_id: 'vibrato', wobble_rate: 9, wobble_width: 9 });
    const coachEdit = rest('PATCH', `results?student_id=eq.${me.user.id}&app_ex_id=eq.vibrato`, coach.access_token, { wobble_rate: 9 });
    /* the link taken away, as the coach removes a singer, and put back (the old app's own ways) */
    const link = () => rest('GET', `coach_students?select=id&coach_id=eq.${coach.user.id}&student_id=eq.${me.user.id}`, coach.access_token);
    const wasLinked = Array.isArray(link().data) && link().data.length === 1;
    let unlinkedRead = null, relinked = false;
    try {
      rest('DELETE', `coach_students?coach_id=eq.${coach.user.id}&student_id=eq.${me.user.id}`, coach.access_token);
      unlinkedRead = rest('GET', q, coach.access_token);
    } finally {
      /* since the 3 Dec security fix (applied 4 Dec): the coach invites, and the singer says yes */
      if (wasLinked) {
        rest('POST', 'rpc/invite_student_by_email', coach.access_token, { p_email: EMAIL });
        const inv = rest('GET', `coach_requests?select=id&coach_id=eq.${coach.user.id}&student_id=eq.${me.user.id}&status=eq.pending&order=created_at.desc`, me.access_token);
        const id = Array.isArray(inv.data) && inv.data[0] ? inv.data[0].id : null;
        if (id) rest('POST', 'rpc/answer_invite', me.access_token, { p_id: id, p_yes: true });
      }
      relinked = Array.isArray(link().data) && link().data.length === 1;
    }
    const after = rest('GET', q, me.access_token);
    /* a second session on the same visit, by Try again: last time is the session just sung */
    const { got: got2 } = await vibratoRun([{ kind: 'wobble', rate: 5, width: 100 }], true);
    const rows = (x) => (Array.isArray(x?.data) ? x.data : []);
    const againOk = got2.keptFrom === 'account' && !!w && got2.speed?.endsWith(`(last time ${w[2].toFixed(1)} a second)`) && got2.width?.endsWith(`(last time ${Math.round(w[3])} cents)`);
    const ok = planted.status < 300 && saidWhere === copy.train.saved &&
      got.speed === fill(copy.train.lastTime, { line: fill(copy.train.wobbleSpeed, { r: (w?.[2] ?? 0).toFixed(1) }), was: fill(copy.train.lastSpeed, { r: '4.8' }) }) &&
      /last time 95 cents\)$/.test(got.width || '') && got.keptFrom === 'account' && got.keptText === null &&
      !!w && w[1] === 'wobble' && Math.abs(w[2] - 6) < 0.3 && Math.abs(w[3] - 60) < 15 &&
      rows(own).length === 2 && !!row && row.label === copy.ex.vibrato.name && row.level == null && row.score == null &&
      Math.abs(Number(row.wobble_rate) - Math.round(w[2] * 100) / 100) < 1e-9 && row.wobble_width === Math.round(w[3]) &&
      JSON.stringify(rows(coachRead)) === JSON.stringify(rows(own)) && rows(nobody).length === 0 &&
      coachAdd.status >= 400 && rows(coachEdit).length === 0 && wasLinked && rows(unlinkedRead).length === 0 && relinked &&
      JSON.stringify(rows(after)) === JSON.stringify(rows(own)) && againOk;
    check('vibrato-online', ok, `signed in, this phone remembering 5.2 a second and 70 cents, the account 4.8 and 95: "${got.speed}", "${got.width}", "${got.keptText}"; ` +
      `sung ${JSON.stringify(w)}, "${saidWhere}"; on the account since the check began: ${JSON.stringify(rows(own).map((r) => [r.label, r.wobble_rate, r.wobble_width, r.level, r.score]))}; ` +
      `the linked coach reads ${rows(coachRead).length} the same ${JSON.stringify(rows(coachRead)) === JSON.stringify(rows(own))}, adds one for them ${coachAdd.status}, changes ${rows(coachEdit).length}; ` +
      `no one signed in reads ${rows(nobody).length}; unlinked the coach reads ${rows(unlinkedRead).length}; linked again ${relinked}; the singer's rows unchanged ${JSON.stringify(rows(after)) === JSON.stringify(rows(own))}; Try again, a second session: "${got2.speed}", "${got2.width}", from ${got2.keptFrom}`);
  }

  if (want('new-four')) {
    const rows = async (cat) => {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/cat/' + cat);
      await page.waitFor(`document.querySelectorAll('.ex-row').length > 0`, 5000);
      return page.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ id: r.id.replace(/^ex-/, ''), tags: r.querySelector('.ex-tags')?.textContent ?? '' }))`);
    };
    /* Resting note leads "Hum and slide" (Build 15, Part 5: the warm-ups in three groups, in Robert's order) */
    const warm = await rows('hum'), agil = await rows('agility'), rng = await rows('range');
    const at = (list, id) => list.findIndex((r) => r.id === id);
    const placed = at(warm, 'restnote') === 0 && at(agil, 'threerun') === at(agil, 'run5') - 1 &&
      at(agil, 'bends') === at(agil, 'turns') + 1 && at(rng, 'bwoop') === at(rng, 'descend') + 1;
    const tags = { restnote: warm[at(warm, 'restnote')]?.tags, threerun: agil[at(agil, 'threerun')]?.tags, bends: agil[at(agil, 'bends')]?.tags,
      bwoop: rng[at(rng, 'bwoop')]?.tags };
    /* Build 16: rows carry only a Quiet mark (Bwoop is not quiet: none) */
    const levelsOk = tags.restnote === copy.train.quietMark && tags.threerun === copy.train.quietMark && tags.bends === copy.train.quietMark && tags.bwoop === '';
    /* Bwoop: "bwoop" in every bubble, from the middle of the range; Note bends: the line shown, nothing filled */
    await openEx('bwoop');
    const bwoopRound = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    await noSinger();
    await page.tap('#ex-start');
    await page.waitFor(`!document.querySelector('#count-in') && +(document.querySelector('#bubbles')?.dataset.visible ?? 0) > 0`, 8000);
    const bw = await page.eval(`({ title: document.querySelector('.sing-top strong').textContent, labelled: +document.querySelector('#bubbles').dataset.labelled,
      visible: +document.querySelector('#bubbles').dataset.visible })`);
    await page.tap('#ex-close');
    const fromMid = bwoopRound[0][0] === Math.round((RANGE.lo + RANGE.hi) / 2 - 3.5) && bwoopRound[bwoopRound.length - 1][0] <= RANGE.hi;
    await openEx('bends');
    const bendRound = await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`);
    /* a fast twitch (Robert, 20 Nov): note, neighbour, note, neighbour, note, neighbour, note, each round */
    const shapes = [];
    for (let k = 0; k + 7 <= bendRound.length; k += 7) shapes.push(bendRound.slice(k, k + 7).map(([m]) => m - bendRound[k][0]).join(','));
    const ups = shapes.filter((x) => x === '0,1,0,1,0,1,0'), downs = shapes.filter((x) => x === '0,-1,0,-1,0,-1,0');
    check('new-four', placed && levelsOk && bw.title === 'Bwoop' && bw.labelled === bw.visible && bw.visible > 0 && fromMid &&
      ups.length > 0 && ups.length + downs.length === shapes.length && bendRound.length % 7 === 0,
      `in their places ${placed}; rows ${JSON.stringify(tags)}; Bwoop's title "${bw.title}", ${bw.labelled} of ${bw.visible} bubbles with "bwoop", from the middle ${fromMid}; ` +
      `Note bends: ${shapes.length} rounds of seven, ${ups.length} with the neighbour above, ${downs.length} below, ${shapes.length - ups.length - downs.length} otherwise`);
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name) && (!['progress-online', 'ex-take-offline', 'ex-take-online', 'tension-online', 'vibrato-online'].includes(name) || ONLINE)) check(name, false, why);
} finally {
  /* the exercise takes this run put on the test account, and only those, deleted (RULEBOOK: delete test takes after live tests) */
  if (ONLINE) {
    try {
      const token = singerToken();
      const H = ['-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + token];
      const mine = JSON.parse(execFileSync('curl', ['-sS', SUPABASE_URL + `/rest/v1/takes?select=id,audio_path&kind=eq.exercise&created_at=gte.${encodeURIComponent(RUN_FROM)}`, ...H], { encoding: 'utf8' }));
      if (mine.length) {
        execFileSync('curl', ['-sS', '-X', 'DELETE', SUPABASE_URL + `/rest/v1/takes?id=in.(${mine.map((x) => x.id).join(',')})`, ...H]);
        const paths = [...new Set(mine.map((x) => x.audio_path).filter(Boolean))];
        execFileSync('curl', ['-sS', '-X', 'DELETE', SUPABASE_URL + '/storage/v1/object/takes', ...H, '-H', 'content-type: application/json',
          '--data', JSON.stringify({ prefixes: paths })]);
      }
      console.log(`cleaned up: ${mine.length} test take row(s) of exercises from this run`);
      console.log(clearTestResults(SUPABASE_URL, SUPABASE_KEY, token, RUN_FROM).line);
    } catch (e) {
      console.log('FAIL cleanup: the test takes could not be deleted: ' + String(e.message || e).split('\n')[0]);
    }
  }
  await env.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
