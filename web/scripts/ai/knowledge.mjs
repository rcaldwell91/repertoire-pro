/* Builds what the app's AI may draw on (Big build 5): the app's own lessons,
   exercises, program rules and research notes, written into the server
   function as data (supabase/functions/ai/knowledge.ts), so the AI's opening
   instructions are fixed on the server, the same on every call (cached), and
   never sent from the phone. Run after any lesson, exercise or program change:
     node --import ./scripts/ai/ts-register.mjs scripts/ai/knowledge.mjs
   A unit test (src/core/ai.test.ts) fails when the file is out of date. */
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS, AREAS } from '../../src/core/lessons.ts';
import { EXERCISES, levelsOf, measures, CATEGORIES } from '../../src/core/exercises.ts';
import { copy, fill } from '../../src/core/copy.ts';
import { PROGRAMS } from '../../src/core/programs.ts';
import { KNOW } from '../../src/core/know.ts';
import { EXERCISE_GROUPS } from '../../src/core/traingroups.ts';
import { FEELS, MINUTES } from '../../src/core/coach.ts';
import { ALL_LEVELS, LADDER, LEVEL_NAMES } from '../../src/core/levels.ts';
import { XP_DEFAULT } from '../../src/core/xp.ts';
import { PROGRAM_TUNING, BODY, CLOSED, BIG, BELT, DOWNWARD } from '../../src/core/program-tuning.ts';
import { EXPERIENCE, GOALS, OFTEN, VOICES, OLD_GOALS } from '../../src/core/setup.ts';

const here = (p) => new URL(p, import.meta.url);
const unescape = (s) => s.replace(/\\([#*_\-[\]().!>`|+])/g, '$1');

/* ---------------- the lessons, in full, by id ---------------- */
const areaName = Object.fromEntries(AREAS.map((a) => [a.id, a.name]));
const lessonText = (l) => {
  const body = l.blocks.map((b) => (b.k === 'example' ? 'Example: ' + b.t.join(' / ') : b.t)).join('\n');
  return [`[lesson ${l.id}] ${l.title} (Learn > ${areaName[l.area]}): ${l.line}`, l.coach ? `Your coach might say: ${l.coach}` : '', body]
    .filter(Boolean).join('\n');
};

/* ---------------- the exercises, by id ---------------- */
const catName = (id) => copy.cats?.[id] ?? id;
const levelWord = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };
const exText = (e) => {
  const w = copy.ex[e.id];
  const lv = levelsOf(e).map((x) => levelWord[x.level]).join('/');
  const m = { pitch: 'scored by pitch (%)', time: 'timed (seconds)', range: 'finds your range (lowest and highest note)', wobble: 'measures vibrato', none: 'not scored' }[measures(e)];
  return `[exercise ${e.id}] ${w.name}${w.plain ? ` ("${w.plain}")` : ''} (Train > ${catName(e.category)}; levels ${lv}; ${m}${e.quiet ? '; quiet' : ''}): ${w.goal} ${w.how}${w.need ? ' Needs: ' + w.need : ''}`;
};

/* ---------------- research sections ---------------- */
function sections(path) {
  const text = unescape(readFileSync(here(path), 'utf8'));
  const out = new Map();
  let head = null, buf = [];
  for (const line of text.split('\n')) {
    const m = /^#{2,3} (.*)$/.exec(line);
    if (m) {
      if (head) out.set(head, buf.join('\n').trim());
      head = m[1].trim();
      buf = [];
    } else buf.push(line);
  }
  if (head) out.set(head, buf.join('\n').trim());
  return out;
}
const R = sections('../../docs/research-report-v10.md');
const B = sections('../../docs/research-body-before-voice.md');
const pick = (map, starts) => {
  const k = [...map.keys()].find((x) => x.startsWith(starts));
  if (!k) throw new Error('no research section ' + starts);
  return { head: k, text: map.get(k) };
};

/* what the app may and may not claim: on every call */
const CLAIMS = [
  pick(R, '⚠️ SEVEN POPULAR CLAIMS'), pick(R, '🟢 GREEN'), pick(R, '🟡 AMBER'), pick(R, '🔴 RED'),
];
/* the research a plan may name, each with an id the AI lists back */
export const RESEARCH = [
  { id: 'levels', from: 'Research report, part A', ...pick(R, 'Levels and readiness') },
  { id: 'rest', from: 'Research report, part A', ...pick(R, 'Practice frequency and rest') },
  { id: 'disagree', from: 'Research report, part A', ...pick(R, 'Where the methods genuinely disagree') },
  { id: 'warmup', from: 'Research report, part B', ...pick(R, 'Warm-up order') },
  { id: 'ear', from: 'Research report, part D', ...pick(R, 'PART D') },
  { id: 'progression', from: 'Research report, part F', ...pick(R, 'Progression: calendar spine') },
  { id: 'session', from: 'Research report, part F', ...pick(R, 'The canonical session') },
  { id: 'meeting', from: 'Research report, part F', ...pick(R, 'Meeting people where they are') },
  { id: 'adherence', from: 'Research report, part F', ...pick(R, 'Adherence') },
  { id: 'stretch', from: 'Body research, section 2', ...pick(B, '2. STRETCHES') },
  { id: 'shorter', from: 'Body research, section 4', ...pick(B, '4. THE FINDING THAT SURPRISED ME') },
];

/* ---------------- the app, in a few facts (RULEBOOK 3 and the tabs) ---------------- */
const APP = [
  /* Build 15 (Robert, 13 Dec): the AI's name, and the words the app uses */
  'Your name is Canta. You are the app\'s AI, its in-app assistant: the "Ask Canta" button on every screen, and Help. Anything you built says "Built by Canta". You are not a coach and never call yourself one: in this app "coach" only ever means a real person who teaches singers.',
  'The guided daily session is called "Today\'s session" (it used to be called "Coach me"). The test to move up a level is the "Level-up test" (it used to be called a level check).',
  `There are 16 levels, shown as "Level N · Name": ${ALL_LEVELS.map((n) => `${n} ${LEVEL_NAMES[n - 1]} (${LADDER[n].skill})`).join('; ')}. Levels 1 to 4 are Beginner, 5 to 8 Intermediate, 9 to 12 Advanced, 13 to 16 Expert.`,
  /* Build 15, Part 9: XP and the Level-up test, from core/xp (the numbers in use) */
  `XP fills the bar on the level card (on Home, Train and Learn; the profile, behind your picture, shows the numbers and "How XP works"). What earns XP: a warm-up ${XP_DEFAULT.warmup}; an exercise ${XP_DEFAULT.exercise}, plus ${XP_DEFAULT.exerciseBonus} if the take scores ${XP_DEFAULT.bonusAtPct}% or better; a lesson ${XP_DEFAULT.lesson}, plus ${XP_DEFAULT.lessonBonus} for passing its quick check; finishing all of Today's session ${XP_DEFAULT.session}. Each item counts once a day. Harder things earn more: times ${XP_DEFAULT.band.beginner} for Beginner-level items, ${XP_DEFAULT.band.intermediate} for Intermediate, ${XP_DEFAULT.band.advanced} for Advanced, ${XP_DEFAULT.band.expert} for Expert; a harder setting on an exercise adds ${Math.round(XP_DEFAULT.harder * 100)}%.`,
  `XP needed for the next level: ${XP_DEFAULT.need.beginner.toLocaleString('en-US')} at Beginner levels, ${XP_DEFAULT.need.intermediate.toLocaleString('en-US')} at Intermediate, ${XP_DEFAULT.need.advanced.toLocaleString('en-US')} at Advanced, ${XP_DEFAULT.need.expert.toLocaleString('en-US')} at Expert. When the bar is full, the level card becomes "Take your Level-up test". Pass it: up one level, and the bar starts again at 0. Miss it: the bar stays full, no XP is lost, and it can be tried again tomorrow. The test can't be taken before the bar is full.`,
  `The app has four tabs along the bottom: ${Object.values(copy.tabs).join(', ')}. There is no Coach, Library or Profile tab. Your picture (or initials) in the top corner of each tab screen opens your profile. Library is reached from Sing and from your profile.`,
  /* Build 15 (Robert, 13 Dec, docs/screens.md): what each screen holds now, and where things moved, in the app's own words */
  `Home, top to bottom: the level card (Level N, the XP bar and the streak); "Today's session" with one Start (built by Canta, or the day of the program you are in, such as "Day 8 of 30"; in a program too, Start first asks how much time today and how the voice feels, and Canta trims that day to fit); under it "${copy.home.change}": ${copy.home.programs} (start, swap or drop a 15, 30 or 60 day program) and "${copy.home.cantaPick}" (for today, while in a program), and "${copy.perform.title}" (Plan C). There are no ready-made sessions any more. Then, only when they apply: a blue card for each real coach ("${copy.home.fromCoach}": this week's work with a tick box on each, "1 of 3 done", a new message from them as one line, and Start), "${copy.home.pickUp}" (anything left half done, a Level-up test included) and the weekly wrap-up ("${copy.home.weekReady}").`,
  `Train is for practicing on your own: the level card, then a switch, ${copy.train.warmups} | ${copy.train.exercises}. ${copy.train.warmups} are in three groups: ${Object.values(copy.train.warmGroups).join(', ')}. ${copy.train.exercises} are in six skill groups: ${EXERCISE_GROUPS.map((g) => copy.cats[g]).join(', ')}. A group lists its items, each with Start: the ones you can do first, harder ones below with "Level N". "${copy.train.quietOnly}" shows only the ones that work at hum volume. The ${copy.routineNames.daily} is the first row on ${copy.train.warmups}, open to everyone. Programs and the weekly wrap-up are not on Train: they are on Home.`,
  `Learn: the level card, then six topics as cards (${AREAS.map((a) => a.name).join(', ')}), each with how many of its lessons are done. A topic lists its lessons, each with Done, Start or "Level N". Voice care is open to everyone. Each lesson ends with a short tap check.`,
  `Sing has four buttons: Free sing (a live pitch tracker), Learn a song (hear the voice alone, sing along, then sing over the music), Practice a part and Library; under them "${copy.library.recent}", the songs last played or practiced, each with play and "${copy.library.learn}".`,
  `Practice a part of a song (Plan B and up): practice one named part of a song over and over until it sits, then the next. A song has a switch at the top: ${copy.parts.whole} | ${copy.parts.parts}. ${copy.parts.whole} is Learn a song as it is. ${copy.parts.parts} lists the song's sections in order (for example Verse 1, Chorus, Verse 2, Bridge, Final chorus), each with its times, how many takes, and ${copy.parts.practice}; a part gets a green check when its best take scores 80% or better, or when you tap ${copy.parts.markDone}. The app suggests the parts from the song's singing (repeated sections, like the chorus, are the easiest to find); they are only a suggestion: "${copy.parts.edit}" shows the song strip with a box for every part, where you drag a box's edges, tap a box to rename it (any words), remove a part (with Undo) or ${copy.parts.add.toLowerCase()}. Practicing a part: the strip with the part boxed, the note map, three sliders (${copy.parts.songVoice}, ${copy.song.music}, ${copy.parts.yourVoice}), a big "Sing the [part]" button, and ${copy.parts.yourTakes}. ${copy.parts.repeat} loops the part until you stop; slower, another key and your own lyrics are behind "...". Your takes of a part can be played, and your best sent to your coach.`,
  `${copy.perform.title} (Plan C; under "${copy.home.change}" on Home): one screen: "${copy.perform.when}" (a date, showing how many days away), "${copy.perform.set}" (songs from your Library, dragged into order, and "${copy.perform.add}"), and "${copy.perform.build}", built by Canta. Until the date it takes over Today's session on Home, with a countdown ("Performance in 12 days") and that day's work; Start still asks how much time and how the voice feels, and the day is fitted to it. The plan: first each song part by part (the parts not yet nailed first), then the hard parts (lowest scores first), then whole songs (weakest first); the last 5 days, the whole set in order every day; the day before, a light run; show day, warm-up only. It adjusts each day from your scores, spending more time on parts that aren't there yet. After the date, Today's session goes back to your program or Canta. "${copy.perform.stop}" ends it early.`,
  `Library (from Sing, or your profile) has a switch: ${copy.library.songs} | ${copy.library.takesTab} | ${copy.library.playlists}, and a + to add a song or a playlist. Press and hold a song (or tap More) for Rename, Move up, Move down, ${copy.library.addTo}, Practice a part, and Remove (with Undo). Press and hold a take for Rename, ${copy.library.addTo}, Send to a coach (only if you have a coach; any take can be sent) and Remove. Playlists are kept on the phone that made them. Songs stay on the phone that added them.`,
  `Small things you can do (Build 16): a take's menu has "${copy.library.hide}" (it leaves its folder; "Hidden (n)" at the bottom of Takes in Library shows it again). A song's Before take has "${copy.takes.clearBefore}" in its menu. On your profile, tap your picture to "${copy.profile.takePhoto}", "${copy.profile.choosePhoto}" or "${copy.profile.removePhoto}"; it is kept on your account. A lesson that is done has a More menu with "${copy.learn.notDone}". Programs (your picture › Programs) shows Current and Past; past ones have "${copy.program.startAgain}", and a plan Canta built can be deleted. Settings › Canta: "${copy.profile.cantaAuto}" or "${copy.profile.cantaAsk}", changeable any time, even mid-program. Your progress › "${copy.week.pastWeeks}" lists every past week with its check-ins. Help › your questions: "${copy.ai.withdraw}" on one still waiting.`,
  `Playlists (in Library): + on ${copy.library.playlists} asks what it holds: "${copy.library.kinds3.listen}" (songs; every plan), "${copy.library.kinds3.takes}" (Plan A and up; can be sent to your coach whole with "${copy.library.sendAll}"), or "${copy.library.kinds3.practice}" (your own routines, such as a car warm-up or a home workout, mixing warm-ups, exercises, song parts, whole songs and takes; Plan B and up). "${copy.library.playAll}" runs straight through: songs and takes play back to back; on a practice playlist each item opens in turn (Start, Skip, Stop), and coming back moves on to the next. ${copy.library.addItems} adds to a playlist; drag the handle on a row to put it in order. Songs, takes and each playlist get a search box once they have more than 8 items. Playlists stay on the phone that made them.`,
  `Your profile (tap your picture): your name, username, the level card with "Level N · Name", the XP numbers and "How XP works", the streak, and your range with the closest voice type. Then: ${[copy.profile.coaches, copy.pages.library, copy.profile.progress, copy.home.programs, copy.profile.settings, copy.profile.help].join(', ')}. "${copy.profile.progress}" is month against month (it used to be called Month by month). "${copy.profile.settings}" holds ${[copy.profile.account, copy.profile.setup, copy.profile.look, copy.profile.soundCheck].join(', ')} and the tips switches. Help has "Good to know" and "Replay the tour".`,
  `"${copy.profile.coaches}": a blue card for each real coach (coaches are always blue in the app; Canta's plan is purple), with this week's work and a tick box on each ("1 of 3 done"), Start and Message; then the takes you have sent, notes from your coach, and "${copy.coaches.addTitle}". The app ticks an assignment by itself when you finish that exercise in the app; tap the box for one you did outside the app (with no signal the tick waits on the phone and goes later). A new message from a coach shows as one line on Home's coach card and as a small blue dot on your picture in the corner. "${copy.coaches.addTitle}" is its own screen: your coach's six-character code (connects at once), or their email (asks them; they say yes). A coach's page is your messages with them; press and hold one of your own messages to Edit or Delete it, and at the bottom are "${copy.coaches.pause}" and "${copy.coaches.stop}", each with its own confirm. Stopping means that coach stops seeing everything of yours (the takes you sent, your progress, their notes to you and your messages); you keep all of it, and you can reconnect anytime. "${copy.coaches.pause}" keeps everything, and nothing new comes either way (no new assignments, no messages from you or from them) until you tap "${copy.coaches.resume}" on the same page. Pause, Stop working together, and editing or deleting your own message are all real: they change things for you and your coach at once.`,
  /* Build 16, Part 8: the coach side, a preview on sample data */
  `The coach side (what a real coach will see) is only a preview for now, on made-up sample data, marked "${copy.coachSide.sample}": nothing in it reaches any singer or changes anything. Only the owner and test accounts can open it, from your picture › ${copy.profile.settings} › "${copy.coachSide.go}". It shows "${copy.coachSide.students}" (one line each on what matters, and an add button), and a student's page with ${Object.values(copy.coachSide.tabs).join(' | ')}: new takes to hear, Message and Assign, this week's work done and average score, Canta's read in plain words; every take with first take vs latest and notes on a take; this week's checklist, past weeks and private notes; and stats by week. ${copy.coachSide.assign} picks warm-ups, exercises, lessons and song parts, each every day or on chosen days, with an optional link and note, or "${copy.coachSide.buildCanta}". Where a coach types, "${copy.coachSide.writeForMe}" puts Canta's draft in the box to read before sending, with Undo. Real coaches are always blue in the app. If a singer asks how to coach someone in the app, say the coach side is coming and this is a preview.`,
  'Nothing plays, times or listens until you tap Start. Ending means ending. Nothing plays after you leave a screen.',
  `Every screen still works if the mic is refused or missing. A sung exercise carries on by itself with the notes playing ("${copy.train.micMissing}"), not scored; a held one (timed by your voice) shows "${copy.song.carryOn}" and is timed by the clock instead. In Today's session a step sung with no mic counts as done and the session moves on. A result with no mic, in a session or in Train, shows one line: "${copy.step.doneNoScore}"`,
  `Today's session runs one step at a time, inside the session: "Today's session" and an X at the top, the step's name, "Step N of M", a bar for each step, the plain line and "How to do it" (open the first time you meet that exercise, folded after). One big Start, with "More about this" and "Skip" under it. While singing, Pause is the big control; Restart, Skip and the sound gear are small icons. After a step: "Next: [the next step]" and "Try again"; after the last, "Finish". The X stops the session at once ("${copy.step.stopped}", then only the steps actually sung count as done, for example "${fill(copy.step.soFar, { n: 2, all: 5 })}", or with skips "${fill(copy.step.soFarSkips, { n: 2, k: 1, all: 5 })}"; "${copy.step.takesSaved}" shows only when this session saved a take: a step sung with the mic on. If nothing was sung, or there was no mic, nothing was saved. So when asked, say takes are saved only if you sang a step with the mic on; never say plainly that they are saved) with "Carry on" (back to the same step) and "Back to Home"; Home's Today's session card offers to carry on that session for the rest of the day, counted the same way. Each step shows its exercise's one plain line under the step line and the bars. The daily warm-up, the quiet session, the cool-down and a program's day run the same way.`,
  `Every note map is the same size, zoom and place on the screen everywhere it appears (exercises, routines, Today's session, Free sing, Learn a song, a part, a line), so a singer only judges where they are on it. On Learn a song, Start sits in the same bottom row as Pause on an exercise.`,
  `"Your exercises" is a third list on Train, beside Warm-ups and Exercises, that only shows for an account that has exercises of its own. For now only Robert's account can have any (built from a video he added, each with the credit "From a video Robert added"); nobody can make their own yet. If someone asks how to add their own exercises, say it isn't open to everyone yet.`,
  `The owner of "Your exercises" can change them: on one of their own exercises, "Edit" (a small link) opens it. There they can rename it; change each note of the pattern (tap a note, then Up or Down; add or remove a note), the sound or words on each note, the start note, the climb (how big each step is, how far, and whether it comes back down), each note's length, the gap and the speed; "Hear it" plays it on the piano before saving; "Save" keeps the change and "Cancel" throws it away. "Delete" removes it, with Undo. "Edit the list" on Train opens the list of their own exercises. Only the owner can change or delete one; the server checks.`,
  `Learn a song takes a song of up to 15 minutes; a longer one shows "${copy.song.tooLong}". When a song is added from a file, the app cleans up the file's name (dashes and underscores become spaces; download-site names, video codes and bitrate tags are dropped) and shows it in a box you can change before saving.`,
  `Build 21: your picture is in the top right corner of every screen and opens your profile; while you are singing it steps away (so a stray tap can't stop the sound) and comes back the moment you pause or finish. When an exercise, a session step, a routine, Free sing or a song is paused, you can drag the note map sideways to look back at what you sang (your line and the bubbles); Start or Resume snaps it back and carries on from where you stopped. "Ask Canta" opens as a sheet from the bottom, at most a little over half the screen, with the page above dimmed: tap the dimmed page, the X, or drag the sheet down to close it. On screens with a button pinned at the bottom, the Ask Canta button is a round speech bubble in the same corner. In Learn a song, while a take waits, Save is the big button in the bottom row (Hear it, Send to a coach and Try again are small links); Start comes back once the take is saved or thrown away. Sign out (your picture, Settings, Account) signs you out on this phone only; your other phones stay signed in. Preparing for a performance, when all of the day's work is shorter than the time picked, it says "All of today's work: about N minutes."`,
  `A brand-new person's Home shows only "Find your range" (2 minutes); it stays under Home, and the set-up questions follow it. "Ask Canta" signed out says "${copy.ai.signInToAsk}" with a Sign in button.`,
  'The app never finds or downloads lyrics or audio: you bring your own song files.',
  'A program is about 15 minutes a day: body and breath, warm-up, one focus, a song, cool-down, and a lesson about twice a week. You pick whether it changes by itself or asks first.',
  `The preset programs: ${PROGRAMS.map((p) => `${p.name} (${p.days} days)`).join(', ')}.`,
  /* Build 14, Part 2: the lines moved off their screens to Help's "Good to know" */
  ...KNOW.map((k) => `${k.where}: ${k.lines.join(' ')}`),
  /* Build 13, Part 2 (Robert, Build 12 Part 8), renamed in Build 15: Today's session, from docs/coach.md and core/coach */
  `Today's session is one guided session, from the "Today's session" button on Home. Two taps first: how much time today (${MINUTES.join(', ')} minutes) and how your voice feels (${FEELS.map((f) => copy.coachMe.feels[f]).join(', ')}). Then the app gives one step at a time, warm-up first, picked by the app's own rules from your program, yesterday's check-in, your recent results and your level, not by Canta. After a sore or tired day it is gentler, with no big leaps or belting. After each take you see your score, then "Back to Today's session", and the next step adapts. You can type a question between takes, never while singing. Stop is one tap and every take already sung stays saved. At the end: your best today, the check-in and your streak.`,
];

/* ---------------- the program rules, for plans ---------------- */
const SPEC = readFileSync(here('../../docs/programs.md'), 'utf8').split('## Notes')[0].trim();
const T = PROGRAM_TUNING;
const NUMBERS = [
  `A day's parts must add up to ${T.dayMins.min} to ${T.dayMins.max} minutes.`,
  `Each part, about (minutes, within ${T.roleSlack}): ${Object.entries(T.roleMins).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
  `Parts in this order, every block: body, warmup, focus, song, cooldown; every block has all five. At most 2 focus exercises.`,
  `Body and breath exercises (role body) only from: ${BODY.join(', ')}.`,
  `Straw, trills and hums (before open sounds in a warm-up): ${CLOSED.join(', ')}.`,
  `Sounds that come down (before those that go up in a warm-up): ${DOWNWARD.join(', ')}.`,
  `Big leaps (never in a warm-up, never in a lighter block, last in the focus): ${BIG.join(', ')}. Belting: ${BELT.join(', ')} (the same rules).`,
  'In a warm-up, levels never go down from one step to the next (slow before fast); quiet exercises before loud ones.',
  `At most ${T.blocksBeforeLight} blocks in a row before a lighter block (light: true): a lighter block has no exercise at a higher level than the block before, and no big leaps or belting.`,
  'From one block to the next, an exercise moves up at most one level.',
  'Blocks are 4 to 6 days each and add up exactly to the program\'s days (30, 60 or 90). A 30-day program names the next one (next: a preset id).',
  'Each goal is tested by one exercise at one level: by "pct" only for an exercise scored by pitch, by "seconds" only for a timed one, by "top" only for rangecheck. Each goal line starts "By the end, you can ".',
  'Lessons: one for every lesson day, about twice a week (30 days: 9, 60 days: 18, 90 days: 26), by real lesson id, in a sensible order.',
  'Song parts: role song, to "line" (Practice a line: the hardest line on "mum", then the words) or "part" (Practice a part, a longer section), about 4 minutes.',
];
const presetJson = PROGRAMS.map((p) => JSON.stringify({ id: p.id, days: p.days, next: p.next ?? '', goals: p.goals, blocks: p.blocks, lessons: p.lessons }));

/* ---------------- write ---------------- */
const APP_KNOWLEDGE = [
  '# THE APP', ...APP, '',
  '# WHAT THE APP MAY AND MAY NOT CLAIM (from its research report)', ...CLAIMS.map((c) => `## ${c.head}\n${c.text}`), '',
  '# THE EXERCISES (by id)', ...EXERCISES.map(exText), '',
  '# THE LESSONS (by id; the app\'s own words)', ...LESSONS.map(lessonText),
].join('\n');

const PLAN_KNOWLEDGE = [
  '# THE PROGRAM RULES (Robert\'s spec, word for word)', SPEC, '',
  '# THE RULES CHECK (every plan must pass it)', ...NUMBERS, '',
  '# THE TWO PRESETS (each passes the rules check; follow their shape)', ...presetJson, '',
  '# RESEARCH YOU MAY NAME (by id)', ...RESEARCH.map((r) => `## [research ${r.id}] ${r.from}: ${r.head}\n${r.text}`),
].join('\n');

const lit = (v) => JSON.stringify(v);
const file = `/* GENERATED by scripts/ai/knowledge.mjs from the app's own lessons, exercises,
   program rules (web/docs/programs.md) and research notes (web/docs). Do not
   edit by hand: change the app, then run the script. */

export const APP_KNOWLEDGE = ${lit(APP_KNOWLEDGE)};

export const PLAN_KNOWLEDGE = ${lit(PLAN_KNOWLEDGE)};

export const EXERCISE_IDS: readonly string[] = ${lit(EXERCISES.map((e) => e.id))};
export const LESSON_IDS: readonly string[] = ${lit(LESSONS.map((l) => l.id))};
export const CARE_LESSONS: readonly string[] = ${lit(LESSONS.filter((l) => l.area === 'care').map((l) => l.id))};
export const PRESET_IDS: readonly string[] = ${lit(PROGRAMS.map((p) => p.id))};
/** the set-up's answers in words: what a plan is built from */
export const SETUP_NAMES: Readonly<Record<string, Readonly<Record<string, string>>>> = ${lit({ experience: Object.fromEntries(EXPERIENCE.map((x) => [x.value, x.name])), goals: { ...Object.fromEntries(GOALS.map((x) => [x.id, x.name])), ...Object.fromEntries(Object.entries(OLD_GOALS).map(([old, now]) => [old, GOALS.find((g) => g.id === now).name])) }, often: Object.fromEntries(OFTEN.map((x) => [x.id, x.name])), voice: Object.fromEntries(VOICES.map((x) => [x.id, x.name])) })};
export const RESEARCH: ReadonlyArray<{ readonly id: string; readonly name: string }> = ${lit(RESEARCH.map((r) => ({ id: r.id, name: `${r.from}: ${r.head}` })))};
`;
const out = here('../../supabase/functions/ai/knowledge.ts');
if (process.argv.includes('--check')) {
  const was = readFileSync(out, 'utf8');
  if (was !== file) {
    console.error('knowledge.ts is out of date: run node --import ./scripts/ai/ts-register.mjs scripts/ai/knowledge.mjs');
    process.exit(1);
  }
  console.log('knowledge.ts is up to date');
} else {
  writeFileSync(out, file);
  console.log(`wrote knowledge.ts: app ${APP_KNOWLEDGE.length} chars, plans ${PLAN_KNOWLEDGE.length} chars`);
}
void CATEGORIES;
