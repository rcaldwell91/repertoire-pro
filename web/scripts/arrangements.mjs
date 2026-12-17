/* Every warm-up and exercise in the app as arrangements of the six elements (Build 19, Part 4; docs/elements.md),
   one row per arrangement (an exercise at each of its levels), read from the app's own exercise data: its pattern,
   its syllables (copy.ex), how it climbs, its rhythm and its speed. Writes src/data/arrangements.json; with --check,
   fails when the file is out of date. Run: node --import ./scripts/ai/ts-register.mjs scripts/arrangements.mjs
   The check that each one rebuilds the app's own notes, note by note, is src/core/arrangement.test.ts. */
import { readFileSync, writeFileSync } from 'node:fs';
import { EXERCISES, PATTERNS, MAX_RUNGS, HOLD_NOTES, HOLD_REST, HOLD_LEAD, SHORT_LEN, SHORT_NEED,
  WOBBLE_SPEEDS, WOBBLE_HOLD, levelsOf, atLevel } from '../src/core/exercises.ts';
import { copy } from '../src/core/copy.ts';

const here = (p) => new URL(p, import.meta.url);
/* half steps as scale numbers (major), for people: 1 is the key */
const SCALE = { 0: '1', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7', 12: '8', 14: '9', 16: '10', 17: '11', 19: '12' };
const scale = (steps) => steps.map((s) => SCALE[s] ?? String(s)).join(' ');
const words = (id) => copy.ex[id];
const sound = (e) => {
  const w = words(e.id);
  return { syls: w.syls?.length ? [...w.syls] : [w.syl], by: e.sylsBy === 'rung' ? 'round' : 'note', ...(e.vowels ? { choices: [...e.vowels] } : {}) };
};
/* the kinds that run their own way, with no fixed notes from data: why each doesn't fit */
const WHY = {
  guided: 'a how-to with a clock: no notes are played or sung to a pattern',
  timed: 'a hiss timed from the first sound: no notes',
  cycle: 'breath counts (in, pause, out): no notes',
  glide: 'a slide sung freely with your line shown: no set notes',
  range: 'finds your range: you choose how far to go, so there is no set pattern',
  interval: 'a note, then a jump you sing: the notes are picked at random each time (core/pitch)',
  match: 'a note played, then matched: the notes are picked at random each time (core/pitch)',
  steady: 'one note held as steady as you can: the note is yours to choose',
  tone: 'a plain tone matched while it holds: its notes come from core/pitch, in order or at random',
  vfe: 'a hiss, a hum and a slide, each timed: no set notes',
};

const rows = [];
const unfit = [];
for (const e of EXERCISES) {
  const seen = new Set();
  for (const { level } of levelsOf(e)) {
    const x = atLevel(e, level);
    const en = x.engine;
    const key = JSON.stringify(en);
    /* levels that play the same notes (they differ in how exact you must be, not in their elements) share a row */
    const same = rows.find((r) => r.id.startsWith(e.id + '.') && r.engine === key);
    if (same) { same.levels.push(level); continue; }
    if (seen.has(key)) continue;
    seen.add(key);
    const id = `${e.id}.${level}`;
    const title = words(e.id).name;
    const levels = [level];
    if (en.kind === 'ladder') {
      const p = PATTERNS[en.pattern];
      rows.push({
        id, title, levels, engine: key,
        pattern: { steps: [...p.deg], scale: scale(p.deg) },
        sound: sound(x),
        key: { from: x.fromMiddle ? 'middle' : 'bottom', above: 1 },
        climb: { step: 1, below: p.span, ...(x.andBack ? { back: true } : {}), ...(x.everyStep ? {} : { most: MAX_RUNGS }), ...(p.flip ? { flip: true } : {}) },
        rhythm: { beats: [...p.dur], lead: p.dur[0], gap: 1, ...(x.shortNotes ? { short: SHORT_LEN, shortNeed: SHORT_NEED } : {}) },
        tempo: en.bpm,
      });
    } else if (en.kind === 'hold') {
      rows.push({
        id, title, levels, engine: key,
        pattern: { steps: [0], scale: '1' },
        sound: sound(x),
        key: { from: 'spread', above: 3 },
        climb: { step: 0, below: Math.max(3, x.topGap ?? 0), count: HOLD_NOTES },
        rhythm: { beats: [en.secs], lead: HOLD_LEAD, gap: HOLD_REST - HOLD_LEAD },
        tempo: 60,
        ...(x.harmony ? { below: x.harmony } : {}),
      });
    } else if (en.kind === 'wobble') {
      const beat = WOBBLE_SPEEDS[0].d;
      const steps = [], beats = [];
      let k = 0;
      for (const sp of WOBBLE_SPEEDS) for (let i = 0; i < sp.n; i++, k++) { steps.push(k % 2); beats.push(sp.d / beat); }
      steps.push(0); beats.push(WOBBLE_HOLD / beat);
      rows.push({
        id, title, levels, engine: key,
        pattern: { steps, scale: scale(steps) },
        sound: { ...sound(x), syls: [x.vowels?.[0] ?? words(e.id).syl] },
        key: { from: 'bottom', above: 2 },
        climb: { step: 1, below: 3, round: true },
        rhythm: { beats, lead: 1, gap: 1 },
        tempo: 60 / beat,
      });
    } else if (!unfit.some((u) => u.id === e.id)) unfit.push({ id: e.id, title, kind: en.kind, why: WHY[en.kind] ?? 'runs its own way' });
  }
}
/* the app's own constants these rows assume, so a change to one shows here */
const assumes = { maxRounds: MAX_RUNGS, holdRest: HOLD_REST, holdLead: HOLD_LEAD, shortLen: SHORT_LEN };
/* one row a line, so each arrangement reads as a row */
const lines = (list) => '[\n' + list.map(({ engine, ...r }) => '  ' + JSON.stringify(r)).join(',\n') + '\n ]';
const text = '{\n "note": ' + JSON.stringify('Every warm-up and exercise as arrangements of the six elements (docs/elements.md). Made by scripts/arrangements.mjs; checked note by note by src/core/arrangement.test.ts.')
  + ',\n "assumes": ' + JSON.stringify(assumes) + ',\n "arrangements": ' + lines(rows) + ',\n "unfit": ' + lines(unfit) + '\n}\n';
const out = here('../src/data/arrangements.json');
if (process.argv.includes('--check')) {
  let now = '';
  try { now = readFileSync(out, 'utf8'); } catch { /* none yet */ }
  if (now !== text) { console.error('arrangements.json is out of date: run node --import ./scripts/ai/ts-register.mjs scripts/arrangements.mjs'); process.exit(1); }
  console.log('arrangements.json is up to date');
} else {
  writeFileSync(out, text);
  console.log(`${rows.length} arrangements from ${new Set(rows.map((r) => r.id.split('.')[0])).size} exercises; ${unfit.length} don't fit: ${unfit.map((u) => u.id).join(', ')}`);
}
