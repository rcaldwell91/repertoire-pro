/* The full screen list (Build 18, Part 3, Robert's yes on 15 Dec): one row for every screen AND every state a person
   can see, so "every screen" means every screen. web/docs/screen-list.md is written from it
   (node tests/screen-list.mjs > docs/screen-list.md); tests/screen-all.mjs photographs every row at 390 by 844 into
   web/docs/screens/all/ and runs the screen tests on it; src/core/screenlist.test.ts fails when a row has no picture,
   or when an address or a screen file in the app has no row.
   Each row: id, how to reach it (taps from Home), who (out: signed out, a set-up singer on this phone; in: signed in as
   the test singer, previewing Plan B with the locks shown, unless the row picks another plan), the screen file it
   shows, the address, and the steps the picture tool takes to get there. The picture's file is the id + .jpg.
   Steps: ['go', address], ['tap', selector], ['wait', condition, ms], ['js', code], ['sleep', ms], ['voice'] (a
   singer holding one steady note into the mic, so a take is heard), ['fail', url pattern] (that server unreachable),
   ['plan', 'planC'] (the plan previewed), ['new'] (a brand-new person: no range, no set-up). */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('..', import.meta.url));
/* the app's own lists, read from its source (no bundler needed here) */
const src = (f) => readFileSync(WEB + f, 'utf8');
const EX_SRC = src('src/core/exercises.ts');
const LISTED = EX_SRC.slice(EX_SRC.indexOf('const LISTED'), EX_SRC.indexOf('\n];', EX_SRC.indexOf('const LISTED')));
const TIMED = new Set([...LISTED.matchAll(/ex\('([a-z0-9]+)', '[a-z]+', \d, (?:true|false), \{ kind: '(?:timed|vfe)' \}/g)].map((m) => m[1]));
const EX = [...LISTED.matchAll(/(?:ex|leveled)\('([a-z0-9]+)', '([a-z]+)'/g)].map((m) => ({ id: m[1], cat: m[2] }));
/* each lesson, its area, and how many questions its quick check asks (a written check: its q() lines; a played one:
   a round of 5, core/learn-games LISTEN_ROUND; a sung one or none: no tap check) */
const LESSON_SRC = src('src/core/lessons.ts');
const LESSONS = [...LESSON_SRC.matchAll(/^\s+id: '([a-z0-9]+)', area: '([a-z]+)'/gm)].map((m, i, all) => {
  const body = LESSON_SRC.slice(m.index, all[i + 1]?.index ?? LESSON_SRC.length);
  const check = /\n\s+check: \[([\s\S]*?)\n\s+\],/.exec(body);
  return { id: m[1], area: m[2], questions: check ? (check[1].match(/^\s+q\(/gm) ?? []).length : /\n\s+listen: '/.test(body) ? 5 : 0 };
});
const COPY = src('src/core/copy.ts');

/* routines with steps (core/exercises ROUTINES), their step counts */
export const ROUTINE_STEPS = { daily: 8, intermediate: 12, advanced: 12, quiet: 8, cooldown: 3 };
const RESULT_AT = { daily: 2, intermediate: 1, advanced: 0, quiet: 1, cooldown: 1 };
const ROUTINE_NAME = { daily: 'Daily warm-up', intermediate: 'Intermediate warm-up', advanced: 'Advanced warm-up', quiet: 'Quiet session', cooldown: 'Cool-down' };
const CATS = ['warmup', 'breath', 'tone', 'agility', 'range', 'words', 'pitch'];
const CAT_DOOR = { warmup: 'Warm-ups', breath: 'Breathing', tone: 'Tone', agility: 'Agility', range: 'Range', words: 'Words', pitch: 'Pitch' };
const AREAS = ['ear', 'theory', 'voice', 'care', 'mind', 'practice'];
/* the coach the test singer has (rp-coach), and the coach side's sample student */
const COACH = 'f818837c-afb1-40f6-85f2-9d28c194d928';
const SONG = 'shot-a';
const PL = 'shot-pl';

const rows = [];
const row = (id, how, who, screen, route, steps) => rows.push({ id, how, who, screen, route, steps, file: id + '.jpg' });
const both = (id, how, screen, route, steps = [['go', route]]) => {
  row(id + '-out', how, 'out', screen, route, steps);
  row(id + '-in', how, 'in', screen, route, steps);
};
const ready = (sel, ms = 10000) => ['wait', `!!document.querySelector(${JSON.stringify(sel)})`, ms];
/* a session planned for today, its steps known (as tests/session.test.mjs plans one) */
const DAY = `(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`;
const plan = (queue, extra = '') => ['js', `localStorage.setItem('rp.coach.now.out', JSON.stringify({ mins: 10, feel: 'good', queue: ${JSON.stringify(queue)}, at: 0, takes: [], day: ${DAY}${extra} }))`];
const Q = [{ kind: 'ex', ex: 'mum', difficulty: 1, role: 'warmup' }, { kind: 'ex', ex: 'hum', difficulty: 1, role: 'focus' }, { kind: 'lesson', id: 'howsound' }, { kind: 'part', song: SONG }];
/* the set-up's questions not answered yet (a singer who has just found their range) */
const START = `['rp.start.out', 'rp.start.662f56dd-298e-4003-8a14-bd14cb9e4e53'].forEach((k) => localStorage.setItem(k, JSON.stringify({ step: 'goals' })))`;
const sing = (startSel = '#ex-start') => [['tap', startSel], ['wait', `!!document.querySelector('#ex-run, .sing-screen, #ex-pause')`, 12000], ['sleep', 2500]];

/* ---------------- every address, signed out and signed in ---------------- */
both('home', 'Home tab', 'HomePage', '/home', [['go', '/home'], ready('#home-session, #home-first')]);
row('home-new-out', 'A brand-new person opens the app: Home', 'out', 'HomePage', '/home', [['new'], ['go', '/home'], ready('#home-first')]);
both('hello', 'The first screen for a brand-new visitor', 'Hello', '/home/hello');
both('start-goals', 'Home › Find your range › Next (set-up: goals)', 'Start', '/home/start', [['js', START], ['go', '/home/start'], ready('#start-goals')]);
row('start-experience-out', 'Set-up › goals picked › Next (experience)', 'out', 'Start', '/home/start', [['js', START], ['go', '/home/start'], ready('#start-goals'), ['tap', '#start-goals label'], ['tap', '#start-next'], ready('#start-experience')]);
row('start-often-out', 'Set-up › experience › Next (how often)', 'out', 'Start', '/home/start',
  [['js', START], ['go', '/home/start'], ready('#start-goals'), ['tap', '#start-goals label'], ['tap', '#start-next'], ready('#start-experience'), ['tap', '#start-experience button'], ['sleep', 500], ['tap', '#start-next'], ready('#start-often')]);
row('start-note-out', 'Set-up › Next with nothing picked (its note)', 'out', 'Start', '/home/start', [['js', START], ['go', '/home/start'], ready('#start-goals'), ['tap', '#start-next'], ['sleep', 400]]);
for (const [k, key] of ['home', 'train', 'learn', 'sing', 'you', 'canta'].entries()) {
  row('tour-' + key + '-out', `After set-up, the tour, step ${k + 1} of 6`, 'out', 'Tour', '/home', [['js', `localStorage.setItem('rp.tour', '${k}')`], ['go', '/home'], ready('#tour-line')]);
}
row('tour-first-new-out', 'A brand-new person, the tour\'s first step', 'out', 'Tour', '/home', [['new'], ['js', `localStorage.setItem('rp.tour', '0')`], ['go', '/home'], ready('#tour-line')]);
both('home-range', 'Home › Find your range (a new person; it stays under Home)', 'ExerciseScreen', '/home/range', [['go', '/home/range'], ready('#ex-start')]);
both('change', "Home › Change today's session", 'ChangeSession', '/home/change');
both('perform', "Home › Change today's session › Prepare for a performance", 'Performance', '/home/perform', [['go', '/home/perform'], ['sleep', 800]]);
both('week', 'Home › the week\'s wrap-up', 'Weeks', '/home/week');
both('session', "Home › Today's session › Start (how much time)", 'CoachMe', '/home/session', [['js', `localStorage.removeItem('rp.coach.now.out')`], ['go', '/home/session'], ['sleep', 800]]);
both('train', 'Train tab', 'TrainPage', '/train');
row('train-exercises-out', 'Train › Exercises', 'out', 'TrainPage', '/train', [['go', '/train'], ['tap', '#train-switch-ex'], ['sleep', 400]]);
for (const c of CATS) both('cat-' + c, `Train › ${CAT_DOOR[c]}`, 'TrainCategory', '/train/cat/' + c);
both('learn', 'Learn tab', 'Learn', '/learn');
for (const a of AREAS) both('learn-' + a, 'Learn › ' + a, 'Learn', '/learn/' + a);
both('sing', 'Sing tab', 'SingPage', '/sing');
both('free', 'Sing › Free sing', 'FreeSing', '/sing/free');
both('songs', 'Sing › Learn a song (your songs)', 'SongList', '/sing/learn');
row('add-song-out', 'Sing › Learn a song › Add a song, signed out (its address)', 'out', 'AddSong', '/sing/learn/add', [['go', '/sing/learn/add'], ['sleep', 800]]);
row('add-song-in', 'Sing › Learn a song › Add a song (a file picked)', 'in', 'AddSong', '/sing/learn/add', [['go', '/sing/learn'], ['js', `(() => { const i = document.querySelector('input[type=file]'); const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(64)], 'My song.mp3', { type: 'audio/mpeg' })); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`], ['wait', `location.hash === '#/sing/learn/add'`, 5000]]);
both('parts-songs', 'Sing › Practice a part', 'SongParts', '/sing/part');
both('parts', 'Sing › Practice a part › a song', 'SongParts', '/sing/part/' + SONG, [['go', '/sing/part/' + SONG], ['wait', `!!document.querySelector('.parts-row[data-part], #parts-locked, .locked-note')`, 60000]]);
both('parts-edit', 'Sing › Practice a part › a song › Edit parts', 'SongParts', '/sing/part/' + SONG + '/edit', [['go', '/sing/part/' + SONG + '/edit'], ['wait', `!!document.querySelector('#parts-strip .part-box, .locked-note')`, 240000]]);
both('part', 'Sing › Practice a part › a song › a part', 'PractisePart', '/sing/part/' + SONG + '/p/FIRST', [['go', '/sing/part/' + SONG], ['wait', `!!document.querySelector('.parts-row[data-part], .locked-note')`, 60000],
  ['js', `(() => { const p = document.querySelector('.parts-row[data-part]'); if (p) location.hash = '#/sing/part/${SONG}/p/' + p.dataset.part; })()`], ['sleep', 1500]]);
both('song', 'Sing › Learn a song › a song', 'SongScreen', '/sing/learn/song/' + SONG, [['go', '/sing/learn/song/' + SONG], ['sleep', 1500]]);
both('line', 'A song › Practice a line', 'PractiseLine', '/sing/learn/song/' + SONG + '/line', [['go', '/sing/learn/song/' + SONG + '/line'], ['sleep', 3000]]);
both('speak', 'A song › Speak it', 'SpeakSing', '/sing/learn/song/' + SONG + '/speak', [['go', '/sing/learn/song/' + SONG + '/speak'], ['wait', `!!document.querySelector('#speak-record, .locked-note, #speak-sign-in')`, 240000]]);
both('send', 'A song › Send to your coach', 'SendTake', '/sing/learn/song/' + SONG + '/send');
both('library', 'Your picture › Library (songs)', 'LibraryHome', '/library');
both('library-takes', 'Library › Your takes', 'LibraryHome', '/library/takes');
both('library-playlists', 'Library › Playlists', 'LibraryHome', '/library', [['go', '/library'], ['tap', '#library-switch [data-id="playlists"], #library-switch button:nth-child(3)'], ['sleep', 500]]);
for (const k of ['free', 'learn', 'train', 'speak']) both('takes-' + k, 'Library › Your takes › ' + k, 'Library', '/library/takes/' + k);
both('playlist', 'Library › Playlists › a playlist', 'Playlist', '/library/playlist/' + PL);
both('playlist-play', 'Library › a playlist › Play all', 'Playlist', '/library/playlist/' + PL + '/play', [['go', '/library/playlist/' + PL + '/play'], ['sleep', 2500]]);
both('lib-send', 'Library › Your takes › a take › Send', 'SendTake', '/library/send/none', [['go', '/library/send/none'], ['sleep', 1200]]);
both('profile', 'Your picture (top corner)', 'ProfilePage', '/profile');
both('settings', 'Profile › Settings', 'Settings', '/profile/settings');
both('account', 'Profile › Settings › Account', 'Account', '/profile/account');
both('account-new', 'Account › Make an account', 'Account', '/profile/account/new');
both('delete', 'Account › Delete my account', 'DeleteAccount', '/profile/account/delete', [['go', '/profile/account/delete'], ['sleep', 1500]]);
both('setup', 'Profile › Settings › Set-up', 'SetUpScreen', '/profile/setup');
both('look', 'Profile › Settings › Look', 'Look', '/profile/look');
both('sound-check', 'Profile › Settings › Sound check', 'SoundCheck', '/profile/sound-check');
both('xp', 'Profile › the XP bar › How XP works', 'XpPage', '/profile/xp');
for (const n of [2, 3]) both('level-' + n, `Profile › How XP works › Level ${n}'s test`, 'Levels', '/profile/level/' + n);
both('progress', 'Profile › Progress (month by month)', 'Months', '/profile/progress');
both('weeks', 'Profile › Progress › Past weeks', 'Weeks', '/profile/progress/weeks');
both('programs', 'Profile › Programs', 'Programs', '/profile/programs');
both('program', 'Profile › Programs › your program', 'Programs', '/profile/program');
both('coaches', 'Profile › Your coaches', 'Coaches', '/profile/coaches', [['go', '/profile/coaches'], ['sleep', 1500]]);
both('coach-add', 'Profile › Your coaches › Add a coach', 'Coaches', '/profile/coaches/add');
both('coach', 'Profile › Your coaches › your coach', 'Coaches', '/profile/coach/' + COACH, [['go', '/profile/coach/' + COACH], ['sleep', 2500]]);
both('coach-pause', 'Your coach › Pause (its confirm)', 'Coaches', '/profile/coach/' + COACH + '/pause', [['go', '/profile/coach/' + COACH + '/pause'], ['sleep', 2000]]);
both('coach-stop', 'Your coach › Stop working together (its confirm)', 'Coaches', '/profile/coach/' + COACH + '/stop', [['go', '/profile/coach/' + COACH + '/stop'], ['sleep', 2000]]);
both('help', 'Profile › Help', 'Help', '/profile/help');
both('billing', 'Profile › Plan', 'Billing', '/profile/billing');
both('billing-cancel', 'Profile › Plan › Manage or cancel', 'CancelPlan', '/profile/billing/cancel');
both('group', 'Profile › Plan › your group', 'GroupPage', '/profile/group');
both('content', 'Profile › Demos and guide notes (owner and content designers)', 'ContentMedia', '/profile/content');
both('team', 'Profile › Team (owner)', 'Team', '/profile/team');
both('ex-takes', 'Train › an exercise › Your takes', 'ExerciseTakes', '/train/ex/mum/takes');
/* the coach side (a preview on sample data, from Settings) */
const CS = '/profile/coach-side';
both('cs', 'Profile › Settings › Preview the coach side', 'CoachSide', CS, [['go', CS], ['sleep', 1500]]);
both('cs-add', 'Coach side › Add a student', 'CoachSide', CS + '/add', [['go', CS + '/add'], ['sleep', 1200]]);
for (const t of ['', '/takes', '/work', '/stats']) both('cs-student' + (t ? '-' + t.slice(1) : ''), 'Coach side › a student' + (t ? ' › ' + t.slice(1) : ''), 'CoachSide', CS + '/s/maya' + t, [['go', CS + '/s/maya' + t], ['sleep', 1200]]);
both('cs-take', 'Coach side › a student › a take', 'CoachSide', CS + '/s/maya/take/m1', [['go', CS + '/s/maya/take/m1'], ['sleep', 1200]]);
both('cs-assign', 'Coach side › a student › Assign', 'CoachSide', CS + '/s/maya/assign', [['go', CS + '/s/maya/assign'], ['sleep', 1200]]);
both('cs-message', 'Coach side › a student › Message', 'CoachSide', CS + '/s/maya/message', [['go', CS + '/s/maya/message'], ['sleep', 1200]]);
row('cs-missing-in', 'Coach side › a student who is not there', 'in', 'CoachSide', CS + '/s/nobody', [['go', CS + '/s/nobody'], ['sleep', 1200]]);
row('cs-invite-in', 'Coach side › Add a student › an email typed', 'in', 'CoachSide', CS + '/add', [['go', CS + '/add'], ready('#cs-email'), ['tap', '#cs-email'], ['type', 'student@example.com'], ['js', `document.activeElement.blur()`], ['sleep', 300]]);
row('cs-invited-in', 'Coach side › Add a student › Invite (sent)', 'in', 'CoachSide', CS + '/add', [['go', CS + '/add'], ready('#cs-email'), ['tap', '#cs-email'], ['type', 'student@example.com'], ['tap', '#cs-invite'], ['sleep', 800]]);
row('cs-take-note-in', 'Coach side › a take › a note written', 'in', 'CoachSide', CS + '/s/maya/take/m1', [['go', CS + '/s/maya/take/m1'], ready('#cs-take-note'), ['tap', '#cs-take-note textarea, #cs-take-note'], ['type', 'Nice and steady.'], ['js', `document.activeElement.blur()`], ['sleep', 300]]);
row('cs-groups-in', 'Coach side › a student › Assign › a group opened', 'in', 'CoachSide', CS + '/s/maya/assign', [['go', CS + '/s/maya/assign'], ['wait', `!!document.querySelector('.cs-group-open')`, 6000], ['tap', '.cs-group-open'], ['sleep', 400]]);

/* ---------------- every exercise: its page, singing, its result ---------------- */
for (const e of EX) {
  if (e.id === 'rangecheck') continue;
  both('ex-' + e.id, `Train › ${CAT_DOOR[e.cat] ?? e.cat} › ${e.id}`, 'ExerciseScreen', '/train/ex/' + e.id, [['go', '/train/ex/' + e.id], ready('#ex-start, #ex-locked')]);
  row('ex-' + e.id + '-sing-out', `Train › ${e.id} › Start (singing)`, 'out', 'ExerciseScreen', '/train/ex/' + e.id, [['voice'], ['go', '/train/ex/' + e.id], ready('#ex-start'), ...sing()]);
  /* a hiss is timed by the breath's noise, which a steady sung note is not: it is timed by the clock instead (no mic) */
  row('ex-' + e.id + '-result-out', `Train › ${e.id} › Start › sung (its result)`, 'out', 'ExerciseScreen', '/train/ex/' + e.id, [[TIMED.has(e.id) ? 'nomic' : 'voice'], ['go', '/train/ex/' + e.id], ready('#ex-start'), ['result']]);
}
both('ex-rangecheck', 'Train › Range › Find your range', 'ExerciseScreen', '/train/ex/rangecheck', [['go', '/train/ex/rangecheck'], ready('#ex-start')]);
row('ex-rangecheck-sing-out', 'Find your range › Start (singing)', 'out', 'ExerciseScreen', '/train/ex/rangecheck', [['voice'], ['go', '/train/ex/rangecheck'], ready('#ex-start'), ...sing()]);
row('ex-rangecheck-result-out', 'Find your range › sung (its result, then set-up)', 'out', 'ExerciseScreen', '/train/ex/rangecheck', [['voice'], ['go', '/train/ex/rangecheck'], ready('#ex-start'), ['result']]);
/* singing: paused, the sound sheet, no mic, more about this, an exercise locked (Plan B, locks on) */
row('ex-paused-out', 'An exercise › Start › Pause', 'out', 'ExerciseScreen', '/train/ex/mum', [['voice'], ['go', '/train/ex/mum'], ready('#ex-start'), ...sing(), ['tap', '#ex-pause'], ['sleep', 600]]);
row('ex-sheet-out', 'An exercise › Start › the sound gear (while singing)', 'out', 'ExerciseScreen', '/train/ex/mum', [['voice'], ['go', '/train/ex/mum'], ready('#ex-start'), ...sing(), ['tap', '#ex-gear-run'], ['sleep', 600]]);
row('ex-gear-out', 'An exercise › the sound gear (before Start)', 'out', 'ExerciseScreen', '/train/ex/mum', [['go', '/train/ex/mum'], ready('#ex-gear'), ['tap', '#ex-gear'], ['sleep', 500]]);
row('ex-more-out', 'An exercise › More about this', 'out', 'ExerciseScreen', '/train/ex/mum', [['go', '/train/ex/mum'], ready('#ex-more'), ['tap', '#ex-more'], ['sleep', 400]]);
row('ex-nomic-out', 'An exercise with no microphone found › Start', 'out', 'ExerciseScreen', '/train/ex/mee', [['nomic'], ['go', '/train/ex/mee'], ready('#ex-start'), ['tap', '#ex-start'], ['wait', `!!document.querySelector('#ex-mic-line')`, 10000], ['sleep', 800]]);
row('ex-nomic-held-out', 'A held exercise with no microphone found › Start', 'out', 'ExerciseScreen', '/train/ex/hiss', [['nomic'], ['go', '/train/ex/hiss'], ready('#ex-start'), ['tap', '#ex-start'], ['wait', `!!document.querySelector('#ex-mic-line')`, 10000], ['sleep', 800]]);
row('ex-nomic-result-out', 'An exercise with no microphone › sung through (not scored)', 'out', 'ExerciseScreen', '/train/ex/posture', [['nomic'], ['go', '/train/ex/posture'], ready('#ex-start'), ['tap', '#ex-start'], ready('#ex-done'), ['sleep', 500], ['tap', '#ex-done'], ready('#ex-result')]);
row('ex-many-rounds-out', 'An exercise with more than 12 rounds › Start (Round N of M)', 'out', 'ExerciseScreen', '/train/ex/mum', [['nomic'], ['go', '/train/ex/mum'], ready('#ex-start'), ['tap', '#ex-start'], ['wait', `!!document.querySelector('#ex-round-of')`, 12000], ['sleep', 3000]]);
row('ex-take-saved-out', 'An exercise\'s result › Save take', 'out', 'ExerciseScreen', '/train/ex/mum', [['voice'], ['go', '/train/ex/mum'], ready('#ex-start'), ['result'], ['tap', '#ex-take-save'], ['sleep', 600]]);

/* ---------------- Today's session: every step and state ---------------- */
row('session-feel-out', "Today's session › 10 minutes (how does your voice feel?)", 'out', 'CoachMe', '/home/session', [['js', `localStorage.removeItem('rp.coach.now.out')`], ['go', '/home/session'], ready('#coach-mins'), ['tap', '#coach-mins [data-mins="10"]'], ready('#coach-feel')]);
row('session-step-out', "Today's session › a step (first time: How to do it open)", 'out', 'CoachMe', '/home/session', [plan(Q), ['go', '/home/session'], ready('#ex-start')]);
row('session-step-folded-out', "Today's session › a step sung before (How to do it folded)", 'out', 'CoachMe', '/home/session',
  [plan(Q), ['js', `localStorage.setItem('rp.results.out', JSON.stringify([{ app_ex_id: 'mum', pct: 70, by: null, at: new Date().toISOString(), kind: 'practice' }]))`], ['go', '/home/session'], ready('#ex-start')]);
row('session-sing-out', "Today's session › a step › Start (singing inside the session)", 'out', 'CoachMe', '/home/session', [['voice'], plan(Q), ['go', '/home/session'], ready('#ex-start'), ...sing()]);
row('session-paused-out', "Today's session › singing › Pause", 'out', 'CoachMe', '/home/session', [['voice'], plan(Q), ['go', '/home/session'], ready('#ex-start'), ...sing(), ['tap', '#ex-pause'], ['sleep', 600]]);
row('session-sheet-out', "Today's session › singing › the sound gear", 'out', 'CoachMe', '/home/session', [['voice'], plan(Q), ['go', '/home/session'], ready('#ex-start'), ...sing(), ['tap', '#ex-gear-run'], ['sleep', 600]]);
row('session-result-out', "Today's session › a step sung (Step 1 of 4 done, Next)", 'out', 'CoachMe', '/home/session', [['voice'], plan(Q), ['go', '/home/session'], ready('#ex-start'), ['result']]);
row('session-nomic-out', "Today's session › a step with no microphone (Done, not scored)", 'out', 'CoachMe', '/home/session',
  [['nomic'], plan([{ kind: 'ex', ex: 'posture', difficulty: 1, role: 'warmup' }, ...Q]), ['go', '/home/session'], ready('#ex-start'), ['tap', '#ex-start'], ready('#ex-done'), ['sleep', 400], ['tap', '#ex-done'], ready('#ex-result')]);
row('session-lesson-out', "Today's session › a lesson step", 'out', 'CoachMe', '/home/session', [plan(Q, ', at: 2'), ['go', '/home/session'], ready('#coach-step')]);
row('session-part-out', "Today's session › a song part step", 'out', 'CoachMe', '/home/session', [plan(Q, ', at: 3'), ['go', '/home/session'], ready('#coach-step')]);
row('session-stopped-out', "Today's session › the X (Session stopped)", 'out', 'CoachMe', '/home/session', [plan(Q), ['go', '/home/session'], ready('#step-end'), ['tap', '#step-end'], ready('#coach-stopped')]);
row('session-carry-on-home-out', "Today's session stopped › Back to Home (Carry on)", 'out', 'HomePage', '/home', [plan(Q, ', stopped: true, at: 1'), ['go', '/home'], ready('#go-coach')]);
row('session-gentle-out', "Today's session on a sore day › a step", 'out', 'CoachMe', '/home/session', [plan(Q), ['js', `(() => { const v = JSON.parse(localStorage.getItem('rp.coach.now.out')); v.feel = 'sore'; localStorage.setItem('rp.coach.now.out', JSON.stringify(v)); })()`], ['go', '/home/session'], ready('#ex-start')]);
row('session-end-out', "Today's session › the last step › Finish (done for today)", 'out', 'CoachMe', '/home/session',
  [plan(Q, `, at: 4, over: true`), ['js', `(() => { const v = JSON.parse(localStorage.getItem('rp.coach.now.out')); v.takes = [{ ex: 'mum', difficulty: 1, pct: 80 }]; localStorage.setItem('rp.coach.now.out', JSON.stringify(v)); })()`], ['go', '/home/session'], ready('#coach-wins')]);
row('session-done-home-out', "Today's session finished › Home (Done for today.)", 'out', 'HomePage', '/home', [plan(Q, ', at: 4, over: true'), ['go', '/home'], ready('#session-done')]);

/* ---------------- routines: every step, and singing, paused, the sheet and the result ---------------- */
for (const [r, n] of Object.entries(ROUTINE_STEPS)) {
  for (let k = 0; k < n; k++) row(`routine-${r}-${k}-out`, `Train › Warm-ups › ${ROUTINE_NAME[r]} › step ${k + 1} of ${n}`, 'out', 'ExerciseScreen', `/train/routine/${r}/${k}`, [['go', `/train/routine/${r}/${k}`], ready('#step-of')]);
  const first = `/train/routine/${r}/${r === 'daily' ? 1 : 0}`;
  row(`routine-${r}-sing-out`, `${ROUTINE_NAME[r]} › a step › Start`, 'out', 'ExerciseScreen', first, [['voice'], ['go', first], ready('#ex-start'), ...sing()]);
  row(`routine-${r}-paused-out`, `${ROUTINE_NAME[r]} › singing › Pause`, 'out', 'ExerciseScreen', first, [['voice'], ['go', first], ready('#ex-start'), ...sing(), ['tap', '#ex-pause'], ['sleep', 600]]);
  /* a step's result: a step with its own Done (a slide or a count), so it ends when tapped; the cool-down has none, so
     its hum is sung through with no mic (Done, not scored) */
  const at = `/train/routine/${r}/${RESULT_AT[r]}`;
  row(`routine-${r}-result-out`, `${ROUTINE_NAME[r]} › a step sung (Next)`, 'out', 'ExerciseScreen', at, [[r === 'cooldown' ? 'nomic' : 'voice'], ['go', at], ready('#ex-start'), ['result']]);
}
row('routine-sheet-out', 'A routine › singing › the sound gear', 'out', 'ExerciseScreen', '/train/routine/daily/1', [['voice'], ['go', '/train/routine/daily/1'], ready('#ex-start'), ...sing(), ['tap', '#ex-gear-run'], ['sleep', 600]]);
/* a program's day: a program started, Home shows its day, its steps */
const program = [['go', '/profile/programs'], ready('#choose-pitchtop'), ['tap', '#choose-pitchtop'], ready('#adjust-ask'), ['tap', '#adjust-ask'], ['tap', '#program-start'], ['wait', `location.hash === '#/home'`, 8000], ['sleep', 800]];
row('program-home-out', "Profile › Programs › a program › Start (Home shows the program's day)", 'out', 'HomePage', '/home', program);
row('program-day-out', "Home › the program's day › Start (its first step)", 'out', 'ExerciseScreen', '/train/routine/today/0', [...program, ['tap', '#today-start'], ready('#coach-mins'), ['tap', '#coach-mins [data-mins="10"]'], ready('#coach-feel'), ['tap', '#coach-feel [data-feel]'], ready('#step-of')]);
row('program-pick-goals-out', 'Profile › Programs › a program\'s goals', 'out', 'Programs', '/profile/programs', [['go', '/profile/programs'], ['wait', `!!document.querySelector('[id^="goals-"]')`, 5000], ['tap', '[id^="goals-"]'], ['sleep', 400]]);

/* ---------------- Level-up tests ---------------- */
const xpFull = ['js', `localStorage.setItem('rp.singer.out', JSON.stringify({ level: 1, ex: {}, lessons: [] })); localStorage.setItem('rp.xp.out', JSON.stringify([1, 2, 3].map((k) => ({ day: '2026-12-0' + k, item: 'ex:mum', xp: 200, at: '2026-12-0' + k + 'T10:00:00.000Z' }))))`];
row('levelup-home-out', 'Home with the XP bar full (Take the Level 2 test)', 'out', 'HomePage', '/home', [xpFull, ['go', '/home'], ['sleep', 1000]]);
row('levelup-test-out', 'Home › Take the Level 2 test', 'out', 'Levels', '/profile/level/2', [xpFull, ['go', '/profile/level/2'], ['wait', `document.querySelectorAll('.level-step').length > 0`, 5000]]);
row('levelup-step-done-out', 'Level 2 test › a step sung', 'out', 'Levels', '/profile/level/2',
  [xpFull, ['go', '/profile/level/2'], ['wait', `document.querySelectorAll('.level-step').length > 0`, 5000],
    ['js', `(() => { const el = document.querySelector('.level-step[data-ex]'); localStorage.setItem('rp.check.now.out', JSON.stringify({ to: 2, takes: { 0: { ex: el.dataset.ex, difficulty: Number(el.dataset.d), pct: 88 } } })); })()`], ['go', '/profile/level/2'], ['sleep', 1200]]);
row('levelup-not-yet-out', 'A Level test before the bar is full', 'out', 'Levels', '/profile/level/3', [['go', '/profile/level/3'], ['sleep', 800]]);

/* ---------------- lessons: each page, its quick check (each question, right, wrong) and done ---------------- */
for (const l of LESSONS) {
  const at = '/learn/lesson/' + l.id;
  row('lesson-' + l.id + '-out', `Learn › ${l.area} › ${l.id}`, 'out', 'Learn', at, [['go', at], ready('#lesson-body, #lesson-locked')]);
  for (let k = 0; k < l.questions; k++) {
    for (const st of ['q', 'right', 'wrong']) {
      row(`lesson-${l.id}-q${k + 1}${st === 'q' ? '' : '-' + st}-out`, `${l.id} › its quick check, question ${k + 1} of ${l.questions}${st === 'q' ? '' : ', answered ' + st}`, 'out', 'Learn', at, [['lessonq', k, st]]);
    }
  }
  if (l.questions) row(`lesson-${l.id}-done-out`, `${l.id} › its quick check, every question answered (its score)`, 'out', 'Learn', at, [['lessondone']]);
}
row('lesson-menu-out', 'A lesson done › its ⋯ menu', 'out', 'Learn', '/learn/lesson/howsound', [['js', `localStorage.setItem('rp.results', JSON.stringify([{ id: 'shot-lesson', kind: 'practice', label: 'How sound works', app_ex_id: 'lesson-howsound', score: 3, out_of: 3, pct: 100, by: null, created_at: new Date().toISOString() }]))`], ['go', '/learn/lesson/howsound'], ['wait', `!!document.querySelector('#lesson-more')`, 4000], ['tap', '#lesson-more'], ['sleep', 300]]);

/* ---------------- songs: menus, Speak it, Send, Play all ---------------- */
row('library-song-menu-out', 'Library › a song\'s ⋯ menu', 'out', 'LibraryHome', '/library', [['go', '/library'], ['wait', `!!document.querySelector('.lib-more')`, 6000], ['tap', '.lib-more'], ['sleep', 400]]);
row('library-playlist-menu-out', 'Library › Playlists › a playlist\'s ⋯ menu', 'out', 'LibraryHome', '/library', [['go', '/library'], ['tap', '#library-switch button:nth-child(3)'], ['wait', `!!document.querySelector('.lib-more')`, 6000], ['tap', '.lib-more'], ['sleep', 400]]);
row('library-add-playlist-out', 'Library › Playlists › + (a new playlist)', 'out', 'LibraryHome', '/library', [['go', '/library'], ['tap', '#library-switch button:nth-child(3)'], ['sleep', 300], ['tap', '#library-add'], ['sleep', 400]]);
row('free-take-out', 'Free sing › Start › Stop (your take)', 'out', 'FreeSing', '/sing/free', [['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ['wait', `!!document.querySelector('#free-take')`, 8000]]);
row('free-keep-out', 'Free sing › your take › Keep (name it)', 'out', 'FreeSing', '/sing/free', [['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ['wait', `!!document.querySelector('#free-keep')`, 8000], ['tap', '#free-keep'], ['sleep', 400]]);
row('free-sound-out', 'Free sing › Sound', 'out', 'FreeSing', '/sing/free', [['go', '/sing/free'], ready('#free-open-sound'), ['tap', '#free-open-sound'], ['sleep', 400]]);
row('free-singing-out', 'Free sing › Start (singing)', 'out', 'FreeSing', '/sing/free', [['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 3000]]);
row('takes-list-out', 'Library › Your takes (with a take)', 'out', 'LibraryHome', '/library/takes', [['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ['wait', `!!document.querySelector('#free-keep')`, 8000], ['tap', '#free-keep'], ['tap', '#free-save'], ['sleep', 800], ['go', '/library/takes'], ['sleep', 1000]]);
row('take-menu-out', 'Library › Your takes › a take\'s ⋯ menu', 'out', 'Library', '/library/takes/free', [['go', '/library/takes/free'], ['wait', `!!document.querySelector('.take-more')`, 6000], ['tap', '.take-more'], ['sleep', 400]]);
row('song-playing-out', 'A song › Play', 'out', 'SongScreen', '/sing/learn/song/' + SONG, [['go', '/sing/learn/song/' + SONG], ['wait', `!!document.querySelector('#song-play')`, 8000], ['tap', '#song-play'], ['sleep', 2500]]);
row('send-not-sent-in', 'Library › a take › Send, with no signal (Not sent)', 'in', 'SendTake', '/sing/learn/song/' + SONG + '/send', [['go', '/sing/learn/song/' + SONG + '/send'], ['sleep', 1500], ['fail', '*supabase.co*'], ['js', `document.querySelector('#send-go, [id^="send-"] .btn:not(.btn-quiet)')?.click()`], ['sleep', 2500]]);
row('picture-menu-in', 'Your picture › Profile › your picture (change it)', 'in', 'ProfilePage', '/profile', [['go', '/profile'], ['wait', `!!document.querySelector('#picture-open')`, 6000], ['tap', '#picture-open'], ['sleep', 400]]);

/* ---------------- empty, loading, Not sent and error states ---------------- */
row('library-empty-out', 'Library with no songs', 'out', 'LibraryHome', '/library', [['nosongs'], ['go', '/library'], ['sleep', 1200]]);
row('songs-empty-out', 'Sing › Learn a song with no songs', 'out', 'SongList', '/sing/learn', [['nosongs'], ['go', '/sing/learn'], ['sleep', 1200]]);
row('takes-empty-out', 'Library › Your takes, none yet', 'out', 'LibraryHome', '/library/takes', [['nosongs'], ['go', '/library/takes'], ['sleep', 1200]]);
row('parts-empty-out', 'Sing › Practice a part with no songs', 'out', 'SongParts', '/sing/part', [['nosongs'], ['go', '/sing/part'], ['sleep', 1200]]);
row('perform-empty-out', 'Prepare for a performance with no songs', 'out', 'Performance', '/home/perform', [['nosongs'], ['go', '/home/perform'], ['sleep', 1200]]);
row('perform-date-out', 'Prepare for a performance › a date and a song picked', 'out', 'Performance', '/home/perform',
  [['go', '/home/perform'], ['sleep', 800], ['js', `(() => { const el = document.querySelector('#perform-date'); const d = new Date(Date.now() + 10 * 864e5); const v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`],
    ['tap', '#perform-add'], ['sleep', 300], ['tap', '#perform-pick [data-pick]'], ['sleep', 400]]);
row('perform-home-out', 'A performance ahead › Home (its countdown)', 'out', 'HomePage', '/home',
  [['js', `localStorage.setItem('rp.perform.out', JSON.stringify({ date: (() => { const d = new Date(Date.now() + 5 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(), songs: ['${SONG}'], built: ${DAY} }))`], ['go', '/home'], ['sleep', 1200]]);
row('progress-empty-out', 'Profile › Progress, nothing sung yet', 'out', 'Months', '/profile/progress', [['go', '/profile/progress'], ['sleep', 1000]]);
row('loading-in', 'Your coaches while they load (signed in)', 'in', 'Coaches', '/profile/coaches', [['go', '/profile/coaches'], ['sleep', 60]]);
row('signin-wrong-out', 'Account › Sign in with the wrong password', 'out', 'Account', '/profile/account', [['go', '/profile/account'], ready('#email'), ['tap', '#email'], ['type', 'nobody@example.com'], ['tap', '#password'], ['type', 'not-the-password'], ['tap', '#sign-in'], ['sleep', 3000]]);
row('signup-problem-out', 'Account › Make an account with a box left empty', 'out', 'Account', '/profile/account/new', [['go', '/profile/account/new'], ['sleep', 600], ['js', `document.querySelector('form button[type="submit"], #make-account')?.click()`], ['sleep', 600]]);
row('canta-out', 'Ask Canta (signed out)', 'out', 'Assistant', '/home', [['go', '/home'], ready('#assistant-open'), ['tap', '#assistant-open'], ['sleep', 400]]);
row('canta-in', 'Ask Canta (signed in)', 'in', 'Assistant', '/home', [['go', '/home'], ready('#assistant-open'), ['tap', '#assistant-open'], ['sleep', 400]]);
row('canta-off-in', 'Ask Canta with no signal (its error)', 'in', 'Assistant', '/home', [['go', '/home'], ready('#assistant-open'), ['tap', '#assistant-open'], ['fail', '*functions/v1/ai*'], ['tap', '#assistant-text'], ['type', 'How do I warm up?'], ['tap', '#assistant-send'], ['sleep', 2500]]);

/* ---------------- locks and plan previews (signed in) ---------------- */
for (const p of ['free', 'planA', 'planC']) {
  row('home-' + p + '-in', `Home, previewing ${p}`, 'in', 'HomePage', '/home', [['plan', p], ['go', '/home'], ['sleep', 1500]]);
  row('sing-' + p + '-in', `Sing, previewing ${p}`, 'in', 'SingPage', '/sing', [['plan', p], ['go', '/sing'], ['sleep', 1000]]);
  row('perform-' + p + '-in', `Prepare for a performance, previewing ${p}`, 'in', 'Performance', '/home/perform', [['plan', p], ['go', '/home/perform'], ['sleep', 1000]]);
  row('billing-' + p + '-in', `Plan, previewing ${p}`, 'in', 'Billing', '/profile/billing', [['plan', p], ['go', '/profile/billing'], ['sleep', 1200]]);
  row('parts-' + p + '-in', `Practice a part, previewing ${p}`, 'in', 'SongParts', '/sing/part', [['plan', p], ['go', '/sing/part'], ['sleep', 1200]]);
}
/* Build 19, Part 1, item 4: Practice a part's locked screen, with locks on (the free plan has no Practice a part) */
row('part-locked-in', "A song's Practice a part, locked (previewing free, locks on)", 'in', 'SongParts', '/sing/part/' + SONG, [['plan', 'free'], ['go', '/sing/part/' + SONG], ['wait', `!!document.querySelector('#parts-locked')`, 60000]]);
row('home-coach-card-in', 'Home with a coach who assigned work (the coach card; the assignment is a sample, given to the picture only)', 'in', 'HomePage', '/home', [['plan', 'planC'], ['coachwork', COACH], ['go', '/home'], ['wait', `!!document.querySelector('.coach-card')`, 8000]]);
row('week-ready-in', 'Home with a week ready (its wrap-up card)', 'in', 'HomePage', '/home', [['js', `localStorage.removeItem('rp.week.seen')`], ['go', '/home'], ['sleep', 2000]]);

/* held: the Learn a song player itself, which Robert's rule keeps as it is (Build 17: "change nothing else in it"); its
   main button starting below the first screen is reported as HELD, waiting on Robert, not fixed here */
for (const r of rows) if (r.screen === 'SongScreen') r.held = "the Learn a song player: change nothing in it (Robert, Build 17)";
export const ROWS = rows;
/** the addresses the app knows (shell/router: its list and its patterns), for the coverage check */
export function appAddresses() {
  const r = src('src/shell/router.ts');
  const list = r.slice(r.indexOf('export const ROUTES = ['), r.indexOf('] as const', r.indexOf('export const ROUTES = [')));
  const fixed = [...list.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]).filter((a) => a !== '/');
  const tabs = [...(/export const TABS = \[([^\]]+)\]/.exec(r)?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map((m) => '/' + m[1]);
  const patterns = [...r.matchAll(/export const ([A-Z_]+) = (\/\^.*\$\/);/g)].map((m) => ({ name: m[1], re: new RegExp(m[2].slice(1, -1)) }));
  return { fixed: [...new Set([...tabs, ...fixed])], patterns };
}
/** the screen files (src/screens/*.tsx), and the shared pieces a person sees as a screen of their own */
export function appScreens() {
  const dir = WEB + 'src/screens/';
  return [...readFileSync(WEB + 'src/shell/App.tsx', 'utf8').matchAll(/from '\.\.\/screens\/([A-Za-z]+)'/g)].map((m) => m[1])
    .concat(['Tour', 'Assistant']).filter((v, i, a) => a.indexOf(v) === i).filter((f) => f === 'Tour' || f === 'Assistant' || readFileSync(dir + f + '.tsx', 'utf8').length > 0);
}

/* node tests/screen-list.mjs > docs/screen-list.md: the list as a page */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = ['# Every screen and state (Build 18, Part 3)', '',
    'Written from `web/tests/screen-list.mjs` (`node tests/screen-list.mjs > docs/screen-list.md`); do not edit by hand.',
    'Each row is a screen or a state a person can see. Its picture, at 390 by 844, is in `web/docs/screens/all/`, named in the last column.',
    '"out" is signed out (a singer set up on this phone); "in" is signed in as the test singer, previewing Plan B with the locks shown unless the row names another plan.', '',
    `${ROWS.length} rows.`, '', '| id | how to reach it (taps from Home) | signed | screen | picture |', '|---|---|---|---|---|',
    ...ROWS.map((x) => `| ${x.id} | ${x.how.replace(/\|/g, '/')} | ${x.who} | ${x.screen} | ${x.file} |`), ''];
  void COPY;
  process.stdout.write(out.join('\n'));
}
