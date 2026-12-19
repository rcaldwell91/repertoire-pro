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
  [...openEdit([['my_exercises\\?id=eq', [], 'PATCH']]), ['tap', '#mine-faster'], ['tap', '#mine-save'], ready('#mine-edit-said', 8000)]);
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
both('songs-song-removed', 'Sing › Learn a song › Edit the list › Remove (Undo)', 'SongList', '/sing/learn', [['go', '/sing/learn'], ready('#songs-edit', 6000), ['tap', '#songs-edit'], ['tap', `#remove-${SONG}`], ready('#song-undo', 4000)]);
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
row('song-toolong-in', 'A song over 15 minutes (Over 15 minutes. Pick a shorter song.)', 'in', 'SongScreen', '/sing/learn/song/shot-split', songIn({ state: 'problem', problem: 'too-long' }));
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

/* Build 20 (Robert, 18 Dec): every state of the song player uses the standard layout, so it is held to every screen test
   like any other screen; nothing in it is held any longer */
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
