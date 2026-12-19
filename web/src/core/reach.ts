/* Every action in docs/actions.md, and how a singer gets to it from the new screens (Robert, 13 Dec, Build 15:
   "Every action in web/docs/actions.md must still be reachable after this build. Add a check that walks each one
   from the new screens").

   Each row of docs/actions.md marked there or built has one entry here, by its heading and its Action cell:
   - taps + see: the walk. It starts on Home and only ever taps what is on the screen (the tab bar, your picture,
     buttons, rows); `see` is the action's own control, which must be in view and tappable at the end.
     tests/reach.test.mjs walks every one in the built app at phone size.
   - self: nothing to tap, because the app does it by itself (a split carries on, a take comes down on another
     phone); the check named proves it.
   - own: the control shows only in a state this walk cannot make honestly (a plan that ended, a split under way,
     a week that is ready); the check named makes that state and taps the control on the new screens.
   src/core/reach.test.ts holds the list to the doc, both ways. */

export type Step =
  | string                                  /* tap this */
  | { readonly press: string }              /* hold a finger on this (a long press) */
  | { readonly type: string }               /* type into what has focus */
  | { readonly wait: string };              /* wait until this is on the screen */

export interface Reach {
  readonly thing: string;
  readonly action: string;
  /** who walks: a singer signed out with songs and takes on the phone (the default), one signed in (the test
      singer, whose coach is the test coach), or a new person who has only found their range */
  readonly who?: 'out' | 'in' | 'new';
  readonly taps?: readonly Step[];
  readonly see?: string;
  /** taps after the control was seen, to put the phone back as it was (Undo) */
  readonly after?: readonly Step[];
  readonly self?: string;
  readonly own?: string;
  /** with self or own: why there is no walk */
  readonly why?: string;
  /** nothing to tap, and no check proves it yet: said plainly, and listed in the report under "Not checked" */
  readonly unproved?: string;
}

/* the ways in, from Home */
const SING = '#tab-sing';
const LIBRARY = [SING, '#door-library'] as const;
const TAKES = [...LIBRARY, '#library-switch-takes'] as const;
const PLAYLISTS = [...LIBRARY, '#library-switch-playlists'] as const;
const PROFILE = '#go-profile';
const SETTINGS = [PROFILE, '#go-settings'] as const;
const ACCOUNT = [...SETTINGS, '#go-account'] as const;
const SETUP = [...SETTINGS, '#go-setup'] as const;
const PROGRAMS = ['#session-change', '#change-programs'] as const;
const EXERCISE = ['#tab-train', '#train-switch-ex', '#cat-breath', '#ex-hiss'] as const;
const SESSION = ['#go-coach', '#coach-mins .choice', '#coach-feel .choice'] as const;
const song = (id: string) => `.lib-row[data-song="${id}"]`;
const take = (id: string) => `.take-row[data-take="${id}"]`;

/* the songs and takes the walk's phone holds (tests/reach.test.mjs puts them there, real voices) */
export const REACH_SONGS = ['rc-a', 'rc-b', 'rc-c'] as const;
export const REACH_TAKES = { free: 'rc-free', songFirst: 'rc-s1', songLater: 'rc-s2' } as const;

export const REACH: readonly Reach[] = [
  /* Songs */
  { thing: 'Songs', action: 'Add', who: 'in', taps: [...LIBRARY], see: '#library-add' },
  { thing: 'Songs', action: 'Name from the file', self: 'songlist:add-clean-name', why: 'the name is made when the song is added' },
  { thing: 'Songs', action: 'Add a song up to 15 minutes', who: 'in', taps: [...LIBRARY], see: '#library-add' },
  { thing: 'Songs', action: 'Open', taps: [...LIBRARY, song('rc-a') + ' .lib-learn'], see: '#song-play' },
  { thing: 'Songs', action: 'Play', taps: [...LIBRARY], see: song('rc-a') + ' .lib-play' },
  { thing: 'Songs', action: 'Rename', taps: [...LIBRARY, { press: song('rc-a') + ' .lib-name' }, '.song-rename-go'], see: '#song-name-rc-a' },
  { thing: 'Songs', action: 'Reorder', taps: [...LIBRARY, song('rc-b') + ' .lib-more'], see: '.song-up' },
  { thing: 'Songs', action: 'Delete, with Undo', taps: [...LIBRARY, song('rc-c') + ' .lib-more', '.song-remove'], see: '#song-undo', after: ['#song-undo'] },
  { thing: 'Songs', action: 'Move off the list', own: 'billing:song-list-cap', why: 'only where a plan limits the list' },
  { thing: 'Songs', action: 'Practice a part of a song', taps: [...LIBRARY, song('rc-a') + ' .lib-more', '.song-part', '.parts-row .btn-small'], see: '#part-sing' },
  { thing: 'Songs', action: 'A split that stopped partway', self: 'songlist:resume-first30', why: 'it carries on by itself when the app opens' },
  { thing: 'Songs', action: 'Cancel a split under way', own: 'songlist:split-stop', why: 'Stop shows only while a song is splitting' },

  /* Takes */
  { thing: 'Takes', action: 'Make', taps: [SING, '#door-free'], see: '#free-start' },
  { thing: 'Takes', action: 'Find', taps: [...TAKES], see: '#folder-free' },
  { thing: 'Takes', action: 'Open, hear', taps: [...TAKES, '#folder-free'], see: take('rc-free') + ' .take-hear' },
  { thing: 'Takes', action: 'Rename', taps: [...TAKES, '#folder-free', take('rc-free') + ' .take-more', '.take-rename-go'], see: '#take-name-rc-free' },
  { thing: 'Takes', action: 'Delete, with Undo', taps: [...TAKES, '#folder-free', take('rc-free') + ' .take-more', '.take-delete', '.take-delete-yes'], see: '#library-undo', after: ['#library-undo'] },
  { thing: 'Takes', action: 'Deleted with no signal', self: 'songlist:take-delete-later', why: 'the account\'s copy goes by itself once the phone is back' },
  { thing: 'Takes', action: 'Download', taps: [...TAKES, '#folder-free', take('rc-free') + ' .take-more'], see: '.take-download' },
  { thing: 'Takes', action: 'Hide', taps: [...TAKES, '#folder-free', take('rc-free') + ' .take-more'], see: '.take-hide' },
  { thing: 'Takes', action: 'Send to a coach', own: 'yourtakes:lib-send-any', why: 'shows only for a singer with a coach, on a take of their own on the account' },
  { thing: 'Takes', action: 'Add to a playlist', taps: [...TAKES, '#folder-free', take('rc-free') + ' .take-more'], see: '.take-playlist' },
  { thing: 'Takes', action: 'Share in a duo or family', own: 'billing:group-page', why: 'only for a singer in a duo or family' },
  { thing: 'Takes', action: 'Another account on the same phone', self: 'songlist:takes-own', why: 'nothing to tap: another account\'s takes are not listed' },
  { thing: 'Takes', action: 'On another phone', self: 'takes:take-new-phone', why: 'the account\'s takes come down by themselves' },

  /* Befores */
  { thing: 'Befores', action: 'Make, choose another, compare', taps: [...TAKES, '#folder-learn', take('rc-s2') + ' .take-more'], see: '.take-make-before' },
  { thing: 'Befores', action: 'Clear the choice', taps: [...TAKES, '#folder-learn', take('rc-s1') + ' .take-more'], see: '.take-clear-before' },
  { thing: 'Befores', action: 'On another phone', self: 'songlines:before-new-phone', why: 'the choice is on the account' },

  /* Scores and results */
  { thing: 'Scores and results', action: 'Make', taps: [...EXERCISE], see: '#ex-start' },
  { thing: 'Scores and results', action: 'Find', taps: [PROFILE, '#go-progress'], see: '#months' },
  { thing: 'Scores and results', action: 'Hidden when a plan stops', self: 'billing:data-hidden', why: 'nothing to tap: the app hides them' },
  { thing: 'Scores and results', action: 'Download', own: 'billing:plan-ended', why: 'the card shows only after a plan has ended' },
  { thing: 'Scores and results', action: 'On another phone', self: 'train:vibrato-online', why: 'they come down by themselves' },

  /* Levels and Level-up tests */
  { thing: 'Levels and Level-up tests', action: 'See your level, and what each level needs', taps: [PROFILE, '#go-xp'], see: '#xp-need' },
  { thing: 'Levels and Level-up tests', action: 'Take a Level-up test', own: 'xp:xp-pass', why: 'the button shows only when the bar is full' },
  { thing: 'Levels and Level-up tests', action: 'Placement tests', who: 'new', taps: ['#go-start', '#start-next', '#exp-2'], see: '#welcome-place' },
  { thing: 'Levels and Level-up tests', action: 'On another phone', unproved: 'worked out again from the account\'s results by itself; read in the code, no check of its own' },
  { thing: 'Levels and Level-up tests', action: 'A test under way, app closed', self: 'wayout:check-resume', why: 'Home offers to carry on by itself' },

  /* XP */
  { thing: 'XP', action: 'Earn', self: 'xp:xp-warmup', why: 'earned by itself when a warm-up, exercise, lesson or session is done' },
  { thing: 'XP', action: 'See the bar', taps: [], see: '#xp-bar' },
  { thing: 'XP', action: 'See the numbers', taps: [PROFILE], see: '#xp-numbers' },
  { thing: 'XP', action: 'How XP works', taps: [PROFILE, '#go-xp'], see: '#xp-earn' },
  { thing: 'XP', action: 'Earned with no signal', self: 'xp:xp-sent-later', why: 'sent by itself once the phone is back' },
  { thing: 'XP', action: 'On another phone', self: 'xp:xp-account', why: 'comes down by itself' },

  /* Programs and Canta's plans */
  { thing: 'Programs and Canta\'s plans', action: 'Start a preset or a plan built by Canta', taps: [...PROGRAMS], see: '#program-pick' },
  { thing: 'Programs and Canta\'s plans', action: 'Started with no signal', self: 'tracking:run-later', why: 'reaches the account by itself' },
  { thing: 'Programs and Canta\'s plans', action: 'Change the plan (Canta, 1 to 5 a day by plan)', who: 'in', taps: ['#assistant-open'], see: '#assistant-text' },
  { thing: 'Programs and Canta\'s plans', action: 'End', own: 'programs:end-program', why: 'shows only while a program is under way' },
  { thing: 'Programs and Canta\'s plans', action: 'Change "by itself / asks first" after starting', taps: [...SETTINGS], see: '#canta-ask' },
  { thing: 'Programs and Canta\'s plans', action: 'Past programs', own: 'small:programs-past', why: 'Past shows only once a program has ended' },
  { thing: 'Programs and Canta\'s plans', action: 'Delete a plan built by Canta', own: 'small:plan-delete', why: 'shows only once Canta has built a plan for a signed-in singer' },
  { thing: 'Programs and Canta\'s plans', action: 'Download', own: 'billing:plan-ended', why: 'the card shows only after a plan has ended' },

  /* Daily check-ins */
  { thing: 'Daily check-ins', action: 'Make', own: 'programs:checkin-one-screen', why: 'offered only once a program\'s day is done' },
  { thing: 'Daily check-ins', action: 'Saved with no signal', self: 'tracking:checkin-later', why: 'sent by itself once the phone is back' },
  { thing: 'Daily check-ins', action: 'See past ones', taps: [PROFILE, '#go-progress'], see: '#go-past-weeks' },

  /* Weekly wrap-ups */
  { thing: 'Weekly wrap-ups', action: 'Rate a week, rate again', own: 'weeks:wrapup-card', why: 'Home shows "Your week is ready" only after a week with practice' },
  { thing: 'Weekly wrap-ups', action: 'Past weeks', taps: [PROFILE, '#go-progress'], see: '#go-past-weeks' },

  /* Reminders */
  { thing: 'Reminders', action: 'Turn on, change times, turn off', who: 'in', taps: [...SETUP], see: '#reminder-0' },
  { thing: 'Reminders', action: 'Signing out', self: 'songlist:signout-reminders', why: 'this phone stops getting them by itself' },

  /* Set-up answers */
  { thing: 'Set-up answers', action: 'Answer, change, skip', taps: [...SETUP], see: '#setup-done' },
  { thing: 'Set-up answers', action: 'Another account on the same phone', self: 'songlist:setup-own', why: 'nothing to tap: each account\'s answers are its own' },
  { thing: 'Set-up answers', action: 'On another phone', unproved: 'the account\'s answers come down by themselves; read in the code, no check of its own' },
  { thing: 'Set-up answers', action: 'The range, on another phone', self: 'tracking:home-range-later', why: 'it comes down by itself' },
  { thing: 'Set-up answers', action: 'Measure the range again', taps: ['#tab-train', '#train-switch-ex', '#cat-range', '#ex-rangecheck'], see: '#ex-start' },

  /* The tour */
  { thing: 'The tour', action: 'Replay', taps: [PROFILE, '#go-help'], see: '#help-tour' },
  { thing: 'The tour', action: 'Skip', own: 'home:tour', why: 'Skip shows only while the tour runs' },

  /* The account */
  { thing: 'The account', action: 'Make', taps: [PROFILE, '#profile-sign-in', '#go-make-account'], see: '#make-account' },
  { thing: 'The account', action: 'Sign in', taps: [PROFILE, '#profile-sign-in'], see: '#sign-in' },
  { thing: 'The account', action: 'Change password', who: 'in', taps: [...ACCOUNT, '#new-pass', { type: 'a new password 1' }], see: '#save-pass' },
  { thing: 'The account', action: 'Change name, username', who: 'in', taps: [...ACCOUNT], see: '#save-names' },
  { thing: 'The account', action: 'Sign out', who: 'in', taps: [...ACCOUNT], see: '#sign-out' },
  { thing: 'The account', action: 'Delete', who: 'in', taps: [...ACCOUNT, '#go-delete-account'], see: '#del-start' },
  { thing: 'The account', action: 'Change picture', who: 'in', taps: [PROFILE, '#picture-open'], see: '#picture-choose' },

  /* The plan and the trial */
  { thing: 'The plan and the trial (billing off)', action: 'Subscribe, trial, pause, discount, cancel', who: 'in', taps: [PROFILE, '#go-billing'], see: '#billing-preview' },
  { thing: 'The plan and the trial (billing off)', action: 'Cancel', own: 'billing:cancel-screen', why: 'shows only for an account with a plan' },

  /* Duo and family */
  { thing: 'Duo and family (billing off)', action: 'Make, join, code', who: 'in', taps: [...SETTINGS, '#go-group'], see: '#make-duo' },
  { thing: 'Duo and family (billing off)', action: 'Leave, end, remove someone', own: 'billing:group-asks', why: 'only for a singer in a duo or family' },
  { thing: 'Duo and family (billing off)', action: 'Share an exercise or a take; take it back', own: 'billing:group-page', why: 'only for a singer in a duo or family' },

  /* Canta */
  { thing: 'Canta (the assistant, Help)', action: 'Ask', who: 'in', taps: ['#assistant-open', '#assistant-text', { type: 'What is Today\'s session?' }], see: '#assistant-send' },
  { thing: 'Canta (the assistant, Help)', action: 'An answer that never comes', self: 'ai:assistant-no-answer', why: 'the singer is told by itself after the wait' },
  { thing: 'Canta (the assistant, Help)', action: 'It only offered to open something', self: 'ai:assistant-offers', why: '"Open it" shows only after such an answer' },

  /* Today's session */
  { thing: 'Today\'s session', action: 'Start, stop', taps: [...SESSION], see: '#step-end' },
  { thing: 'Today\'s session', action: 'Skip any step', taps: [...SESSION], see: '#skip-step' },
  { thing: 'Today\'s session', action: 'Change today\'s session', taps: ['#session-change'], see: '#change-programs' },
  { thing: 'Today\'s session', action: 'A session after the app is closed', self: 'wayout:coach-resume', why: 'it opens at the same step by itself' },

  /* The daily warm-up (on Train's Warm-ups; the ready-made sessions came off, Build 16) */
  { thing: 'Daily warm-up and sessions', action: 'Skip a step, before it starts or while it runs', taps: ['#tab-train', '#train-daily'], see: '#skip-step' },
  { thing: 'Daily warm-up and sessions', action: 'End the session', taps: ['#tab-train', '#train-daily'], see: '#step-end' },

  /* Exercises and warm-ups */
  { thing: 'Exercises and warm-ups', action: 'Find (groups, Quiet only)', taps: ['#tab-train'], see: '#quiet-only' },
  { thing: 'Exercises and warm-ups', action: 'Open a warm-up', taps: ['#tab-train', '#cat-body', '#ex-posture'], see: '#ex-start' },
  { thing: 'Exercises and warm-ups', action: 'Stop at any moment', taps: [...EXERCISE, '#ex-start'], see: '#ex-close' },
  { thing: 'Exercises and warm-ups', action: 'The app hidden part way', self: 'wayout:hidden-keeps', why: 'nothing to tap: the rounds sung give their result' },
  { thing: 'Exercises and warm-ups', action: 'The breath hiss in a noisy room', self: 'unit:core/exercises.test.ts:the noise alone never starts the clock', why: 'nothing to tap' },

  /* Lessons */
  { thing: 'Lessons', action: 'Find (topics)', taps: ['#tab-learn'], see: '#area-ear' },
  { thing: 'Lessons', action: 'Open, do its quick check', taps: ['#tab-learn', '#area-care', '.ex-row'], see: '#lesson-body' },
  { thing: 'Lessons', action: 'Undo "Done"', own: 'small:lesson-not-done', why: 'the More menu shows only on a lesson that is done' },

  /* Speak it, then sing it */
  { thing: 'Speak it, then sing it', action: 'Make, hear, delete', taps: [...LIBRARY, song('rc-a') + ' .lib-learn', '#open-speak'], see: '#speak-record' },
  { thing: 'Speak it, then sing it', action: 'Another account on the same phone', self: 'songlist:ownerless-hidden', why: 'nothing to tap: each pair is kept for the account that made it' },

  /* Playlists */
  { thing: 'Playlists', action: 'Make', taps: [...PLAYLISTS, '#library-add'], see: '#playlist-name' },
  { thing: 'Playlists', action: 'Open, play', taps: [...PLAYLISTS, '.lib-row[data-playlist] .lib-open'], see: '#playlist-items' },
  { thing: 'Playlists', action: 'Rename', taps: [...PLAYLISTS, '.lib-row[data-playlist] .lib-more'], see: '.playlist-rename-go' },
  { thing: 'Playlists', action: 'Delete, with Undo', taps: [...PLAYLISTS, '.lib-row[data-playlist] .lib-more', '.playlist-delete'], see: '#playlist-undo', after: ['#playlist-undo'] },
  { thing: 'Playlists', action: 'Add a song or a take', taps: [...LIBRARY, song('rc-a') + ' .lib-more', '.song-playlist'], see: '.playlist-pick-one' },
  { thing: 'Playlists', action: 'Take something out', taps: [...PLAYLISTS, '.lib-row[data-playlist] .lib-open'], see: '.lib-out' },
  { thing: 'Playlists', action: 'Another account on the same phone', self: 'singlib:playlist-own', why: 'nothing to tap: each account\'s playlists are its own' },

  /* Coaches */
  { thing: 'Your coaches', action: 'See your coaches and their assignments', who: 'in', taps: [PROFILE, '#go-coaches'], see: '.coach-card' },
  { thing: 'Your coaches', action: 'Start an assignment', own: 'profile:coaches-card', why: 'Start shows only while a coach\'s assignment is still to do' },
  { thing: 'Your coaches', action: 'Message a coach', who: 'in', taps: [PROFILE, '#go-coaches', '.coach-card [data-go="coach-message"]', '#talk-text', { type: 'A walk, not sent' }], see: '#talk-send' },
  { thing: 'Your coaches', action: 'Read a coach\'s notes', own: 'profile:coaches-card', why: 'shows only once a coach has written a note' },
  { thing: 'Your coaches', action: 'See the takes you sent', own: 'yourtakes:lib-send-any', why: 'shows only once a take has been sent' },
  { thing: 'Your coaches', action: 'Add a coach, answer an invite', who: 'in', taps: [PROFILE, '#go-coaches', '#go-add-coach', '#coach-email', { type: 'someone@example.com' }], see: '#coach-connect' },
  /* Build 16, Part 7 */
  { thing: 'Your coaches', action: 'Tick an assignment off', own: 'coachside:coach-ticks', why: 'shows only while a coach has given something this week' },
  { thing: 'Your coaches', action: 'An assignment ticked by itself', self: 'coachside:coach-auto-tick', why: 'finishing that exercise ticks it' },
  { thing: 'Your coaches', action: 'A tick with no signal', self: 'coachside:coach-tick-no-signal', why: 'it waits on the phone and goes when it can' },
  { thing: 'Your coaches', action: 'See a new message from a coach', own: 'coachside:coach-new-message', why: 'shows only once a coach has written something not read yet' },
  { thing: 'Your coaches', action: 'Add a coach by their code', who: 'in', taps: [PROFILE, '#go-coaches', '#go-add-coach', '#coach-code', { type: 'AB12CD' }], see: '#coach-connect' },
  /* Build 20: the test singer has a coach, so these two are walked (now small links under Send) */
  { thing: 'Your coaches', action: 'Pause a coach', who: 'in', taps: [PROFILE, '#go-coaches', '.coach-card [data-go="coach-message"]'], see: '#coach-pause' },
  { thing: 'Your coaches', action: 'Leave a coach', who: 'in', taps: [PROFILE, '#go-coaches', '.coach-card [data-go="coach-message"]'], see: '#coach-stop' },
  { thing: 'Your coaches', action: 'Change or delete a message', own: 'coachside:message-edit', why: 'only on a message the singer sent to their coach' },
  { thing: 'Your coaches', action: 'A message written and not sent', self: 'profile:message-leave', why: 'kept by itself' },

  /* the coach side, a preview on sample data (Build 16, Part 8): the test singer is a test account, so it opens */
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'Open the coach side', who: 'in', taps: [...SETTINGS, '#go-coach-side'], see: '#cs-add' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'See your students', who: 'in', taps: [...SETTINGS, '#go-coach-side'], see: '.cs-row[data-student="maya"] .cs-open' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'Add a student', who: 'in', taps: [...SETTINGS, '#go-coach-side', '#cs-add'], see: '#cs-email' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: "A student's overview", who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open'], see: '#cs-to-hear' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: "Hear a student's takes", who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-tabs-takes'], see: '#cs-compare .cs-play' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'A note on a take', who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-tabs-takes', '.cs-take[data-take="m1"] .cs-open'], see: '#cs-take-note-write' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'A note on the week, private notes', who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-tabs-work'], see: '#cs-private' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: "A student's stats", who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-tabs-stats'], see: '#cs-chart-by-days' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'Assign work', who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-assign'], see: '#cs-assign-by-part' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'Build a week with Canta', who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="maya"] .cs-open', '#cs-assign'], see: '#cs-build-canta' },
  { thing: 'The coach side (a preview on sample data, Build 16 Part 8)', action: 'Message a student, check in', who: 'in', taps: [...SETTINGS, '#go-coach-side', '.cs-row[data-student="luis"] .cs-checkin'], see: '#cs-msg-send' },

  /* Build 16: Prepare for a performance (Part 4), Practice a part by sections (Part 3), playlists of every kind (Part 5) */
  { thing: 'Songs', action: 'Find (search, sort, filter)', own: 'playlists:pl-search', why: 'the search box shows only past 8 items' },
  { thing: "Today's session", action: 'Prepare for a performance', taps: ['#session-change', '#change-perform'], see: '#perform-date' },
  { thing: "Today's session", action: 'Reorder the set', own: 'perform:perform-setup', why: 'needs songs in the set' },
  { thing: "Today's session", action: 'Stop preparing', own: 'perform:perform-stop', why: 'shows only while preparing' },
  { thing: "Today's session", action: 'After the date', self: 'perform:perform-after', why: 'nothing to tap: the date passes' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Suggest a song\'s parts', self: 'part:parts-suggested', why: 'nothing to tap: suggested once the line is read' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Open a song\'s parts', taps: [...LIBRARY, song('rc-a') + ' .lib-learn'], see: '#song-switch-parts' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Rename a part', own: 'part:parts-rename', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Move a part\'s edges', own: 'part:parts-edge', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Remove a part, with Undo', own: 'part:parts-remove-undo', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Add a part', own: 'part:parts-add', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Practice a part', own: 'part:part-screen', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Keep a take of a part', own: 'part:part-keep-twice', why: 'needs a sung take' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Mark a part done, or not done', own: 'part:part-done', why: 'needs a split song' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'Send your best to your coach', own: 'coachside:part-send-best', why: 'shows only on a part with a kept take, for a singer with a coach' },
  { thing: 'Song parts (Practice a part of a song, Build 16 Part 3)', action: 'A part after the app is closed', self: 'part:part-come-back', why: 'nothing to tap: kept on the phone' },
  { thing: 'Playlists', action: 'Reorder inside a playlist', own: 'playlists:pl-drag', why: 'needs a playlist with items' },
  { thing: 'Playlists', action: 'Pick what it holds', taps: [...PLAYLISTS, '#library-add'], see: '#playlist-kind-practice' },
  { thing: 'Playlists', action: 'Play all', own: 'playlists:pl-run', why: 'needs a playlist with items' },
  { thing: 'Playlists', action: 'Search', own: 'playlists:pl-search', why: 'the search box shows only past 8 items' },
  { thing: 'Playlists', action: 'Send a takes playlist to your coach', own: 'playlists:pl-send', why: 'needs a coach and kept takes' },
  /* Your exercises (Build 19, Part 5) */
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'Open the list', own: 'mine:mine-shows', why: 'shows only for an account the server returns exercises for; the test singer has none' },
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'Sing one', own: 'mine:mine-runs', why: 'as above' },
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'See where it came from', own: 'mine:mine-open', why: 'as above' },
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'Change one: rename it, its notes, sounds, start note, climb, rhythm and speed; hear it; save or cancel', own: 'mine-edit:edit-all', why: 'as above: its own check opens it on a test exercise given to the test singer' },
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'Delete one, with Undo', own: 'mine-edit:delete-undo', why: 'as above: its own check opens it on a test exercise given to the test singer' },
  { thing: 'Your exercises (Build 19, Part 5: a hidden page only Robert\'s account sees; Build 20: its owner can change them)', action: 'Put the list in order', own: 'mine-edit:order', why: 'as above: its own check opens it on a test exercise given to the test singer' },
  /* Build 21: Ask Canta as a sheet; looking back on a paused map; your picture everywhere; a take's Save */
  { thing: 'Canta (the assistant, Help)', action: 'Close the sheet', own: 'canta:close-page', why: 'opens and closes the sheet three ways on the signed-out Home' },
  { thing: 'Canta (the assistant, Help)', action: 'Type with the keyboard up', own: 'canta:keyboard', why: 'needs the keyboard up (the seen screen made shorter)' },
  { thing: 'Build 21 (19 Dec): looking back, your picture, a take\'s Save', action: 'Look back at what you sang', own: 'lookback:ex-drag-back', why: 'needs an exercise sung, then paused' },
  { thing: 'Build 21 (19 Dec): looking back, your picture, a take\'s Save', action: 'Open your profile', who: 'out', taps: [SING, '#door-learn', PROFILE], see: '#xp-numbers' },
  { thing: 'Build 21 (19 Dec): looking back, your picture, a take\'s Save', action: 'Save a take', own: 'takes:take-save-bottom', why: 'needs a sung take' },
  /* Help requests to a person */
  { thing: 'Help requests to a person', action: 'Ask, see the answer', who: 'in', taps: [PROFILE, '#go-help', '#help-question', { type: 'A walk, not sent' }], see: '#help-send' },
  { thing: 'Help requests to a person', action: 'Withdraw', own: 'small:withdraw', why: 'shows only on a question still waiting' },
  { thing: 'Help requests to a person', action: 'Close (staff)', own: 'small:staff-close', why: 'staff only; no test account is staff' },
];
