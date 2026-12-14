import { copy } from './copy.ts';

/* "Good to know" on Help (Robert, 11 Dec, Build 14: the line check). A line that does not change what the singer
   does next on its screen comes off that screen; if it is still worth knowing, it moves here, in its own words,
   under the name of the screen it came from. The app's AI is given the same list (scripts/ai/knowledge.mjs).
   Every line: web/docs/lines.md. */
export interface Know {
  readonly where: string;
  readonly lines: readonly string[];
}

const cat = (id: keyof typeof copy.catLines) => `${copy.cats[id]}: ${copy.catLines[id]}`;
const metric = (title: string, line: string) => `${title}: ${line}`;

export const KNOW: readonly Know[] = [
  { where: copy.program.door, lines: [copy.program.notCoach, copy.ai.makeLine, copy.program.eased, copy.program.easedWeek, copy.program.likeWithLike] },
  { where: copy.month.title, lines: [copy.month.line, metric(copy.month.pitch, copy.month.pitchLine), metric(copy.month.range, copy.month.rangeLine),
    metric(copy.month.days, copy.month.daysLine), metric(copy.month.breath, copy.month.breathLine), metric(copy.month.learn, copy.month.learnLine),
    metric(copy.month.song, copy.month.songLine)] },
  { where: copy.tabs.train, lines: [copy.train.routinesLine, cat('warmup'), cat('breath'), cat('tone'), cat('agility'), cat('range'), cat('words'), cat('pitch')] },
  { where: copy.ex.vibrato.name, lines: [copy.train.centsAre, copy.train.notTarget] },
  { where: copy.tabs.learn, lines: [copy.learn.singLine] },
  { where: copy.songs.title, lines: [copy.songs.onPhone] },
  { where: copy.speak.title, lines: [copy.speak.kept] },
  { where: copy.part.title, lines: [copy.part.lyricsYours] },
  { where: copy.free.title, lines: [copy.free.long, copy.free.effectsDry] },
  { where: copy.soundCheck.title, lines: [`${copy.soundCheck.crashed} ${copy.soundCheck.crashedNot}`] },
  { where: copy.tabs.home, lines: [copy.streak.rest] },
  /* the closest voice type on the profile is from the range alone (Build 15, Part 8) */
  { where: copy.train.range, lines: [copy.profile.voiceGuide, copy.profile.voiceReal, copy.profile.voiceSits, copy.profile.voiceSounds] },
];
