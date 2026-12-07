/* Big build 6, Part 6: the line on what to fix after a scored take, on the
   built app, with a real sung voice (never a tone): the separated voice of a
   real song (RP_SPLIT, kept outside the repo), moved onto each note and
   played into the app's mic (harness MIRROR), as the scoring labs do.
   - fix-flat / fix-sharp: at Intermediate (right within half a half step),
     the whole take 0.7 of a half step under / over (a third of a half step
     stays inside the band: every note right, and no flat line, by the
     rules; Beginner's band is 0.65);
   - fix-late: on the notes, but 0.39 s after each piano note (each note's
     checking starts 0.14 s after its piano note; the saved takes of 20 Nov
     arrive by 0.24 s, 9 in 10 notes);
   - fix-drift: Sustained note, each long note sagging in three steps;
   - fix-none-right: sung on the notes: no line;
   - fix-setting-off: flat again with the setting off in Profile: no line;
   - fix-add-week: with a program under way, "Add ... to my plan", This
     week: said, kept, and on Today's plan; without one, it says to start one;
   - fix-do-now: "Do ... now" opens that exercise;
   - fix-words: every word from the copy, nothing off the screen at 360.
   Too noisy to judge (Part 9), over three rounds of Mum, with the same
   song's real backing music (RP_SPLIT-music30.mp3) played into the mic:
   - noisy-voice-alone: the voice alone is scored, as before;
   - noisy-music-only: nobody singing, the music only: not scored, and said;
   - noisy-voice-music: the voice on the notes with the music as loud: not
     scored (it was 2 of 9 and "mostly sharp" before), and no fix line.
   Signed out: the program is the one kept on this phone. */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { launch, sleep } from './chrome.mjs';
import { ANDROID, MIRROR, PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { pcm, singNotes, steadyNote } from './voice.mjs';
import { LEAK } from './lab-speaker.mjs';
import { copy, fill } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PREFIX = process.env.RP_SPLIT || '';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (!PREFIX) {
  console.log('FAIL setup: set RP_SPLIT (a real song\'s separated voice, outside the repo)');
  process.exit(1);
}
const SOURCE30 = `${PREFIX}-voice30.mp3`;
const tmp = mkdtempSync(join(tmpdir(), 'rp-fix-'));
const SILENCE = join(tmp, 'silence.wav');
spawnSync(FFMPEG, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '30', SILENCE]);
const STEADY = steadyNote(pcm(FFMPEG, SOURCE30));
const HOME = Math.round(STEADY.m);
const RANGE = { lo: HOME - 2, hi: HOME + 3 };
/* three rounds of Mum, for the quiet between them */
const WIDE = { lo: HOME - 4, hi: HOME + 5 };
const MUSIC = pcm(FFMPEG, `${PREFIX}-music30.mp3`);
const b64 = (v) => v.buffer.toString('base64');
/* yesterday: day 2, so the day has no start tests (day 1 tests Match the note, so it would be there already) */
const yesterday = () => { const d = new Date(Date.now() - 86400e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: SILENCE, allowMic: true });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(ANDROID);
await page.addInitScript(MIRROR);
/* a phone's speaker leaking into its own mic (Build 7, Part 3): off unless a check sets a gain */
await page.addInitScript(LEAK);
await page.addInitScript(PROBE);
let loads = 0;
const words = [];
const look = async (name) => {
  for (const w of await strayWords(page)) words.push(name + ': ' + w);
  if (!(await page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`))) words.push(name + ': runs off the screen');
};

/* one exercise sung with a voice made from its notes; what the result shows */
async function sing(id, level, voiceOf, { setup = '', range = RANGE, leak = 0, room = 1 } = {}) {
  await page.goto(URL_APP + '?load=' + ++loads + '#/train');
  await page.waitFor(`!!document.querySelector('main h1')`, 8000);
  await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...range, at: '2026-11-13T00:00:00Z', by: 'test' }))});
    localStorage.setItem('rp.level.${id}', '${level}'); ${setup}`);
  await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/' + id);
  await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
  const notes = (await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`)).map(([m, t, d]) => ({ m, t, d }));
  await page.eval(`window.__mirror.on = true; window.__mirror.atOnce = false; window.__mirror.load(${JSON.stringify(b64(voiceOf(notes)))})`);
  await page.eval(`window.__leak.gain = ${leak}; window.__leak.rt = ${room}`);
  await page.tap('#ex-start');
  if (leak > 0) await page.waitFor(`window.__leak.attach()`, 8000);
  const end = Math.max(...notes.map((n) => n.t + n.d));
  await page.waitFor(`!!document.querySelector('#ex-result')`, end * 1000 + 20000);
  await sleep(500);
  return page.eval(`({ score: document.querySelector('#ex-score')?.textContent ?? '', fix: document.querySelector('#ex-fix')?.dataset.fix ?? null,
    line: document.querySelector('#ex-fix-line')?.textContent ?? null, now: document.querySelector('#fix-now')?.textContent ?? null,
    noPlan: !!document.querySelector('#fix-no-plan'), unscored: document.querySelector('#ex-unscored')?.textContent ?? null, add: document.querySelector('#fix-add')?.textContent ?? null, longest: ${JSON.stringify(Math.max(...notes.map((n) => n.d)))} })`);
}
const voice = (opts) => (notes) => singNotes(FFMPEG, SOURCE30, STEADY, notes, tmp, opts);
/* the voice (or none) with the song's music added, as loud as the voice */
const withMusic = (sing) => (notes) => {
  const w = singNotes(FFMPEG, SOURCE30, STEADY, notes, tmp);
  const head = 44, n = (w.buffer.length - head) >> 1;
  const v = new Float32Array(n);
  for (let i = 0; i < n; i++) v[i] = w.buffer.readInt16LE(head + 2 * i) / 32768;
  const r = (x) => Math.sqrt(x.reduce((a, y) => a + y * y, 0) / Math.max(1, x.length));
  const gain = r(v.filter((x) => Math.abs(x) > 1e-4)) / r(MUSIC);
  const out = Buffer.from(w.buffer);
  for (let i = 0; i < n; i++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(((sing ? v[i] : 0) + MUSIC[i % MUSIC.length] * gain) * 32767))), head + 2 * i);
  return { buffer: out };
};
const PROGRAM = (extras) => `localStorage.setItem('rp.program.signed-out', ${JSON.stringify(JSON.stringify({ program: 'foundations', started_on: yesterday(), adjust: 'auto', moves: {}, baseline: extras ? { extras } : {} }))});`;
const NO_PROGRAM = `localStorage.removeItem('rp.program.signed-out');`;

try {
  if (want('fix-flat')) {
    const r = await sing('mum', 2, voice({ shift: -0.7 }), { setup: NO_PROGRAM + `localStorage.removeItem('rp.fixline');` });
    await look('fix-flat');
    check('fix-flat', r.fix === 'flat' && r.line === copy.train.fix.flat && r.now === fill(copy.train.fix.doNow, { name: copy.ex.match.name }) && r.noPlan && !r.add,
      `${r.score}; line "${r.line}"; ${r.now}; no program, so "${copy.train.fix.noPlan}" ${r.noPlan}`);
  }
  if (want('fix-sharp')) {
    const r = await sing('mum', 2, voice({ shift: 0.7 }));
    check('fix-sharp', r.fix === 'sharp' && r.line === copy.train.fix.sharp, `${r.score}; line "${r.line}"`);
  }
  if (want('fix-late')) {
    const r = await sing('mum', 1, (notes) => singNotes(FFMPEG, SOURCE30, STEADY, notes.map((n) => ({ ...n, t: n.t + 0.25, d: n.d - 0.1 })), tmp));
    check('fix-late', r.fix === 'late' && r.line === copy.train.fix.late, `${r.score}; line "${r.line}"`);
  }
  if (want('fix-drift')) {
    /* each long note in three steps: on it, then 0.4 and 0.8 of a half step under */
    const r = await sing('sustain', 1, (notes) => singNotes(FFMPEG, SOURCE30, STEADY, notes.flatMap((n) => [0, 1, 2].map((k) => ({ m: n.m - 0.4 * k, t: n.t + (k * n.d) / 3, d: n.d / 3 }))), tmp));
    check('fix-drift', r.fix === 'drift' && r.line === copy.train.fix.drift, `${r.score}; line "${r.line}"; longest note ${r.longest} s`);
  }
  if (want('fix-none-right')) {
    const r = await sing('mum', 1, voice({}));
    check('fix-none-right', r.fix == null && /\d+ of \d+/.test(r.score), `${r.score}; line ${r.line}`);
  }
  if (want('fix-setting-off')) {
    /* turned off in Profile, by its own switch */
    await page.goto(URL_APP + '?load=' + ++loads + '#/profile');
    await page.waitFor(`!!document.querySelector('#fix-setting')`, 8000);
    const before = await page.eval(`document.querySelector('#fix-setting').textContent`);
    if (before === copy.profile.fixOn) await page.tap('#fix-setting');
    const after = await page.eval(`document.querySelector('#fix-setting').textContent`);
    await look('profile');
    const r = await sing('mum', 2, voice({ shift: -0.7 }));
    await page.eval(`localStorage.removeItem('rp.fixline')`);
    check('fix-setting-off', before === copy.profile.fixOn && after === copy.profile.fixOff && r.fix == null && /\d+ of \d+/.test(r.score), `switch "${before}" then "${after}"; ${r.score}; line ${r.line}`);
  }
  if (want('fix-add-week')) {
    const r = await sing('mum', 2, voice({ shift: -0.7 }), { setup: PROGRAM(null) });
    const offered = r.add === fill(copy.train.fix.add, { name: copy.ex.match.name });
    if (offered) await page.tap('#fix-add');
    const both = await page.eval(`[!!document.querySelector('#fix-this-week'), !!document.querySelector('#fix-next-week')]`);
    if (both[0]) await page.tap('#fix-this-week');
    const said = await page.waitFor(`document.querySelector('#fix-added')?.textContent === ${JSON.stringify(copy.train.fix.added)}`, 5000);
    await look('fix-added');
    const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.program.signed-out')).baseline.extras`);
    await page.goto(URL_APP + '?load=' + ++loads + '#/train');
    await page.waitFor(`!!document.querySelector('#plan-parts')`, 8000);
    const onToday = await page.eval(`!!document.querySelector('#plan-parts [data-key="extra:match"]')`);
    check('fix-add-week', offered && both[0] && both[1] && said && JSON.stringify(kept) === '{"1":["match"]}' && onToday,
      `offered ${offered}; this week / next week ${both}; said ${said}; kept ${JSON.stringify(kept)}; on today's plan ${onToday}`);
  }
  if (want('fix-do-now')) {
    const r = await sing('mum', 2, voice({ shift: -0.7 }), { setup: NO_PROGRAM });
    if (r.fix) await page.tap('#fix-now');
    const opened = await page.waitFor(`location.hash === '#/train/ex/match' && !!document.querySelector('#ex-start')`, 8000);
    check('fix-do-now', !!r.fix && opened, `line ${r.fix}; opened ${await page.eval('location.hash')}`);
  }
  if (want('noisy-voice-alone')) {
    const r = await sing('mum', 2, voice({}), { range: WIDE });
    check('noisy-voice-alone', /\d+ of \d+/.test(r.score) && r.unscored == null, `${r.score}${r.unscored ?? ''}`);
  }
  /* Build 7, Part 3: no headphones. The app's own piano leaking from the speaker into the mic (a third of a
     second late, with a room's echo dying away over 1 s), at about 13 dB under the voice: the worst case
     measured (tests/lab-speaker.mjs), 2 notes in the 6 quiet readings. A clean take is still scored. */
  if (want('noisy-speaker-leak')) {
    const r = await sing('mum', 2, voice({}), { range: WIDE, leak: 0.15, room: 1 });
    check('noisy-speaker-leak', /\d+ of \d+/.test(r.score) && r.unscored == null, `${r.score}${r.unscored ?? ''}`);
  }
  if (want('noisy-music-only')) {
    const r = await sing('mum', 2, withMusic(false), { range: WIDE });
    check('noisy-music-only', r.unscored === copy.train.noisy && !r.score, `${r.score} ${r.unscored}`);
  }
  if (want('noisy-voice-music')) {
    const r = await sing('mum', 2, withMusic(true), { range: WIDE });
    await look('noisy');
    check('noisy-voice-music', r.unscored === copy.train.noisy && !r.score && r.fix == null, `${r.score} ${r.unscored}; fix line ${r.fix}`);
  }
  if (want('fix-words')) check('fix-words', !words.length, words.slice(0, 4).join(' | '));
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
