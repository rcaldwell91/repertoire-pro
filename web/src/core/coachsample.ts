import { TEST_ACCOUNTS } from './billing';
import { copy } from './copy';
import { lessonById } from './lessons';

/* The coach side's sample data (Robert, 14 Dec, Build 16, Part 8): a working preview for the pitch, so Robert can show
   how the coach side will look and feel. Everything here is made up and is shown with a "Sample data" tag; nothing in
   it is read from or written to any account. Six made-up students with real-sounding names, believable weeks of
   scores, takes and assignments, using the app's real exercise, warm-up and lesson names. Fixed, not random, so the
   preview (and its checks) look the same every time. */

export type SampleKind = 'warm' | 'ex' | 'lesson' | 'part';
export interface SampleItem {
  readonly kind: SampleKind;
  /** an exercise or lesson id from the app, or a song part's own id */
  readonly id: string;
  readonly name: string;
}
export interface SampleWork extends SampleItem {
  /** the days of this week it was done, 0 = Monday */
  readonly days: readonly number[];
  /** every day, or just once */
  readonly daily: boolean;
}
export interface SampleTake {
  readonly id: string;
  readonly title: string;
  /** the song part it is of, when it is one (first vs latest compares these) */
  readonly part: string | null;
  readonly score: number;
  readonly seconds: number;
  /** hours ago */
  readonly ago: number;
  readonly heard: boolean;
  /** the coach's note on it, when they wrote one */
  readonly note: string;
}
export interface SampleWeek {
  /** weeks ago: 0 is this week */
  readonly ago: number;
  readonly warm: number;
  readonly ex: number;
  readonly lesson: number;
  readonly done: number;
  readonly of: number;
  readonly days: number;
}
export interface SampleStudent {
  readonly id: string;
  readonly name: string;
  readonly level: number;
  readonly voice: string;
  /** level when they started with this coach, and how many of those levels came this month */
  readonly levelFrom: number;
  readonly upThisMonth: number;
  readonly rangeFrom: string;
  readonly range: string;
  readonly rangeGained: number;
  readonly sinceWeeks: number;
  /** days since they last practiced */
  readonly idle: number;
  readonly takes: readonly SampleTake[];
  readonly work: readonly SampleWork[];
  readonly weeks: readonly SampleWeek[];
  readonly songParts: readonly SampleItem[];
  /** sample earnings, in dollars (placeholders: coach pricing is not decided) */
  readonly earnMonth: number;
  readonly earnAll: number;
}

const ex = (id: keyof typeof copy.ex, kind: SampleKind = 'ex'): SampleItem => ({ kind, id, name: copy.ex[id].name });
const lesson = (id: string): SampleItem => ({ kind: 'lesson', id, name: lessonById(id)?.title ?? id });
const part = (song: string, name: string): SampleItem => ({ kind: 'part', id: (song + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: `${song}: ${name}` });
const w = (i: SampleItem, days: number[], daily = true): SampleWork => ({ ...i, days, daily });
const weeks = (rows: ReadonlyArray<readonly [number, number, number, number, number, number]>): SampleWeek[] =>
  rows.map(([warm, exs, les, done, of, days], ago) => ({ ago, warm, ex: exs, lesson: les, done, of, days }));

export const SAMPLE_STUDENTS: readonly SampleStudent[] = [
  {
    id: 'maya', name: 'Maya Ortiz', level: 6, voice: 'Alto', levelFrom: 4, upThisMonth: 1, rangeFrom: 'F3 to C5', range: 'E3 to E5', rangeGained: 3, sinceWeeks: 9, idle: 0,
    songParts: [part('Copper Sky', 'Verse 1'), part('Copper Sky', 'Chorus'), part('Copper Sky', 'Bridge')],
    takes: [
      { id: 'm1', title: 'Copper Sky: Bridge', part: 'Copper Sky: Bridge', score: 81, seconds: 34, ago: 2, heard: false, note: '' },
      { id: 'm2', title: copy.ex.interval.name, part: null, score: 76, seconds: 48, ago: 5, heard: false, note: '' },
      { id: 'm3', title: 'Copper Sky: Chorus', part: 'Copper Sky: Chorus', score: 84, seconds: 41, ago: 30, heard: true, note: 'Lovely lift into the high note. Keep the jaw loose.' },
      { id: 'm4', title: copy.ex.liptrill.name, part: null, score: 88, seconds: 40, ago: 52, heard: true, note: '' },
      { id: 'm5', title: 'Copper Sky: Bridge', part: 'Copper Sky: Bridge', score: 74, seconds: 35, ago: 9 * 24, heard: true, note: 'Breathe before "and the light", not after.' },
      { id: 'm6', title: 'Copper Sky: Bridge', part: 'Copper Sky: Bridge', score: 63, seconds: 36, ago: 23 * 24, heard: true, note: '' },
    ],
    work: [w(ex('liptrill', 'warm'), [0, 1, 2]), w(ex('interval'), [0, 2]), w(ex('matchtone'), []), w(lesson('jumps'), [1], false), w(part('Copper Sky', 'Bridge'), [])],
    weeks: weeks([[86, 72, 80, 3, 5, 4], [84, 75, 70, 4, 5, 5], [80, 70, 75, 5, 5, 6], [78, 66, 70, 3, 4, 4], [75, 64, 65, 2, 4, 3], [72, 60, 60, 3, 4, 3]]),
    earnMonth: 160, earnAll: 360,
  },
  {
    id: 'devon', name: 'Devon Brooks', level: 9, voice: 'Tenor', levelFrom: 6, upThisMonth: 2, rangeFrom: 'C3 to G4', range: 'B2 to B4', rangeGained: 5, sinceWeeks: 14, idle: 1,
    songParts: [part('Long Road Home', 'Verse 1'), part('Long Road Home', 'Chorus')],
    takes: [
      { id: 'd1', title: copy.ex.run5.name, part: null, score: 82, seconds: 30, ago: 26, heard: true, note: 'Clean. Try it one step faster.' },
      { id: 'd2', title: 'Long Road Home: Chorus', part: 'Long Road Home: Chorus', score: 79, seconds: 44, ago: 3 * 24, heard: true, note: '' },
      { id: 'd3', title: 'Long Road Home: Chorus', part: 'Long Road Home: Chorus', score: 66, seconds: 45, ago: 30 * 24, heard: true, note: '' },
    ],
    work: [w(ex('siren', 'warm'), [0, 1, 2, 3]), w(ex('run5'), [0, 2, 3]), w(ex('turns'), [1]), w(lesson('pentatonic'), [2], false)],
    weeks: weeks([[90, 81, 85, 3, 4, 5], [88, 80, 80, 4, 4, 6], [85, 77, 80, 4, 4, 5], [84, 74, 75, 3, 4, 5], [80, 72, 70, 3, 4, 4], [78, 70, 70, 2, 4, 4]]),
    earnMonth: 240, earnAll: 780,
  },
  {
    id: 'tasha', name: 'Tasha Reed', level: 4, voice: 'Soprano', levelFrom: 2, upThisMonth: 1, rangeFrom: 'A3 to E5', range: 'G3 to G5', rangeGained: 3, sinceWeeks: 6, idle: 0,
    songParts: [part('Paper Lanterns', 'Verse 1'), part('Paper Lanterns', 'Chorus')],
    takes: [
      { id: 't1', title: copy.ex.redleather.name, part: null, score: 85, seconds: 28, ago: 20, heard: true, note: '' },
      { id: 't2', title: 'Paper Lanterns: Verse 1', part: 'Paper Lanterns: Verse 1', score: 77, seconds: 39, ago: 2 * 24, heard: true, note: 'The words are much clearer now.' },
      { id: 't3', title: 'Paper Lanterns: Verse 1', part: 'Paper Lanterns: Verse 1', score: 61, seconds: 40, ago: 20 * 24, heard: true, note: '' },
    ],
    work: [w(ex('hum', 'warm'), [0, 1, 2]), w(ex('redleather'), [0, 2]), w(lesson('bars'), [1], false)],
    weeks: weeks([[84, 78, 90, 3, 3, 5], [82, 74, 85, 3, 3, 5], [80, 70, 80, 2, 3, 4], [76, 66, 75, 2, 3, 3], [74, 62, 70, 2, 3, 3], [70, 60, 65, 1, 3, 2]]),
    earnMonth: 120, earnAll: 240,
  },
  {
    id: 'luis', name: 'Luis Medina', level: 3, voice: 'Baritone', levelFrom: 2, upThisMonth: 0, rangeFrom: 'A2 to D4', range: 'G2 to E4', rangeGained: 3, sinceWeeks: 5, idle: 5,
    songParts: [part('River Stones', 'Verse 1'), part('River Stones', 'Chorus')],
    takes: [
      { id: 'l1', title: copy.ex.loo.name, part: null, score: 71, seconds: 33, ago: 6 * 24, heard: true, note: '' },
      { id: 'l2', title: 'River Stones: Chorus', part: 'River Stones: Chorus', score: 68, seconds: 42, ago: 8 * 24, heard: true, note: 'Good start. Slow it down next time.' },
      { id: 'l3', title: 'River Stones: Chorus', part: 'River Stones: Chorus', score: 58, seconds: 43, ago: 25 * 24, heard: true, note: '' },
    ],
    work: [w(ex('liptrill', 'warm'), []), w(ex('loo'), []), w(ex('laga'), []), w(lesson('major'), [], false)],
    weeks: weeks([[0, 0, 0, 0, 4, 0], [74, 68, 70, 3, 4, 4], [72, 66, 65, 3, 4, 4], [70, 62, 60, 2, 4, 3], [68, 60, 60, 2, 4, 3], [66, 58, 55, 1, 3, 2]]),
    earnMonth: 80, earnAll: 200,
  },
  {
    id: 'priya', name: 'Priya Nair', level: 11, voice: 'Mezzo-soprano', levelFrom: 9, upThisMonth: 1, rangeFrom: 'G3 to F5', range: 'F3 to A5', rangeGained: 3, sinceWeeks: 20, idle: 0,
    songParts: [part('Northern Lights', 'Verse 2'), part('Northern Lights', 'Final chorus')],
    takes: [
      { id: 'p1', title: copy.ex.messa.name, part: null, score: 83, seconds: 52, ago: 20, heard: false, note: '' },
      { id: 'p2', title: 'Northern Lights: Final chorus', part: 'Northern Lights: Final chorus', score: 86, seconds: 50, ago: 4 * 24, heard: true, note: 'Beautiful control on the last line.' },
      { id: 'p3', title: 'Northern Lights: Final chorus', part: 'Northern Lights: Final chorus', score: 72, seconds: 51, ago: 40 * 24, heard: true, note: '' },
    ],
    work: [w(ex('straw', 'warm'), [0, 1]), w(ex('messa'), [0, 1]), w(ex('tonguecresc'), [1]), w(lesson('perform'), [], false)],
    weeks: weeks([[92, 83, 85, 3, 4, 4], [90, 82, 85, 4, 4, 6], [88, 80, 80, 4, 4, 5], [88, 78, 80, 4, 4, 5], [86, 77, 75, 3, 4, 5], [85, 75, 75, 3, 4, 4]]),
    earnMonth: 200, earnAll: 1000,
  },
  {
    id: 'owen', name: 'Owen Fletcher', level: 2, voice: 'Bass', levelFrom: 1, upThisMonth: 1, rangeFrom: 'E2 to A3', range: 'D2 to B3', rangeGained: 4, sinceWeeks: 3, idle: 1,
    songParts: [part('Old Harbor', 'Verse 1')],
    takes: [
      { id: 'o1', title: copy.ex.match.name, part: null, score: 69, seconds: 25, ago: 28, heard: true, note: '' },
      { id: 'o2', title: copy.ex.hiss.name, part: null, score: 75, seconds: 30, ago: 3 * 24, heard: true, note: 'Steadier air every week.' },
    ],
    work: [w(ex('posture', 'warm'), [0, 1, 2]), w(ex('hiss'), [0, 1]), w(ex('match'), [2]), w(lesson('onset'), [], false)],
    weeks: weeks([[78, 68, 70, 2, 4, 4], [74, 64, 65, 3, 4, 4], [70, 60, 60, 2, 4, 3], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]]),
    earnMonth: 120, earnAll: 120,
  },
];

export const sampleStudent = (id: string): SampleStudent | null => SAMPLE_STUDENTS.find((s) => s.id === id) ?? null;
export const firstName = (s: SampleStudent): string => s.name.split(' ')[0];
/** weeks they have been with this coach, newest first (a newer student has fewer) */
export const weeksOf = (s: SampleStudent): SampleWeek[] => s.weeks.filter((x) => x.ago < s.sinceWeeks && x.of > 0);
export const avg = (x: SampleWeek): number => Math.round((x.warm + x.ex + x.lesson) / 3);
export const newTakes = (s: SampleStudent): SampleTake[] => s.takes.filter((t) => !t.heard);
export const doneThisWeek = (s: SampleStudent): { done: number; of: number } => ({ done: s.work.filter((x) => x.days.length > 0).length, of: s.work.length });

/** the one line on what matters most for this student now, on the list (strongest first) */
export type StudentLine =
  | { kind: 'take'; ago: number; n: number }
  | { kind: 'idle'; days: number }
  | { kind: 'up'; level: number; n: number }
  | { kind: 'done'; done: number; of: number };
export function lineFor(s: SampleStudent): StudentLine {
  const fresh = newTakes(s);
  if (fresh.length) return { kind: 'take', ago: Math.min(...fresh.map((t) => t.ago)), n: fresh.length };
  if (s.idle >= 4) return { kind: 'idle', days: s.idle };
  if (s.upThisMonth >= 2) return { kind: 'up', level: s.level, n: s.upThisMonth };
  return { kind: 'done', ...doneThisWeek(s) };
}

/** "2h ago", "yesterday", "3 days ago" */
export function agoText(hours: number): string {
  if (hours < 24) return copy.coachSide.hoursAgo.replace('{n}', String(Math.max(1, Math.round(hours))));
  const d = Math.round(hours / 24);
  return d === 1 ? copy.coachSide.yesterday : copy.coachSide.daysAgo.replace('{n}', String(d));
}

/** Canta's read, in plain words, from this week and last (the sample's own numbers) */
export function cantaRead(s: SampleStudent): string[] {
  const [now, last] = weeksOf(s);
  if (!now || !last) return [copy.coachSide.readNew];
  const out: string[] = [];
  const a = avg(now), b = avg(last);
  if (a !== b) out.push((a > b ? copy.coachSide.readUp : copy.coachSide.readDown).replace('{now}', String(a)).replace('{then}', String(b)));
  const parts: Array<[keyof typeof copy.coachSide.cats, number, number]> = [['warm', now.warm, last.warm], ['ex', now.ex, last.ex], ['lesson', now.lesson, last.lesson]];
  for (const [k, n, l] of parts) if (n < l) out.push(copy.coachSide.readSlipped.replace('{what}', copy.coachSide.cats[k]).replace('{now}', String(n)).replace('{then}', String(l)));
  if (s.idle >= 4) out.push(copy.coachSide.readIdle.replace('{n}', String(s.idle)));
  return out.length ? out : [copy.coachSide.readSteady];
}

/** Canta's week, from the scores: the warm-up they need most, the exercises from their weakest part, a lesson, and the
    song part with the lowest latest score (the coach changes anything before sending) */
export function cantaWeek(s: SampleStudent): SampleItem[] {
  const [now] = weeksOf(s);
  const weakest: SampleKind = !now ? 'ex' : now.ex <= now.lesson ? 'ex' : 'lesson';
  const items: SampleItem[] = [];
  const warm = s.work.find((x) => x.kind === 'warm');
  if (warm) items.push(warm);
  items.push(...s.work.filter((x) => x.kind === weakest && x.days.length < 3).slice(0, 2));
  const latest = new Map<string, SampleTake>();
  for (const t of [...s.takes].sort((a, b) => b.ago - a.ago)) if (t.part) latest.set(t.part, t);
  const low = [...latest.values()].sort((a, b) => a.score - b.score)[0];
  const p = low && s.songParts.find((x) => x.name === low.part);
  if (p) items.push(p);
  return items.filter((x, i, all) => all.findIndex((y) => y.kind === x.kind && y.id === x.id) === i);
}

/** Canta's draft note for a take, or for the week (short, in the coach's voice, to read before sending) */
export function cantaNote(s: SampleStudent, take?: SampleTake): string {
  const n = firstName(s);
  if (take) return take.score >= 80 ? SAMPLE_TEXT.draftTakeGood.replace('{name}', n).replace('{what}', take.title) : SAMPLE_TEXT.draftTakeWork.replace('{name}', n).replace('{what}', take.title);
  return SAMPLE_TEXT.draftWeek.replace('{name}', n);
}

/** what Canta drafts, and the sample student's own message: sample content, not the app's words (Build 16, Part 8) */
export const SAMPLE_TEXT = {
  draftTakeGood: '{name}, this {what} is really coming together. Keep it just like this, and send me one more by Friday.',
  draftTakeWork: '{name}, good work on {what}. Slow it down and breathe before each phrase. Send me another take when it feels easier.',
  draftWeek: '{name}, nice week. Keep the warm-up every day, and give the new exercises ten minutes each.',
  checkInDraft: 'Hi {name}, how is your voice this week? Even five minutes of lip trills counts.',
  sampleReply: 'Thanks for the notes! The bridge feels easier now.',
} as const;

/** who may open the coach-side preview (Build 16, Part 8): the owner, and the test accounts (the test coach among them).
    It shows sample data only and sends nothing, so this decides what is shown, not what anyone may change. */
export function canPreviewCoachSide(email: string | null | undefined, role: string | null | undefined): boolean {
  return role === 'owner' || (!!email && (TEST_ACCOUNTS as readonly string[]).includes(email.toLowerCase()));
}
