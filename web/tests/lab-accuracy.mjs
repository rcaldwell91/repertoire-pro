/* Big build 8, Part 2: the scoring accuracy audit (Robert: "anything a
   singer is scored, tracked or leveled on must be accurate in fine
   detail").

   Every exercise the app scores on pitch, at each of its levels, sung by
   real voices (two real singers' separated vocals, kept outside the repo;
   never a test tone), with known errors built in:
     right; a little flat or sharp (inside the band); flat or sharp past the
     band; a half step flat; late and early starts; a wrong note (a whole
     step) and a missed note in every round; a slow drift flat on long
     notes.
   Each take is read by the app's OWN live pitch reader (LiveTrace, with
   the octave model it downloads, here from CREPE_DIR) and scored by the
   app's OWN rules (bubbleScore, steadyShare, the wait rule, the fix line,
   the too-noisy check), exactly as ExerciseScreen calls them.

   The truth: the same take before any noise or loudness change, read by
   the test's own small pitch reader (tests/voice.mjs, a different method
   from the app's) every 20 ms, and judged by the rule the app states (on
   the note, within the level's band, for half the note's time). A note
   near that line is
   "borderline" and left out of the right/wrong counts: within 0.1 of a half
   step of the band, or within one of the app's own readings (0.05 s) of
   the time the rule needs.

   Conditions (CONDS): clean; quiet (-20 and -30 dB); room noise (a made-up
   pink noise and hum, not a recording) and real backing music in the room;
   a low and a high voice (the same singers moved down to E2 and up to G4).
   Speaker leak needs the app's own piano, so it is measured in the browser
   (tests/lab-speaker.mjs), not here.

   Repeatability (the key exercises): the same take read again starting 0, 13 and 31 ms
   later (the mic's start never lines up the same way twice).
   Each take is the first ROUNDS (3) rounds, or parts, of the exercise.
   Exercises that sing the same shape of notes at the same speed and band
   are sung once and the result shared.

   Writes OUT/accuracy.jsonl (one line per take) and prints the tables
   (scripts/accuracy-report.mjs). Runs in shards: SHARDS=4 (default) child
   processes. IDS=a,b and CONDS=clean,quiet20 narrow it. Measures and
   reports; the standing checks are in src/core/accuracy.test.ts. */
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pcm, pitchTrack, singNotes, steadyNote } from './voice.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const OUT = resolve(process.env.OUT || 'accuracy-out');
const RATE = 48000;
const ARRIVE = 0.09;            /* Robert's takes: the voice arrives 0.09 s after the piano (20 Nov) */
const SHARDS = +(process.env.SHARDS || 4);
const SHARD = process.env.SHARD == null ? null : +process.env.SHARD;

/* the real voices: a 30-second stretch of each separated vocal with a steady note in it */
const VOICES = (process.env.RP_VOICES || '').split(',').filter(Boolean).map((x) => {
  const [name, file, from] = x.split(':');
  return { name, file, from: +(from || 0) };
});
if (!VOICES.length) throw new Error('RP_VOICES=name:file:from,... (real separated vocals, kept outside the repo)');

const ALL_CONDS = ['clean', 'quiet20', 'quiet30', 'noise', 'music', 'low', 'high'];
/* the key cases repeated under room conditions: one of each way of scoring, slow and fast */
const KEY = (process.env.KEY || 'mum,run5,chrom,sustain,interval,match,holdnote,matchtone').split(',');
const CONDS = (process.env.CONDS || ALL_CONDS.join(',')).split(',');

if (SHARD == null) {
  /* the parent: run the shards, then the report */
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'accuracy.jsonl'), '');
  const kids = Array.from({ length: SHARDS }, (_, k) => new Promise((ok) => {
    const p = spawn(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url)], { env: { ...process.env, SHARD: String(k), OUT }, stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('exit', ok);
  }));
  await Promise.all(kids);
  spawnSync(process.execPath, ['--import', join(WEB, 'scripts/ai/ts-register.mjs'), join(WEB, 'scripts/accuracy-report.mjs'), join(OUT, 'accuracy.jsonl')], { stdio: 'inherit' });
  process.exit(0);
}

/* ---- a shard ---- */
if (process.env.CREPE_DIR) {
  const dir = process.env.CREPE_DIR, real = globalThis.fetch;
  globalThis.fetch = async (url, o) => {
    const u = String(url);
    if (!u.includes('/pitch-detection/crepe/')) return real(url, o);
    return new Response(readFileSync(join(dir, u.slice(u.lastIndexOf('/') + 1))));
  };
}
const X = await import('../src/core/exercises.ts');
const P = await import('../src/core/pitch.ts');
const { LiveTrace, HOP } = await import('../src/audio/pitch/core.ts');
const { loadCrepe } = await import('../src/audio/pitch/weights.ts');
const { fixFor } = await import('../src/core/fixline.ts');
const { heardFor, quietReadings, tooNoisy, tooQuiet, tooQuietParts } = await import('../src/core/noisy.ts');
const { isRight } = await import('../src/core/takes.ts');
const crepe = await loadCrepe();
if (!crepe) throw new Error('the octave model did not load (CREPE_DIR)');

const tmp = mkdtempSync(join(tmpdir(), 'rp-acc-'));
const toF32 = (b) => { const n = (b.length - 44) / 2, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(44 + 2 * i) / 32768; return x; };

/* the app's live reader over a take, as the mic would give it (blocks of 1024) */
function appLine(x, offset = 0) {
  const tr = new LiveTrace(RATE, crepe);
  const pts = new Map();
  const pad = new Float32Array(Math.round(offset * RATE));
  const all = offset ? Float32Array.from([...pad, ...x]) : x;
  for (let i = 0; i < all.length; i += 1024) {
    const blk = all.subarray(i, Math.min(all.length, i + 1024));
    for (const p of tr.push(blk, (i + blk.length - 1) / RATE)) pts.set(p.i, { t: p.at - offset, m: p.m });
  }
  const v = [...pts.values()];
  return { t: Float64Array.from(v, (p) => p.t), m: Float64Array.from(v, (p) => p.m) };
}
/* the truth line: the test's own reader, every 20 ms, on the clean take (its window's centre) */
const TRUTH_HOP = 0.02;
function truthLine(x) {
  const m = pitchTrack(x, TRUTH_HOP);
  return { t: Float64Array.from(m, (_, i) => i * TRUTH_HOP + 1024 / RATE), m: Float64Array.from(m) };
}
/* the time a note is on, within `band`, on a line sampled every `hop` */
function onTime(line, n, band, hop) {
  let on = 0;
  for (let i = 0; i < line.t.length; i++) if (line.t[i] >= n.t && line.t[i] < n.t + n.d && Number.isFinite(line.m[i]) && Math.abs(line.m[i] - n.m) < band) on += hop;
  return on;
}
const med = (v) => { const s = v.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
function between(line, a, b) { const out = []; for (let i = 0; i < line.t.length; i++) if (line.t[i] >= a && line.t[i] < b) out.push(line.m[i]); return out; }

/* the noise and music beds, and the loudness changes */
function bed(kind, len) {
  const secs = (len / RATE).toFixed(2);
  if (kind === 'noise') return pcm(FFMPEG, `anoisesrc=c=pink:a=0.02:d=${secs}`, ['-af', 'volume=1'], ['-f', 'lavfi']).map((v, i) => v + 0.006 * Math.sin(2 * Math.PI * 60 * i / RATE));
  if (kind === 'music') return pcm(FFMPEG, process.env.RP_MUSIC, ['-af', 'volume=-12dB'], ['-ss', '0', '-t', secs]);
  return null;
}
function condition(x, cond) {
  if (cond === 'quiet20' || cond === 'quiet30') { const g = Math.pow(10, -(+cond.slice(5)) / 20); return x.map((v) => v * g); }
  if (cond === 'noise' || cond === 'music') {
    const b = bed(cond, x.length), y = Float32Array.from(x);
    for (let i = 0; i < y.length && i < b.length; i++) y[i] += b[i];
    return y;
  }
  return x;
}

/* what each exercise sings at a level: the notes scored, when the voice
   sings (the piano's notes, or the scored notes for jumps and matches),
   and how it is scored */
const ROUNDS = +(process.env.ROUNDS || 3);
/* the first ROUNDS rounds only: enough notes to judge, at a quarter of the time */
function firstRounds(notes, played) {
  const starts = X.rungStarts(notes);
  if (starts.length <= ROUNDS) return { notes, played };
  const end = notes[starts[ROUNDS]].t - 1e-6;
  return { notes: notes.slice(0, starts[ROUNDS]), played: played.filter((p) => p.t < end - X.SING_LAG) };
}
function plan(e, level, range) {
  const pl = plan0(e, level, range);
  if (!pl) return pl;
  if (pl.how === 'parts') return { ...pl, notes: pl.notes.slice(0, ROUNDS), sing: pl.sing.slice(0, ROUNDS) };
  const { notes, played } = firstRounds(pl.notes, pl.played);
  const end = notes.length ? notes[notes.length - 1].t + notes[notes.length - 1].d : 0;
  return { ...pl, notes, played, sing: pl.sing.filter((n) => n.t < end) };
}
function plan0(e, level, range) {
  const x = e.engine.kind === 'interval' ? e : X.atLevel(e, level);
  /* as ExerciseScreen: Sing the interval's band by its jump level */
  const k = x.engine.kind, within = k === 'interval' ? X.bandAt(e, level) : X.bandOf(x);
  const rand = P.seeded(7);
  if (k === 'ladder' || k === 'hold') {
    const s = X.notesFor(x, range);
    /* a harmony draft: the piano holds another note under yours, so sing the scored notes, not the played ones */
    const sung = x.harmony ? s.notes : s.played.filter((n) => !n.lead);
    return { how: 'bubble', within, notes: s.notes, played: s.played, sing: sung.map((n) => ({ m: n.m, t: n.t + ARRIVE, d: n.d })) };
  }
  if (k === 'interval' || (k === 'match' && x.engine.mode !== 'wait')) {
    const r = k === 'interval' ? P.intervalRound(level, range, rand) : P.matchRound(range, rand, x.engine.mode);
    return { how: 'bubble', within, notes: r.notes, played: r.played, sing: r.notes.map((n) => ({ m: n.m, t: n.t + ARRIVE, d: Math.min(n.d, 2.5) })) };
  }
  if (k === 'steady' || k === 'tone' || (k === 'match' && x.engine.mode === 'wait')) {
    const parts = k === 'steady' ? P.steadyParts(range, rand) : k === 'tone' ? P.toneParts(range, rand, x.engine.mode) : P.waitParts(range);
    /* each part on its own clock; laid end to end here, 1 s apart, as notes */
    let t = 0;
    const notes = [], sing = [];
    for (const p of parts) {
      const lead = p.kind === 'steady' ? P.STEADY_LEAD : p.kind === 'tone' ? P.TONE_LEAD : P.MATCH_PLAY;
      const secs = p.kind === 'wait' ? 2.5 : p.secs;
      notes.push({ m: p.m, t: t + lead, d: secs, syl: 'x · x', part: p.kind });
      sing.push({ m: p.m, t: t + lead + (p.kind === 'wait' ? ARRIVE : 0), d: secs });
      t += lead + secs + 1;
    }
    return { how: 'parts', within, notes, played: [], sing };
  }
  return null;
}

/* the app's score of a line, by the rule it uses for that kind */
function appScore(pl, line) {
  if (pl.how === 'bubble') {
    const s = X.bubbleScore(pl.notes, line.t, line.m, HOP, false, pl.within);
    return { hit: s.hit.map((h, i) => (s.counted[i] ? h : null)), hits: s.hits, n: s.n, counted: s.counted };
  }
  const hit = pl.notes.map((n) => {
    const voiced = between(line, n.t, n.t + n.d).some(Number.isFinite);
    if (!voiced) return null;
    if (n.part === 'wait') {
      let on = 0;
      /* this part's own time only: in the app each part listens on its own */
      for (let i = 0; i < line.t.length; i++) if (line.t[i] >= n.t - ARRIVE && line.t[i] < n.t + n.d && isRight(line.m[i], n.m, false, pl.within)) on += HOP;
      return on >= P.HOLD_TO_COUNT - 1e-6;
    }
    return P.steadyShare(line.t, line.m, HOP, n.m, n.t, n.d, false, pl.within * 100) >= P.STEADY_SHARE;
  });
  /* each counted part heard for the time it needs (the app's too-quiet rule, a note at a time) */
  const heard = pl.notes.flatMap((n, i) => (hit[i] == null ? [] : [n.part === 'wait'
    ? heardFor({ t: n.t - ARRIVE, d: n.d + ARRIVE, need: P.HOLD_TO_COUNT }, line.t, line.m, HOP)
    : heardFor({ t: n.t, d: n.d, need: P.STEADY_SHARE * n.d }, line.t, line.m, HOP)]));
  return { hit, hits: hit.filter((h) => h === true).length, n: hit.filter((h) => h != null).length, heard };
}
/* the truth, by the same stated rule, on the clean line; null where borderline */
function truthScore(pl, line) {
  return pl.notes.map((n) => {
    const need = pl.how === 'parts' ? (n.part === 'wait' ? P.HOLD_TO_COUNT : P.STEADY_SHARE * n.d) : (n.need ?? n.d * X.HIT_SHARE);
    /* borderline: within 0.1 of a half step of the band, or within one of the app's own readings (HOP) of the time needed */
    const strict = onTime(line, n, pl.within - 0.1, TRUTH_HOP), loose = onTime(line, n, pl.within + 0.1, TRUTH_HOP);
    if (strict >= need + HOP) return true;
    if (loose < need - HOP) return false;
    return null;
  });
}

/* the cases: how the voice differs from the notes */
function cases(pl) {
  const band = pl.within;
  const long = pl.sing.some((n) => n.d >= 1.5);
  const out = [
    { name: 'right' },
    { name: 'flat-in', shift: -(band - 0.2) }, { name: 'sharp-in', shift: band - 0.2 },
    { name: 'flat-out', shift: -(band + 0.2) }, { name: 'sharp-out', shift: band + 0.2 },
    { name: 'halfstep', shift: -1 },
    { name: 'late', arrive: 0.3 }, { name: 'early', arrive: -0.1 },
    { name: 'wrong-note', every: 3, wrong: 2 }, { name: 'missed-note', every: 3, wrong: null },
  ];
  if (long) out.push({ name: 'drift', drift: -0.6 });
  return out;
}

/* a take for a case: real voice on the notes, with the case's error built in */
function take(v, pl, c) {
  const arrive = c.arrive != null ? c.arrive - ARRIVE : 0;
  /* the k-th note of each round (counted from each round's first) */
  let r = -1;
  const sing = [];
  pl.sing.forEach((n, i) => {
    const first = pl.how === 'parts' || /·/.test(pl.notes[Math.min(i, pl.notes.length - 1)]?.syl ?? '') ;
    r = first ? 1 : r + 1;
    const odd = c.every && r % c.every === 2 % c.every;
    if (odd && c.wrong === null) return;
    sing.push({ m: n.m + (odd ? c.wrong : 0), t: Math.max(0, n.t + arrive), d: n.d });
  });
  const lead = 0.5;
  /* whole half steps by the voice tool (kept, so later takes reuse them); the
     part of a half step left over by moving each note's own sound (bend) */
  const whole = Math.round(c.shift ?? 0), part = (c.shift ?? 0) - whole;
  const w = singNotes(FFMPEG, v.file30, v.steady, sing, tmp, { shift: whole, lead, tail: 1.5, cache: v.cache });
  let x = toF32(w.buffer).subarray(Math.round(lead * RATE));
  if (Math.abs(part) > 1e-6) x = bend(x, sing, () => part);
  if (c.drift) x = bend(x, sing.filter((n) => n.d >= 1.5), (f) => c.drift * f);
  return x;
}
/* a note's own sound moved by semis(f) half steps (f: 0 at its start to 1
   at its end): read a little faster or slower, so a real voice slides or
   sits off the note. Read faster, it ends a little early (5% of the note
   at most). */
function bend(x, notes, semis) {
  const y = Float32Array.from(x);
  for (const n of notes) {
    const a = Math.round(n.t * RATE), b = Math.min(x.length, Math.round((n.t + n.d) * RATE));
    let phi = a;
    for (let i = a; i < b; i++) {
      const ratio = Math.pow(2, semis((i - a) / (b - a)) / 12);
      const k = Math.floor(phi), fr = phi - k;
      y[i] = k + 1 < b ? x[k] * (1 - fr) + x[k + 1] * fr : 0;
      phi += ratio;
    }
  }
  return y;
}

/* the voices and their ranges */
for (const v of VOICES) {
  const x = pcm(FFMPEG, v.file, [], ['-ss', String(v.from), '-t', '30']);
  v.file30 = join(tmp, `${v.name}-30.wav`);
  spawnSync(FFMPEG, ['-v', 'error', '-y', '-ss', String(v.from), '-t', '30', '-i', v.file, '-ac', '1', '-ar', String(RATE), v.file30]);
  v.steady = steadyNote(x);
  v.cache = new Map();
  if (!v.steady) throw new Error(`no steady note in ${v.name} from ${v.from} s`);
  const home = Math.round(v.steady.m);
  v.ranges = { mid: { lo: home - 6, hi: home + 7 }, low: { lo: 40, hi: 53 }, high: { lo: 67, hi: 80 } };
}

/* the jobs: every scored exercise, every level, every voice, every case (clean);
   the conditions on the right take and two error takes */
const jobs = [];
const scoredEx = X.EXERCISES.filter((e) => X.measures(e) === 'pitch' && (!process.env.IDS || process.env.IDS.split(',').includes(e.id)));
const seen = new Set();
/* Sing the interval's three levels are its own (the jumps), not levelsOf */
const levelsFor = (e) => (e.engine.kind === 'interval' ? [1, 2, 3] : X.levelsOf(e).map((l) => l.level));
for (const e of scoredEx) for (const level of levelsFor(e)) for (const v of VOICES) {
  for (const cond of CONDS) {
    if (cond !== 'clean' && !KEY.includes(e.id)) continue;
    const range = cond === 'low' ? v.ranges.low : cond === 'high' ? v.ranges.high : v.ranges.mid;
    const pl = plan(e, level, range);
    if (!pl) continue;
    /* exercises that sing the same notes the same way at the same band are run once */
    /* (the same shape of notes, moved to another key, sings the same: run once) */
    const m0 = pl.notes[0]?.m ?? 0;
    const key = JSON.stringify([v.name, cond, pl.how, pl.within, pl.notes.map((n) => [n.m - m0, +n.t.toFixed(3), +n.d.toFixed(3), n.need ?? 0, n.part ?? '']),
      pl.sing.map((n) => [n.m - m0, +n.t.toFixed(3), +n.d.toFixed(3)])]);
    const same = seen.has(key);
    seen.add(key);
    for (const c of cases(pl)) {
      if (cond !== 'clean' && !['right', 'halfstep', 'wrong-note'].includes(c.name)) continue;
      jobs.push({ id: e.id, level, voice: v.name, cond, c, key, same });
    }
  }
}
const keys = [...new Set(jobs.map((j) => j.key))];
const mine = jobs.filter((j) => keys.indexOf(j.key) % SHARDS === SHARD);
if (process.env.DRY) { console.log(SHARD, jobs.length, keys.length, mine.length, new Set(mine.map((j) => j.key + j.c.name)).size); process.exit(0); }
const done = new Map();
for (const j of mine) {
  const v = VOICES.find((x) => x.name === j.voice);
  const e = X.EXERCISES.find((x) => x.id === j.id);
  const range = j.cond === 'low' ? v.ranges.low : j.cond === 'high' ? v.ranges.high : v.ranges.mid;
  const pl = plan(e, j.level, range);
  const memo = j.key + j.c.name;
  let row = done.get(memo);
  if (!row) {
    const clean = take(v, pl, j.c);
    const truth = truthLine(clean);
    const heard = condition(clean, j.cond === 'low' || j.cond === 'high' ? 'clean' : j.cond);
    const line = appLine(heard);
    const app = appScore(pl, line);
    const tru = truthScore(pl, truth);
    /* the reading against the truth, note by note: pitch (cents) over each note's middle, and when the voice was first heard */
    const cents = [], onset = [];
    pl.notes.forEach((n, i) => {
      const a = n.t + 0.3 * n.d, b = n.t + 0.7 * n.d;
      const tv = between(truth, a, b).filter(Number.isFinite);
      /* only where the voice holds one note through the middle (a change of note there is timing, not pitch) */
      if (tv.length < 3 || Math.max(...tv) - Math.min(...tv) > 0.6) return;
      const am = med(between(line, a, b)), tm = med(tv);
      if (Number.isFinite(am) && Number.isFinite(tm) && Math.abs(am - tm) < 6) cents.push(Math.round(100 * (am - tm)));
    });
    /* onsets: voice starts after a silence of 0.25 s or more, in the truth, and the app's first point after */
    for (let i = 1; i < truth.t.length; i++) {
      if (!Number.isFinite(truth.m[i]) || Number.isFinite(truth.m[i - 1])) continue;
      let k = i - 1, gap = 0;
      while (k >= 0 && !Number.isFinite(truth.m[k])) { k--; gap += 0.01; }
      if (gap < 0.25) continue;
      const t0 = truth.t[i];
      const j2 = [...line.t.keys()].find((q) => line.t[q] >= t0 - 0.2 && Number.isFinite(line.m[q]));
      if (j2 != null && line.t[j2] < t0 + 0.5) onset.push(Math.round(1000 * (line.t[j2] - t0)));
    }
    const fx = pl.how === 'bubble' && app.n ? fixFor(pl.notes.filter((_, i) => app.counted[i]), line.t, line.m, { anyOctave: false, hits: app.hits, n: app.n })?.fix ?? null : null;
    /* not scored, as the app: too noisy, or (Big build 8) too quiet to judge */
    const noisy = (pl.played.length ? tooNoisy(quietReadings(pl.played, line.t, line.m)) : false) ||
      (pl.how === 'bubble' && app.n > 0 && tooQuiet(pl.notes, app.counted, line.t, line.m, HOP)) ||
      (pl.how === 'parts' && tooQuietParts(app.heard));
    /* repeatability: the same take, the mic starting a little later */
    let repeat = null;
    if (j.cond === 'clean' && KEY.includes(j.id) && ['right', 'flat-out'].includes(j.c.name)) {
      repeat = [0.013, 0.031].map((o) => appScore(pl, appLine(heard, o)).hits);
    }
    if (process.env.DUMP && process.env.DUMP === `${j.id}:${j.level}:${j.voice}:${j.c.name}`) {
      writeFileSync(join(OUT, 'dump.json'), JSON.stringify({ notes: pl.notes, sing: pl.sing, app: { t: [...line.t], m: [...line.m] }, truth: { t: [...truth.t], m: [...truth.m] }, hit: app.hit, tru }));
    }
    row = { n: app.n, hits: app.hits, truthHits: tru.filter((h) => h === true).length, truthN: tru.filter((h) => h != null).length,
      falseWrong: tru.filter((h, i) => h === true && app.hit[i] === false).length, falseRight: tru.filter((h, i) => h === false && app.hit[i] === true).length,
      agree: tru.filter((h, i) => h != null && app.hit[i] != null && h === app.hit[i]).length,
      judged: tru.filter((h, i) => h != null && app.hit[i] != null).length,
      unheardTruth: tru.filter((h, i) => h === true && app.hit[i] == null).length,
      cents, onset, fix: fx, noisy, repeat,
      /* per note, to judge again without singing again: the app's hit (null: round not counted), and the truth's time on the note within band-0.1 and band+0.1, and the time needed */
      notes: pl.notes.map((n, i) => {
        const need = pl.how === 'parts' ? (n.part === 'wait' ? P.HOLD_TO_COUNT : P.STEADY_SHARE * n.d) : (n.need ?? n.d * X.HIT_SHARE);
        return [app.hit[i] == null ? null : app.hit[i] ? 1 : 0, +onTime(truth, n, pl.within - 0.1, TRUTH_HOP).toFixed(2), +onTime(truth, n, pl.within + 0.1, TRUTH_HOP).toFixed(2), +need.toFixed(2)];
      }) };
    done.set(memo, row);
  }
  const out = { id: j.id, level: j.level, voice: j.voice, cond: j.cond, case: j.c.name, shift: j.c.shift ?? 0, how: pl.how, within: pl.within, ...row };
  appendFileSync(join(OUT, 'accuracy.jsonl'), JSON.stringify(out) + '\n');
}
console.error(`shard ${SHARD}: ${mine.length} takes`);
