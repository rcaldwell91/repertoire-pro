/* The scoring accuracy audit's tables (Big build 8, Part 2), from the lab's
   lines (tests/lab-accuracy.mjs writes OUT/accuracy.jsonl).
   Run: node scripts/accuracy-report.mjs path/to/accuracy.jsonl [--json out.json]
   The standard each exercise is sorted by (all drafts, Robert's to change):
     judge:    a level can be judged on it. On the clean takes, both voices,
               every level: the reading within 15 cents of the truth on 95%
               of notes; under 2% of notes judged wrongly either way; every
               right take 90% or more; every take past the band or a half
               step off 10% or less; the same score when the mic starts a
               little later. And in the room conditions (quiet, noise,
               music, low and high voices) a right take still 85% or more
               and a half step off still 15% or less, or the take refused
               as too noisy (never a wrong score).
   practice: right on the clean takes, but not in every room condition, or
               not tested in them.
   not trusted: wrong on the clean takes. */
import { readFileSync, writeFileSync } from 'node:fs';

export const STANDARD = {
  centsP95: 15,        /* draft: the reading within 15 cents of the truth, 95 notes in 100 */
  wrongShare: 0.02,    /* draft: under 2 notes in 100 judged wrongly, either way */
  rightTake: 0.9,      /* draft: a right take scores 90% or more */
  wrongTake: 0.1,      /* draft: a take past the band scores 10% or less */
  roomRight: 0.85,     /* draft: in the room conditions, a right take 85% or more */
  roomWrong: 0.15,     /* draft: and a half step off 15% or less */
};

const file = process.argv[2];
const rows = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const pct = (a, b) => (b ? a / b : NaN);
const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const by = (f) => { const m = new Map(); for (const r of rows) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };

/* what the fix line should say for each case (core/fixline's own rules):
   nothing when 90% was right; flat or sharp past the band; late from
   0.35 s after the piano (the late case is 0.3 s: nothing); drift on long notes */
const FIX_WANT = { right: [null], 'flat-in': [null], 'sharp-in': [null], 'flat-out': ['flat'], 'sharp-out': ['sharp'], halfstep: ['flat'],
  late: [null], early: [null], 'wrong-note': [null, 'flat', 'sharp'], 'missed-note': [null], drift: ['drift', 'flat'] };

const out = [];
for (const [key, rs] of by((r) => `${r.id} ${r.level}`)) {
  const clean = rs.filter((r) => r.cond === 'clean');
  if (!clean.length) continue;
  const cents = clean.flatMap((r) => r.cents.map(Math.abs));
  const onset = clean.flatMap((r) => r.onset);
  const judgedRight = clean.reduce((s, r) => s + r.truthHits, 0);
  const judgedWrong = clean.reduce((s, r) => s + (r.truthN - r.truthHits), 0);
  const fw = clean.reduce((s, r) => s + r.falseWrong, 0), fr = clean.reduce((s, r) => s + r.falseRight, 0);
  const score = (r) => pct(r.hits, r.n);
  const rights = clean.filter((r) => r.case === 'right' || r.case === 'flat-in' || r.case === 'sharp-in');
  const wrongs = clean.filter((r) => r.case === 'flat-out' || r.case === 'sharp-out' || r.case === 'halfstep');
  const repeat = clean.filter((r) => r.repeat).every((r) => r.repeat.every((h) => Math.abs(h - r.hits) <= 1));
  const fixOk = clean.filter((r) => r.how === 'bubble' && FIX_WANT[r.case]).filter((r) => FIX_WANT[r.case].includes(r.fix)).length;
  const fixOf = clean.filter((r) => r.how === 'bubble' && FIX_WANT[r.case]).length;
  const fixBad = clean.filter((r) => r.how === 'bubble' && FIX_WANT[r.case] && !FIX_WANT[r.case].includes(r.fix)).map((r) => `${r.voice} ${r.case}: ${r.fix}`);
  const room = rs.filter((r) => r.cond !== 'clean');
  const roomRight = room.filter((r) => r.case === 'right');
  const roomWrong = room.filter((r) => r.case === 'halfstep');
  const roomBad = [
    ...roomRight.filter((r) => !r.noisy && !(score(r) >= STANDARD.roomRight)).map((r) => `${r.voice} ${r.cond} right ${r.hits}/${r.n}`),
    ...roomWrong.filter((r) => !r.noisy && !(score(r) <= STANDARD.roomWrong)).map((r) => `${r.voice} ${r.cond} half step off ${r.hits}/${r.n}`),
  ];
  const cleanOk = q(cents, 0.95) <= STANDARD.centsP95 && pct(fw, judgedRight) < STANDARD.wrongShare && pct(fr, judgedWrong || 1) < STANDARD.wrongShare &&
    rights.every((r) => score(r) >= STANDARD.rightTake) && wrongs.every((r) => score(r) <= STANDARD.wrongTake) && repeat;
  const group = !cleanOk ? 'not trusted' : room.length && !roomBad.length ? 'judge' : 'practice';
  out.push({
    key, id: rs[0].id, level: rs[0].level, how: rs[0].how, band: rs[0].within, takes: rs.length,
    centsMedian: q(cents, 0.5), centsP95: q(cents, 0.95), onsetMedian: q(onset, 0.5), onsetP95: q(onset.map(Math.abs), 0.95),
    falseWrong: `${fw} of ${judgedRight}`, falseRight: `${fr} of ${judgedWrong}`,
    rightMin: Math.min(...rights.map(score)), wrongMax: Math.max(...wrongs.map(score)), repeat,
    fix: `${fixOk} of ${fixOf}`, fixBad, roomTested: room.length > 0, roomBad,
    noisyRefused: room.filter((r) => r.noisy).map((r) => `${r.voice} ${r.cond} ${r.case}`),
    late: clean.filter((r) => r.case === 'late').map((r) => `${r.hits}/${r.n}`).join(' '),
    early: clean.filter((r) => r.case === 'early').map((r) => `${r.hits}/${r.n}`).join(' '),
    drift: clean.filter((r) => r.case === 'drift').map((r) => `${r.hits}/${r.n} ${r.fix ?? '-'}`).join(' '),
    group,
  });
}
const f = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : '-');
console.log('exercise level | cents med/p95 | onset ms med/p95 | false wrong | false right | right min | wrong max | same | fix line | late | early | group');
for (const r of out) {
  console.log(`${r.id} ${r.level} | ${f(r.centsMedian)}/${f(r.centsP95)} | ${f(r.onsetMedian)}/${f(r.onsetP95)} | ${r.falseWrong} | ${r.falseRight} | ${f(100 * r.rightMin)}% | ${f(100 * r.wrongMax)}% | ${r.repeat ? 'yes' : 'NO'} | ${r.fix} | ${r.late} | ${r.early} | ${r.group}`);
  if (r.fixBad.length) console.log('   fix line off: ' + r.fixBad.join('; '));
  if (r.roomBad.length) console.log('   room: ' + r.roomBad.join('; '));
}
const all = rows.filter((r) => r.cond === 'clean');
console.log(`\n${rows.length} takes; clean ${all.length}. Groups: ` + ['judge', 'practice', 'not trusted'].map((g) => `${g} ${out.filter((r) => r.group === g).length}`).join(', '));
const j = process.argv.indexOf('--json');
if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1));
