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
   ['plan', 'planC'] (the plan previewed), ['new'] (a brand-new person: no range, no set-up), ['hold', selector] (a long
   press), ['fake', url pattern, { answer, pass }] (that server answered here for the picture only: a matching answer is
   given, reads and the pass list go through, anything that would write gets no answer).
   Build 19, Part 3: a row may also have after (steps run once it is pictured and checked, while its cut-off or answers
   still hold: whatever it left waiting to be sent is taken off the phone, so nothing reaches the account), and
   locks: 'off' (signed in on a build with the locks off, as everyone sees the live app today). */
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
/* Build 21, Part 5, item 4: was "start-note-out", "Next with nothing picked (its note)". The set-up's note is only ever
   "Not saved" (signed in, the experience not written: start-note-in); goals are optional, so Next goes on */
row('start-goals-none-out', 'Set-up › goals, Next with nothing picked (goals are optional: on to experience)', 'out', 'Start', '/home/start', [['js', START], ['go', '/home/start'], ready('#start-goals'), ['tap', '#start-next'], ready('#start-experience', 4000)]);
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
/* Your exercises (Build 19, Part 5): only an account the server returns some for sees them; the server's answer is
   given here for the picture (no account has any yet but Robert's, once his are added) */
const MINE_ROW = { id: '00000000-0000-4000-8000-0000000000a1', title: 'Me me ma-ma mo run', kind: 'exercise', source_label: 'From a video Robert added', source_link: null,
  arrangements: [{ id: 'video-4', pattern: { steps: [0, 0, 7, 5, 3, 5, 3, 0, 2, 3, 5, 7, 5, 3, 0] }, sound: { syls: ['me', 'me', 'ma', 'ma', 'mo'], by: 'note' },
    key: { from: 'fixed', above: 0, note: 55 }, climb: { step: 1, below: 0, up: 4, back: true }, rhythm: { beats: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2], lead: 1, gap: 1 }, tempo: 146 }] };
const MINE_WARM = { ...MINE_ROW, id: '00000000-0000-4000-8000-0000000000a2', title: 'Lip trill run', kind: 'warmup' };
const mineAnswer = ['fake', '*rest/v1/*', { answer: [['my_exercises\\?select', [MINE_ROW, MINE_WARM], 'GET']] }];
const MINE_EX = '/train/ex/mine-' + MINE_ROW.id;
row('train-mine-in', 'Train › Your exercises (only an account that has some)', 'in', 'TrainPage', '/train', [mineAnswer, ['go', '/train'], ready('#train-switch-mine'), ['tap', '#train-switch-mine'], ready('#mine-list')]);
row('ex-mine-in', 'Train › Your exercises › one of them', 'in', 'ExerciseScreen', MINE_EX, [mineAnswer, ['go', MINE_EX], ready('#ex-start')]);
row('ex-mine-offline-in', 'Train › Your exercises › one of them, opened with no signal', 'in', 'ExerciseScreen', MINE_EX, [['fail', '*rest/v1/my_exercises*'], ['go', MINE_EX], ready('#mine-offline')]);
/* changing one of Your exercises (Build 20, Part 1.3): the server's answers given for the picture, as above */
const MINE_EDIT = { ...MINE_ROW, updated_at: '2026-12-18T03:29:00.000+00:00' };
const ONE = 'my_exercises\\?select=id%2Ctitle%2Ckind%2Carrangements%2Csource_label%2Csource_link%2Cupdated_at';
const editAt = '/train/mine/' + MINE_ROW.id + '/edit';
const editAnswer = (more = []) => ['fake', '*rest/v1/*', { answer: [[ONE, [MINE_EDIT], 'GET'], ...more, ['my_exercises\\?select', [MINE_ROW, MINE_WARM], 'GET']] }];
const openEdit = (more) => [editAnswer(more), ['go', editAt], ready('#mine-save')];
const saved = ['my_exercises\\?id=eq', [{ id: MINE_ROW.id }], 'PATCH'];
row('mine-edit-in', 'Train › Your exercises › one › Edit', 'in', 'MineEdit', editAt, openEdit());
row('mine-edit-note-in', 'Edit › a note tapped and moved up', 'in', 'MineEdit', editAt, [...openEdit(), ['tap', '#mine-note-2'], ['tap', '#mine-note-up'], ['sleep', 300]]);
row('mine-edit-lower-in', 'Edit › further down: the start note, the climb, the rhythm and the speed', 'in', 'MineEdit', editAt,
  [...openEdit(), ['js', `document.querySelector('#mine-tempo').scrollIntoView({ block: 'end' })`], ['sleep', 400]]);
row('mine-edit-range-in', 'Edit › Start note › From your range', 'in', 'MineEdit', editAt, [...openEdit(), ['tap', '#mine-key-range'], ['js', `document.querySelector('#mine-key').scrollIntoView({ block: 'center' })`], ['sleep', 400]]);
row('mine-edit-hear-in', 'Edit › Hear it (playing)', 'in', 'MineEdit', editAt, [...openEdit(), ['tap', '#mine-hear'], ['sleep', 1200]]);
row('mine-edit-needname-in', 'Edit › Save with no name (Give it a name.)', 'in', 'MineEdit', editAt,
  [...openEdit(), ['js', `(() => { const el = document.querySelector('#mine-name'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true })); })()`], ['tap', '#mine-save'], ready('#mine-edit-said', 4000)]);
row('mine-edit-saved-in', 'Edit › a change › Save (Saved.)', 'in', 'MineEdit', editAt, [...openEdit([saved]), ['tap', '#mine-faster'], ['tap', '#mine-save'], ready('#mine-edit-said', 8000)]);
row('mine-edit-nosignal-in', 'Edit › Save with no signal (Not saved. No signal. Try again.)', 'in', 'MineEdit', editAt, [...openEdit(), ['tap', '#mine-faster'], ['tap', '#mine-save'], ready('#mine-edit-said', 15000)]);
row('mine-edit-changed-in', 'Edit › Save after another phone saved (Changed on another phone, Show the newer one)', 'in', 'MineEdit', editAt,
  [['js', `localStorage.removeItem('rp.mine.edit.${MINE_ROW.id}')`], ...openEdit([['my_exercises\\?id=eq', [], 'PATCH']]), ['tap', '#mine-faster'], ['tap', '#mine-save'], ready('#mine-edit-said', 8000)]);
row('mine-edit-restored-in', 'Edit › opened again after leaving partway (Your unsaved changes are back)', 'in', 'MineEdit', editAt,
  [...openEdit(), ['tap', '#mine-faster'], ['go', '/train'], ['go', editAt], ready('#mine-edit-restored')]);
row('mine-edit-offline-in', 'Edit › opened with no signal (Try again)', 'in', 'MineEdit', editAt, [['fail', '*rest/v1/my_exercises*'], ['go', editAt], ready('#mine-edit-retry', 15000)]);
row('mine-edit-none-in', "Edit › someone else's, or deleted (This exercise isn't here.)", 'in', 'MineEdit', editAt,
  [['fake', '*rest/v1/*', { answer: [[ONE, [], 'GET']] }], ['go', editAt], ready('#mine-edit-none')]);
row('mine-list-in', 'Train › Your exercises › Edit the list (the server not keeping the order yet)', 'in', 'MineList', '/train/mine/list',
  [mineAnswer, ['go', '/train/mine/list'], ready('[data-mine-row]'), ['sleep', 500]]);
row('mine-list-order-in', 'Edit the list, once the server keeps the order (Move up, Move down)', 'in', 'MineList', '/train/mine/list',
  [['fake', '*rest/v1/*', { answer: [['my_exercises\\?select', [{ ...MINE_ROW, position: 0 }, { ...MINE_WARM, position: 1 }], 'GET']] }], ['go', '/train/mine/list'], ready('[id^=mine-down-]')]);
row('mine-list-deleted-in', 'Edit › Delete exercise (the list, with Undo)', 'in', 'MineList', '/train/mine/list',
  [...openEdit([saved]), ['tap', '#mine-delete'], ready('#mine-removed', 8000)]);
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
/* Library remembers the side you last looked at, for that visit; with no songs, a first visit opens on Songs (Build 21: the row
   used to inherit the Takes side from the row before it) */
row('library-empty-out', 'Library with no songs (a first visit: the Songs side)', 'out', 'LibraryHome', '/library', [['nosongs'], ['js', `sessionStorage.removeItem('rp.library.side')`], ['go', '/library'], ['sleep', 1200]]);
row('songs-empty-out', 'Sing › Learn a song with no songs', 'out', 'SongList', '/sing/learn', [['nosongs'], ['go', '/sing/learn'], ['sleep', 1200]]);
row('takes-empty-out', 'Library › Your takes, none yet', 'out', 'LibraryHome', '/library/takes', [['nosongs'], ['go', '/library/takes'], ['sleep', 1200]]);
row('parts-empty-out', 'Sing › Practice a part with no songs', 'out', 'SongParts', '/sing/part', [['nosongs'], ['go', '/sing/part'], ['sleep', 1200]]);
row('perform-empty-out', 'Prepare for a performance with no songs', 'out', 'Performance', '/home/perform', [['nosongs'], ['go', '/home/perform'], ['sleep', 1200]]);
row('perform-date-out', 'Prepare for a performance › a date and a song picked', 'out', 'Performance', '/home/perform',
  [['go', '/home/perform'], ['sleep', 800], ['js', `(() => { const el = document.querySelector('#perform-date'); const d = new Date(Date.now() + 10 * 864e5); const v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`],
    ['tap', '#perform-add'], ['sleep', 300], ['tap', '#perform-pick [data-pick]'], ['sleep', 400]]);
row('perform-home-out', 'A performance ahead › Home (its countdown)', 'out', 'HomePage', '/home',
  [['js', `localStorage.setItem('rp.perf.out', JSON.stringify({ date: (() => { const d = new Date(Date.now() + 5 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(), songs: ['${SONG}'], built: ${DAY} }))`], ['go', '/home'], ['sleep', 1200]]);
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

/* ---------------- Build 19, Part 3: every Undo bar, confirm and menu, Not sent and no signal, plan and locks off ---------------- */
const UID = '662f56dd-298e-4003-8a14-bd14cb9e4e53';
const IDB = `new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; })`;
/* a take kept on this phone (a Free sing take, or a song's), put straight into its store; signed in, it is the test
   singer's, never sent: the rows that have one cut the server off or answer it here first */
const seedTake = (id, o = {}) => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
  t.objectStore('takes').put({ id: '${id}', songId: '${o.song ?? 'free'}', songTitle: '${o.title ?? 'Picture take'}', created: Date.now() - 3600e3, audio: new Blob([new Uint8Array(2048)], { type: 'audio/wav' }),
    seconds: 4, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: []${o.song ? '' : ', free: true'}${o.owner ? `, owner: '${o.owner}'` : ''} });
  t.oncomplete = ok; }); db.close(); })()`];
const dropTake = (id) => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); t.objectStore('takes').delete('${id}'); t.oncomplete = ok; }); db.close(); })()`];
/* a Speak it pair (the line spoken, then sung) on this phone, signed out */
const seedPair = ['js', `(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-speak', 2);
  q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('pairs2')) q.result.createObjectStore('pairs2', { keyPath: 'key' }); }; q.onsuccess = () => ok(q.result); q.onerror = no; });
  const said = (s) => ({ rate: 8000, samples: new Int16Array(8000 * s), seconds: s, made: Date.now() - 3600e3 });
  await new Promise((ok) => { const t = db.transaction('pairs2', 'readwrite'); t.objectStore('pairs2').put({ key: '|${SONG}', songId: '${SONG}', start: 0, end: 6, spoken: said(3), sung: said(4) }); t.oncomplete = ok; }); db.close(); })()`];
/* the server answered here for the picture only (tests/screen-all.mjs 'fake'): nothing that writes gets through */
const NOW = new Date().toISOString();
const talk = ['fake', '*rest/v1/messages*', { answer: [['messages\\?select=id', [
  { id: 'shot-m1', from_id: COACH, to_id: UID, body: 'Lovely work this week. Try the lip trills again.', created_at: NOW, read_at: NOW, edited_at: null },
  { id: 'shot-m2', from_id: UID, to_id: COACH, body: 'Thank you! I will.', created_at: NOW, read_at: null, edited_at: null }], 'GET']] }];
const coachPage = [talk, ['go', '/profile/coach/' + COACH], ready('.talk-msg[data-mine="1"]', 12000)];
const asked = ['fake', '*rest/v1/*', { answer: [['help_requests\\?select', [{ id: 'shot-q', question: 'How do I warm up before a show?', status: 'open', reply: null, created_at: NOW }], 'GET']] }];
const madePlan = { id: 'ai-shot', name: 'Higher notes, gently', line: 'Reach a little higher without pushing.', draft: true, days: 15,
  goals: [{ id: 'top', line: 'By the end, you can sing a higher top note in Find your range.', test: { ex: 'rangecheck', level: 1, by: 'top' } },
    { id: 'notes', line: 'By the end, you can hit more notes in Match the note, at the same level.', test: { ex: 'match', level: 1, by: 'pct' } },
    { id: 'hold', line: 'By the end, you can hold a note steadier in Hold the note.', test: { ex: 'holdnote', level: 1, by: 'pct' } }], blocks: [], lessons: [] };
const plans = ['fake', '*rest/v1/ai_plans*', { answer: [['ai_plans\\?select', [{ id: 'shot', plan: { program: madePlan, coach: '' }, research: [], version: 1 }], 'GET']] }];
const group = (payer) => ['fake', '*rest/v1/rpc/*', { pass: ['rpc/my_plan', 'rpc/billing_overview'], answer: [['rpc/my_shares', []],
  ['rpc/my_group', { id: 'shot-g', kind: payer ? 'family' : 'duo', payer, size: payer ? 4 : 2, members: [{ id: UID, name: 'Test Singer', me: true, payer }, { id: 'shot-p', name: 'Sam', me: false, payer: !payer }] }]] }];
/* a split under way: a song with no parts yet, its job on the separator answered here (still splitting), never sent */
const splitting = [['fake', '*modal.run*', { answer: [['/jobs/shot-job$', { stage: 'separating', progress: 0.35, ready_s: 70, seconds: 200, first30_ready: false, ready: [] }, 'GET'], ['/jobs/shot-job$', {}, 'DELETE']] }],
  ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
    t.objectStore('songs').put({ id: 'shot-split', title: 'Song being split', created: Date.now(), fileName: 'split.mp3', file: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), seconds: 200,
      state: 'splitting', job: { id: 'shot-job', at: Date.now() }, owner: '${UID}' }); t.oncomplete = ok; }); db.close(); })()`],
  ['go', '/sing/learn/song/shot-split'], ['wait', `!!document.querySelector('#line-finish, #line-split, #line-stop')`, 10000],
  ['js', `void (document.querySelector('#line-stop') || document.querySelector('#line-finish, #line-split')?.click())`], ready('#line-stop', 10000), ['sleep', 1200]];
const dropSplit = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').delete('shot-split'); t.oncomplete = ok; }); db.close(); })()`];
const pic = ['js', `(async () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#a78bfa'; g.fillRect(0, 0, 64, 64);
  const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); const i = document.querySelector('#picture-choose-file'); const dt = new DataTransfer(); dt.items.add(new File([b], 'me.png', { type: 'image/png' }));
  i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`];
const plus = (r, o) => Object.assign(rows[rows.length - 1], o);

/* Undo bars: a song removed, a take deleted, a playlist deleted, a part removed */
both('library-song-removed', "Library › a song's ⋯ › Remove (Undo)", 'LibraryHome', '/library', [['go', '/library'], ['tap', '#library-switch-songs'], ready('.lib-more', 6000), ['tap', '.lib-more'], ['tap', '.song-remove'], ready('#song-undo', 4000)]);
both('songs-song-removed', 'Sing › Learn a song › Options › Delete a song › the song (Undo)', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-options', 6000), ['tap', '#songs-options'], ['tap', '#songs-sheet [data-act="delete"]'], ['tap', `#songs-sheet [data-pick="${SONG}"]`], ready('#song-undo', 4000)]);
both('songs-options', 'Sing › Learn a song › Options (the sheet)', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-options', 6000), ['tap', '#songs-options'], ready('#songs-sheet', 3000)]);
both('songs-options-pick', 'Sing › Learn a song › Options › Rename a song (pick the song)', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-options', 6000), ['tap', '#songs-options'], ['tap', '#songs-sheet [data-act="rename"]'], ready('#songs-sheet [data-pick]', 3000)]);
both('songs-options-rename', 'Sing › Learn a song › Options › Rename a song › the song', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-options', 6000), ['tap', '#songs-options'], ['tap', '#songs-sheet [data-act="rename"]'], ['tap', `#songs-sheet [data-pick="${SONG}"]`], ready(`#rename-${SONG}`, 3000)]);
both('songs-options-reorder', 'Sing › Learn a song › Options › Reorder the list', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-options', 6000), ['tap', '#songs-options'], ['tap', '#songs-sheet [data-act="reorder"]'], ready('#songs-reorder', 3000)]);
both('library-playlist-deleted', "Library › Playlists › a playlist's ⋯ › Delete playlist (Undo)", 'LibraryHome', '/library', [['go', '/library'], ['tap', '#library-switch button:nth-child(3)'], ready('.lib-more', 6000), ['tap', '.lib-more'], ['tap', '.playlist-delete'], ready('#playlist-undo', 4000)]);
both('part-removed', 'Practice a part › a song › Edit parts › a part › Remove (Undo)', 'SongParts', '/sing/part/' + SONG + '/edit', [['go', '/sing/part/' + SONG + '/edit'], ready('#parts-strip .part-box', 240000), ['tap', '#parts-strip .part-box'], ready('#part-remove', 4000), ['tap', '#part-remove'], ready('#part-undo', 4000)]);
row('take-delete-sure-out', "Library › Your takes › Free sing › a take's ⋯ › Delete (asks first)", 'out', 'Library', '/library/takes/free', [seedTake('shot-t1'), ['go', '/library/takes/free'], ready('.take-more', 6000), ['tap', '.take-more'], ['tap', '.take-delete'], ready('.take-delete-yes', 4000)]);
row('take-deleted-out', 'Library › Your takes › a take › Delete › Delete (Undo)', 'out', 'Library', '/library/takes/free', [seedTake('shot-t1'), ['go', '/library/takes/free'], ready('.take-more', 6000), ['tap', '.take-more'], ['tap', '.take-delete'], ['tap', '.take-delete-yes'], ready('#library-undo', 4000)]);
row('free-take-deleted-out', "Free sing › Your takes › a take's ⋯ › Delete (Undo)", 'out', 'FreeSing', '/sing/free', [seedTake('shot-t1'), ['go', '/sing/free'], ready('#free-open-takes', 6000), ['tap', '#free-open-takes'], ready('#your-takes .take-more', 6000), ['tap', '#your-takes .take-more'], ['tap', '#your-takes .take-delete'], ready('#undo-delete', 4000)]);
row('free-thrown-out', 'Free sing › your take › Throw away (Undo)', 'out', 'FreeSing', '/sing/free', [['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ready('#free-throw', 8000), ['tap', '#free-throw'], ready('#free-undo', 4000)]);
row('song-take-removed-out', 'A song › Play (sung) › Stop › Try again (the take thrown away, Undo)', 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [['voice'], ['go', '/sing/learn/song/' + SONG], ['wait', `!!document.querySelector('#song-play:not([disabled])')`, 8000], ['tap', '#song-play'], ['sleep', 10000], ['tap', '#song-play'], ready('#take-again', 8000), ['tap', '#take-again'], ready('#undo-remove', 4000)]);

/* confirms and menus */
row('takes-hidden-out', 'Library › Your takes › Hidden (1) › opened (Show)', 'out', 'LibraryHome', '/library/takes', [seedTake('shot-t1'), ['js', `localStorage.setItem('rp.takes.hidden.out', JSON.stringify(['shot-t1']))`], ['go', '/library/takes'], ready('#takes-hidden', 6000), ['tap', '#takes-hidden'], ready('.take-show', 4000)]);
row('speak-delete-sure-out', "Library › Your takes › Speak it › a pair's ⋯ › Delete (Delete both recordings?)", 'out', 'Library', '/library/takes/speak', [seedPair, ['go', '/library/takes/speak'], ready('.take-more', 6000), ['tap', '.take-more'], ['tap', '.take-delete'], ready('.take-delete-yes', 4000)]);
row('speak-deleted-out', 'Library › Your takes › Speak it › a pair › Delete › Delete (Deleted.)', 'out', 'Library', '/library/takes/speak', [seedPair, ['go', '/library/takes/speak'], ready('.take-more', 6000), ['tap', '.take-more'], ['tap', '.take-delete'], ['tap', '.take-delete-yes'], ['sleep', 600]]);
row('plan-delete-sure-in', 'Profile › Programs › a plan Canta built › Delete (Delete this plan?)', 'in', 'Programs', '/profile/programs', [plans, ['go', '/profile/programs'], ready('#made-delete', 10000), ['tap', '#made-delete'], ready('#made-delete-sure', 4000)],);
plus(0, { after: [['js', `for (const k of Object.keys(localStorage)) if (k.startsWith('rp.aiplans')) localStorage.removeItem(k)`]] });
row('talk-menu-in', 'Your coaches › your coach › hold your own message (Edit, Delete)', 'in', 'Coaches', '/profile/coach/' + COACH, [...coachPage, ['hold', '.talk-msg[data-mine="1"] .talk-body'], ready('.talk-menu', 4000)]);
row('talk-editing-in', 'Your coach › hold your message › Edit (the words back in the box, Save)', 'in', 'Coaches', '/profile/coach/' + COACH, [...coachPage, ['hold', '.talk-msg[data-mine="1"] .talk-body'], ready('.talk-edit', 4000), ['tap', '.talk-edit'], ready('#talk-save', 4000)]);
row('talk-delete-sure-in', 'Your coach › hold your message › Delete (Delete this message?)', 'in', 'Coaches', '/profile/coach/' + COACH, [...coachPage, ['hold', '.talk-msg[data-mine="1"] .talk-body'], ready('.talk-delete', 4000), ['tap', '.talk-delete'], ready('.talk-sure-yes', 4000)]);
row('talk-not-sent-in', 'Your coach › a message › Send, with no signal (Not sent)', 'in', 'Coaches', '/profile/coach/' + COACH, [...coachPage, ['fail', '*supabase.co*'], ['tap', '#talk-text'], ['type', 'See you on Tuesday.'], ['tap', '#talk-send'], ready('#talk-failed', 8000)]);
plus(0, { after: [['js', `localStorage.removeItem('rp.coach-draft.${UID}.${COACH}')`]] });
row('help-question-in', 'Profile › Help › your question, waiting (Withdraw)', 'in', 'Help', '/profile/help', [asked, ['go', '/profile/help'], ready('.help-withdraw', 10000), ['js', `document.querySelector('#help-mine').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
row('help-withdraw-failed-in', 'Profile › Help › your question › Withdraw, with no signal (Not sent. Try again.)', 'in', 'Help', '/profile/help', [asked, ['go', '/profile/help'], ready('.help-withdraw', 10000), ['tap', '.help-withdraw'], ready('#help-mine .problem', 8000)]);
row('help-withdrawn-in', 'Profile › Help › your question › Withdraw (withdrawn)', 'in', 'Help', '/profile/help',
  [['fake', '*rest/v1/*', { answer: [...asked[2].answer, ['rpc/withdraw_help', null, 'POST']] }], ['go', '/profile/help'], ready('.help-withdraw', 10000), ['tap', '.help-withdraw'], ready('.help-closed', 8000)]);
row('split-stop-in', 'A song being split (Stop)', 'in', 'SongScreen', '/sing/learn/song/shot-split', splitting);
plus(0, { after: [dropSplit, ['go', '/home']] });
row('split-stopped-in', 'A song being split › Stop (stopped)', 'in', 'SongScreen', '/sing/learn/song/shot-split', [...splitting, ['tap', '#line-stop'], ['sleep', 1200]]);
plus(0, { after: [dropSplit, ['go', '/home']] });
/* every state of the song player in the standard layout (Build 20, Part 2, item 4): not split yet, too long, failed, paused
   (splitting, stopped, ready and playing are the rows above) */
const songIn = (st) => [['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
    t.objectStore('songs').put({ id: 'shot-split', title: 'Song being split', created: Date.now(), fileName: 'split.mp3', file: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), seconds: 200,
      owner: '${UID}', ...${JSON.stringify(st)} }); t.oncomplete = ok; }); db.close(); })()`],
  ['fake', '*modal.run*', { answer: [] }], ['go', '/sing/learn/song/shot-split'], ready('#song-play'), ['sleep', 1200]];
row('song-notsplit-in', 'A song added, not split yet (Split this song)', 'in', 'SongScreen', '/sing/learn/song/shot-split', songIn({ state: 'new' }));
plus(0, { after: [dropSplit, ['go', '/home']] });
row('song-toolong-in', 'A song over 15 minutes (Over 15 minutes. Pick a shorter song.)', 'in', 'SongScreen', '/sing/learn/song/shot-split', songIn({ state: 'problem', problem: 'too-long', seconds: 960 }));
plus(0, { after: [dropSplit, ['go', '/home']] });
/* Build 22: a long song name (Robert's 10:16 workout file, cleaned) stops short of your picture */
row('song-long-name-in', 'A song with a long name (it ends in "…" before your picture)', 'in', 'SongScreen', '/sing/learn/song/shot-split', songIn({ state: 'new', seconds: 616, title: '10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles' }));
plus(0, { after: [dropSplit, ['go', '/home']] });
row('song-failed-in', "A song whose split failed (Try again)", 'in', 'SongScreen', '/sing/learn/song/shot-split', songIn({ state: 'problem', problem: 'failed' }));
plus(0, { after: [dropSplit, ['go', '/home']] });
row('song-paused-out', 'A song › Play › Pause (paused)', 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [['go', '/sing/learn/song/' + SONG], ['wait', `!!document.querySelector('#song-play:not([disabled])')`, 8000], ['tap', '#song-play'], ['wait', `document.querySelector('#song-play')?.textContent === 'Pause'`, 15000], ['sleep', 1500], ['tap', '#song-play'], ['sleep', 800]]);
row('group-leave-sure-in', 'Profile › Plan › your duo › Leave the group (asks first)', 'in', 'GroupPage', '/profile/group', [group(false), ['go', '/profile/group'], ready('#group-leave', 10000), ['tap', '#group-leave'], ready('#group-leave-sure', 4000)]);
row('group-end-sure-in', 'Profile › Plan › your family (you pay) › End the group (asks first)', 'in', 'GroupPage', '/profile/group', [group(true), ['go', '/profile/group'], ready('#group-leave', 10000), ['tap', '#group-leave'], ready('#group-leave-sure', 4000)]);
row('group-remove-sure-in', 'Profile › Plan › your family (you pay) › Remove someone (asks first)', 'in', 'GroupPage', '/profile/group', [group(true), ['go', '/profile/group'], ready('#remove-shot-p', 10000), ['tap', '#remove-shot-p'], ready('#remove-yes-shot-p', 4000)]);

/* Not sent, and no signal, for everything that sends */
row('send-offline-in', 'Library › a take › Send, with no signal (the coaches not reached)', 'in', 'SendTake', '/library/send/shot-send', [['fail', '*supabase.co*'], seedTake('shot-send', { owner: UID }), ['go', '/library/send/shot-send'], ready('main .line.problem', 20000)]);
plus(0, { after: [dropTake('shot-send'), ['go', '/home']] });
row('send-waiting-in', 'Library › a take › Send › a coach › Send, with no signal (Sending, waits for the signal)', 'in', 'Library', '/library/takes/free',
  [['fake', '*supabase.co*', { pass: ['rpc/my_plan'] }], seedTake('shot-send', { owner: UID }), ['go', '/library/send/shot-send'], ready('.coach-pick input', 10000), ['tap', '.coach-pick input'], ['tap', '#send-go'],
    ['wait', `location.hash === '#/library/takes'`, 8000], ['go', '/library/takes/free'], ready('.take-row[data-take="shot-send"]', 6000), ['sleep', 800]]);
plus(0, { after: [dropTake('shot-send'), ['go', '/home']] });
row('picture-failed-in', 'Profile › your picture › Choose a photo, with no signal (Not sent, Try again)', 'in', 'ProfilePage', '/profile', [['go', '/profile'], ready('#picture-open', 6000), ['tap', '#picture-open'], ['fail', '*supabase.co*'], pic, ready('#picture-failed', 8000)]);
row('help-person-offline-in', 'Profile › Help › a question › Ask a person, with no signal', 'in', 'Help', '/profile/help', [['go', '/profile/help'], ready('#help-question', 8000), ['fail', '*supabase.co*'], ['tap', '#help-question'], ['type', 'How do I warm up before a show?'],
  ['tap', '#help-send'], ready('.help-to-person', 10000), ['tap', '.help-to-person'], ['sleep', 1500]]);
row('week-rate-unsent-in', "Home › the week's wrap-up › rated › Save, with no signal (Not sent yet)", 'in', 'Weeks', '/home/week', [['go', '/home/week'], ready('#rate-save', 10000), ['fail', '*supabase.co*'], ['tap', '#rate-comfort [data-val="5"]'], ['tap', '#rate-confidence [data-val="5"]'],
  ['tap', '#rate-save'], ready('#rate-saved', 8000)]);
plus(0, { after: [['js', `localStorage.removeItem('rp.ratings.${UID}')`], ['go', '/home']] });
row('checkin-unsent-in', "Today's session finished › the check-in › Save, with no signal (kept on this phone)", 'in', 'CoachMe', '/home/session',
  [['fail', '*supabase.co*'], ['js', `localStorage.removeItem('rp.checkins.${UID}'); localStorage.setItem('rp.coach.now.${UID}', JSON.stringify({ mins: 10, feel: 'good', queue: ${JSON.stringify(Q)}, at: 4, over: true, takes: [{ ex: 'mum', difficulty: 1, pct: 80 }], day: ${DAY} }))`],
    ['go', '/home/session'], ready('#checkin', 10000), ['tap', '#checkin-felt [data-val="good"]'], ['tap', '#checkin-throat [data-val="fine"]'], ['tap', '#checkin-save'], ready('#checkin-saved [role="status"]', 20000)]);
plus(0, { after: [['js', `for (const k of Object.keys(localStorage)) if (/^rp\\.(checkins|coach\\.now|xp|singer|results|streak|program)/.test(k)) localStorage.removeItem(k)`], ['go', '/home']] });

/* plan previews that change a screen (free, Plan A and Plan C, beside Plan B's own rows): only where the screen looks
   different on that plan (measured, Build 19 Part 3: Your coaches and Speak it look the same on every plan; Train,
   Learn and Library's takes differ on free only; a song and a part differ on free and Plan A, where Practice a part is
   locked; the profile names the plan on every one) */
const PREVIEW = [['train', 'Train', ['free']], ['learn', 'Learn', ['free']], ['profile', 'Profile', ['free', 'planA', 'planC']],
  ['library-takes', 'Library › Your takes', ['free']], ['song', 'A song', ['free', 'planA']], ['part', 'Practice a part › a song › a part', ['free', 'planA']]];
for (const [k, name, plans] of PREVIEW) {
  const b = rows.find((r) => r.id === k + '-in');
  for (const p of plans) row(k + '-' + p + '-in', `${name}, previewing ${p}`, 'in', b.screen, b.route, [['plan', p], ...b.steps, ['sleep', 800]]);
}
/* signed in with the locks off: what everyone sees on the live app today */
const OFF = [['home', 'Home'], ['train', 'Train'], ['learn', 'Learn'], ['sing', 'Sing'], ['profile', 'Profile'], ['settings', 'Settings'], ['billing', 'Plan'], ['library', 'Library'],
  ['song', 'A song'], ['parts', 'Practice a part › a song'], ['part', 'Practice a part › a song › a part'], ['speak', 'A song › Speak it'], ['coaches', 'Your coaches'], ['coach', 'Your coach']];
for (const [k, name] of OFF) {
  const b = rows.find((r) => r.id === k + '-in');
  row(k + '-off-in', `${name}, signed in with the locks off (as the live app is today)`, 'in', b.screen, b.route, b.steps);
  plus(0, { locks: 'off' });
}

/* ---------------- Build 20, Part 2, item 5: every other state a person can see, each with its own row ----------------
   Found from the element ids each screen file names that no pictured row had shown. Each row here is put beside its
   screen's other rows when the list is made (below). Signed in, nothing is written to the account: the server is cut
   off or answered here first, and what a row leaves on the phone is taken off in its after. */
const added = [];
const addRow = (id, how, who, screen, route, steps, o = {}) => added.push({ id, how, who, screen, route, steps, file: id + '.jpg', ...o });
/* a box's value set as a person typing would set it */
const setVal = (sel, v) => ['js', `(() => { const el = document.querySelector(${JSON.stringify(sel)}); const p = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(p, 'value').set.call(el, ${JSON.stringify(v)}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`];
/* moving to another screen inside the app, without opening the app again (what a js step changed on the phone stays) */
const inApp = (to) => ['js', `location.hash = '#${to}'`];
const ago = (days) => `new Date(Date.now() - ${days} * 864e5).toISOString()`;
const checkAt = (v) => ['js', `localStorage.setItem('rp.check.now.out', ${JSON.stringify(JSON.stringify(v))})`];
const dropKeys = (re) => ['js', `for (const k of Object.keys(localStorage)) if (${re}.test(k)) localStorage.removeItem(k)`];
/* a take on this phone, any of its fields given */
const putTake = (id, more = '') => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
  t.objectStore('takes').put({ id: '${id}', songId: 'free', songTitle: 'Picture take', created: Date.now() - 3600e3, audio: new Blob([new Uint8Array(2048)], { type: 'audio/wav' }),
    seconds: 4, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], ${more} });
  t.oncomplete = ok; }); db.close(); })()`];
/* nine songs, or nine takes, so a list is long enough for its search box */
const MANY = Array.from({ length: 9 }, (_, i) => 'shot-m' + i);
const seedSongs = (more = '') => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
  ${JSON.stringify(MANY)}.forEach((id, i) => t.objectStore('songs').put({ id, title: 'Practice song ' + (i + 1), created: Date.now() - (i + 2) * 3600e3, fileName: id + '.mp3',
    file: new Blob([new Uint8Array(256)], { type: 'audio/mpeg' }), seconds: 180, state: 'new'${more} }));
  t.oncomplete = ok; }); db.close(); })()`];
const dropSongs = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); ${JSON.stringify(MANY)}.forEach((id) => t.objectStore('songs').delete(id)); t.oncomplete = ok; }); db.close(); })()`];
const TAKES9 = Array.from({ length: 9 }, (_, i) => 'shot-k' + i);
const seedTakes = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
  ${JSON.stringify(TAKES9)}.forEach((id, i) => t.objectStore('takes').put({ id, songId: 'free', songTitle: 'Picture take ' + (i + 1), created: Date.now() - (i + 1) * 3600e3,
    audio: new Blob([new Uint8Array(2048)], { type: 'audio/wav' }), seconds: 4, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true }));
  t.oncomplete = ok; }); db.close(); })()`];
const dropTakes = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); ${JSON.stringify(TAKES9)}.forEach((id) => t.objectStore('takes').delete(id)); t.oncomplete = ok; }); db.close(); })()`];
const dropSong = (id) => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').delete('${id}'); t.oncomplete = ok; }); db.close(); })()`];
/* a song on this phone, its fields given (a song not split yet, or one whose sung line is silence) */
const putSong = (id, title, more) => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
  t.objectStore('songs').put({ id: '${id}', title: '${title}', created: Date.now() - 7200e3, fileName: '${id}.mp3', file: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), seconds: 200, ${more} });
  t.oncomplete = ok; }); db.close(); })()`];
/* silence, as a WAV, made here: a song whose voice part has no singing in it */
const SILENCE = (secs) => `(() => { const rate = 8000, n = rate * ${secs}; const b = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true);
  b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true); return new Blob([b.buffer], { type: 'audio/wav' }); })()`;
const QUIET = 'shot-quiet';
const seedQuiet = ['js', `(async () => { const db = await ${IDB}; const v = ${SILENCE(20)}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
  t.objectStore('songs').put({ id: '${QUIET}', title: 'Quiet song', created: Date.now() - 7200e3, fileName: 'quiet.wav', file: v, seconds: 20, state: 'ready', voice: v, music: v, voice30: v, music30: v });
  t.oncomplete = ok; }); db.close(); })()`];
/* this phone's results (signed out): sung on given days, for the weeks and the weekly challenge */
const result = (ex, days, pct) => `{ id: 'shot-r-${ex}-${days}', kind: 'practice', label: '${ex}', app_ex_id: '${ex}', level: 1, score: ${pct}, out_of: 100, pct: ${pct}, by: null, online: false, created_at: ${ago(days)} }`;
const results = (list) => ['js', `localStorage.setItem('rp.results', JSON.stringify([${list.join(', ')}]))`];
/* the phone's storage failing (full, or blocked): one store's writes, or reads, refused until the row's after */
const noPut = (store) => ['js', `window.__rpPut = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a) { if (this.name === '${store}') throw new DOMException('No room', 'QuotaExceededError'); return window.__rpPut.apply(this, a); }`];
const putBack = ['js', `if (window.__rpPut) IDBObjectStore.prototype.put = window.__rpPut`];
const noRead = (store) => ['js', `window.__rpTx = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (s, ...a) { if ([].concat(s).includes('${store}')) throw new DOMException('Blocked', 'InvalidStateError'); return window.__rpTx.call(this, s, ...a); }`];
const readBack = ['js', `if (window.__rpTx) IDBDatabase.prototype.transaction = window.__rpTx`];
const noKeep = (prefix) => ['js', `window.__rpSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('${prefix}')) throw new DOMException('No room', 'QuotaExceededError'); return window.__rpSet.call(this, k, v); }`];
const keepBack = ['js', `if (window.__rpSet) Storage.prototype.setItem = window.__rpSet`];
/* signed in: reads go to the account, anything that would write gets no answer (the rows' rule since Build 19) */
const readOnly = (answer = [], pass = []) => ['fake', '*supabase.co*', { answer, pass }];

/* Account: a box left wrong, a save with no signal, a password too short */
addRow('account-bad-name-in', 'Account › your name cleared › Save (Type your name.)', 'in', 'Account', '/profile/account',
  [['go', '/profile/account'], ready('#edit-name'), setVal('#edit-name', ''), ['tap', '#save-names'], ready('#bad-edit-name', 4000)]);
addRow('account-bad-username-in', 'Account › a username with a space › Save (its problem)', 'in', 'Account', '/profile/account',
  [['go', '/profile/account'], ready('#edit-username'), setVal('#edit-username', 'a b'), ['tap', '#save-names'], ready('#bad-edit-username', 4000)]);
addRow('account-names-unsent-in', 'Account › Save your name with no signal (Not saved)', 'in', 'Account', '/profile/account',
  [['go', '/profile/account'], ready('#save-names'), ['sleep', 1500], ['fail', '*supabase.co*'], ['tap', '#save-names'], ready('#names-said', 10000)]);
addRow('account-pass-short-in', 'Account › a new password under 8 letters › Change password (its problem)', 'in', 'Account', '/profile/account',
  [['go', '/profile/account'], ready('#new-pass'), ['tap', '#new-pass'], ['type', 'short'], ['tap', '#save-pass'], ready('#pass-said', 4000)]);

/* Add a song: no room on the phone */
addRow('add-song-failed-in', 'Sing › Learn a song › Add a song › Save, with no room on the phone (not saved)', 'in', 'AddSong', '/sing/learn/add',
  [['go', '/sing/learn'], ['js', `(() => { const i = document.querySelector('input[type=file]'); const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(64)], 'My song.mp3', { type: 'audio/mpeg' })); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`],
    ['wait', `location.hash === '#/sing/learn/add'`, 5000], ready('#own-copy'), noPut('songs'), ['tap', '#own-copy'], ['tap', '#save-song'], ready('#add-failed', 6000)], { after: [putBack] });

/* Today's session's end, signed in: the check-in not filled in yet; Canta's note; a sore throat said; the free plan's weekly limit */
const sessionOver = ['js', `localStorage.removeItem('rp.checkins.${UID}'); localStorage.setItem('rp.coach.now.${UID}', JSON.stringify({ mins: 10, feel: 'good', queue: ${JSON.stringify(Q)}, at: 4, over: true, takes: [{ ex: 'mum', difficulty: 1, pct: 80 }], day: ${DAY} }))`];
const sessionTidy = [dropKeys(`/^rp\\.(checkins|coach\\.now|xp|singer|results|streak|program)/`)];
addRow('checkin-in', "Today's session finished › the check-in, nothing picked yet (How was today? Save, Not today)", 'in', 'CoachMe', '/home/session',
  [['fail', '*supabase.co*'], sessionOver, ['go', '/home/session'], ready('#checkin', 10000), ready('#checkin-skip', 4000), ['js', `document.querySelector('#checkin').scrollIntoView({ block: 'center' })`]], { after: sessionTidy });
addRow('session-note-in', "Today's session finished, signed in, with Canta's note (a sample answer, given to the picture only)", 'in', 'CoachMe', '/home/session',
  [readOnly([['functions/v1/ai', { answer: 'Keep your jaw loose on the high notes.' }, 'POST']]), sessionOver, ['go', '/home/session'], ready('#coach-note', 15000)], { after: sessionTidy });
addRow('checkin-sore-in', "Today's session finished › the check-in › a sore throat › Save (rest it)", 'in', 'CoachMe', '/home/session',
  [['fail', '*supabase.co*'], sessionOver, ['go', '/home/session'], ready('#checkin', 10000), ['tap', '#checkin-felt [data-val="good"]'], ['tap', '#checkin-throat [data-val="sore"]'], ['tap', '#checkin-save'], ready('#checkin-sore', 20000)],
  { after: sessionTidy });
addRow('coach-limit-in', "Today's session a second time this week, previewing free (the free plan's limit)", 'in', 'CoachMe', '/home/session',
  [['plan', 'free'], readOnly([], ['rpc/my_plan']), ['js', `localStorage.removeItem('rp.coach.now.${UID}'); localStorage.removeItem('rp.coach.week.${UID}')`], ['go', '/home/session'], ready('#coach-mins'), ['tap', '#coach-mins [data-mins="10"]'], ready('#coach-feel'),
    ['tap', '#coach-feel [data-feel]'], ['sleep', 800], ['js', `localStorage.removeItem('rp.coach.now.${UID}')`], ['go', '/home/session'], ready('#coach-limit', 8000)],
  { after: [dropKeys(`/^rp\\.coach\\.(now|week)/`)] });

/* the coach side (sample data): a student with nothing new, Build with Canta, the review step, a message sent */
addRow('cs-student-heard-in', 'Coach side › a student with no takes waiting (Assign is the main button)', 'in', 'CoachSide', CS + '/s/devon', [['go', CS + '/s/devon'], ready('#cs-assign-main')]);
addRow('cs-built-in', 'Coach side › a student › Assign › Build with Canta (picked for you)', 'in', 'CoachSide', CS + '/s/maya/assign', [['go', CS + '/s/maya/assign'], ready('#cs-build-canta'), ['tap', '#cs-build-canta'], ready('#cs-built', 4000)]);
addRow('cs-review-in', 'Coach side › Assign › picked › Review (days, a link, a note, Send)', 'in', 'CoachSide', CS + '/s/maya/assign',
  [['go', CS + '/s/maya/assign'], ready('#cs-build-canta'), ['tap', '#cs-build-canta'], ['tap', '#cs-review'], ready('#cs-send', 4000)]);
addRow('cs-message-sent-in', 'Coach side › a student › Message › Send (your message in the thread)', 'in', 'CoachSide', CS + '/s/maya/message',
  [['go', CS + '/s/maya/message'], ready('#cs-text'), ['tap', '#cs-text'], ['type', 'Lovely work this week.'], ['tap', '#cs-msg-send'], ready('#cs-just-sent', 4000)]);

/* Your coaches: a code mistyped; the coach's notes; a take sent; paused; a message deleted; Pause done, and Pause with no signal */
addRow('coach-add-bad-in', "Your coaches › Add a coach › a code too short › Connect (That isn't a code)", 'in', 'Coaches', '/profile/coaches/add',
  [['go', '/profile/coaches/add'], ready('#coach-code'), ['tap', '#coach-code'], ['type', 'AB1'], ['tap', '#coach-connect'], ready('#coach-said', 4000)]);
addRow('coach-notes-in', "Your coaches with a note from your coach (the note is a sample, given to the picture only)", 'in', 'Coaches', '/profile/coaches',
  [['fake', '*rest/v1/*', { answer: [['assignments\\?select', [{ id: 'shot-n1', coach_id: COACH, title: 'Lip trills', note: 'Keep the breath low and the jaw loose.', app_ex_id: 'liptrill', cadence: 'week', done_at: NOW, created_at: NOW }], 'GET']] }],
    ['go', '/profile/coaches'], ready('#coach-notes', 12000)]);
addRow('coach-sent-in', 'Your coaches with a take you sent (Sent to …)', 'in', 'Coaches', '/profile/coaches',
  [readOnly(), putTake('shot-sent', `owner: '${UID}', path: '${UID}/shot-sent.wav', sent: [{ id: '${COACH}', name: 'Your coach' }]`), ['go', '/profile/coaches'], ready('#coach-sent', 12000)],
  { after: [dropTake('shot-sent')] });
const talkWith = (more = []) => ['fake', '*rest/v1/*', { answer: [...talk[2].answer, ...more] }];
addRow('talk-paused-in', 'Your coach, paused (no messages either way until you resume)', 'in', 'Coaches', '/profile/coach/' + COACH,
  [talkWith([['coach_students\\?select=paused_at', { paused_at: NOW }, 'GET']]), ['go', '/profile/coach/' + COACH], ready('#talk-paused', 12000)]);
addRow('talk-deleted-in', 'Your coach › hold your message › Delete › Delete (Deleted.)', 'in', 'Coaches', '/profile/coach/' + COACH,
  [talkWith([['rpc/delete_my_message', null, 'POST']]), ['go', '/profile/coach/' + COACH], ready('.talk-msg[data-mine="1"]', 12000), ['hold', '.talk-msg[data-mine="1"] .talk-body'], ready('.talk-delete', 4000),
    ['tap', '.talk-delete'], ['tap', '.talk-sure-yes'], ready('#talk-said', 6000)]);
addRow('coach-paused-in', 'Your coach › Pause › Pause (Paused., then back to your coach)', 'in', 'Coaches', '/profile/coach/' + COACH + '/pause',
  [['fake', '*rest/v1/*', { answer: [['rpc/pause_coach', null, 'POST']] }], ['go', '/profile/coach/' + COACH + '/pause'], ready('#coach-act-yes', 10000), ['tap', '#coach-act-yes'], ready('#coach-act-done', 6000)]);
addRow('coach-act-failed-in', 'Your coach › Pause › Pause, with no signal (Not sent)', 'in', 'Coaches', '/profile/coach/' + COACH + '/pause',
  [['go', '/profile/coach/' + COACH + '/pause'], ready('#coach-act-yes', 10000), ['fail', '*supabase.co*'], ['tap', '#coach-act-yes'], ready('#coach-act-failed', 8000)]);

/* Demos and guide notes: a link that isn't https; Save with no signal */
addRow('content-bad-in', 'Demos and guide notes › a link that is not https (its problem)', 'in', 'ContentMedia', '/profile/content',
  [['go', '/profile/content'], ready('#media-demo'), setVal('#media-demo', 'http://example.com/demo.mp4'), ready('#media-bad', 4000)]);
addRow('content-not-saved-in', 'Demos and guide notes › Save, with no signal (Not saved, said as for anyone who is not a content designer)', 'in', 'ContentMedia', '/profile/content',
  [['go', '/profile/content'], ready('#media-save'), ['sleep', 1500], ['fail', '*supabase.co*'], ['tap', '#media-save'], ready('#media-said', 8000)]);

/* Delete my account: the confirm (never answered here), not ready, no signal, and Delete with no signal. Nothing is deleted:
   the server's count is answered here, and the delete itself never reaches the server */
const delCount = ['fake', '*rest/v1/*', { answer: [['rpc/delete_my_account', { results: 12, takes: 3, files: 3, messages: 2, coaches: 1, students: 0 }, 'POST']] }];
addRow('delete-sure-in', 'Account › Delete my account › Delete my account (asks first)', 'in', 'DeleteAccount', '/profile/account/delete',
  [delCount, ['go', '/profile/account/delete'], ready('#del-start:not([disabled])', 10000), ['tap', '#del-start'], ready('#del-sure', 4000)]);
addRow('delete-failed-in', 'Account › Delete my account › asks first › Delete, with no signal (nothing deleted, try again)', 'in', 'DeleteAccount', '/profile/account/delete',
  [delCount, ['go', '/profile/account/delete'], ready('#del-start:not([disabled])', 10000), ['tap', '#del-start'], ready('#del-yes', 4000), ['fail', '*supabase.co*'], ['tap', '#del-yes'], ready('#del-failed', 10000)]);
addRow('delete-offline-in', "Account › Delete my account, with no signal (it can't count what goes)", 'in', 'DeleteAccount', '/profile/account/delete',
  [['fail', '*supabase.co*'], ['go', '/profile/account/delete'], ready('#del-offline', 10000)]);
addRow('delete-not-ready-in', 'Account › Delete my account, before the server can do it (not ready yet)', 'in', 'DeleteAccount', '/profile/account/delete',
  [['fake', '*rest/v1/*', { answer: [['rpc/delete_my_account', { code: 'PGRST202', message: 'Could not find the function', details: null, hint: null }, 'POST', 404]] }], ['go', '/profile/account/delete'], ready('#del-not-ready', 10000)]);

/* Home: a level test begun (Pick up the test); the XP bar full but the test missed today */
addRow('home-check-out', 'Home with a level test begun (Pick up where you left off › the test)', 'out', 'HomePage', '/home',
  [xpFull, checkAt({ to: 2, takes: {}, at: 0 }), ['go', '/home'], ready('#go-check', 6000)]);
addRow('level-wait-out', 'Home with the XP bar full, the Level 2 test missed today (Try again tomorrow)', 'out', 'HomePage', '/home',
  [['js', `localStorage.setItem('rp.singer.out', JSON.stringify({ level: 1, ex: {}, lessons: [], missed: { to: 2, at: Date.now() } })); localStorage.setItem('rp.xp.out', JSON.stringify([1, 2, 3].map((k) => ({ day: '2026-12-0' + k, item: 'ex:mum', xp: 200, at: '2026-12-0' + k + 'T10:00:00.000Z' }))))`],
    ['go', '/home'], ready('#level-wait', 6000)]);

/* Learn: a lesson not open yet at your level; a lesson's quick check done for a level test (Back to the test) */
addRow('lesson-locked-in', 'Learn › a lesson above your level (opens at its level, and how to get there)', 'in', 'Learn', '/learn/lesson/vibrato',
  [['go', '/learn/lesson/vibrato'], ready('#lesson-locked', 8000)]);
addRow('lesson-for-check-out', "A level test's lesson › its quick check, every question answered (Back to the test)", 'out', 'Learn', '/learn/lesson/howsound',
  [xpFull, checkAt({ to: 2, takes: {} }), ['lessondone'], ready('#check-back-level', 4000)]);

/* Level tests: a level you have; passed (Keep these takes, then kept); missed (tomorrow); a placement test missed (Try again) */
const checkSung = (pct, more = '') => ['js', `(() => { const t = {}; document.querySelectorAll('.level-step[data-ex]').forEach((el, i) => { t[i] = { ex: el.dataset.ex, difficulty: Number(el.dataset.d), pct: ${pct} }; });
  const c = JSON.parse(localStorage.getItem('rp.check.now.out') || '{}'); const l = document.querySelector('#level-lesson');
  localStorage.setItem('rp.check.now.out', JSON.stringify({ ...c, to: Number(document.querySelector('#level-check').dataset.level), takes: t${more}, ...(l ? { lesson: { right: ${pct >= 80 ? 3 : 1}, of: 3 } } : {}) })); })()`];
addRow('level-1-out', 'Profile › How XP works › Level 1 (yours already; no test for it)', 'out', 'Levels', '/profile/level/1', [['go', '/profile/level/1'], ready('#level-reached', 6000)]);
addRow('levelup-passed-out', 'Level 2 test › every step sung and the lesson right (Passed, Keep these takes)', 'out', 'Levels', '/profile/level/2',
  [xpFull, ['go', '/profile/level/2'], ['wait', `document.querySelectorAll('.level-step[data-ex]').length > 0`, 5000], checkSung(95), ['go', '/profile/level/2'], ready('#level-keep', 6000), ['js', `document.querySelector('#level-passed').scrollIntoView({ block: 'center' })`]]);
addRow('levelup-kept-out', 'Level 2 test › Passed › Keep these takes (kept)', 'out', 'Levels', '/profile/level/2',
  [xpFull, ['go', '/profile/level/2'], ['wait', `document.querySelectorAll('.level-step[data-ex]').length > 0`, 5000], checkSung(95), ['go', '/profile/level/2'], ready('#level-keep', 6000), ['tap', '#level-keep'], ready('#level-kept', 6000)]);
addRow('levelup-missed-out', 'Level 2 test › every step sung, under the mark (Not yet; try again tomorrow)', 'out', 'Levels', '/profile/level/2',
  [xpFull, ['go', '/profile/level/2'], ['wait', `document.querySelectorAll('.level-step[data-ex]').length > 0`, 5000], checkSung(40), ['go', '/profile/level/2'], ready('#level-tomorrow', 6000), ['js', `document.querySelector('#level-not').scrollIntoView({ block: 'center' })`]]);
addRow('placement-missed-out', 'Set-up › the placement test, every step sung under the mark (Try again)', 'out', 'Levels', '/profile/level/5',
  [checkAt({ to: 5, takes: {}, place: true }), ['go', '/profile/level/5'], ['wait', `document.querySelectorAll('.level-step[data-ex]').length > 0`, 5000], checkSung(30, ', place: true'), ['go', '/profile/level/5'], ready('#level-again', 6000), ['js', `document.querySelector('#level-not').scrollIntoView({ block: 'center' })`]]);

/* the Library: no songs, no playlists, a long list searched, the phone's storage blocked, the free plan's limits */
addRow('library-no-songs-out', 'Library › Songs, with no songs', 'out', 'LibraryHome', '/library', [['nosongs'], ['go', '/library'], ['tap', '#library-switch-songs'], ready('#library-no-songs', 4000)]);
addRow('library-no-playlists-out', 'Library › Playlists, with none', 'out', 'LibraryHome', '/library', [['nosongs'], ['go', '/library'], ['tap', '#library-switch-playlists'], ready('#library-no-playlists', 4000)]);
addRow('library-songs-search-out', 'Library › Songs, a long list › search for one not there (No match)', 'out', 'LibraryHome', '/library',
  [seedSongs(), ['go', '/library'], ['tap', '#library-switch-songs'], ready('#songs-search', 6000), ['tap', '#songs-search'], ['type', 'zzz'], ready('#songs-no-match', 4000)], { after: [dropSongs] });
addRow('takes-search-out', 'Library › Your takes › Free sing, a long list › search for one not there (No match)', 'out', 'Library', '/library/takes/free',
  [seedTakes, ['go', '/library/takes/free'], ready('#takes-search', 6000), ['tap', '#takes-search'], ['type', 'zzz'], ready('#takes-no-match', 4000)], { after: [dropTakes] });
addRow('library-no-storage-out', "Library, when the phone won't open its storage (it says so)", 'out', 'LibraryHome', '/library',
  [['go', '/home'], ready('#home-session'), noRead('songs'), inApp('/library'), ['tap', '#library-switch-songs'], ready('#no-storage', 6000)], { after: [readBack] });
addRow('songs-no-storage-out', "Sing › Learn a song, when the phone won't open its storage (it says so)", 'out', 'SongList', '/sing/learn',
  [['go', '/home'], ready('#home-session'), noRead('songs'), inApp('/sing/learn'), ready('#no-storage', 6000)], { after: [readBack] });
addRow('library-part-locked-in', "Library › a song's ⋯ › Practice a part, previewing free (locked)", 'in', 'LibraryHome', '/library',
  [['plan', 'free'], ['go', '/library'], ['tap', '#library-switch-songs'], ready('.lib-more', 6000), ['tap', '.lib-more'], ['tap', '.song-part'], ready('#part-locked', 4000)]);
addRow('library-kind-locked-in', 'Library › Playlists › + › a practice playlist, previewing free (locked)', 'in', 'LibraryHome', '/library',
  [['plan', 'free'], ['go', '/library'], ['tap', '#library-switch-playlists'], ready('#library-add'), ['tap', '#library-add'], ready('#playlist-kind-practice', 4000), ['tap', '#playlist-kind-practice'], ready('#playlist-kind-locked', 4000)]);
addRow('library-playlist-not-kept-out', "Library › Playlists › + › a name, when the phone won't keep it (Not kept)", 'out', 'LibraryHome', '/library',
  [['go', '/library'], ['tap', '#library-switch-playlists'], ready('#library-add'), ['tap', '#library-add'], ready('#playlist-name', 4000), noKeep('rp.playlists'),
    ['tap', '#playlist-name'], ['type', 'Warm-ups'], ['js', `document.activeElement?.blur()`], ready('#playlist-not-kept', 4000)], { after: [keepBack] });
addRow('library-list-full-in', 'Library › Songs, previewing free, more songs than the plan keeps on the list (the list is full)', 'in', 'LibraryHome', '/library',
  [['plan', 'free'], seedSongs(), ['go', '/library'], ['tap', '#library-switch-songs'], ready('#song-list-full', 6000)], { after: [dropSongs] });
addRow('songs-list-full-in', 'Sing › Learn a song, previewing free, more songs than the plan keeps on the list (the list is full)', 'in', 'SongList', '/sing/learn',
  [['plan', 'free'], seedSongs(), ['go', '/sing/learn'], ready('#song-list-full', 6000)], { after: [dropSongs] });
addRow('songs-off-list-in', 'Sing › Learn a song, with songs moved off the list (Off the list)', 'in', 'SongList', '/sing/learn',
  [['plan', 'free'], seedSongs(', offList: true'), ['go', '/sing/learn'], ready('#songs-off-list', 6000), ['tap', '#songs-off-list summary']], { after: [dropSongs] });
addRow('sing-part-locked-in', 'Sing › Practice a part, previewing free (locked)', 'in', 'SingPage', '/sing', [['plan', 'free'], ['go', '/sing'], ready('#door-part'), ['tap', '#door-part'], ready('#part-locked', 4000)]);

/* a playlist: none by that name; empty; Add open (warm-ups, exercises, parts, songs, takes); a search with no match; a long list searched;
   locked on the free plan; a takes playlist (Send all to your coaches), sent with no signal; Play all to its end */
const dayAgo = (n) => `(() => { const d = new Date(Date.now() - ${n} * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`;
const putList = (who, list) => ['js', `localStorage.setItem('rp.playlists.${who}', JSON.stringify(${JSON.stringify(list)}))`];
const NINE = ['mum', 'hum', 'liptrill', 'sustain', 'holdnote', 'match', 'loo', 'laga', 'tonguetip'];
addRow('playlist-none-out', 'Library › a playlist that is gone (no such playlist)', 'out', 'Playlist', '/library/playlist/shot-gone', [['go', '/library/playlist/shot-gone'], ready('#no-playlist', 6000)]);
addRow('playlist-empty-out', 'Library › Playlists › a playlist with nothing in it yet', 'out', 'Playlist', '/library/playlist/shot-p0',
  [putList('out', [{ id: 'shot-p0', name: 'Warm-ups', kind: 'practice', items: [] }]), ['go', '/library/playlist/shot-p0'], ready('#playlist-empty', 6000)]);
addRow('playlist-adding-out', 'Library › a practice playlist › Add (warm-ups, exercises, parts, songs, takes to pick from)', 'out', 'Playlist', '/library/playlist/shot-p0',
  [putList('out', [{ id: 'shot-p0', name: 'Warm-ups', kind: 'practice', items: [] }]), ['go', '/library/playlist/shot-p0'], ready('#playlist-add', 6000), ['tap', '#playlist-add'], ready('#playlist-add-done', 4000)]);
addRow('playlist-add-nomatch-out', 'Library › a practice playlist › Add › search for one not there (No match)', 'out', 'Playlist', '/library/playlist/shot-p0',
  [putList('out', [{ id: 'shot-p0', name: 'Warm-ups', kind: 'practice', items: [] }]), ['go', '/library/playlist/shot-p0'], ready('#playlist-add', 6000), ['tap', '#playlist-add'], ready('#playlist-add-search', 4000),
    ['tap', '#playlist-add-search'], ['type', 'zzz'], ready('#playlist-add-none', 4000)]);
addRow('playlist-search-out', 'Library › a long practice playlist › search for one not there (No match)', 'out', 'Playlist', '/library/playlist/shot-p9',
  [putList('out', [{ id: 'shot-p9', name: 'Every day', kind: 'practice', items: NINE.map((id) => ({ kind: 'exercise', id })) }]), ['go', '/library/playlist/shot-p9'], ready('#playlist-search', 6000),
    ['tap', '#playlist-search'], ['type', 'zzz'], ready('#playlist-no-match', 4000)]);
addRow('playlist-locked-in', 'Library › a practice playlist, previewing free (locked)', 'in', 'Playlist', '/library/playlist/shot-p9',
  [['plan', 'free'], putList(UID, [{ id: 'shot-p9', name: 'Every day', kind: 'practice', items: NINE.map((id) => ({ kind: 'exercise', id })) }]), ['go', '/library/playlist/shot-p9'], ready('#playlist-locked', 8000)]);
addRow('playlist-takes-in', 'Library › a takes playlist (Send all to your coaches)', 'in', 'Playlist', '/library/playlist/shot-pt',
  [readOnly(), putTake('shot-pt', `owner: '${UID}'`), putList(UID, [{ id: 'shot-pt', name: 'For my coach', kind: 'takes', items: [{ kind: 'take', id: 'shot-pt' }] }]), ['go', '/library/playlist/shot-pt'], ready('#playlist-send', 12000)],
  { after: [dropTake('shot-pt')] });
addRow('playlist-sent-in', 'Library › a takes playlist › Send all, with no signal (Sending; nothing reaches the coach here)', 'in', 'Playlist', '/library/playlist/shot-pt',
  [readOnly(), putTake('shot-pt', `owner: '${UID}'`), putList(UID, [{ id: 'shot-pt', name: 'For my coach', kind: 'takes', items: [{ kind: 'take', id: 'shot-pt' }] }]), ['go', '/library/playlist/shot-pt'], ready('#playlist-send', 12000),
    ['tap', '#playlist-send'], ready('#playlist-sent', 4000)], { after: [dropTake('shot-pt')] });
addRow('playlist-run-done-out', 'Library › a playlist › Play all › Skip to the end (All done, Again, Done)', 'out', 'Playlist', '/library/playlist/' + PL + '/play',
  [['go', '/library/playlist/' + PL + '/play'], ready('#run-skip', 8000), ['tap', '#run-skip'], ready('#run-done', 4000)]);

/* Programs: one chosen (how hard, Start); one under way; its progress and End; End's confirm; Canta makes a plan (signed out, signed in,
   locked, no signal, two tries failed); a preset locked on the free plan; a plan Canta built (Delete) */
addRow('programs-chosen-out', 'Profile › Programs › Choose a program (how to adjust it, Start)', 'out', 'Programs', '/profile/programs',
  [['go', '/profile/programs'], ready('#choose-pitchtop'), ['tap', '#choose-pitchtop'], ready('#program-adjust', 4000), ['js', `document.querySelector('#program-adjust').scrollIntoView({ block: 'center' })`]]);
addRow('programs-on-out', 'Profile › Programs, with a program under way (Your program)', 'out', 'Programs', '/profile/programs', [...program, ['go', '/profile/programs'], ready('#program-on', 6000)]);
addRow('program-progress-out', 'Profile › Programs › your program › Your progress (End the program)', 'out', 'Programs', '/profile/program', [...program, ['go', '/profile/program'], ready('#program-end', 6000), ['js', `document.querySelector('#program-end').scrollIntoView({ block: 'center' })`]]);
addRow('program-end-sure-out', 'Your progress › End the program (asks first)', 'out', 'Programs', '/profile/program',
  [...program, ['go', '/profile/program'], ready('#program-end', 6000), ['tap', '#program-end'], ready('#program-end-sure', 4000), ['js', `document.querySelector('#program-end-sure').scrollIntoView({ block: 'center' })`]]);
addRow('programs-make-out', 'Profile › Programs › Make me a plan, signed out (sign in first)', 'out', 'Programs', '/profile/programs',
  [['go', '/profile/programs'], ready('#make-open', 6000), ['tap', '#make-open'], ready('#program-make', 4000), ['js', `document.querySelector('#program-make').scrollIntoView({ block: 'center' })`]]);
addRow('programs-make-in', 'Profile › Programs › Make me a plan (what you want, Make it)', 'in', 'Programs', '/profile/programs',
  [['plan', 'planC'], ['go', '/profile/programs'], ready('#make-open', 6000), ['tap', '#make-open'], ready('#make-go', 4000)]);
addRow('make-locked-in', 'Profile › Programs › Make me a plan › Make it, previewing free (locked)', 'in', 'Programs', '/profile/programs',
  [['plan', 'free'], ['go', '/profile/programs'], ready('#make-open', 6000), ['tap', '#make-open'], ready('#make-go', 4000), ['tap', '#make-go'], ready('#make-locked', 4000)]);
addRow('make-error-in', "Profile › Programs › Make me a plan › Make it, with no signal (it couldn't)", 'in', 'Programs', '/profile/programs',
  [['plan', 'planC'], ['go', '/profile/programs'], ready('#make-open', 6000), ['tap', '#make-open'], ready('#make-go', 4000), ['fail', '*supabase.co*'], ['tap', '#make-go'], ready('#make-error', 20000)]);
addRow('make-fell-in', "Profile › Programs › Make me a plan › Make it, Canta's two tries both unusable (the closest program instead; answers given here)", 'in', 'Programs', '/profile/programs',
  [['plan', 'planC'], readOnly([['functions/v1/ai', { answer: 'not a plan' }, 'POST']], ['rpc/my_plan']), ['go', '/profile/programs'], ready('#make-open', 6000), ['tap', '#make-open'], ready('#make-go', 4000), ['tap', '#make-go'], ready('#make-fell', 30000)]);
addRow('program-locked-in', 'Profile › Programs › a program › Start, previewing free (locked)', 'in', 'Programs', '/profile/programs',
  [['plan', 'free'], ['go', '/profile/programs'], ready('#choose-pitchtop'), ['tap', '#choose-pitchtop'], ready('#adjust-ask'), ['tap', '#adjust-ask'], ['tap', '#program-start'], ready('#program-locked', 4000)]);
addRow('plan-made-in', 'Profile › Programs, with a plan Canta built (its Delete)', 'in', 'Programs', '/profile/programs', [plans, ['go', '/profile/programs'], ready('#made-delete', 10000), ['js', `document.querySelector('#program-made').scrollIntoView({ block: 'start' })`]],
  { after: [['js', `for (const k of Object.keys(localStorage)) if (k.startsWith('rp.aiplans')) localStorage.removeItem(k)`]] });

/* Prepare for a performance: a date not ahead; adding a song; a plan under way (Stop); Home's day fitted to your time */
const perfSet = (days) => ['js', `localStorage.setItem('rp.perf.out', JSON.stringify({ date: ${dayAgo(-days)}, songs: ['${SONG}'], built: ${DAY} }))`];
addRow('perform-past-out', 'Prepare for a performance › today picked as the date (pick a later day)', 'out', 'Performance', '/home/perform',
  [['go', '/home/perform'], ready('#perform-date'), ['js', `(() => { const el = document.querySelector('#perform-date'); const v = ${DAY}; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`],
    ready('#perform-past', 4000)]);
addRow('perform-pick-out', 'Prepare for a performance › Add a song (your songs to pick)', 'out', 'Performance', '/home/perform', [['go', '/home/perform'], ready('#perform-add', 6000), ['tap', '#perform-add'], ready('#perform-pick', 4000)]);
addRow('perform-active-out', 'Prepare for a performance, with one planned (Stop preparing)', 'out', 'Performance', '/home/perform', [perfSet(5), ['go', '/home/perform'], ready('#perform-stop', 6000)]);
addRow('perform-fit-out', "A performance ahead › Home › Start › time and feel (the day's work, fitted to your time)", 'out', 'HomePage', '/home',
  [perfSet(5), ['go', '/home'], ready('#perform-start', 6000), ['tap', '#perform-start'], ready('#coach-mins', 4000), ['tap', '#coach-mins [data-mins="20"]'], ready('#coach-feel', 4000), ['tap', '#coach-feel [data-feel]'], ready('#perform-fit', 4000)]);

/* Progress month by month: More; and signed in with no signal */
const sung = [['mum', 17, 58], ['hum', 16, 55], ['mum', 10, 70], ['mum', 9, 76], ['hum', 9, 64], ['hum', 8, 72], ['sustain', 8, 81], ['mum', 3, 84], ['hum', 2, 80]];
addRow('progress-more-out', 'Profile › Progress › More (breath, lessons, songs, how it felt)', 'out', 'Months', '/profile/progress',
  [results(sung.map(([e, d, p]) => result(e, d, p))), ['go', '/profile/progress'], ready('#months-more', 6000), ['tap', '#months-more'], ready('#months-rest', 4000), ['js', `document.querySelector('#months-rest').scrollIntoView({ block: 'start' })`]]);
addRow('progress-unreached-in', "Profile › Progress, with no signal (it couldn't reach your account)", 'in', 'Months', '/profile/progress', [['fail', '*supabase.co*'], ['go', '/profile/progress'], ready('#months-unreached', 15000)]);

/* the week's wrap-up: a week shown (wins, the challenge, how you showed up, rate it); no wins; rated; the range retest offered;
   a hard week (Make next week easier?), and kept as it is; signed in with no signal; past weeks with no signal */
addRow('week-shown-out', "Home › the week's wrap-up, a week sung (wins, the challenge, rate it)", 'out', 'Weeks', '/home/week',
  [results(sung.map(([e, d, p]) => result(e, d, p))), ['go', '/home/week'], ready('#week-wins', 8000)]);
addRow('week-no-wins-out', "Home › the week's wrap-up, a week with nothing better yet (no wins)", 'out', 'Weeks', '/home/week',
  [results([result('mum', 10, 50), result('mum', 3, 50)]), ['go', '/home/week'], ready('#week-no-wins', 8000)]);
addRow('week-rated-out', "Home › the week's wrap-up › rated › Save (kept on this phone)", 'out', 'Weeks', '/home/week',
  [results(sung.map(([e, d, p]) => result(e, d, p))), ['go', '/home/week'], ready('#rate-save', 8000), ['tap', '#rate-comfort [data-val="4"]'], ['tap', '#rate-confidence [data-val="4"]'], ['tap', '#rate-save'], ready('#rate-saved', 6000)]);
addRow('week-range-out', "Home › the week's wrap-up, a month since your range was found (find it again)", 'out', 'Weeks', '/home/week',
  [results(sung.map(([e, d, p]) => result(e, d, p))), ['js', `localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: new Date(Date.now() - 40 * 864e5).toISOString(), by: 'test' }))`], ['go', '/home/week'], ready('#week-range', 8000),
    ['js', `document.querySelector('#week-range').scrollIntoView({ block: 'center' })`]]);
const hardRun = [...program, ['js', `(() => { const r = JSON.parse(localStorage.getItem('rp.program.signed-out')); r.started_on = ${dayAgo(10)}; localStorage.setItem('rp.program.signed-out', JSON.stringify(r)); })()`],
  results([result('mum', 9, 40), result('hum', 8, 45), result('sustain', 7, 42), result('mum', 6, 38)])];
addRow('week-ease-out', "Home › the week's wrap-up in a program › a hard week rated low › Save (Make next week easier?)", 'out', 'Weeks', '/home/week',
  [...hardRun, ['go', '/home/week'], ready('#rate-save', 8000), ['tap', '#rate-comfort [data-val="1"]'], ['tap', '#rate-confidence [data-val="1"]'], ['tap', '#rate-save'], ready('#week-ease', 6000),
    ['js', `document.querySelector('#week-ease').scrollIntoView({ block: 'center' })`]]);
addRow('week-eased-out', "Home › the week's wrap-up › Make next week easier? › Keep it as it is", 'out', 'Weeks', '/home/week',
  [...hardRun, ['go', '/home/week'], ready('#rate-save', 8000), ['tap', '#rate-comfort [data-val="1"]'], ['tap', '#rate-confidence [data-val="1"]'], ['tap', '#rate-save'], ready('#ease-no', 6000), ['tap', '#ease-no'], ready('#week-eased', 4000)]);
addRow('week-unreached-in', "Home › the week's wrap-up, with no signal (it couldn't reach your account)", 'in', 'Weeks', '/home/week', [['fail', '*supabase.co*'], ['go', '/home/week'], ready('#week-unreached', 15000)]);
addRow('weeks-unreached-in', "Profile › Progress › Past weeks, with no signal (it couldn't reach your account)", 'in', 'Weeks', '/profile/progress/weeks', [['fail', '*supabase.co*'], ['go', '/profile/progress/weeks'], ready('#past-weeks-unreached', 15000)]);

/* Your exercises: one made of two parts (its parts); the list with no signal; a move the server didn't keep; one with its source's link */
addRow('mine-edit-parts-in', 'Train › Your exercises › one made of two parts › Edit (its parts)', 'in', 'MineEdit', editAt,
  [['js', `localStorage.removeItem('rp.mine.edit.${MINE_ROW.id}')`], ['fake', '*rest/v1/*', { answer: [[ONE, [{ ...MINE_EDIT, arrangements: [MINE_ROW.arrangements[0], { ...MINE_ROW.arrangements[0], id: 'video-5', tempo: 120 }] }], 'GET'],
    ['my_exercises\\?select', [MINE_ROW, MINE_WARM], 'GET']] }], ['go', editAt], ready('#mine-parts', 10000)]);
addRow('mine-list-offline-in', 'Train › Your exercises › Edit the list, with no signal (it says so)', 'in', 'MineList', '/train/mine/list',
  [['fail', '*rest/v1/my_exercises*'], ['go', '/train/mine/list'], ready('#mine-list-offline', 15000)]);
addRow('mine-list-said-in', "Edit the list › Move down, the server not keeping it (Not moved)", 'in', 'MineList', '/train/mine/list',
  [['fake', '*rest/v1/*', { answer: [['my_exercises\\?select', [{ ...MINE_ROW, position: 0 }, { ...MINE_WARM, position: 1 }], 'GET']] }], ['go', '/train/mine/list'], ready('[id^=mine-down-]:not([disabled])', 10000),
    ['tap', '[id^=mine-down-]:not([disabled])'], ready('#mine-list-said', 8000)]);
addRow('ex-mine-link-in', "Train › Your exercises › one from a video with its link (the link under it)", 'in', 'ExerciseScreen', MINE_EX,
  [['fake', '*rest/v1/*', { answer: [['my_exercises\\?select', [{ ...MINE_ROW, source_link: 'https://example.com/video' }, MINE_WARM], 'GET']] }], ['go', MINE_EX], ready('#ex-credit-link', 10000)]);

/* Profile: before the range is found; signed in with no streak yet; a picture on the account (Remove photo) */
addRow('profile-new-out', 'Profile, before your range is found (Find your range)', 'out', 'ProfilePage', '/profile', [['new'], ['go', '/profile'], ready('#profile-range-none', 6000)]);
addRow('profile-nostreak-in', "Profile, signed in, no streak yet (how to start one)", 'in', 'ProfilePage', '/profile', [['fail', '*supabase.co*'], ['go', '/profile'], ready('#streak-none', 15000)]);
const DOT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
addRow('picture-remove-in', 'Profile › your picture, with one on the account (Take, Choose, Remove photo; the picture is given here)', 'in', 'ProfilePage', '/profile',
  [readOnly([['profiles\\?select=picture', [{ picture: DOT }], 'GET']], ['rpc/my_plan']), ['go', '/profile'], ready('#picture-open', 8000), ['sleep', 1500], ['tap', '#picture-open'], ready('#picture-remove', 4000)],
  { after: [['js', `localStorage.removeItem('rp.picture.${UID}')`]] });

/* Send a take: signed out (sign in first); a coach ticked (Send) */
addRow('send-signin-out', 'Library › a take › Send, signed out (sign in first)', 'out', 'SendTake', '/library/send/shot-t1', [seedTake('shot-t1'), ['go', '/library/send/shot-t1'], ready('#send-sign-in', 6000)], { after: [dropTake('shot-t1')] });
addRow('send-pick-in', 'Library › a take › Send › a coach ticked (Send)', 'in', 'SendTake', '/library/send/shot-send',
  [readOnly([], ['rpc/my_plan']), seedTake('shot-send', { owner: UID }), ['go', '/library/send/shot-send'], ready('.coach-pick input', 10000), ['tap', '.coach-pick input'], ready('#send-go:not([disabled])', 4000)],
  { after: [dropTake('shot-send')] });

/* reminders in Set-up: an iPhone not added to the Home Screen; a browser without them; blocked; on; turning on not finished.
   The phone's answers are changed for the picture only (the page is not reloaded, so the change stays until the next row) */
const setupWith = (patch) => [['go', '/home'], ready('#home-session', 10000), ['js', patch], inApp('/profile/setup'), ready('#setup-reminders', 10000)];
addRow('setup-ios-in', 'Set-up › Reminders on an iPhone, not added to the Home Screen (how to add it)', 'in', 'SetUpScreen', '/profile/setup',
  [...setupWith(`Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' })`), ready('#reminders-ios', 4000), ['js', `document.querySelector('#setup-reminders').scrollIntoView({ block: 'center' })`]]);
addRow('setup-unsupported-in', "Set-up › Reminders in a browser that can't send them", 'in', 'SetUpScreen', '/profile/setup',
  [...setupWith(`delete window.PushManager`), ready('#reminders-unsupported', 4000), ['js', `document.querySelector('#setup-reminders').scrollIntoView({ block: 'center' })`]]);
addRow('setup-blocked-in', 'Set-up › Reminders, blocked in the browser (how to allow them)', 'in', 'SetUpScreen', '/profile/setup',
  [...setupWith(`Object.defineProperty(Notification, 'permission', { get: () => 'denied' })`), ready('#reminders-blocked', 6000), ['js', `document.querySelector('#setup-reminders').scrollIntoView({ block: 'center' })`]]);
addRow('setup-reminders-on-in', 'Set-up › Reminders on for this phone (Turn off; the account\'s answer is given here)', 'in', 'SetUpScreen', '/profile/setup',
  [readOnly([['push_subs\\?select=enabled', [{ enabled: true }], 'GET']], ['rpc/my_plan']),
    ...setupWith(`Object.defineProperty(Notification, 'permission', { get: () => 'granted' }); navigator.serviceWorker.getRegistration = async () => ({ pushManager: { getSubscription: async () => ({ endpoint: 'https://push.example/shot' }) } })`),
    ready('#reminders-off', 8000), ['js', `document.querySelector('#setup-reminders').scrollIntoView({ block: 'center' })`]]);
addRow('setup-reminders-failed-in', "Set-up › a reminder time › Turn on reminders, the browser's question left unanswered (not on)", 'in', 'SetUpScreen', '/profile/setup',
  [readOnly([], ['rpc/my_plan']), ['js', `localStorage.setItem('rp.shot.setup', localStorage.getItem('rp.setup.${UID}') ?? '-')`],
    ...setupWith(`Notification.requestPermission = async () => 'default'`), ['sleep', 1500], setVal('#reminder-0', '19:00'), ready('#reminders-turn-on', 4000), ['tap', '#reminders-turn-on'], ready('#reminders-failed', 6000),
    ['js', `document.querySelector('#setup-reminders').scrollIntoView({ block: 'center' })`]],
  { after: [['js', `(() => { const v = localStorage.getItem('rp.shot.setup'); if (v === '-') localStorage.removeItem('rp.setup.${UID}'); else if (v) localStorage.setItem('rp.setup.${UID}', v); localStorage.removeItem('rp.shot.setup'); })()`]] });

/* Free sing: wireless headphones named; singing over a take (its volume); a free plan's take not kept */
addRow('free-wireless-out', 'Free sing, with wireless headphones on (they add delay)', 'out', 'FreeSing', '/sing/free',
  [['go', '/home'], ready('#home-session', 10000), ['js', `localStorage.removeItem('rp.wireless.day'); navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'audiooutput', label: 'Default - AirPods Pro', deviceId: 'default', groupId: 'shot' }, { kind: 'audioinput', label: 'AirPods Pro', deviceId: 'shot2', groupId: 'shot' }]`],
    inApp('/sing/free'), ready('#wireless-note', 8000), ['js', `document.querySelector('#wireless-note').scrollIntoView({ block: 'center' })`]]);
addRow('free-over-out', 'Library › a Free sing take › Sing over it › Sound (singing over your take, its volume)', 'out', 'FreeSing', '/sing/free',
  [seedTake('shot-t1'), ['go', '/library/takes/free'], ready('.take-sing-over:not([disabled])', 8000), ['tap', '.take-sing-over'], ready('#free-over', 8000), ['tap', '#free-open-sound'], ready('#over-volume', 4000)], { after: [dropTake('shot-t1')] });
addRow('free-limit-in', "Free sing › sung, previewing free (takes aren't kept on the free plan)", 'in', 'FreeSing', '/sing/free',
  [['plan', 'free'], ['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ready('#free-limit', 8000), ['js', `document.querySelector('#free-limit').scrollIntoView({ block: 'center' })`]]);

/* Your group: a code made to invite (the code is a sample); a take shared that isn't online yet */
addRow('group-code-in', 'Profile › Plan › your family (you pay) › Make a code (the code to share; a sample)', 'in', 'GroupPage', '/profile/group',
  [['fake', '*rest/v1/rpc/*', { pass: group(true)[2].pass, answer: [...group(true)[2].answer, ['rpc/group_code', 'K7Q2MX']] }], ['go', '/profile/group'], ready('#group-make-code', 10000), ['tap', '#group-make-code'], ready('#group-made-code', 4000)]);
addRow('group-share-take-in', "Profile › Plan › your duo › Share a take, with no signal (Couldn't share)", 'in', 'GroupPage', '/profile/group',
  [['fake', '*supabase.co*', { pass: group(false)[2].pass, answer: group(false)[2].answer }], putTake('shot-share', `owner: '${UID}', path: '${UID}/shot-share.wav'`), ['go', '/profile/group'], ready('#share-take-go', 10000), ['tap', '#share-take-go'], ready('#group-said', 6000)], { after: [dropTake('shot-share')] });

/* an exercise with a demo video and a sung guide note (given here); a vibrato exercise's sound settings (its vowel) */
addRow('ex-media-in', 'Train › an exercise with a demo video and a sung guide note (the links are given here)', 'in', 'ExerciseScreen', '/train/ex/mum',
  [readOnly([['exercise_media\\?select', [{ demo_url: 'https://example.com/demo.mp4', guide_url: 'https://example.com/guide.mp3' }], 'GET']], ['rpc/my_plan']), ['go', '/train/ex/mum'], ready('#ex-media', 10000),
    ['js', `document.querySelector('#ex-media').scrollIntoView({ block: 'center' })`]]);

/* exercises, sung with the test tone: a held note's part done (Next note); a long note's live readout; the resting note named;
   Find your range under way; a level test's step sung (Back to the test); a take saved (Your takes); a take left and thrown away;
   Tension check ticked; a timed hold's best */
const dropExTakes = (ex) => ['js', `(async () => { const db = await ${IDB}; const all = await new Promise((ok) => { const q = db.transaction('takes').objectStore('takes').getAll(); q.onsuccess = () => ok(q.result); });
  await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); all.filter((x) => x.songId === 'ex:${ex}').forEach((x) => t.objectStore('takes').delete(x.id)); t.oncomplete = ok; }); db.close(); })()`];
addRow('ex-holdnote-part-out', 'Train › Hold the note › Start › a note held (how steady, Next note)', 'out', 'ExerciseScreen', '/train/ex/holdnote',
  [['voice'], ['go', '/train/ex/holdnote'], ready('#ex-start'), ['tap', '#ex-start'], ready('#ex-next-part', 60000)]);
addRow('ex-vfe-hold-out', 'Train › Voice function exercises › Start › a long note (the note you are on, your goal)', 'out', 'ExerciseScreen', '/train/ex/vfe',
  [['voice'], ['go', '/train/ex/vfe'], ready('#ex-start'), ['tap', '#ex-start'], ready('#ex-readout', 60000), ['sleep', 1500]]);
addRow('ex-rangecheck-range-out', 'Find your range › Start › under way (low notes first, how far)', 'out', 'ExerciseScreen', '/train/ex/rangecheck',
  [['voice'], ['go', '/train/ex/rangecheck'], ready('#ex-start'), ['tap', '#ex-start'], ['wait', `!!document.querySelector('#range-prompt') && !!document.querySelector('#range-fill') && parseFloat(document.querySelector('#range-fill').style.width) > 0`, 60000]]);
addRow('ex-back-check-out', "A level test's step › sung (Back to the test)", 'out', 'ExerciseScreen', '/train/ex/sustain',
  [['voice'], xpFull, checkAt({ to: 2, takes: {}, at: 0 }), ['go', '/train/ex/sustain'], ready('#ex-start'), ['result'], ready('#ex-back-check', 6000)]);
addRow('ex-takes-link-out', 'Train › Mum › sung › Save take, then back to Mum (Your takes)', 'out', 'ExerciseScreen', '/train/ex/mum',
  [['voice'], ['go', '/train/ex/mum'], ready('#ex-start'), ['result'], ready('#ex-take-save', 6000), ['tap', '#ex-take-save'], ['sleep', 800], ['go', '/train/ex/mum'], ready('#ex-takes', 8000), ['js', `document.querySelector('#ex-takes').scrollIntoView({ block: 'center' })`]], { after: [dropExTakes('mum')] });
addRow('ex-draft-thrown-out', 'Train › Mum › sung and left unsaved › back to Mum › Throw it away (said)', 'out', 'ExerciseScreen', '/train/ex/mum',
  [['voice'], ['go', '/train/ex/mum'], ready('#ex-start'), ['result'], ['go', '/train/ex/mum'], ready('#ex-draft-throw', 8000), ['tap', '#ex-draft-throw'], ready('#ex-draft-said', 4000)]);
addRow('tension-saved-out', 'Train › Tension check › done › a spot ticked (kept)', 'out', 'ExerciseScreen', '/train/ex/tensioncheck',
  [['nomic'], ['go', '/train/ex/tensioncheck'], ready('#ex-start'), ['result'], ready('#tick-jaw', 6000), ['tap', '#tick-jaw'], ready('#tension-saved', 4000)]);
addRow('ex-vibrato-gear-out', 'Train › Vibrato › the sound settings (its vowel)', 'out', 'ExerciseScreen', '/train/ex/vibrato',
  [['go', '/train/ex/vibrato'], ready('#ex-gear', 6000), ['tap', '#ex-gear'], ready('#vowel', 4000)]);

/* a program's day: fitted to your time; the cool-down left; every part done (the check-in, extras); a move up offered, and taken;
   a program's last day passed (what's next); the Day 1 take kept, and Day 1 versus now at week 1 */
const progOf = (id) => [['go', '/profile/programs'], ready('#choose-' + id), ['tap', '#choose-' + id], ready('#adjust-ask'), ['tap', '#adjust-ask'], ['tap', '#program-start'], ['wait', `location.hash === '#/home'`, 8000], ['sleep', 800]];
const startedAgo = (n) => ['js', `(() => { const r = JSON.parse(localStorage.getItem('rp.program.signed-out')); r.started_on = ${dayAgo(n)}; localStorage.setItem('rp.program.signed-out', JSON.stringify(r)); })()`];
const ALL_EX = EX.map((e) => e.id);
const doneToday = (skipCool) => ['js', `(() => { const cool = ${skipCool} ? [...document.querySelectorAll('.plan-part[data-role="cooldown"]')].map((li) => li.dataset.key.split(':')[1]) : [];
  const ids = [...${JSON.stringify(ALL_EX)}.filter((id) => !cool.includes(id)), ...${JSON.stringify(LESSONS.map((l) => 'lesson-' + l.id))}, 'practise-line'];
  localStorage.setItem('rp.results', JSON.stringify(ids.map((id, i) => ({ id: 'shot-d-' + i, kind: 'practice', label: id, app_ex_id: id, level: 1, score: 90, out_of: 100, pct: 90, by: null, online: false, created_at: new Date().toISOString() }))));
  localStorage.setItem('rp.ticks.signed-out', JSON.stringify({ day: ${DAY}, keys: ['song'] })); })()`];
addRow('program-fit-out', "Home › the program's day › Start › time and feel › back Home (fitted to your time)", 'out', 'HomePage', '/home',
  [...program, ['tap', '#today-start'], ready('#coach-mins'), ['tap', '#coach-mins [data-mins="10"]'], ready('#coach-feel'), ['tap', '#coach-feel [data-feel]'], ready('#step-of'), ['go', '/home'], ready('#program-fit', 6000), ['js', `document.querySelector('#program-fit').scrollIntoView({ block: 'center' })`]]);
addRow('program-cool-out', "Home › the program's day with only the cool-down left (Cool down)", 'out', 'HomePage', '/home',
  [...program, ready('.plan-part', 6000), doneToday(true), ['go', '/home'], ready('#today-cool', 6000)]);
addRow('program-day-done-out', "Home › the program's day, every part done (Done for today, the check-in, extras)", 'out', 'HomePage', '/home',
  [...program, doneToday(false), ['go', '/home'], ready('#program-day-done', 6000), ['js', `document.querySelector('#program-day-done').scrollIntoView({ block: 'center' })`]]);
const highs = ['js', `localStorage.setItem('rp.results', JSON.stringify([1, 2, 3, 4].flatMap((d) => ${JSON.stringify(ALL_EX)}.map((id) => ({ id: 'shot-h-' + d + id, kind: 'practice', label: id, app_ex_id: id, level: 1, score: 95, out_of: 100, pct: 95, by: null, online: false,
  created_at: new Date(Date.now() - d * 864e5).toISOString() })))))`];
addRow('program-offer-out', "Home › First steps, high scores on a step for days (Move it up? Yes or Not yet)", 'out', 'HomePage', '/home',
  [...progOf('firststeps'), startedAgo(5), highs, ['go', '/home'], ready('#program-offer', 8000), ['js', `document.querySelector('#program-offer').scrollIntoView({ block: 'center' })`]]);
addRow('program-moved-out', "Home › Move it up? › Yes (moved up, said)", 'out', 'HomePage', '/home',
  [...progOf('firststeps'), startedAgo(5), highs, ['go', '/home'], ready('#offer-up', 8000), ['tap', '#offer-up'], ready('#program-moved', 6000), ['js', `document.querySelector('#program-moved').scrollIntoView({ block: 'center' })`]]);
addRow('program-over-out', "Home › a program past its last day (Program done, what's next)", 'out', 'HomePage', '/home', [...program, startedAgo(40), ['go', '/home'], ready('#program-over', 6000)]);
addRow('day1-kept-out', "Home › a program's first days, with the Day 1 take kept", 'out', 'HomePage', '/home',
  [...program, putTake('shot-d1', `songId: 'ex:match', songTitle: 'Match the note', exercise: { id: 'match', notes: [] }, rightPct: 62`), ['go', '/home'], ready('#day1-kept', 8000)], { after: [dropTake('shot-d1')] });
addRow('day1-now-out', 'Home › a program at week 1, with the Day 1 take and a new one (both, with their scores)', 'out', 'HomePage', '/home',
  [...program, startedAgo(6), putTake('shot-d1', `songId: 'ex:match', songTitle: 'Match the note', exercise: { id: 'match', notes: [] }, rightPct: 62, created: Date.now() - 6 * 864e5`),
    putTake('shot-d2', `songId: 'ex:match', songTitle: 'Match the note', exercise: { id: 'match', notes: [] }, rightPct: 78`), ['go', '/home'], ready('#day1-now', 8000), ['js', `document.querySelector('#day1-now').scrollIntoView({ block: 'center' })`]],
  { after: [dropTake('shot-d1'), dropTake('shot-d2')] });

/* an exercise's "this needs work" line, in a program: Add it to your plan, the weeks offered, added */
addRow('fix-add-out', "A program › Arpeggio sung off the note (Add it to your plan)", 'out', 'ExerciseScreen', '/train/ex/arp19', [...program, ['voice'], ['go', '/train/ex/arp19'], ready('#ex-start'), ['result'], ready('#fix-add', 6000)]);
addRow('fix-open-out', "… › Add it to your plan (this week or next week)", 'out', 'ExerciseScreen', '/train/ex/arp19', [...program, ['voice'], ['go', '/train/ex/arp19'], ready('#ex-start'), ['result'], ready('#fix-add', 6000), ['tap', '#fix-add'], ready('#fix-this-week', 4000)]);
addRow('fix-added-out', "… › Add it to your plan › This week (added)", 'out', 'ExerciseScreen', '/train/ex/arp19',
  [...program, ['voice'], ['go', '/train/ex/arp19'], ready('#ex-start'), ['result'], ready('#fix-add', 6000), ['tap', '#fix-add'], ready('#fix-this-week', 4000), ['tap', '#fix-this-week'], ready('#fix-added', 6000)]);

/* the song screen: the take just sung, a take next to its Before, the headphones hint, sign in, the first 30 seconds */
const dropNewSongTakes = ['js', `(async () => { const db = await ${IDB}; const all = await new Promise((ok) => { const q = db.transaction('takes').objectStore('takes').getAll(); q.onsuccess = () => ok(q.result); });
  await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); all.filter((x) => x.songId === '${SONG}' && x.created > Date.now() - 30 * 60e3).forEach((x) => t.objectStore('takes').delete(x.id)); t.oncomplete = ok; }); db.close(); })()`];
const dropDraft = ['js', `new Promise((ok) => { const q = indexedDB.open('repertoire-drafts', 1); q.onupgradeneeded = () => q.result.createObjectStore('drafts', { keyPath: 'songId' });
  q.onsuccess = () => { const t = q.result.transaction('drafts', 'readwrite'); t.objectStore('drafts').delete(IDBKeyRange.bound('${SONG}', '${SONG}\\uffff')); t.oncomplete = () => { q.result.close(); ok(); }; }; q.onerror = () => ok(); })`];
const songTake = (id, at, days) => putTake(id, `songId: '${SONG}', songTitle: 'Picture song', songAt: ${at}, created: Date.now() - ${days} * 864e5,
  line: { t: new Float32Array([0, 1, 2, 3]), m: new Float32Array([55, 57, 59, 60]) }`);
const songPut = (st) => ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
    t.objectStore('songs').put({ id: 'shot-split', title: 'Song being split', created: Date.now(), fileName: 'split.mp3', file: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), seconds: 200,
      ...${JSON.stringify(st)}, ...(${JSON.stringify(!!st.half)} ? { voice30: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), music30: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }) } : {}) }); t.oncomplete = ok; }); db.close(); })()`];
addRow('song-take-out', 'A song › Start (sung) › Pause (your take: how it went, Hear it, Save, Send to a coach, Try again)', 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [['voice'], ['go', '/sing/learn/song/' + SONG], ['wait', `!!document.querySelector('#song-play:not([disabled])')`, 8000], ['tap', '#song-play'], ['sleep', 10000], ['tap', '#song-play'], ready('#take-review', 8000)],
  { after: [dropDraft, dropNewSongTakes] });
addRow('song-compare-out', "A song › Your takes › a take's ⋯ › Next to your Before (the two lines, Hear Before or This take)", 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [dropDraft, songTake('shot-c1', 0, 3), songTake('shot-c2', 0, 1), ['go', '/sing/learn/song/' + SONG], ready('#your-takes .take-row[data-take="shot-c2"] .take-more', 8000),
    ['tap', '#your-takes .take-row[data-take="shot-c2"] .take-more'], ready('.take-compare:not([disabled])', 4000), ['tap', '.take-compare'], ready('#compare', 4000), ['js', `document.querySelector('#compare').scrollIntoView({ block: 'center' })`], ['sleep', 300]],
  { after: [dropTake('shot-c1'), dropTake('shot-c2')] });
addRow('song-compare-apart-out', "A song › a take › Next to your Before, sung at different places in the song (not together)", 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [dropDraft, songTake('shot-c1', 0, 3), songTake('shot-c2', 60, 1), ['go', '/sing/learn/song/' + SONG], ready('#your-takes .take-row[data-take="shot-c2"] .take-more', 8000),
    ['tap', '#your-takes .take-row[data-take="shot-c2"] .take-more'], ready('.take-compare:not([disabled])', 4000), ['tap', '.take-compare'], ready('#compare-apart', 4000), ['js', `document.querySelector('#compare').scrollIntoView({ block: 'center' })`], ['sleep', 300]],
  { after: [dropTake('shot-c1'), dropTake('shot-c2')] });
addRow('song-headphones-out', 'A song › Hear yourself, the first time (Wired headphones work best)', 'out', 'SongScreen', '/sing/learn/song/' + SONG,
  [dropDraft, ['go', '/sing/learn/song/' + SONG], ready('#hear-yourself', 8000), ['tap', '#hear-yourself'], ready('#headphones', 4000), ['js', `document.querySelector('#headphones').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-sign-in-out', 'A song that needs you signed in to split (Sign in)', 'out', 'SongScreen', '/sing/learn/song/shot-split',
  [songPut({ state: 'problem', problem: 'signed-out' }), ['go', '/sing/learn/song/shot-split'], ready('#line-sign-in', 8000)], { after: [dropSplit] });

/* Practice a part: no parts, no room for another, a part picked, a song not split, a part gone, locked, the ⋯ panel,
   no mic, your take, kept, and a part's takes */
const PARTS = { parts: [{ id: 'p1', name: 'Verse', start: 0, end: 135 }, { id: 'p2', name: 'Chorus', start: 135, end: 269 }], done: [], suggested: true };
const partsAre = (v) => ['js', `localStorage.setItem('rp.songparts.${SONG}', ${JSON.stringify(JSON.stringify(v))})`];
const dropParts = ['js', `localStorage.removeItem('rp.songparts.${SONG}')`];
const partPage = (who) => [partsAre(PARTS), ['go', `/sing/part/${SONG}/p/p1`], ready('#part-sing:not([disabled])', 60000)];
addRow('parts-none-out', "A song's Practice a part, every part removed (No parts found)", 'out', 'SongParts', '/sing/part/' + SONG,
  [partsAre({ parts: [], done: [], suggested: true }), ['go', '/sing/part/' + SONG], ready('#parts-none', 60000)]);
addRow('parts-picked-out', 'Practice a part › a song › Edit parts › a part (its name, Save, Remove)', 'out', 'SongParts', '/sing/part/' + SONG + '/edit',
  [partsAre(PARTS), ['go', '/sing/part/' + SONG + '/edit'], ready('#parts-strip .part-box', 60000), ['tap', '#parts-strip .part-box'], ready('#part-picked', 4000)]);
addRow('parts-full-out', 'Practice a part › a song › Edit parts › Add a part, with no room left (No room)', 'out', 'SongParts', '/sing/part/' + SONG + '/edit',
  [partsAre(PARTS), ['go', '/sing/part/' + SONG + '/edit'], ready('#part-add', 60000), ['tap', '#part-add'], ready('#parts-full', 4000)]);
addRow('part-needs-split-out', "Practice a part › a song not split yet (Split it first)", 'out', 'SongParts', '/sing/part/shot-split',
  [songPut({ state: 'new' }), ['go', '/sing/part/shot-split'], ready('#part-needs-split', 8000)], { after: [dropSplit] });
addRow('edit-needs-split-out', "Practice a part › a song not split yet › Edit parts (Split it first)", 'out', 'SongParts', '/sing/part/shot-split/edit',
  [songPut({ state: 'new' }), ['go', '/sing/part/shot-split/edit'], ready('#edit-needs-split', 8000)], { after: [dropSplit] });
addRow('part-missing-out', 'Practice a part › a part that was removed (That part was removed)', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/gone',
  [partsAre(PARTS), ['go', `/sing/part/${SONG}/p/gone`], ready('#part-missing', 8000)]);
addRow('song-switch-locked-in', 'A song › Parts, locked (previewing free, locks on)', 'in', 'SongScreen', '/sing/learn/song/' + SONG,
  [['plan', 'free'], ['go', '/sing/learn/song/' + SONG], ready('#song-switch-parts', 8000), ready('#song-switch-price', 8000), ['tap', '#song-switch-parts'], ready('#song-switch-locked', 4000)]);
addRow('part-practice-locked-in', 'Practice a part › a part, locked (previewing free, locks on)', 'in', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [['plan', 'free'], partsAre(PARTS), ['go', `/sing/part/${SONG}/p/p1`], ready('#part-practice-locked', 8000)], { after: [dropParts] });
addRow('part-more-out', 'Practice a part › a part › ⋯ (speed, key, words, Mark done)', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [...partPage(), ['tap', '#part-more'], ready('#part-more-panel', 4000), ['js', `document.querySelector('#part-more-panel').scrollIntoView({ block: 'start' })`], ['sleep', 300]]);
addRow('part-mic-out', 'Practice a part › a part › Sing, with the mic blocked', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [['nomic'], ...partPage(), ['tap', '#part-sing'], ready('#part-mic', 10000)]);
addRow('part-take-out', 'Practice a part › a part › Sing › Stop (your take, its score, Keep)', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [['voice'], ...partPage(), ['tap', '#part-sing'], ['sleep', 9000], ['tap', '#part-sing'], ready('#part-take', 8000), ['js', `document.querySelector('#part-take').scrollIntoView({ block: 'center' })`], ['sleep', 300]],
  { after: [dropDraft, dropNewSongTakes] });
addRow('part-kept-out', 'Practice a part › a part › Sing › Stop › Keep (Kept)', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [['voice'], ...partPage(), ['tap', '#part-sing'], ['sleep', 9000], ['tap', '#part-sing'], ready('#part-keep', 8000), ['tap', '#part-keep'], ready('#part-kept', 6000),
    ['js', `document.querySelector('#part-kept').scrollIntoView({ block: 'center' })`], ['sleep', 300]],
  { after: [dropDraft, dropNewSongTakes] });
addRow('part-takes-in', "Practice a part › a part › Your takes (each take, Send your best to your coach)", 'in', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [putTake('shot-pt1', `songId: '${SONG}', songTitle: 'Picture song', owner: '${UID}', rightPct: 64, part: { id: 'p1', name: 'Verse' }`),
    putTake('shot-pt2', `songId: '${SONG}', songTitle: 'Picture song', owner: '${UID}', rightPct: 81, created: Date.now() - 1800e3, part: { id: 'p1', name: 'Verse' }`),
    ...partPage(), ready('#part-takes', 8000), ['tap', '#part-takes'], ready('#part-takes-list', 4000), ['sleep', 1500],
    ['js', `document.querySelector('#part-takes-list').scrollIntoView({ block: 'center' })`], ['sleep', 300]],
  { after: [dropTake('shot-pt1'), dropTake('shot-pt2'), dropParts] });

/* Practice a line: a step sung through (both times' scores, saved, Next step), the sound step, the last step done;
   a song with no singing in it; Speak it with no mic */
const dropQuiet = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').delete('${QUIET}'); t.oncomplete = ok; }); db.close(); })()`];
const LINE = '/sing/learn/song/' + SONG + '/line';
const lineSung = [['wait', `!!document.querySelector('#line-sing:not([disabled])')`, 60000], ['tap', '#line-sing'], ['wait', `!!document.querySelector('#line-next-step, #line-done')`, 120000], ['sleep', 1200]];
addRow('line-step-sung-out', 'A song › Practice a line › Sing (sung through: both times, saved, Next step)', 'out', 'PractiseLine', LINE,
  [['voice'], ['go', LINE], ...lineSung, ['js', `document.querySelector('#line-scores').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-sound-out', 'A song › Practice a line › Next step (step 2: the line on one sound, Back a step)', 'out', 'PractiseLine', LINE,
  [['voice'], ['go', LINE], ...lineSung, ['tap', '#line-next-step'], ready('#line-back-step', 4000), ['js', `document.querySelector('#line-step').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-words-out', 'A song › Practice a line › step 3 (the words)', 'out', 'PractiseLine', LINE,
  [['voice'], ['go', LINE], ...lineSung, ['tap', '#line-next-step'], ...lineSung, ['tap', '#line-next-step'], ready('#line-ease', 4000), ['js', `document.querySelector('#line-step').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-done-out', 'A song › Practice a line › step 3 sung through (All three steps done: Add the next line, From the first step)', 'out', 'PractiseLine', LINE,
  [['voice'], ['go', LINE], ...lineSung, ['tap', '#line-next-step'], ...lineSung, ['tap', '#line-next-step'], ...lineSung, ready('#line-done', 4000),
    ['js', `document.querySelector('#line-done').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-none-out', 'Practice a line, a song with no singing in it', 'out', 'PractiseLine', '/sing/learn/song/' + QUIET + '/line',
  [seedQuiet, ['go', '/sing/learn/song/' + QUIET + '/line'], ready('#line-none', 90000)], { after: [dropQuiet] });
addRow('speak-none-out', 'Speak it, a song with no singing in it', 'out', 'SpeakSing', '/sing/learn/song/' + QUIET + '/speak',
  [seedQuiet, ['go', '/sing/learn/song/' + QUIET + '/speak'], ready('#line-none', 90000)], { after: [dropQuiet] });
addRow('speak-no-mic-out', 'A song › Speak it › Speak it, with no mic (No microphone, so nothing was recorded)', 'out', 'SpeakSing', '/sing/learn/song/' + SONG + '/speak',
  [['nomic'], ['go', '/sing/learn/song/' + SONG + '/speak'], ['wait', `!!document.querySelector('#speak-record:not([disabled])')`, 120000], ['tap', '#speak-record'], ready('#speak-no-mic', 90000)]);

/* Sound check: the report, the test without the mic, the phone's own mic; a line made longer (Shorter);
   set-up's experience not saved */
addRow('sound-check-report-out', 'Profile › Settings › Sound check › Start (what the phone reports)', 'out', 'SoundCheck', '/profile/sound-check',
  [['voice'], ['go', '/profile/sound-check'], ready('#sound-check-go', 8000), ['tap', '#sound-check-go'], ready('#sound-report', 15000), ['sleep', 800],
    ['js', `document.querySelector('#sound-report').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('sound-check-nomic-out', 'Sound check › Test without the mic (the result)', 'out', 'SoundCheck', '/profile/sound-check',
  [['voice'], ['go', '/profile/sound-check'], ready('#test-without-mic', 8000), ['tap', '#test-without-mic'], ready('#no-mic-result', 6000),
    ['wait', `!!document.querySelector('#sound-report')`, 20000], ['sleep', 3000], ['js', `document.querySelector('#no-mic-result').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('sound-check-phone-out', "Sound check › Use the phone's mic (Now using …)", 'out', 'SoundCheck', '/profile/sound-check',
  [['voice'], ['go', '/profile/sound-check'], ready('#phone-mic', 8000), ['tap', '#phone-mic'], ready('#mic-now', 15000),
    ['js', `document.querySelector('#mic-now').scrollIntoView({ block: 'center' })`], ['sleep', 300]]);
addRow('line-longer-out', 'A song › Practice a line › Add the next line (two lines: Shorter)', 'out', 'PractiseLine', LINE,
  [['go', LINE], ['wait', `!!document.querySelector('#line-longer:not([disabled])')`, 60000], ['tap', '#line-longer'], ready('#line-shorter', 4000)]);
const START_KEEP = `localStorage.setItem('rp.shot.start', JSON.stringify(['rp.start.${UID}', 'rp.setup.${UID}'].map((k) => [k, localStorage.getItem(k)])))`;
const START_BACK = `(() => { for (const [k, v] of JSON.parse(localStorage.getItem('rp.shot.start') || '[]')) v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); localStorage.removeItem('rp.shot.start'); })()`;
addRow('start-note-in', 'Set-up › experience picked with no signal (Not saved)', 'in', 'Start', '/home/start',
  [['js', START_KEEP], ['js', START], ['go', '/home/start'], ready('#start-goals'), ['fail', '*supabase.co*'], ['tap', '#start-goals label'], ['tap', '#start-next'], ready('#start-experience'),
    ['tap', '#start-experience button'], ready('#start-note', 8000)],
  { after: [['js', START_BACK]] });

addRow('part-making-out', 'Practice a part › a part › ⋯ › 80% (the part being made slower)', 'out', 'PractisePart', '/sing/part/' + SONG + '/p/p1',
  [...partPage(), ['tap', '#part-more'], ready('#speed', 4000), ['js', "(() => { const r = document.querySelector('#speed'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, '80'); r.dispatchEvent(new Event('input', { bubbles: true })); })()"], ready('#part-making', 8000), ['js', 'scrollTo(0, 0)'], ['sleep', 200]]);

/* ---------------- 19 Dec: states never pictured before, each planted on the test phone ----------------
   A pitch that moves mid-note, sound that won't start, write failures, billing, the takes room full, price lines, the
   Team screen (and its AI parts) and the tour from Help. Signed in, the server's answers are given here for the picture
   only (nothing is written anywhere); what a row leaves on the phone is taken off in its after. */
/* a voice made here (never a recording of anyone): sine pieces [from s, to s, midi at the start, midi at the end],
   played into the app's mic by the harness mirror; atOnce false sings with the app's own sound */
const toneVoice = (segs, atOnce) => `(() => { const segs = ${segs}; const rate = 16000; const end = Math.max(...segs.map((s) => s[1])) + 1; const n = Math.ceil(end * rate);
  const b = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true);
  b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  let ph = 0, k = 0;
  for (let i = 0; i < n; i++) { const t = i / rate; while (k < segs.length && t >= segs[k][1]) k++; const s = segs[k]; if (!s || t < s[0]) continue;
    const m = s[2] + ((s[3] - s[2]) * (t - s[0])) / (s[1] - s[0]); ph += (2 * Math.PI * 440 * 2 ** ((m - 69) / 12)) / rate;
    b.setInt16(44 + i * 2, Math.round(9000 * (Math.sin(ph) + 0.35 * Math.sin(2 * ph))), true); }
  const u = new Uint8Array(b.buffer); let str = ''; for (let i = 0; i < u.length; i += 0x8000) str += String.fromCharCode(...u.subarray(i, i + 0x8000));
  window.__mirror.on = true; window.__mirror.atOnce = ${atOnce}; window.__mirror.load(btoa(str)); })()`;
/* each long note of the round sung on it, then a little under, then further under (as tests/fixline.test.mjs sags it) */
const sagRound = ['js', toneVoice(`JSON.parse(document.querySelector('#ex-start').dataset.round).flatMap(([m, t, d]) => [0, 1, 2].map((k) => [t + (k * d) / 3, t + ((k + 1) * d) / 3, m - 0.4 * k, m - 0.4 * k]))`, false)];
/* Hold the note's first note: held on it, then sliding a whole step down while still held */
const slideOff = ['js', toneVoice(`(() => { const m = JSON.parse(document.querySelector('#ex-start').dataset.parts)[0]; return [[0, 5.2, m, m], [5.2, 8.2, m, m - 2], [8.2, 16, m - 2, m - 2]]; })()`, true)];
addRow('ex-drift-out', 'Train › Sustained note › Start › long notes sung sagging (Long notes drifted. Keep them steady.)', 'out', 'ExerciseScreen', '/train/ex/sustain',
  [['js', `localStorage.setItem('rp.level.sustain', '1')`], ['go', '/train/ex/sustain'], ready('#ex-start'), sagRound, ['tap', '#ex-start'], ready('#ex-result', 120000), ready('#ex-fix', 6000),
    ['js', `document.querySelector('#ex-fix').scrollIntoView({ block: 'center' })`]]);
addRow('ex-holdnote-slid-out', 'Train › Hold the note › Start › the note held, then sliding down mid-note (its % steady, the line moving)', 'out', 'ExerciseScreen', '/train/ex/holdnote',
  [['go', '/train/ex/holdnote'], ready('#ex-start'), slideOff, ['tap', '#ex-start'], ready('#ex-next-part', 60000)]);

/* sound that would not start, or stopped by itself (ui/SoundTrouble): the phone's sound made to misbehave on this page only */
const clockStill = `Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { configurable: true, get() { return 0; } }); void 0;`;
const neverRuns = `Object.defineProperty(BaseAudioContext.prototype, 'state', { configurable: true, get() { return 'suspended'; } }); AudioContext.prototype.resume = () => new Promise(() => {}); void 0;`;
/* the tap already worn off by the time the sound wakes (a slow phone) */
const tapWornOff = `Object.defineProperty(Navigator.prototype, 'userActivation', { configurable: true, get() { return { isActive: false, hasBeenActive: true }; } }); void 0;`;
const noFiles = `(() => { const f = window.fetch; window.fetch = (u, ...a) => (/\\.(mp3|wav|ogg|m4a|webm)(\\?|$)/i.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('Failed to fetch')) : f(u, ...a)); })()`;
const troubleAt = (js, tap = ['tap', '#ex-start']) => [['go', '/train/ex/mum'], ready('#ex-start'), ['js', js], tap, ready('#sound-trouble', 30000), ['js', `document.querySelector('#sound-trouble').scrollIntoView({ block: 'center' })`]];
addRow('sound-stalled-out', "Train › Mum › Start, the phone's sound clock standing still (Sound stopped, what to do in order, Sound check) (planted)", 'out', 'ExerciseScreen', '/train/ex/mum', troubleAt(clockStill));
addRow('sound-blocked-out', "Train › Mum › Start, the phone's sound never starting (Sound didn't start, what to do in order, Sound check) (planted)", 'out', 'ExerciseScreen', '/train/ex/mum', troubleAt(clockStill + neverRuns));
addRow('sound-tap-out', "Train › Mum › Start, the tap worn off before the sound woke (Tap Start again to play) (planted)", 'out', 'ExerciseScreen', '/train/ex/mum',
  troubleAt(clockStill + neverRuns + tapWornOff));
addRow('sound-load-out', "Train › Mum › Start, the piano's sound files not loading (It didn't load. Tap Start to try again.) (planted)", 'out', 'ExerciseScreen', '/train/ex/mum', troubleAt(noFiles));

/* the time a row began, and every take this person made on the phone since then taken off (its after) */
const rowStart = ['js', `sessionStorage.setItem('rp.shot.t0', String(Date.now()))`];
const dropNewTakes = ['js', `(async () => { const t0 = Number(sessionStorage.getItem('rp.shot.t0') || Date.now()); const db = await ${IDB};
  const all = await new Promise((ok) => { const q = db.transaction('takes').objectStore('takes').getAll(); q.onsuccess = () => ok(q.result); });
  await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); all.filter((x) => x.created >= t0 - 1000).forEach((x) => t.objectStore('takes').delete(x.id)); t.oncomplete = ok; }); db.close(); })()`];
/* writes that fail: no signal at the moment of saving */
addRow('account-pass-unsent-in', "Account › a new password › Change password, with no signal (Couldn't change it)", 'in', 'Account', '/profile/account',
  [['go', '/profile/account'], ready('#new-pass'), ['sleep', 1500], ['fail', '*supabase.co*'], ['tap', '#new-pass'], ['type', 'picture-only-9'], ['tap', '#save-pass'], ready('#pass-said', 10000)]);
addRow('coach-add-unsent-in', 'Your coaches › Add a coach › an email › Connect, with no signal (Not sent)', 'in', 'Coaches', '/profile/coaches/add',
  [['go', '/profile/coaches/add'], ready('#coach-email'), ['sleep', 1000], ['fail', '*supabase.co*'], ['tap', '#coach-email'], ['type', 'coach@example.com'], ['tap', '#coach-connect'], ready('#coach-said', 10000)]);
/* a program under way on the account (its answer given here), six days in */
const ymd = (daysAgo) => { const d = new Date(Date.now() - daysAgo * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const RUN_ON = ['program_runs\\?select', [{ id: '00000000-0000-4000-8000-0000000000b1', program: 'pitchtop', started_on: ymd(6), adjust: 'ask', moves: {}, baseline: { top: 67 }, ended_at: null }], 'GET'];

/* billing (test accounts only; off in the live app): the account's plan as my_plan would answer it, given here */
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString();
const PLAN_B = { billing_on: false, can_open: true, access: 'planB', plan: 'planB', interval: 'month', status: 'active', renews_at: inDays(20), ends_at: null, grace_until: null,
  has_customer: true, paused_until: null, paying_since: inDays(-40), sale: null, group: false, data: null, trial: null };
const FREE_PLAN = { ...PLAN_B, access: 'free', plan: null, interval: null, status: null, renews_at: null, has_customer: false, paying_since: null };
const planIs = (p, more = []) => readOnly([['rpc/my_plan(\\?|$)', p, 'POST'], ...more]);
addRow('home-plan-ended-in', 'Home, a plan that ended (scores and takes kept until a day, Pick a plan, the downloads) (planted)', 'in', 'HomePage', '/home',
  [planIs({ ...FREE_PLAN, data: { state: 'hidden', delete_on: inDays(40), warn: false } }), ['go', '/home'], ready('#plan-ended', 10000), ['js', `document.querySelector('#plan-ended').scrollIntoView({ block: 'center' })`]]);
addRow('home-plan-ended-warn-in', 'Home, a plan that ended, its last week (deleted for good on a day) (planted)', 'in', 'HomePage', '/home',
  [planIs({ ...FREE_PLAN, data: { state: 'hidden', delete_on: inDays(5), warn: true } }), ['go', '/home'], ready('#plan-ended-warn', 10000), ['js', `document.querySelector('#plan-ended').scrollIntoView({ block: 'center' })`]]);
const TAKES3 = ['shot-e0', 'shot-e1', 'shot-e2'];
addRow('home-plan-ended-saving-in', 'Home, a plan that ended › Download my takes (Saving 1 of 3, Stop) (planted)', 'in', 'HomePage', '/home',
  [planIs({ ...FREE_PLAN, data: { state: 'hidden', delete_on: inDays(40), warn: false } }), ...TAKES3.map((id) => putTake(id, `owner: '${UID}', free: true`)), ['go', '/home'], ready('#plan-ended-takes', 10000),
    ['tap', '#plan-ended-takes'], ready('#plan-ended-progress', 4000), ['js', `document.querySelector('#plan-ended').scrollIntoView({ block: 'center' })`]],
  { after: TAKES3.map((id) => dropTake(id)) });
addRow('home-plan-ended-said-in', "Home, a plan that ended › Download my takes, finished with one that couldn't be fetched (That did not download. Try again.) (planted)", 'in', 'HomePage', '/home',
  [planIs({ ...FREE_PLAN, data: { state: 'hidden', delete_on: inDays(40), warn: false } }), ...TAKES3.map((id) => putTake(id, `owner: '${UID}', free: true`)), ['go', '/home'], ready('#plan-ended-takes', 10000),
    ['tap', '#plan-ended-takes'], ready('#plan-ended-said', 15000), ['js', `document.querySelector('#plan-ended').scrollIntoView({ block: 'center' })`]],
  { after: TAKES3.map((id) => dropTake(id)) });
addRow('home-sale-ending-in', 'Home, the half price ending within a month (Your half price ends …) (planted)', 'in', 'HomePage', '/home',
  [planIs({ ...PLAN_B, sale: { n: 12, ends_at: inDays(25), tell: true } }), ['go', '/home'], ready('#sale-ending', 10000), ['js', `document.querySelector('#sale-ending').scrollIntoView({ block: 'center' })`]]);
addRow('home-trial-ended-in', 'Home, a trial that ended with no answer yet (Pick a plan, Stay on free) (planted)', 'in', 'HomePage', '/home',
  [planIs({ ...FREE_PLAN, trial: { started_at: inDays(-16), ends_at: inDays(-2), running: false, choice: null } }), ['go', '/home'], ready('#trial-ended', 10000),
    ['js', `document.querySelector('#trial-ended').scrollIntoView({ block: 'center' })`]]);
addRow('billing-planb-in', 'Profile › Plan, paying for Plan B (renews on a day, Manage, the trial used) (planted)', 'in', 'Billing', '/profile/billing',
  [planIs({ ...PLAN_B, trial: { started_at: inDays(-60), ends_at: inDays(-46), running: false, choice: 'pay' } }), ['go', '/profile/billing'], ready('#billing-renews', 10000)]);
addRow('billing-ending-in', 'Profile › Plan, Plan B canceled (yours until a day) (planted)', 'in', 'Billing', '/profile/billing',
  [planIs({ ...PLAN_B, renews_at: null, ends_at: inDays(12), status: 'canceled' }), ['go', '/profile/billing'], ready('#billing-ends', 10000)]);
addRow('billing-grace-in', "Profile › Plan, a payment that didn't go through (kept until a day) (planted)", 'in', 'Billing', '/profile/billing',
  [planIs({ ...PLAN_B, status: 'past_due', renews_at: null, grace_until: inDays(6) }), ['go', '/profile/billing'], ready('#billing-grace', 10000)]);
addRow('billing-trial-on-in', 'Profile › Plan, a trial running (Trial until a day) (planted)', 'in', 'Billing', '/profile/billing',
  [planIs({ ...PLAN_B, has_customer: false, paying_since: null, renews_at: null, status: 'trialing', trial: { started_at: inDays(-3), ends_at: inDays(11), running: true, choice: null } }),
    ['go', '/profile/billing'], ready('#billing-trial', 10000)]);
addRow('billing-paused-in', 'Profile › Plan, paused (Paused until a day) (planted)', 'in', 'Billing', '/profile/billing',
  [planIs({ ...PLAN_B, paused_until: inDays(45) }), ['go', '/profile/billing'], ready('#billing-paused', 10000), ['js', `document.querySelector('#billing-paused').scrollIntoView({ block: 'center' })`]]);
addRow('billing-paid-in', "Profile › Plan, back from the card page having paid (Thanks. Your plan updates in a moment.)", 'in', 'Billing', '/profile/billing',
  [planIs(PLAN_B), ['go', '/profile/billing?paid=1'], ready('#billing-said', 10000), ['js', `document.querySelector('#billing-said').scrollIntoView({ block: 'center' })`]]);
addRow('billing-not-paid-in', 'Profile › Plan, back from the card page without paying (No charge was made.)', 'in', 'Billing', '/profile/billing',
  [planIs(FREE_PLAN), ['go', '/profile/billing?paid=0'], ready('#billing-said', 10000), ['js', `document.querySelector('#billing-said').scrollIntoView({ block: 'center' })`]]);
addRow('billing-offline-in', 'Profile › Plan › Plan A monthly, with no signal (No signal. Try again.)', 'in', 'Billing', '/profile/billing',
  [planIs(FREE_PLAN), ['go', '/profile/billing'], ready('#buy-planA-month', 10000), ['tap', '#buy-planA-month'], ready('#billing-said', 10000), ['js', `document.querySelector('#billing-said').scrollIntoView({ block: 'center' })`]]);
const OWNER_ROLE = ['rpc/my_role(\\?|$)', { role: 'owner', powers: [] }, 'POST'];
addRow('billing-owner-in', 'Profile › Plan, as the owner (Set up test prices) (planted)', 'in', 'Billing', '/profile/billing',
  [planIs(FREE_PLAN, [OWNER_ROLE]), ['go', '/profile/billing'], ready('#billing-setup', 10000), ['js', `document.querySelector('#billing-setup').scrollIntoView({ block: 'center' })`]]);
addRow('cancel-keep-in', 'Profile › Plan › Pause or cancel, paying over a year (Stay for a discount) (planted)', 'in', 'CancelPlan', '/profile/billing/cancel',
  [planIs({ ...PLAN_B, paying_since: inDays(-400) }), ['go', '/profile/billing/cancel'], ready('#cancel-keep', 10000)]);
addRow('cancel-paused-in', 'Profile › Plan › Pause or cancel, while paused (Come back now) (planted)', 'in', 'CancelPlan', '/profile/billing/cancel',
  [planIs({ ...PLAN_B, paused_until: inDays(45) }), ['go', '/profile/billing/cancel'], ready('#cancel-resume', 10000)]);
addRow('cancel-done-in', 'Pause or cancel › Cancel my plan (Canceled. Yours until a day.) (the answer planted, nothing sent)', 'in', 'CancelPlan', '/profile/billing/cancel',
  [planIs(PLAN_B, [['functions/v1/billing', { ok: true }, 'POST']]), ['go', '/profile/billing/cancel'], ready('#cancel-now', 10000), ['tap', '#cancel-now'], ready('#cancel-said', 10000)]);
addRow('cancel-offline-in', 'Pause or cancel › Pause for 1 month, with no signal (No signal. Try again.)', 'in', 'CancelPlan', '/profile/billing/cancel',
  [planIs(PLAN_B), ['go', '/profile/billing/cancel'], ready('#pause-1', 10000), ['tap', '#pause-1'], ready('#cancel-said', 10000)]);

/* the takes room full (ui/TakeFullNote), and the price lines with no row: Plan A's 25 takes kept on the phone */
const FULL25 = Array.from({ length: 25 }, (_, i) => 'shot-f' + i);
const seedOwnTakes = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
  ${JSON.stringify(FULL25)}.forEach((id, i) => t.objectStore('takes').put({ id, owner: '${UID}', songId: 'free', songTitle: 'Picture take ' + (i + 1), created: Date.now() - (i + 1) * 3600e3,
    audio: new Blob([new Uint8Array(2048)], { type: 'audio/wav' }), seconds: 4, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true }));
  t.oncomplete = ok; }); db.close(); })()`];
const dropOwnTakes = ['js', `(async () => { const db = await ${IDB}; await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); ${JSON.stringify(FULL25)}.forEach((id) => t.objectStore('takes').delete(id)); t.oncomplete = ok; }); db.close(); })()`];
addRow('take-full-in', 'Free sing › sung › Keep › Save, previewing Plan A with its 25 takes kept (Your plan keeps 25 takes, Plan B and its price, OK) (planted)', 'in', 'FreeSing', '/sing/free',
  [planIs(FREE_PLAN), rowStart, ['plan', 'planA'], seedOwnTakes, ['voice'], ['go', '/sing/free'], ready('#free-start'), ['tap', '#free-start'], ['sleep', 4000], ['tap', '#free-start'], ready('#free-keep', 8000),
    ['tap', '#free-keep'], ready('#free-save', 4000), ['tap', '#free-save'], ready('#take-full', 8000),
    /* Build 21: nothing kept, so it never says "Kept" */
    ['sleep', 600], ['wait', `!document.querySelector('main').innerText.includes('Kept: ')`, 1000]], { after: [dropOwnTakes, dropNewTakes] });
/* an exercise open on the free plan this week (the weekly set changes each week): the first sung, scored one found in the categories */
const openFreeEx = ['js', `(async () => { const timed = ${JSON.stringify([...TIMED])}; for (const c of ['tone', 'pitch', 'range', 'agility', 'words']) { location.hash = '#/train/cat/' + c;
  await new Promise((ok) => setTimeout(ok, 700)); const b = [...document.querySelectorAll('.ex-row')].find((r) => r.querySelector('.ex-go') && !timed.includes(r.id.slice(3)));
  if (b) { b.click(); return; } } })()`];
addRow('take-full-free-in', 'Train › an exercise open on free › sung › Save take, previewing free (Saving takes needs a paid plan, Plan A and its price, OK)', 'in', 'ExerciseScreen', '/train/ex/mum',
  [planIs(FREE_PLAN), rowStart, ['plan', 'free'], ['voice'], ['go', '/train'], openFreeEx, ready('#ex-start'), ['result'], ready('#ex-take-save', 6000), ['tap', '#ex-take-save'], ready('#take-full', 8000),
    /* Build 21: nothing saved, so Save take still offers to save it (never "Take saved") */
    ['sleep', 600], ['wait', `document.querySelector('#ex-take-save')?.textContent === 'Save take'`, 1000]],
  { after: [...sessionTidy, dropNewTakes] });
addRow('program-limit-in', 'Home, a 30-day program past its third day, previewing free (The free plan has the first 3 days, Plan A and its price) (planted)', 'in', 'HomePage', '/home',
  [['plan', 'free'], planIs(FREE_PLAN, [RUN_ON]), ['go', '/home'], ready('#program-limit', 10000), ['js', `document.querySelector('#program-limit').scrollIntoView({ block: 'center' })`]], { after: sessionTidy });

addRow('take-playlist-locked-in', "Library › Your takes › a take's ⋯ › Add to playlist, previewing free (New playlist, locked: Plan A and its price) (planted)", 'in', 'Library', '/library/takes/free',
  [planIs(FREE_PLAN), ['plan', 'free'], putTake('shot-pl-t1', `owner: '${UID}', free: true`), ['go', '/library/takes/free'], ready('.take-more', 8000), ['tap', '.take-more'], ready('.take-playlist', 4000), ['tap', '.take-playlist'],
    ready('.playlist-pick .lock-price', 4000)], { after: [dropTake('shot-pl-t1')] });

/* the line on what to fix, signed in, in a program (the account's run given here): its change to the plan not sent */
addRow('fix-unsent-in', "A program › Sustained note sung with the long notes sagging › Add Hold the note to my plan › This week, with no signal (Not sent yet) (planted)", 'in', 'ExerciseScreen', '/train/ex/sustain',
  [planIs(FREE_PLAN, [RUN_ON]), rowStart, ['js', `localStorage.setItem('rp.level.sustain', '1')`], ['go', '/home'], ready('#today[data-from="program"]', 10000), ['go', '/train/ex/sustain'], ready('#ex-start'), sagRound, ['tap', '#ex-start'], ready('#ex-result', 120000),
    ready('#fix-add', 6000), ['tap', '#fix-add'], ready('#fix-this-week', 4000), ['tap', '#fix-this-week'], ready('#fix-unsent', 8000), ['js', `document.querySelector('#ex-fix').scrollIntoView({ block: 'center' })`]],
  { after: [...sessionTidy, dropNewTakes] });

/* Team, and its AI parts (ui/TeamAi): the owner's and an admin's view, every answer given here (sample names and counts) */
const rpc = (fn, body) => ['rpc/' + fn + '(\\?|$)', body, 'POST'];
const T_TEAM = [{ id: 'shot-t1', role: 'owner', name: 'Sample owner', powers: [] }, { id: 'shot-t2', role: 'admin', name: 'Sample helper', powers: ['help_users', 'remove_users'] },
  { id: 'shot-t3', role: 'content_designer', name: 'Sample designer', powers: [] }];
const T_LOG = [{ at: inDays(-1), action: 'set_power', who: 'Sample owner', target: 'Sample helper' }, { at: inDays(-3), action: 'give_role', who: 'Sample owner', target: 'Sample designer' }];
const T_OVERVIEW = { signups: { today: 2, week: 9, month: 31 }, practised_week: 14, ai_usd: { week: 1.23, month: 4.56 }, splits: { today: 1, week: 6, month: 20 }, splits_counted_from: '2026-12-01' };
const T_DAYS = [{ day: ymd(1), calls: 42, accounts: 7, failed: 0, est_usd: 0.1234 }, { day: ymd(2), calls: 35, accounts: 6, failed: 1, est_usd: 0.0981 }];
const T_LIMITS = { enabled: true, daily_calls: 40, daily_plans: 3, burst_per_minute: 6 };
const T_HELP = [{ id: 'shot-h1', question: 'How do I find my range again?', reason: 'asked_person', created_at: inDays(-0.2), who: 'Sample singer' }];
const teamAs = (role, o = {}) => readOnly([rpc('my_role', role), rpc('team', T_TEAM), rpc('admin_log_recent', T_LOG), rpc('owner_overview', T_OVERVIEW),
  rpc('billing_overview', { planA: 3, planB: 5, planC: 1, in_grace: 0, billing_on: false, sale: 9, sale_limit: 1000 }), rpc('ai_usage_days', o.days ?? T_DAYS), rpc('ai_limits', T_LIMITS),
  rpc('help_requests_open', o.help ?? T_HELP), rpc('split_limit', 5), ...(o.more ?? [])]);
const OWNER = { role: 'owner', powers: [] };
const ADMIN = { role: 'admin', powers: ['help_users', 'remove_users'] };
const teamAt = (sel) => ['js', `document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'start' })`];
addRow('profile-team-in', 'Profile, as the owner (Team) (planted)', 'in', 'ProfilePage', '/profile', [readOnly([rpc('my_role', OWNER)]), ['go', '/profile'], ready('#go-team', 10000), ['js', `document.querySelector('#go-team').scrollIntoView({ block: 'center' })`]]);
addRow('team-owner-in', "Profile › Team, as the owner (the team, each helper's powers) (planted)", 'in', 'Team', '/profile/team', [teamAs(OWNER), ['go', '/profile/team'], ready('#team-list .team-member', 10000), ready('#team-log', 10000)]);
addRow('team-owner-tools-in', 'Profile › Team, as the owner, further down (an email, and every tool) (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER), ['go', '/profile/team'], ready('#team-tools', 10000), teamAt('#team-tools')]);
addRow('team-help-in', 'Profile › Team, an open help request (its answer, Send, Close) (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER), ['go', '/profile/team'], ready('.help-request', 10000), teamAt('#team-help')]);
addRow('team-help-none-in', 'Profile › Team, no open help requests (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER, { help: [] }), ['go', '/profile/team'], ready('#help-none', 10000), teamAt('#team-help')]);
addRow('team-overview-in', "Profile › Team, the owner's overview (sign-ups, practice, AI cost, splits, the free tier, paying) (planted)", 'in', 'Team', '/profile/team',
  [teamAs(OWNER), ['go', '/profile/team'], ready('#team-overview', 10000), ready('#overview-sale', 10000), teamAt('#team-overview')]);
addRow('team-ai-in', 'Profile › Team, AI use by day and the AI limits (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER), ['go', '/profile/team'], ready('#ai-limits', 10000), teamAt('#team-ai')]);
addRow('team-ai-none-in', 'Profile › Team, no AI use yet (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER, { days: [] }), ['go', '/profile/team'], ready('#ai-usage-none', 10000), teamAt('#team-ai')]);
addRow('team-ai-said-in', 'Profile › Team › Save limits, with no signal (its line)', 'in', 'Team', '/profile/team',
  [teamAs(OWNER), ['go', '/profile/team'], ready('#ai-limits-save', 10000), ['tap', '#ai-limits-save'], ready('#ai-limits-said', 10000), teamAt('#ai-limits')]);
addRow('team-split-in', 'Profile › Team, song splits per person per day (planted)', 'in', 'Team', '/profile/team', [teamAs(OWNER), ['go', '/profile/team'], ready('#split-limit', 10000), teamAt('#split-limit')]);
addRow('team-split-said-in', 'Profile › Team › song splits › Save limits, with no signal (its line)', 'in', 'Team', '/profile/team',
  [teamAs(OWNER), ['go', '/profile/team'], ready('#split-save', 10000), ['tap', '#split-save'], ready('#split-said', 10000), teamAt('#split-limit')]);
addRow('team-admin-in', 'Profile › Team, as an admin with Help users and Remove users on (only those tools) (planted)', 'in', 'Team', '/profile/team', [teamAs(ADMIN), ['go', '/profile/team'], ready('#team-tools', 10000)]);
addRow('team-close-sure-in', 'Profile › Team › Close their account (are you sure) (planted)', 'in', 'Team', '/profile/team',
  [teamAs(OWNER), ['go', '/profile/team'], ready('#team-close', 10000), ['tap', '#team-close'], ready('#team-close-sure', 4000)]);
addRow('team-looked-in', 'Profile › Team › an email › Look up to help, a stopped account (what was found, Let back in) (planted)', 'in', 'Team', '/profile/team',
  [teamAs(OWNER, { more: [rpc('admin_look', { email: 'singer@example.com', name: 'Sample singer', plan: 'free', stopped: true })] }), ['go', '/profile/team'], ready('#team-email', 10000),
    ['tap', '#team-email'], ['type', 'singer@example.com'], ['tap', '#team-look'], ready('#team-looked', 10000), teamAt('#team-tools')]);
addRow('team-said-offline-in', 'Profile › Team › an email › Stop them signing in, with no signal (its line)', 'in', 'Team', '/profile/team',
  [teamAs(OWNER), ['go', '/profile/team'], ready('#team-email', 10000), ['tap', '#team-email'], ['type', 'singer@example.com'], ['tap', '#team-stop'], ready('#team-said', 10000), teamAt('#team-tools')]);

/* the tour again, from Help (signed out and in), and its last step signed in */
addRow('tour-replay-out', 'Profile › Help › Replay the tour (Home, its first step)', 'out', 'Tour', '/home', [['go', '/profile/help'], ready('#help-tour'), ['tap', '#help-tour'], ready('#tour-line', 8000)],
  { after: [['js', `localStorage.removeItem('rp.tour')`]] });
addRow('tour-replay-in', 'Profile › Help › Replay the tour, signed in (Home, its first step)', 'in', 'Tour', '/home', [['go', '/profile/help'], ready('#help-tour'), ['tap', '#help-tour'], ready('#tour-line', 8000)],
  { after: [['js', `localStorage.removeItem('rp.tour')`]] });
addRow('tour-canta-in', "The tour's last step, signed in (Canta, Done)", 'in', 'Tour', '/home', [['js', `localStorage.setItem('rp.tour', '5')`], ['go', '/home'], ready('#tour-line', 8000)],
  { after: [['js', `localStorage.removeItem('rp.tour')`]] });

/* @@MORE@@ */

/* Build 20 (Robert, 18 Dec): every state of the song player uses the standard layout, so it is held to every screen test
   like any other screen; nothing in it is held any longer */
/* the rows above from Build 20, Part 2, item 5, each put after its screen's last row */
for (const r of added) {
  let at = -1;
  rows.forEach((x, i) => { if (x.screen === r.screen) at = i; });
  rows.splice(at < 0 ? rows.length : at + 1, 0, r);
}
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
