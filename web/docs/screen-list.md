# Every screen and state (Build 18, Part 3)

Written from `web/tests/screen-list.mjs` (`node tests/screen-list.mjs > docs/screen-list.md`); do not edit by hand.
Each row is a screen or a state a person can see. Its picture, at 390 by 844, is in `web/docs/screens/all/`, named in the last column.
"out" is signed out (a singer set up on this phone); "in" is signed in as the test singer, previewing Plan B with the locks shown unless the row names another plan.

1354 rows.

| id | how to reach it (taps from Home) | signed | screen | picture |
|---|---|---|---|---|
| home-out | Home tab | out | HomePage | home-out.jpg |
| home-in | Home tab | in | HomePage | home-in.jpg |
| home-new-out | A brand-new person opens the app: Home | out | HomePage | home-new-out.jpg |
| hello-out | The first screen for a brand-new visitor | out | Hello | hello-out.jpg |
| hello-in | The first screen for a brand-new visitor | in | Hello | hello-in.jpg |
| start-goals-out | Home › Find your range › Next (set-up: goals) | out | Start | start-goals-out.jpg |
| start-goals-in | Home › Find your range › Next (set-up: goals) | in | Start | start-goals-in.jpg |
| start-experience-out | Set-up › goals picked › Next (experience) | out | Start | start-experience-out.jpg |
| start-often-out | Set-up › experience › Next (how often) | out | Start | start-often-out.jpg |
| start-goals-none-out | Set-up › goals, Next with nothing picked (goals are optional: on to experience) | out | Start | start-goals-none-out.jpg |
| start-note-in | Set-up › experience picked with no signal (Not saved) | in | Start | start-note-in.jpg |
| tour-home-out | After set-up, the tour, step 1 of 6 | out | Tour | tour-home-out.jpg |
| tour-train-out | After set-up, the tour, step 2 of 6 | out | Tour | tour-train-out.jpg |
| tour-learn-out | After set-up, the tour, step 3 of 6 | out | Tour | tour-learn-out.jpg |
| tour-sing-out | After set-up, the tour, step 4 of 6 | out | Tour | tour-sing-out.jpg |
| tour-you-out | After set-up, the tour, step 5 of 6 | out | Tour | tour-you-out.jpg |
| tour-canta-out | After set-up, the tour, step 6 of 6 | out | Tour | tour-canta-out.jpg |
| tour-first-new-out | A brand-new person, the tour's first step | out | Tour | tour-first-new-out.jpg |
| tour-replay-out | Profile › Help › Replay the tour (Home, its first step) | out | Tour | tour-replay-out.jpg |
| tour-replay-in | Profile › Help › Replay the tour, signed in (Home, its first step) | in | Tour | tour-replay-in.jpg |
| tour-canta-in | The tour's last step, signed in (Canta, Done) | in | Tour | tour-canta-in.jpg |
| home-range-out | Home › Find your range (a new person; it stays under Home) | out | ExerciseScreen | home-range-out.jpg |
| home-range-in | Home › Find your range (a new person; it stays under Home) | in | ExerciseScreen | home-range-in.jpg |
| change-out | Home › Change today's session | out | ChangeSession | change-out.jpg |
| change-in | Home › Change today's session | in | ChangeSession | change-in.jpg |
| perform-out | Home › Change today's session › Prepare for a performance | out | Performance | perform-out.jpg |
| perform-in | Home › Change today's session › Prepare for a performance | in | Performance | perform-in.jpg |
| week-out | Home › the week's wrap-up | out | Weeks | week-out.jpg |
| week-in | Home › the week's wrap-up | in | Weeks | week-in.jpg |
| session-out | Home › Today's session › Start (how much time) | out | CoachMe | session-out.jpg |
| session-in | Home › Today's session › Start (how much time) | in | CoachMe | session-in.jpg |
| train-out | Train tab | out | TrainPage | train-out.jpg |
| train-in | Train tab | in | TrainPage | train-in.jpg |
| train-exercises-out | Train › Exercises | out | TrainPage | train-exercises-out.jpg |
| train-mine-in | Train › Your exercises (only an account that has some) | in | TrainPage | train-mine-in.jpg |
| ex-mine-in | Train › Your exercises › one of them | in | ExerciseScreen | ex-mine-in.jpg |
| ex-mine-offline-in | Train › Your exercises › one of them, opened with no signal | in | ExerciseScreen | ex-mine-offline-in.jpg |
| mine-edit-in | Train › Your exercises › one › Edit | in | MineEdit | mine-edit-in.jpg |
| mine-edit-note-in | Edit › a note tapped and moved up | in | MineEdit | mine-edit-note-in.jpg |
| mine-edit-lower-in | Edit › further down: the start note, the climb, the rhythm and the speed | in | MineEdit | mine-edit-lower-in.jpg |
| mine-edit-range-in | Edit › Start note › From your range | in | MineEdit | mine-edit-range-in.jpg |
| mine-edit-hear-in | Edit › Hear it (playing) | in | MineEdit | mine-edit-hear-in.jpg |
| mine-edit-needname-in | Edit › Save with no name (Give it a name.) | in | MineEdit | mine-edit-needname-in.jpg |
| mine-edit-saved-in | Edit › a change › Save (Saved.) | in | MineEdit | mine-edit-saved-in.jpg |
| mine-edit-nosignal-in | Edit › Save with no signal (Not saved. No signal. Try again.) | in | MineEdit | mine-edit-nosignal-in.jpg |
| mine-edit-changed-in | Edit › Save after another phone saved (Changed on another phone, Show the newer one) | in | MineEdit | mine-edit-changed-in.jpg |
| mine-edit-restored-in | Edit › opened again after leaving partway (Your unsaved changes are back) | in | MineEdit | mine-edit-restored-in.jpg |
| mine-edit-offline-in | Edit › opened with no signal (Try again) | in | MineEdit | mine-edit-offline-in.jpg |
| mine-edit-none-in | Edit › someone else's, or deleted (This exercise isn't here.) | in | MineEdit | mine-edit-none-in.jpg |
| mine-edit-parts-in | Train › Your exercises › one made of two parts › Edit (its parts) | in | MineEdit | mine-edit-parts-in.jpg |
| mine-list-in | Train › Your exercises › Edit the list (the server not keeping the order yet) | in | MineList | mine-list-in.jpg |
| mine-list-order-in | Edit the list, once the server keeps the order (Move up, Move down) | in | MineList | mine-list-order-in.jpg |
| mine-list-deleted-in | Edit › Delete exercise (the list, with Undo) | in | MineList | mine-list-deleted-in.jpg |
| mine-list-offline-in | Train › Your exercises › Edit the list, with no signal (it says so) | in | MineList | mine-list-offline-in.jpg |
| mine-list-said-in | Edit the list › Move down, the server not keeping it (Not moved) | in | MineList | mine-list-said-in.jpg |
| cat-warmup-out | Train › Warm-ups | out | TrainCategory | cat-warmup-out.jpg |
| cat-warmup-in | Train › Warm-ups | in | TrainCategory | cat-warmup-in.jpg |
| cat-breath-out | Train › Breathing | out | TrainCategory | cat-breath-out.jpg |
| cat-breath-in | Train › Breathing | in | TrainCategory | cat-breath-in.jpg |
| cat-tone-out | Train › Tone | out | TrainCategory | cat-tone-out.jpg |
| cat-tone-in | Train › Tone | in | TrainCategory | cat-tone-in.jpg |
| cat-agility-out | Train › Agility | out | TrainCategory | cat-agility-out.jpg |
| cat-agility-in | Train › Agility | in | TrainCategory | cat-agility-in.jpg |
| cat-range-out | Train › Range | out | TrainCategory | cat-range-out.jpg |
| cat-range-in | Train › Range | in | TrainCategory | cat-range-in.jpg |
| cat-words-out | Train › Words | out | TrainCategory | cat-words-out.jpg |
| cat-words-in | Train › Words | in | TrainCategory | cat-words-in.jpg |
| cat-pitch-out | Train › Pitch | out | TrainCategory | cat-pitch-out.jpg |
| cat-pitch-in | Train › Pitch | in | TrainCategory | cat-pitch-in.jpg |
| learn-out | Learn tab | out | Learn | learn-out.jpg |
| learn-in | Learn tab | in | Learn | learn-in.jpg |
| learn-ear-out | Learn › ear | out | Learn | learn-ear-out.jpg |
| learn-ear-in | Learn › ear | in | Learn | learn-ear-in.jpg |
| learn-theory-out | Learn › theory | out | Learn | learn-theory-out.jpg |
| learn-theory-in | Learn › theory | in | Learn | learn-theory-in.jpg |
| learn-voice-out | Learn › voice | out | Learn | learn-voice-out.jpg |
| learn-voice-in | Learn › voice | in | Learn | learn-voice-in.jpg |
| learn-care-out | Learn › care | out | Learn | learn-care-out.jpg |
| learn-care-in | Learn › care | in | Learn | learn-care-in.jpg |
| learn-mind-out | Learn › mind | out | Learn | learn-mind-out.jpg |
| learn-mind-in | Learn › mind | in | Learn | learn-mind-in.jpg |
| learn-practice-out | Learn › practice | out | Learn | learn-practice-out.jpg |
| learn-practice-in | Learn › practice | in | Learn | learn-practice-in.jpg |
| sing-out | Sing tab | out | SingPage | sing-out.jpg |
| sing-in | Sing tab | in | SingPage | sing-in.jpg |
| free-out | Sing › Free sing | out | FreeSing | free-out.jpg |
| free-in | Sing › Free sing | in | FreeSing | free-in.jpg |
| songs-out | Sing › Learn a song (your songs) | out | SongList | songs-out.jpg |
| songs-in | Sing › Learn a song (your songs) | in | SongList | songs-in.jpg |
| add-song-out | Sing › Learn a song › Add a song, signed out (its address) | out | AddSong | add-song-out.jpg |
| add-song-in | Sing › Learn a song › Add a song (a file picked) | in | AddSong | add-song-in.jpg |
| add-song-failed-in | Sing › Learn a song › Add a song › Save, with no room on the phone (not saved) | in | AddSong | add-song-failed-in.jpg |
| parts-songs-out | Sing › Practice a part | out | SongParts | parts-songs-out.jpg |
| parts-songs-in | Sing › Practice a part | in | SongParts | parts-songs-in.jpg |
| parts-out | Sing › Practice a part › a song | out | SongParts | parts-out.jpg |
| parts-in | Sing › Practice a part › a song | in | SongParts | parts-in.jpg |
| parts-edit-out | Sing › Practice a part › a song › Edit parts | out | SongParts | parts-edit-out.jpg |
| parts-edit-in | Sing › Practice a part › a song › Edit parts | in | SongParts | parts-edit-in.jpg |
| part-out | Sing › Practice a part › a song › a part | out | PractisePart | part-out.jpg |
| part-in | Sing › Practice a part › a song › a part | in | PractisePart | part-in.jpg |
| song-out | Sing › Learn a song › a song | out | SongScreen | song-out.jpg |
| song-in | Sing › Learn a song › a song | in | SongScreen | song-in.jpg |
| line-out | A song › Practice a line | out | PractiseLine | line-out.jpg |
| line-in | A song › Practice a line | in | PractiseLine | line-in.jpg |
| line-step-sung-out | A song › Practice a line › Sing (sung through: both times, saved, Next step) | out | PractiseLine | line-step-sung-out.jpg |
| line-sound-out | A song › Practice a line › Next step (step 2: the line on one sound, Back a step) | out | PractiseLine | line-sound-out.jpg |
| line-words-out | A song › Practice a line › step 3 (the words) | out | PractiseLine | line-words-out.jpg |
| line-done-out | A song › Practice a line › step 3 sung through (All three steps done: Add the next line, From the first step) | out | PractiseLine | line-done-out.jpg |
| line-none-out | Practice a line, a song with no singing in it | out | PractiseLine | line-none-out.jpg |
| line-longer-out | A song › Practice a line › Add the next line (two lines: Shorter) | out | PractiseLine | line-longer-out.jpg |
| speak-out | A song › Speak it | out | SpeakSing | speak-out.jpg |
| speak-in | A song › Speak it | in | SpeakSing | speak-in.jpg |
| send-out | A song › Send to your coach | out | SendTake | send-out.jpg |
| send-in | A song › Send to your coach | in | SendTake | send-in.jpg |
| library-out | Your picture › Library (songs) | out | LibraryHome | library-out.jpg |
| library-in | Your picture › Library (songs) | in | LibraryHome | library-in.jpg |
| library-takes-out | Library › Your takes | out | LibraryHome | library-takes-out.jpg |
| library-takes-in | Library › Your takes | in | LibraryHome | library-takes-in.jpg |
| library-playlists-out | Library › Playlists | out | LibraryHome | library-playlists-out.jpg |
| library-playlists-in | Library › Playlists | in | LibraryHome | library-playlists-in.jpg |
| takes-free-out | Library › Your takes › free | out | Library | takes-free-out.jpg |
| takes-free-in | Library › Your takes › free | in | Library | takes-free-in.jpg |
| takes-learn-out | Library › Your takes › learn | out | Library | takes-learn-out.jpg |
| takes-learn-in | Library › Your takes › learn | in | Library | takes-learn-in.jpg |
| takes-train-out | Library › Your takes › train | out | Library | takes-train-out.jpg |
| takes-train-in | Library › Your takes › train | in | Library | takes-train-in.jpg |
| takes-speak-out | Library › Your takes › speak | out | Library | takes-speak-out.jpg |
| takes-speak-in | Library › Your takes › speak | in | Library | takes-speak-in.jpg |
| playlist-out | Library › Playlists › a playlist | out | Playlist | playlist-out.jpg |
| playlist-in | Library › Playlists › a playlist | in | Playlist | playlist-in.jpg |
| playlist-play-out | Library › a playlist › Play all | out | Playlist | playlist-play-out.jpg |
| playlist-play-in | Library › a playlist › Play all | in | Playlist | playlist-play-in.jpg |
| playlist-none-out | Library › a playlist that is gone (no such playlist) | out | Playlist | playlist-none-out.jpg |
| playlist-empty-out | Library › Playlists › a playlist with nothing in it yet | out | Playlist | playlist-empty-out.jpg |
| playlist-adding-out | Library › a practice playlist › Add (warm-ups, exercises, parts, songs, takes to pick from) | out | Playlist | playlist-adding-out.jpg |
| playlist-add-nomatch-out | Library › a practice playlist › Add › search for one not there (No match) | out | Playlist | playlist-add-nomatch-out.jpg |
| playlist-search-out | Library › a long practice playlist › search for one not there (No match) | out | Playlist | playlist-search-out.jpg |
| playlist-locked-in | Library › a practice playlist, previewing free (locked) | in | Playlist | playlist-locked-in.jpg |
| playlist-takes-in | Library › a takes playlist (Send all to your coaches) | in | Playlist | playlist-takes-in.jpg |
| playlist-sent-in | Library › a takes playlist › Send all, with no signal (Sending; nothing reaches the coach here) | in | Playlist | playlist-sent-in.jpg |
| playlist-run-done-out | Library › a playlist › Play all › Skip to the end (All done, Again, Done) | out | Playlist | playlist-run-done-out.jpg |
| lib-send-out | Library › Your takes › a take › Send | out | SendTake | lib-send-out.jpg |
| lib-send-in | Library › Your takes › a take › Send | in | SendTake | lib-send-in.jpg |
| profile-out | Your picture (top corner) | out | ProfilePage | profile-out.jpg |
| profile-in | Your picture (top corner) | in | ProfilePage | profile-in.jpg |
| settings-out | Profile › Settings | out | Settings | settings-out.jpg |
| settings-in | Profile › Settings | in | Settings | settings-in.jpg |
| account-out | Profile › Settings › Account | out | Account | account-out.jpg |
| account-in | Profile › Settings › Account | in | Account | account-in.jpg |
| account-new-out | Account › Make an account | out | Account | account-new-out.jpg |
| account-new-in | Account › Make an account | in | Account | account-new-in.jpg |
| delete-out | Account › Delete my account | out | DeleteAccount | delete-out.jpg |
| delete-in | Account › Delete my account | in | DeleteAccount | delete-in.jpg |
| delete-sure-in | Account › Delete my account › Delete my account (asks first) | in | DeleteAccount | delete-sure-in.jpg |
| delete-failed-in | Account › Delete my account › asks first › Delete, with no signal (nothing deleted, try again) | in | DeleteAccount | delete-failed-in.jpg |
| delete-offline-in | Account › Delete my account, with no signal (it can't count what goes) | in | DeleteAccount | delete-offline-in.jpg |
| delete-not-ready-in | Account › Delete my account, before the server can do it (not ready yet) | in | DeleteAccount | delete-not-ready-in.jpg |
| setup-out | Profile › Settings › Set-up | out | SetUpScreen | setup-out.jpg |
| setup-in | Profile › Settings › Set-up | in | SetUpScreen | setup-in.jpg |
| setup-ios-in | Set-up › Reminders on an iPhone, not added to the Home Screen (how to add it) | in | SetUpScreen | setup-ios-in.jpg |
| setup-unsupported-in | Set-up › Reminders in a browser that can't send them | in | SetUpScreen | setup-unsupported-in.jpg |
| setup-blocked-in | Set-up › Reminders, blocked in the browser (how to allow them) | in | SetUpScreen | setup-blocked-in.jpg |
| setup-reminders-on-in | Set-up › Reminders on for this phone (Turn off; the account's answer is given here) | in | SetUpScreen | setup-reminders-on-in.jpg |
| setup-reminders-failed-in | Set-up › a reminder time › Turn on reminders, the browser's question left unanswered (not on) | in | SetUpScreen | setup-reminders-failed-in.jpg |
| look-out | Profile › Settings › Look | out | Look | look-out.jpg |
| look-in | Profile › Settings › Look | in | Look | look-in.jpg |
| sound-check-out | Profile › Settings › Sound check | out | SoundCheck | sound-check-out.jpg |
| sound-check-in | Profile › Settings › Sound check | in | SoundCheck | sound-check-in.jpg |
| sound-check-report-out | Profile › Settings › Sound check › Start (what the phone reports) | out | SoundCheck | sound-check-report-out.jpg |
| sound-check-nomic-out | Sound check › Test without the mic (the result) | out | SoundCheck | sound-check-nomic-out.jpg |
| sound-check-phone-out | Sound check › Use the phone's mic (Now using …) | out | SoundCheck | sound-check-phone-out.jpg |
| xp-out | Profile › the XP bar › How XP works | out | XpPage | xp-out.jpg |
| xp-in | Profile › the XP bar › How XP works | in | XpPage | xp-in.jpg |
| level-2-out | Profile › How XP works › Level 2's test | out | Levels | level-2-out.jpg |
| level-2-in | Profile › How XP works › Level 2's test | in | Levels | level-2-in.jpg |
| level-3-out | Profile › How XP works › Level 3's test | out | Levels | level-3-out.jpg |
| level-3-in | Profile › How XP works › Level 3's test | in | Levels | level-3-in.jpg |
| progress-out | Profile › Progress (month by month) | out | Months | progress-out.jpg |
| progress-in | Profile › Progress (month by month) | in | Months | progress-in.jpg |
| weeks-out | Profile › Progress › Past weeks | out | Weeks | weeks-out.jpg |
| weeks-in | Profile › Progress › Past weeks | in | Weeks | weeks-in.jpg |
| programs-out | Profile › Programs | out | Programs | programs-out.jpg |
| programs-in | Profile › Programs | in | Programs | programs-in.jpg |
| program-out | Profile › Programs › your program | out | Programs | program-out.jpg |
| program-in | Profile › Programs › your program | in | Programs | program-in.jpg |
| coaches-out | Profile › Your coaches | out | Coaches | coaches-out.jpg |
| coaches-in | Profile › Your coaches | in | Coaches | coaches-in.jpg |
| coach-add-out | Profile › Your coaches › Add a coach | out | Coaches | coach-add-out.jpg |
| coach-add-in | Profile › Your coaches › Add a coach | in | Coaches | coach-add-in.jpg |
| coach-out | Profile › Your coaches › your coach | out | Coaches | coach-out.jpg |
| coach-in | Profile › Your coaches › your coach | in | Coaches | coach-in.jpg |
| coach-pause-out | Your coach › Pause (its confirm) | out | Coaches | coach-pause-out.jpg |
| coach-pause-in | Your coach › Pause (its confirm) | in | Coaches | coach-pause-in.jpg |
| coach-stop-out | Your coach › Stop working together (its confirm) | out | Coaches | coach-stop-out.jpg |
| coach-stop-in | Your coach › Stop working together (its confirm) | in | Coaches | coach-stop-in.jpg |
| help-out | Profile › Help | out | Help | help-out.jpg |
| help-in | Profile › Help | in | Help | help-in.jpg |
| billing-out | Profile › Plan | out | Billing | billing-out.jpg |
| billing-in | Profile › Plan | in | Billing | billing-in.jpg |
| billing-cancel-out | Profile › Plan › Manage or cancel | out | CancelPlan | billing-cancel-out.jpg |
| billing-cancel-in | Profile › Plan › Manage or cancel | in | CancelPlan | billing-cancel-in.jpg |
| cancel-keep-in | Profile › Plan › Pause or cancel, paying over a year (Stay for a discount) (planted) | in | CancelPlan | cancel-keep-in.jpg |
| cancel-paused-in | Profile › Plan › Pause or cancel, while paused (Come back now) (planted) | in | CancelPlan | cancel-paused-in.jpg |
| cancel-done-in | Pause or cancel › Cancel my plan (Canceled. Yours until a day.) (the answer planted, nothing sent) | in | CancelPlan | cancel-done-in.jpg |
| cancel-offline-in | Pause or cancel › Pause for 1 month, with no signal (No signal. Try again.) | in | CancelPlan | cancel-offline-in.jpg |
| group-out | Profile › Plan › your group | out | GroupPage | group-out.jpg |
| group-in | Profile › Plan › your group | in | GroupPage | group-in.jpg |
| content-out | Profile › Demos and guide notes (owner and content designers) | out | ContentMedia | content-out.jpg |
| content-in | Profile › Demos and guide notes (owner and content designers) | in | ContentMedia | content-in.jpg |
| content-bad-in | Demos and guide notes › a link that is not https (its problem) | in | ContentMedia | content-bad-in.jpg |
| content-not-saved-in | Demos and guide notes › Save, with no signal (Not saved, said as for anyone who is not a content designer) | in | ContentMedia | content-not-saved-in.jpg |
| team-out | Profile › Team (owner) | out | Team | team-out.jpg |
| team-in | Profile › Team (owner) | in | Team | team-in.jpg |
| team-owner-in | Profile › Team, as the owner (the team, each helper's powers) (planted) | in | Team | team-owner-in.jpg |
| team-owner-tools-in | Profile › Team, as the owner, further down (an email, and every tool) (planted) | in | Team | team-owner-tools-in.jpg |
| team-help-in | Profile › Team, an open help request (its answer, Send, Close) (planted) | in | Team | team-help-in.jpg |
| team-help-none-in | Profile › Team, no open help requests (planted) | in | Team | team-help-none-in.jpg |
| team-overview-in | Profile › Team, the owner's overview (sign-ups, practice, AI cost, splits, the free tier, paying) (planted) | in | Team | team-overview-in.jpg |
| team-ai-in | Profile › Team, AI use by day and the AI limits (planted) | in | Team | team-ai-in.jpg |
| team-ai-none-in | Profile › Team, no AI use yet (planted) | in | Team | team-ai-none-in.jpg |
| team-ai-said-in | Profile › Team › Save limits, with no signal (its line) | in | Team | team-ai-said-in.jpg |
| team-split-in | Profile › Team, song splits per person per day (planted) | in | Team | team-split-in.jpg |
| team-split-said-in | Profile › Team › song splits › Save limits, with no signal (its line) | in | Team | team-split-said-in.jpg |
| team-admin-in | Profile › Team, as an admin with Help users and Remove users on (only those tools) (planted) | in | Team | team-admin-in.jpg |
| team-close-sure-in | Profile › Team › Close their account (are you sure) (planted) | in | Team | team-close-sure-in.jpg |
| team-looked-in | Profile › Team › an email › Look up to help, a stopped account (what was found, Let back in) (planted) | in | Team | team-looked-in.jpg |
| team-said-offline-in | Profile › Team › an email › Stop them signing in, with no signal (its line) | in | Team | team-said-offline-in.jpg |
| ex-takes-out | Train › an exercise › Your takes | out | ExerciseTakes | ex-takes-out.jpg |
| ex-takes-in | Train › an exercise › Your takes | in | ExerciseTakes | ex-takes-in.jpg |
| cs-out | Profile › Settings › Preview the coach side | out | CoachSide | cs-out.jpg |
| cs-in | Profile › Settings › Preview the coach side | in | CoachSide | cs-in.jpg |
| cs-add-out | Coach side › Add a student | out | CoachSide | cs-add-out.jpg |
| cs-add-in | Coach side › Add a student | in | CoachSide | cs-add-in.jpg |
| cs-student-out | Coach side › a student | out | CoachSide | cs-student-out.jpg |
| cs-student-in | Coach side › a student | in | CoachSide | cs-student-in.jpg |
| cs-student-takes-out | Coach side › a student › takes | out | CoachSide | cs-student-takes-out.jpg |
| cs-student-takes-in | Coach side › a student › takes | in | CoachSide | cs-student-takes-in.jpg |
| cs-student-work-out | Coach side › a student › work | out | CoachSide | cs-student-work-out.jpg |
| cs-student-work-in | Coach side › a student › work | in | CoachSide | cs-student-work-in.jpg |
| cs-student-stats-out | Coach side › a student › stats | out | CoachSide | cs-student-stats-out.jpg |
| cs-student-stats-in | Coach side › a student › stats | in | CoachSide | cs-student-stats-in.jpg |
| cs-take-out | Coach side › a student › a take | out | CoachSide | cs-take-out.jpg |
| cs-take-in | Coach side › a student › a take | in | CoachSide | cs-take-in.jpg |
| cs-assign-out | Coach side › a student › Assign | out | CoachSide | cs-assign-out.jpg |
| cs-assign-in | Coach side › a student › Assign | in | CoachSide | cs-assign-in.jpg |
| cs-message-out | Coach side › a student › Message | out | CoachSide | cs-message-out.jpg |
| cs-message-in | Coach side › a student › Message | in | CoachSide | cs-message-in.jpg |
| cs-missing-in | Coach side › a student who is not there | in | CoachSide | cs-missing-in.jpg |
| cs-invite-in | Coach side › Add a student › an email typed | in | CoachSide | cs-invite-in.jpg |
| cs-invited-in | Coach side › Add a student › Invite (sent) | in | CoachSide | cs-invited-in.jpg |
| cs-take-note-in | Coach side › a take › a note written | in | CoachSide | cs-take-note-in.jpg |
| cs-groups-in | Coach side › a student › Assign › a group opened | in | CoachSide | cs-groups-in.jpg |
| cs-student-heard-in | Coach side › a student with no takes waiting (Assign is the main button) | in | CoachSide | cs-student-heard-in.jpg |
| cs-built-in | Coach side › a student › Assign › Build with Canta (picked for you) | in | CoachSide | cs-built-in.jpg |
| cs-review-in | Coach side › Assign › picked › Review (days, a link, a note, Send) | in | CoachSide | cs-review-in.jpg |
| cs-message-sent-in | Coach side › a student › Message › Send (your message in the thread) | in | CoachSide | cs-message-sent-in.jpg |
| ex-posture-out | Train › Warm-ups › posture | out | ExerciseScreen | ex-posture-out.jpg |
| ex-posture-in | Train › Warm-ups › posture | in | ExerciseScreen | ex-posture-in.jpg |
| ex-posture-sing-out | Train › posture › Start (singing) | out | ExerciseScreen | ex-posture-sing-out.jpg |
| ex-posture-result-out | Train › posture › Start › sung (its result) | out | ExerciseScreen | ex-posture-result-out.jpg |
| ex-neckrelease-out | Train › Warm-ups › neckrelease | out | ExerciseScreen | ex-neckrelease-out.jpg |
| ex-neckrelease-in | Train › Warm-ups › neckrelease | in | ExerciseScreen | ex-neckrelease-in.jpg |
| ex-neckrelease-sing-out | Train › neckrelease › Start (singing) | out | ExerciseScreen | ex-neckrelease-sing-out.jpg |
| ex-neckrelease-result-out | Train › neckrelease › Start › sung (its result) | out | ExerciseScreen | ex-neckrelease-result-out.jpg |
| ex-tensioncheck-out | Train › Warm-ups › tensioncheck | out | ExerciseScreen | ex-tensioncheck-out.jpg |
| ex-tensioncheck-in | Train › Warm-ups › tensioncheck | in | ExerciseScreen | ex-tensioncheck-in.jpg |
| ex-tensioncheck-sing-out | Train › tensioncheck › Start (singing) | out | ExerciseScreen | ex-tensioncheck-sing-out.jpg |
| ex-tensioncheck-result-out | Train › tensioncheck › Start › sung (its result) | out | ExerciseScreen | ex-tensioncheck-result-out.jpg |
| ex-restnote-out | Train › Warm-ups › restnote | out | ExerciseScreen | ex-restnote-out.jpg |
| ex-restnote-in | Train › Warm-ups › restnote | in | ExerciseScreen | ex-restnote-in.jpg |
| ex-restnote-sing-out | Train › restnote › Start (singing) | out | ExerciseScreen | ex-restnote-sing-out.jpg |
| ex-restnote-result-out | Train › restnote › Start › sung (its result) | out | ExerciseScreen | ex-restnote-result-out.jpg |
| ex-liptrill-out | Train › Warm-ups › liptrill | out | ExerciseScreen | ex-liptrill-out.jpg |
| ex-liptrill-in | Train › Warm-ups › liptrill | in | ExerciseScreen | ex-liptrill-in.jpg |
| ex-liptrill-sing-out | Train › liptrill › Start (singing) | out | ExerciseScreen | ex-liptrill-sing-out.jpg |
| ex-liptrill-result-out | Train › liptrill › Start › sung (its result) | out | ExerciseScreen | ex-liptrill-result-out.jpg |
| ex-buzz-out | Train › Warm-ups › buzz | out | ExerciseScreen | ex-buzz-out.jpg |
| ex-buzz-in | Train › Warm-ups › buzz | in | ExerciseScreen | ex-buzz-in.jpg |
| ex-buzz-sing-out | Train › buzz › Start (singing) | out | ExerciseScreen | ex-buzz-sing-out.jpg |
| ex-buzz-result-out | Train › buzz › Start › sung (its result) | out | ExerciseScreen | ex-buzz-result-out.jpg |
| ex-raspberry-out | Train › Warm-ups › raspberry | out | ExerciseScreen | ex-raspberry-out.jpg |
| ex-raspberry-in | Train › Warm-ups › raspberry | in | ExerciseScreen | ex-raspberry-in.jpg |
| ex-raspberry-sing-out | Train › raspberry › Start (singing) | out | ExerciseScreen | ex-raspberry-sing-out.jpg |
| ex-raspberry-result-out | Train › raspberry › Start › sung (its result) | out | ExerciseScreen | ex-raspberry-result-out.jpg |
| ex-tonguetrill-out | Train › Warm-ups › tonguetrill | out | ExerciseScreen | ex-tonguetrill-out.jpg |
| ex-tonguetrill-in | Train › Warm-ups › tonguetrill | in | ExerciseScreen | ex-tonguetrill-in.jpg |
| ex-tonguetrill-sing-out | Train › tonguetrill › Start (singing) | out | ExerciseScreen | ex-tonguetrill-sing-out.jpg |
| ex-tonguetrill-result-out | Train › tonguetrill › Start › sung (its result) | out | ExerciseScreen | ex-tonguetrill-result-out.jpg |
| ex-straw-out | Train › Warm-ups › straw | out | ExerciseScreen | ex-straw-out.jpg |
| ex-straw-in | Train › Warm-ups › straw | in | ExerciseScreen | ex-straw-in.jpg |
| ex-straw-sing-out | Train › straw › Start (singing) | out | ExerciseScreen | ex-straw-sing-out.jpg |
| ex-straw-result-out | Train › straw › Start › sung (its result) | out | ExerciseScreen | ex-straw-result-out.jpg |
| ex-cheekpuffs-out | Train › Warm-ups › cheekpuffs | out | ExerciseScreen | ex-cheekpuffs-out.jpg |
| ex-cheekpuffs-in | Train › Warm-ups › cheekpuffs | in | ExerciseScreen | ex-cheekpuffs-in.jpg |
| ex-cheekpuffs-sing-out | Train › cheekpuffs › Start (singing) | out | ExerciseScreen | ex-cheekpuffs-sing-out.jpg |
| ex-cheekpuffs-result-out | Train › cheekpuffs › Start › sung (its result) | out | ExerciseScreen | ex-cheekpuffs-result-out.jpg |
| ex-chewhum-out | Train › Warm-ups › chewhum | out | ExerciseScreen | ex-chewhum-out.jpg |
| ex-chewhum-in | Train › Warm-ups › chewhum | in | ExerciseScreen | ex-chewhum-in.jpg |
| ex-chewhum-sing-out | Train › chewhum › Start (singing) | out | ExerciseScreen | ex-chewhum-sing-out.jpg |
| ex-chewhum-result-out | Train › chewhum › Start › sung (its result) | out | ExerciseScreen | ex-chewhum-result-out.jpg |
| ex-hum-out | Train › Warm-ups › hum | out | ExerciseScreen | ex-hum-out.jpg |
| ex-hum-in | Train › Warm-ups › hum | in | ExerciseScreen | ex-hum-in.jpg |
| ex-hum-sing-out | Train › hum › Start (singing) | out | ExerciseScreen | ex-hum-sing-out.jpg |
| ex-hum-result-out | Train › hum › Start › sung (its result) | out | ExerciseScreen | ex-hum-result-out.jpg |
| ex-tonguefwd-out | Train › Warm-ups › tonguefwd | out | ExerciseScreen | ex-tonguefwd-out.jpg |
| ex-tonguefwd-in | Train › Warm-ups › tonguefwd | in | ExerciseScreen | ex-tonguefwd-in.jpg |
| ex-tonguefwd-sing-out | Train › tonguefwd › Start (singing) | out | ExerciseScreen | ex-tonguefwd-sing-out.jpg |
| ex-tonguefwd-result-out | Train › tonguefwd › Start › sung (its result) | out | ExerciseScreen | ex-tonguefwd-result-out.jpg |
| ex-siren-out | Train › Warm-ups › siren | out | ExerciseScreen | ex-siren-out.jpg |
| ex-siren-in | Train › Warm-ups › siren | in | ExerciseScreen | ex-siren-in.jpg |
| ex-siren-sing-out | Train › siren › Start (singing) | out | ExerciseScreen | ex-siren-sing-out.jpg |
| ex-siren-result-out | Train › siren › Start › sung (its result) | out | ExerciseScreen | ex-siren-result-out.jpg |
| ex-hiss-out | Train › Breathing › hiss | out | ExerciseScreen | ex-hiss-out.jpg |
| ex-hiss-in | Train › Breathing › hiss | in | ExerciseScreen | ex-hiss-in.jpg |
| ex-hiss-sing-out | Train › hiss › Start (singing) | out | ExerciseScreen | ex-hiss-sing-out.jpg |
| ex-hiss-result-out | Train › hiss › Start › sung (its result) | out | ExerciseScreen | ex-hiss-result-out.jpg |
| ex-farinelli-out | Train › Breathing › farinelli | out | ExerciseScreen | ex-farinelli-out.jpg |
| ex-farinelli-in | Train › Breathing › farinelli | in | ExerciseScreen | ex-farinelli-in.jpg |
| ex-farinelli-sing-out | Train › farinelli › Start (singing) | out | ExerciseScreen | ex-farinelli-sing-out.jpg |
| ex-farinelli-result-out | Train › farinelli › Start › sung (its result) | out | ExerciseScreen | ex-farinelli-result-out.jpg |
| ex-pulses-out | Train › Breathing › pulses | out | ExerciseScreen | ex-pulses-out.jpg |
| ex-pulses-in | Train › Breathing › pulses | in | ExerciseScreen | ex-pulses-in.jpg |
| ex-pulses-sing-out | Train › pulses › Start (singing) | out | ExerciseScreen | ex-pulses-sing-out.jpg |
| ex-pulses-result-out | Train › pulses › Start › sung (its result) | out | ExerciseScreen | ex-pulses-result-out.jpg |
| ex-messa-out | Train › Breathing › messa | out | ExerciseScreen | ex-messa-out.jpg |
| ex-messa-in | Train › Breathing › messa | in | ExerciseScreen | ex-messa-in.jpg |
| ex-messa-sing-out | Train › messa › Start (singing) | out | ExerciseScreen | ex-messa-sing-out.jpg |
| ex-messa-result-out | Train › messa › Start › sung (its result) | out | ExerciseScreen | ex-messa-result-out.jpg |
| ex-sustain-out | Train › Breathing › sustain | out | ExerciseScreen | ex-sustain-out.jpg |
| ex-sustain-in | Train › Breathing › sustain | in | ExerciseScreen | ex-sustain-in.jpg |
| ex-sustain-sing-out | Train › sustain › Start (singing) | out | ExerciseScreen | ex-sustain-sing-out.jpg |
| ex-sustain-result-out | Train › sustain › Start › sung (its result) | out | ExerciseScreen | ex-sustain-result-out.jpg |
| ex-vfe-out | Train › Breathing › vfe | out | ExerciseScreen | ex-vfe-out.jpg |
| ex-vfe-in | Train › Breathing › vfe | in | ExerciseScreen | ex-vfe-in.jpg |
| ex-vfe-sing-out | Train › vfe › Start (singing) | out | ExerciseScreen | ex-vfe-sing-out.jpg |
| ex-vfe-result-out | Train › vfe › Start › sung (its result) | out | ExerciseScreen | ex-vfe-result-out.jpg |
| ex-mum-out | Train › Tone › mum | out | ExerciseScreen | ex-mum-out.jpg |
| ex-mum-in | Train › Tone › mum | in | ExerciseScreen | ex-mum-in.jpg |
| ex-mum-sing-out | Train › mum › Start (singing) | out | ExerciseScreen | ex-mum-sing-out.jpg |
| ex-mum-result-out | Train › mum › Start › sung (its result) | out | ExerciseScreen | ex-mum-result-out.jpg |
| ex-mee-out | Train › Tone › mee | out | ExerciseScreen | ex-mee-out.jpg |
| ex-mee-in | Train › Tone › mee | in | ExerciseScreen | ex-mee-in.jpg |
| ex-mee-sing-out | Train › mee › Start (singing) | out | ExerciseScreen | ex-mee-sing-out.jpg |
| ex-mee-result-out | Train › mee › Start › sung (its result) | out | ExerciseScreen | ex-mee-result-out.jpg |
| ex-noo-out | Train › Tone › noo | out | ExerciseScreen | ex-noo-out.jpg |
| ex-noo-in | Train › Tone › noo | in | ExerciseScreen | ex-noo-in.jpg |
| ex-noo-sing-out | Train › noo › Start (singing) | out | ExerciseScreen | ex-noo-sing-out.jpg |
| ex-noo-result-out | Train › noo › Start › sung (its result) | out | ExerciseScreen | ex-noo-result-out.jpg |
| ex-gee-out | Train › Tone › gee | out | ExerciseScreen | ex-gee-out.jpg |
| ex-gee-in | Train › Tone › gee | in | ExerciseScreen | ex-gee-in.jpg |
| ex-gee-sing-out | Train › gee › Start (singing) | out | ExerciseScreen | ex-gee-sing-out.jpg |
| ex-gee-result-out | Train › gee › Start › sung (its result) | out | ExerciseScreen | ex-gee-result-out.jpg |
| ex-nay-out | Train › Tone › nay | out | ExerciseScreen | ex-nay-out.jpg |
| ex-nay-in | Train › Tone › nay | in | ExerciseScreen | ex-nay-in.jpg |
| ex-nay-sing-out | Train › nay › Start (singing) | out | ExerciseScreen | ex-nay-sing-out.jpg |
| ex-nay-result-out | Train › nay › Start › sung (its result) | out | ExerciseScreen | ex-nay-result-out.jpg |
| ex-wah-out | Train › Tone › wah | out | ExerciseScreen | ex-wah-out.jpg |
| ex-wah-in | Train › Tone › wah | in | ExerciseScreen | ex-wah-in.jpg |
| ex-wah-sing-out | Train › wah › Start (singing) | out | ExerciseScreen | ex-wah-sing-out.jpg |
| ex-wah-result-out | Train › wah › Start › sung (its result) | out | ExerciseScreen | ex-wah-result-out.jpg |
| ex-tongueout-out | Train › Tone › tongueout | out | ExerciseScreen | ex-tongueout-out.jpg |
| ex-tongueout-in | Train › Tone › tongueout | in | ExerciseScreen | ex-tongueout-in.jpg |
| ex-tongueout-sing-out | Train › tongueout › Start (singing) | out | ExerciseScreen | ex-tongueout-sing-out.jpg |
| ex-tongueout-result-out | Train › tongueout › Start › sung (its result) | out | ExerciseScreen | ex-tongueout-result-out.jpg |
| ex-tonguecresc-out | Train › Tone › tonguecresc | out | ExerciseScreen | ex-tonguecresc-out.jpg |
| ex-tonguecresc-in | Train › Tone › tonguecresc | in | ExerciseScreen | ex-tonguecresc-in.jpg |
| ex-tonguecresc-sing-out | Train › tonguecresc › Start (singing) | out | ExerciseScreen | ex-tonguecresc-sing-out.jpg |
| ex-tonguecresc-result-out | Train › tonguecresc › Start › sung (its result) | out | ExerciseScreen | ex-tonguecresc-result-out.jpg |
| ex-brighta-out | Train › Tone › brighta | out | ExerciseScreen | ex-brighta-out.jpg |
| ex-brighta-in | Train › Tone › brighta | in | ExerciseScreen | ex-brighta-in.jpg |
| ex-brighta-sing-out | Train › brighta › Start (singing) | out | ExerciseScreen | ex-brighta-sing-out.jpg |
| ex-brighta-result-out | Train › brighta › Start › sung (its result) | out | ExerciseScreen | ex-brighta-result-out.jpg |
| ex-yawnsigh-out | Train › Tone › yawnsigh | out | ExerciseScreen | ex-yawnsigh-out.jpg |
| ex-yawnsigh-in | Train › Tone › yawnsigh | in | ExerciseScreen | ex-yawnsigh-in.jpg |
| ex-yawnsigh-sing-out | Train › yawnsigh › Start (singing) | out | ExerciseScreen | ex-yawnsigh-sing-out.jpg |
| ex-yawnsigh-result-out | Train › yawnsigh › Start › sung (its result) | out | ExerciseScreen | ex-yawnsigh-result-out.jpg |
| ex-goo-out | Train › Tone › goo | out | ExerciseScreen | ex-goo-out.jpg |
| ex-goo-in | Train › Tone › goo | in | ExerciseScreen | ex-goo-in.jpg |
| ex-goo-sing-out | Train › goo › Start (singing) | out | ExerciseScreen | ex-goo-sing-out.jpg |
| ex-goo-result-out | Train › goo › Start › sung (its result) | out | ExerciseScreen | ex-goo-result-out.jpg |
| ex-guh-out | Train › Tone › guh | out | ExerciseScreen | ex-guh-out.jpg |
| ex-guh-in | Train › Tone › guh | in | ExerciseScreen | ex-guh-in.jpg |
| ex-guh-sing-out | Train › guh › Start (singing) | out | ExerciseScreen | ex-guh-sing-out.jpg |
| ex-guh-result-out | Train › guh › Start › sung (its result) | out | ExerciseScreen | ex-guh-result-out.jpg |
| ex-vibrato-out | Train › Tone › vibrato | out | ExerciseScreen | ex-vibrato-out.jpg |
| ex-vibrato-in | Train › Tone › vibrato | in | ExerciseScreen | ex-vibrato-in.jpg |
| ex-vibrato-sing-out | Train › vibrato › Start (singing) | out | ExerciseScreen | ex-vibrato-sing-out.jpg |
| ex-vibrato-result-out | Train › vibrato › Start › sung (its result) | out | ExerciseScreen | ex-vibrato-result-out.jpg |
| ex-loo-out | Train › Agility › loo | out | ExerciseScreen | ex-loo-out.jpg |
| ex-loo-in | Train › Agility › loo | in | ExerciseScreen | ex-loo-in.jpg |
| ex-loo-sing-out | Train › loo › Start (singing) | out | ExerciseScreen | ex-loo-sing-out.jpg |
| ex-loo-result-out | Train › loo › Start › sung (its result) | out | ExerciseScreen | ex-loo-result-out.jpg |
| ex-staccato-out | Train › Agility › staccato | out | ExerciseScreen | ex-staccato-out.jpg |
| ex-staccato-in | Train › Agility › staccato | in | ExerciseScreen | ex-staccato-in.jpg |
| ex-staccato-sing-out | Train › staccato › Start (singing) | out | ExerciseScreen | ex-staccato-sing-out.jpg |
| ex-staccato-result-out | Train › staccato › Start › sung (its result) | out | ExerciseScreen | ex-staccato-result-out.jpg |
| ex-laga-out | Train › Agility › laga | out | ExerciseScreen | ex-laga-out.jpg |
| ex-laga-in | Train › Agility › laga | in | ExerciseScreen | ex-laga-in.jpg |
| ex-laga-sing-out | Train › laga › Start (singing) | out | ExerciseScreen | ex-laga-sing-out.jpg |
| ex-laga-result-out | Train › laga › Start › sung (its result) | out | ExerciseScreen | ex-laga-result-out.jpg |
| ex-blah-out | Train › Agility › blah | out | ExerciseScreen | ex-blah-out.jpg |
| ex-blah-in | Train › Agility › blah | in | ExerciseScreen | ex-blah-in.jpg |
| ex-blah-sing-out | Train › blah › Start (singing) | out | ExerciseScreen | ex-blah-sing-out.jpg |
| ex-blah-result-out | Train › blah › Start › sung (its result) | out | ExerciseScreen | ex-blah-result-out.jpg |
| ex-ninetone-out | Train › Agility › ninetone | out | ExerciseScreen | ex-ninetone-out.jpg |
| ex-ninetone-in | Train › Agility › ninetone | in | ExerciseScreen | ex-ninetone-in.jpg |
| ex-ninetone-sing-out | Train › ninetone › Start (singing) | out | ExerciseScreen | ex-ninetone-sing-out.jpg |
| ex-ninetone-result-out | Train › ninetone › Start › sung (its result) | out | ExerciseScreen | ex-ninetone-result-out.jpg |
| ex-threerun-out | Train › Agility › threerun | out | ExerciseScreen | ex-threerun-out.jpg |
| ex-threerun-in | Train › Agility › threerun | in | ExerciseScreen | ex-threerun-in.jpg |
| ex-threerun-sing-out | Train › threerun › Start (singing) | out | ExerciseScreen | ex-threerun-sing-out.jpg |
| ex-threerun-result-out | Train › threerun › Start › sung (its result) | out | ExerciseScreen | ex-threerun-result-out.jpg |
| ex-run5-out | Train › Agility › run5 | out | ExerciseScreen | ex-run5-out.jpg |
| ex-run5-in | Train › Agility › run5 | in | ExerciseScreen | ex-run5-in.jpg |
| ex-run5-sing-out | Train › run5 › Start (singing) | out | ExerciseScreen | ex-run5-sing-out.jpg |
| ex-run5-result-out | Train › run5 › Start › sung (its result) | out | ExerciseScreen | ex-run5-result-out.jpg |
| ex-minor5-out | Train › Agility › minor5 | out | ExerciseScreen | ex-minor5-out.jpg |
| ex-minor5-in | Train › Agility › minor5 | in | ExerciseScreen | ex-minor5-in.jpg |
| ex-minor5-sing-out | Train › minor5 › Start (singing) | out | ExerciseScreen | ex-minor5-sing-out.jpg |
| ex-minor5-result-out | Train › minor5 › Start › sung (its result) | out | ExerciseScreen | ex-minor5-result-out.jpg |
| ex-penta-out | Train › Agility › penta | out | ExerciseScreen | ex-penta-out.jpg |
| ex-penta-in | Train › Agility › penta | in | ExerciseScreen | ex-penta-in.jpg |
| ex-penta-sing-out | Train › penta › Start (singing) | out | ExerciseScreen | ex-penta-sing-out.jpg |
| ex-penta-result-out | Train › penta › Start › sung (its result) | out | ExerciseScreen | ex-penta-result-out.jpg |
| ex-chrom-out | Train › Agility › chrom | out | ExerciseScreen | ex-chrom-out.jpg |
| ex-chrom-in | Train › Agility › chrom | in | ExerciseScreen | ex-chrom-in.jpg |
| ex-chrom-sing-out | Train › chrom › Start (singing) | out | ExerciseScreen | ex-chrom-sing-out.jpg |
| ex-chrom-result-out | Train › chrom › Start › sung (its result) | out | ExerciseScreen | ex-chrom-result-out.jpg |
| ex-turns-out | Train › Agility › turns | out | ExerciseScreen | ex-turns-out.jpg |
| ex-turns-in | Train › Agility › turns | in | ExerciseScreen | ex-turns-in.jpg |
| ex-turns-sing-out | Train › turns › Start (singing) | out | ExerciseScreen | ex-turns-sing-out.jpg |
| ex-turns-result-out | Train › turns › Start › sung (its result) | out | ExerciseScreen | ex-turns-result-out.jpg |
| ex-bends-out | Train › Agility › bends | out | ExerciseScreen | ex-bends-out.jpg |
| ex-bends-in | Train › Agility › bends | in | ExerciseScreen | ex-bends-in.jpg |
| ex-bends-sing-out | Train › bends › Start (singing) | out | ExerciseScreen | ex-bends-sing-out.jpg |
| ex-bends-result-out | Train › bends › Start › sung (its result) | out | ExerciseScreen | ex-bends-result-out.jpg |
| ex-octleap-out | Train › Range › octleap | out | ExerciseScreen | ex-octleap-out.jpg |
| ex-octleap-in | Train › Range › octleap | in | ExerciseScreen | ex-octleap-in.jpg |
| ex-octleap-sing-out | Train › octleap › Start (singing) | out | ExerciseScreen | ex-octleap-sing-out.jpg |
| ex-octleap-result-out | Train › octleap › Start › sung (its result) | out | ExerciseScreen | ex-octleap-result-out.jpg |
| ex-descend-out | Train › Range › descend | out | ExerciseScreen | ex-descend-out.jpg |
| ex-descend-in | Train › Range › descend | in | ExerciseScreen | ex-descend-in.jpg |
| ex-descend-sing-out | Train › descend › Start (singing) | out | ExerciseScreen | ex-descend-sing-out.jpg |
| ex-descend-result-out | Train › descend › Start › sung (its result) | out | ExerciseScreen | ex-descend-result-out.jpg |
| ex-bwoop-out | Train › Range › bwoop | out | ExerciseScreen | ex-bwoop-out.jpg |
| ex-bwoop-in | Train › Range › bwoop | in | ExerciseScreen | ex-bwoop-in.jpg |
| ex-bwoop-sing-out | Train › bwoop › Start (singing) | out | ExerciseScreen | ex-bwoop-sing-out.jpg |
| ex-bwoop-result-out | Train › bwoop › Start › sung (its result) | out | ExerciseScreen | ex-bwoop-result-out.jpg |
| ex-octrep-out | Train › Range › octrep | out | ExerciseScreen | ex-octrep-out.jpg |
| ex-octrep-in | Train › Range › octrep | in | ExerciseScreen | ex-octrep-in.jpg |
| ex-octrep-sing-out | Train › octrep › Start (singing) | out | ExerciseScreen | ex-octrep-sing-out.jpg |
| ex-octrep-result-out | Train › octrep › Start › sung (its result) | out | ExerciseScreen | ex-octrep-result-out.jpg |
| ex-arp19-out | Train › Range › arp19 | out | ExerciseScreen | ex-arp19-out.jpg |
| ex-arp19-in | Train › Range › arp19 | in | ExerciseScreen | ex-arp19-in.jpg |
| ex-arp19-sing-out | Train › arp19 › Start (singing) | out | ExerciseScreen | ex-arp19-sing-out.jpg |
| ex-arp19-result-out | Train › arp19 › Start › sung (its result) | out | ExerciseScreen | ex-arp19-result-out.jpg |
| ex-vowels-out | Train › Words › vowels | out | ExerciseScreen | ex-vowels-out.jpg |
| ex-vowels-in | Train › Words › vowels | in | ExerciseScreen | ex-vowels-in.jpg |
| ex-vowels-sing-out | Train › vowels › Start (singing) | out | ExerciseScreen | ex-vowels-sing-out.jpg |
| ex-vowels-result-out | Train › vowels › Start › sung (its result) | out | ExerciseScreen | ex-vowels-result-out.jpg |
| ex-redleather-out | Train › Words › redleather | out | ExerciseScreen | ex-redleather-out.jpg |
| ex-redleather-in | Train › Words › redleather | in | ExerciseScreen | ex-redleather-in.jpg |
| ex-redleather-sing-out | Train › redleather › Start (singing) | out | ExerciseScreen | ex-redleather-sing-out.jpg |
| ex-redleather-result-out | Train › redleather › Start › sung (its result) | out | ExerciseScreen | ex-redleather-result-out.jpg |
| ex-uniqueny-out | Train › Words › uniqueny | out | ExerciseScreen | ex-uniqueny-out.jpg |
| ex-uniqueny-in | Train › Words › uniqueny | in | ExerciseScreen | ex-uniqueny-in.jpg |
| ex-uniqueny-sing-out | Train › uniqueny › Start (singing) | out | ExerciseScreen | ex-uniqueny-sing-out.jpg |
| ex-uniqueny-result-out | Train › uniqueny › Start › sung (its result) | out | ExerciseScreen | ex-uniqueny-result-out.jpg |
| ex-peterpiper-out | Train › Words › peterpiper | out | ExerciseScreen | ex-peterpiper-out.jpg |
| ex-peterpiper-in | Train › Words › peterpiper | in | ExerciseScreen | ex-peterpiper-in.jpg |
| ex-peterpiper-sing-out | Train › peterpiper › Start (singing) | out | ExerciseScreen | ex-peterpiper-sing-out.jpg |
| ex-peterpiper-result-out | Train › peterpiper › Start › sung (its result) | out | ExerciseScreen | ex-peterpiper-result-out.jpg |
| ex-lipstongue-out | Train › Words › lipstongue | out | ExerciseScreen | ex-lipstongue-out.jpg |
| ex-lipstongue-in | Train › Words › lipstongue | in | ExerciseScreen | ex-lipstongue-in.jpg |
| ex-lipstongue-sing-out | Train › lipstongue › Start (singing) | out | ExerciseScreen | ex-lipstongue-sing-out.jpg |
| ex-lipstongue-result-out | Train › lipstongue › Start › sung (its result) | out | ExerciseScreen | ex-lipstongue-result-out.jpg |
| ex-pops-out | Train › Words › pops | out | ExerciseScreen | ex-pops-out.jpg |
| ex-pops-in | Train › Words › pops | in | ExerciseScreen | ex-pops-in.jpg |
| ex-pops-sing-out | Train › pops › Start (singing) | out | ExerciseScreen | ex-pops-sing-out.jpg |
| ex-pops-result-out | Train › pops › Start › sung (its result) | out | ExerciseScreen | ex-pops-result-out.jpg |
| ex-tonguetip-out | Train › Words › tonguetip | out | ExerciseScreen | ex-tonguetip-out.jpg |
| ex-tonguetip-in | Train › Words › tonguetip | in | ExerciseScreen | ex-tonguetip-in.jpg |
| ex-tonguetip-sing-out | Train › tonguetip › Start (singing) | out | ExerciseScreen | ex-tonguetip-sing-out.jpg |
| ex-tonguetip-result-out | Train › tonguetip › Start › sung (its result) | out | ExerciseScreen | ex-tonguetip-result-out.jpg |
| ex-match-out | Train › Pitch › match | out | ExerciseScreen | ex-match-out.jpg |
| ex-match-in | Train › Pitch › match | in | ExerciseScreen | ex-match-in.jpg |
| ex-match-sing-out | Train › match › Start (singing) | out | ExerciseScreen | ex-match-sing-out.jpg |
| ex-match-result-out | Train › match › Start › sung (its result) | out | ExerciseScreen | ex-match-result-out.jpg |
| ex-interval-out | Train › Pitch › interval | out | ExerciseScreen | ex-interval-out.jpg |
| ex-interval-in | Train › Pitch › interval | in | ExerciseScreen | ex-interval-in.jpg |
| ex-interval-sing-out | Train › interval › Start (singing) | out | ExerciseScreen | ex-interval-sing-out.jpg |
| ex-interval-result-out | Train › interval › Start › sung (its result) | out | ExerciseScreen | ex-interval-result-out.jpg |
| ex-holdnote-out | Train › Pitch › holdnote | out | ExerciseScreen | ex-holdnote-out.jpg |
| ex-holdnote-in | Train › Pitch › holdnote | in | ExerciseScreen | ex-holdnote-in.jpg |
| ex-holdnote-sing-out | Train › holdnote › Start (singing) | out | ExerciseScreen | ex-holdnote-sing-out.jpg |
| ex-holdnote-result-out | Train › holdnote › Start › sung (its result) | out | ExerciseScreen | ex-holdnote-result-out.jpg |
| ex-threestep-out | Train › Pitch › threestep | out | ExerciseScreen | ex-threestep-out.jpg |
| ex-threestep-in | Train › Pitch › threestep | in | ExerciseScreen | ex-threestep-in.jpg |
| ex-threestep-sing-out | Train › threestep › Start (singing) | out | ExerciseScreen | ex-threestep-sing-out.jpg |
| ex-threestep-result-out | Train › threestep › Start › sung (its result) | out | ExerciseScreen | ex-threestep-result-out.jpg |
| ex-matchtone-out | Train › Pitch › matchtone | out | ExerciseScreen | ex-matchtone-out.jpg |
| ex-matchtone-in | Train › Pitch › matchtone | in | ExerciseScreen | ex-matchtone-in.jpg |
| ex-matchtone-sing-out | Train › matchtone › Start (singing) | out | ExerciseScreen | ex-matchtone-sing-out.jpg |
| ex-matchtone-result-out | Train › matchtone › Start › sung (its result) | out | ExerciseScreen | ex-matchtone-result-out.jpg |
| ex-harm3-out | Train › Pitch › harm3 | out | ExerciseScreen | ex-harm3-out.jpg |
| ex-harm3-in | Train › Pitch › harm3 | in | ExerciseScreen | ex-harm3-in.jpg |
| ex-harm3-sing-out | Train › harm3 › Start (singing) | out | ExerciseScreen | ex-harm3-sing-out.jpg |
| ex-harm3-result-out | Train › harm3 › Start › sung (its result) | out | ExerciseScreen | ex-harm3-result-out.jpg |
| ex-harm5-out | Train › Pitch › harm5 | out | ExerciseScreen | ex-harm5-out.jpg |
| ex-harm5-in | Train › Pitch › harm5 | in | ExerciseScreen | ex-harm5-in.jpg |
| ex-harm5-sing-out | Train › harm5 › Start (singing) | out | ExerciseScreen | ex-harm5-sing-out.jpg |
| ex-harm5-result-out | Train › harm5 › Start › sung (its result) | out | ExerciseScreen | ex-harm5-result-out.jpg |
| ex-rangecheck-out | Train › Range › Find your range | out | ExerciseScreen | ex-rangecheck-out.jpg |
| ex-rangecheck-in | Train › Range › Find your range | in | ExerciseScreen | ex-rangecheck-in.jpg |
| ex-rangecheck-sing-out | Find your range › Start (singing) | out | ExerciseScreen | ex-rangecheck-sing-out.jpg |
| ex-rangecheck-result-out | Find your range › sung (its result, then set-up) | out | ExerciseScreen | ex-rangecheck-result-out.jpg |
| ex-paused-out | An exercise › Start › Pause | out | ExerciseScreen | ex-paused-out.jpg |
| ex-sheet-out | An exercise › Start › the sound gear (while singing) | out | ExerciseScreen | ex-sheet-out.jpg |
| ex-gear-out | An exercise › the sound gear (before Start) | out | ExerciseScreen | ex-gear-out.jpg |
| ex-more-out | An exercise › More about this | out | ExerciseScreen | ex-more-out.jpg |
| ex-nomic-out | An exercise with no microphone found › Start | out | ExerciseScreen | ex-nomic-out.jpg |
| ex-nomic-held-out | A held exercise with no microphone found › Start | out | ExerciseScreen | ex-nomic-held-out.jpg |
| ex-nomic-result-out | An exercise with no microphone › sung through (not scored) | out | ExerciseScreen | ex-nomic-result-out.jpg |
| ex-many-rounds-out | An exercise with more than 12 rounds › Start (Round N of M) | out | ExerciseScreen | ex-many-rounds-out.jpg |
| ex-take-saved-out | An exercise's result › Save take | out | ExerciseScreen | ex-take-saved-out.jpg |
| session-feel-out | Today's session › 10 minutes (how does your voice feel?) | out | CoachMe | session-feel-out.jpg |
| session-step-out | Today's session › a step (first time: How to do it open) | out | CoachMe | session-step-out.jpg |
| session-step-folded-out | Today's session › a step sung before (How to do it folded) | out | CoachMe | session-step-folded-out.jpg |
| session-sing-out | Today's session › a step › Start (singing inside the session) | out | CoachMe | session-sing-out.jpg |
| session-paused-out | Today's session › singing › Pause | out | CoachMe | session-paused-out.jpg |
| session-sheet-out | Today's session › singing › the sound gear | out | CoachMe | session-sheet-out.jpg |
| session-result-out | Today's session › a step sung (Step 1 of 4 done, Next) | out | CoachMe | session-result-out.jpg |
| session-nomic-out | Today's session › a step with no microphone (Done, not scored) | out | CoachMe | session-nomic-out.jpg |
| session-lesson-out | Today's session › a lesson step | out | CoachMe | session-lesson-out.jpg |
| session-part-out | Today's session › a song part step | out | CoachMe | session-part-out.jpg |
| session-stopped-out | Today's session › the X (Session stopped) | out | CoachMe | session-stopped-out.jpg |
| session-carry-on-home-out | Today's session stopped › Back to Home (Carry on) | out | HomePage | session-carry-on-home-out.jpg |
| session-gentle-out | Today's session on a sore day › a step | out | CoachMe | session-gentle-out.jpg |
| session-end-out | Today's session › the last step › Finish (done for today) | out | CoachMe | session-end-out.jpg |
| session-done-home-out | Today's session finished › Home (Done for today.) | out | HomePage | session-done-home-out.jpg |
| routine-daily-0-out | Train › Warm-ups › Daily warm-up › step 1 of 8 | out | ExerciseScreen | routine-daily-0-out.jpg |
| routine-daily-1-out | Train › Warm-ups › Daily warm-up › step 2 of 8 | out | ExerciseScreen | routine-daily-1-out.jpg |
| routine-daily-2-out | Train › Warm-ups › Daily warm-up › step 3 of 8 | out | ExerciseScreen | routine-daily-2-out.jpg |
| routine-daily-3-out | Train › Warm-ups › Daily warm-up › step 4 of 8 | out | ExerciseScreen | routine-daily-3-out.jpg |
| routine-daily-4-out | Train › Warm-ups › Daily warm-up › step 5 of 8 | out | ExerciseScreen | routine-daily-4-out.jpg |
| routine-daily-5-out | Train › Warm-ups › Daily warm-up › step 6 of 8 | out | ExerciseScreen | routine-daily-5-out.jpg |
| routine-daily-6-out | Train › Warm-ups › Daily warm-up › step 7 of 8 | out | ExerciseScreen | routine-daily-6-out.jpg |
| routine-daily-7-out | Train › Warm-ups › Daily warm-up › step 8 of 8 | out | ExerciseScreen | routine-daily-7-out.jpg |
| routine-daily-sing-out | Daily warm-up › a step › Start | out | ExerciseScreen | routine-daily-sing-out.jpg |
| routine-daily-paused-out | Daily warm-up › singing › Pause | out | ExerciseScreen | routine-daily-paused-out.jpg |
| routine-daily-result-out | Daily warm-up › a step sung (Next) | out | ExerciseScreen | routine-daily-result-out.jpg |
| routine-intermediate-0-out | Train › Warm-ups › Intermediate warm-up › step 1 of 12 | out | ExerciseScreen | routine-intermediate-0-out.jpg |
| routine-intermediate-1-out | Train › Warm-ups › Intermediate warm-up › step 2 of 12 | out | ExerciseScreen | routine-intermediate-1-out.jpg |
| routine-intermediate-2-out | Train › Warm-ups › Intermediate warm-up › step 3 of 12 | out | ExerciseScreen | routine-intermediate-2-out.jpg |
| routine-intermediate-3-out | Train › Warm-ups › Intermediate warm-up › step 4 of 12 | out | ExerciseScreen | routine-intermediate-3-out.jpg |
| routine-intermediate-4-out | Train › Warm-ups › Intermediate warm-up › step 5 of 12 | out | ExerciseScreen | routine-intermediate-4-out.jpg |
| routine-intermediate-5-out | Train › Warm-ups › Intermediate warm-up › step 6 of 12 | out | ExerciseScreen | routine-intermediate-5-out.jpg |
| routine-intermediate-6-out | Train › Warm-ups › Intermediate warm-up › step 7 of 12 | out | ExerciseScreen | routine-intermediate-6-out.jpg |
| routine-intermediate-7-out | Train › Warm-ups › Intermediate warm-up › step 8 of 12 | out | ExerciseScreen | routine-intermediate-7-out.jpg |
| routine-intermediate-8-out | Train › Warm-ups › Intermediate warm-up › step 9 of 12 | out | ExerciseScreen | routine-intermediate-8-out.jpg |
| routine-intermediate-9-out | Train › Warm-ups › Intermediate warm-up › step 10 of 12 | out | ExerciseScreen | routine-intermediate-9-out.jpg |
| routine-intermediate-10-out | Train › Warm-ups › Intermediate warm-up › step 11 of 12 | out | ExerciseScreen | routine-intermediate-10-out.jpg |
| routine-intermediate-11-out | Train › Warm-ups › Intermediate warm-up › step 12 of 12 | out | ExerciseScreen | routine-intermediate-11-out.jpg |
| routine-intermediate-sing-out | Intermediate warm-up › a step › Start | out | ExerciseScreen | routine-intermediate-sing-out.jpg |
| routine-intermediate-paused-out | Intermediate warm-up › singing › Pause | out | ExerciseScreen | routine-intermediate-paused-out.jpg |
| routine-intermediate-result-out | Intermediate warm-up › a step sung (Next) | out | ExerciseScreen | routine-intermediate-result-out.jpg |
| routine-advanced-0-out | Train › Warm-ups › Advanced warm-up › step 1 of 12 | out | ExerciseScreen | routine-advanced-0-out.jpg |
| routine-advanced-1-out | Train › Warm-ups › Advanced warm-up › step 2 of 12 | out | ExerciseScreen | routine-advanced-1-out.jpg |
| routine-advanced-2-out | Train › Warm-ups › Advanced warm-up › step 3 of 12 | out | ExerciseScreen | routine-advanced-2-out.jpg |
| routine-advanced-3-out | Train › Warm-ups › Advanced warm-up › step 4 of 12 | out | ExerciseScreen | routine-advanced-3-out.jpg |
| routine-advanced-4-out | Train › Warm-ups › Advanced warm-up › step 5 of 12 | out | ExerciseScreen | routine-advanced-4-out.jpg |
| routine-advanced-5-out | Train › Warm-ups › Advanced warm-up › step 6 of 12 | out | ExerciseScreen | routine-advanced-5-out.jpg |
| routine-advanced-6-out | Train › Warm-ups › Advanced warm-up › step 7 of 12 | out | ExerciseScreen | routine-advanced-6-out.jpg |
| routine-advanced-7-out | Train › Warm-ups › Advanced warm-up › step 8 of 12 | out | ExerciseScreen | routine-advanced-7-out.jpg |
| routine-advanced-8-out | Train › Warm-ups › Advanced warm-up › step 9 of 12 | out | ExerciseScreen | routine-advanced-8-out.jpg |
| routine-advanced-9-out | Train › Warm-ups › Advanced warm-up › step 10 of 12 | out | ExerciseScreen | routine-advanced-9-out.jpg |
| routine-advanced-10-out | Train › Warm-ups › Advanced warm-up › step 11 of 12 | out | ExerciseScreen | routine-advanced-10-out.jpg |
| routine-advanced-11-out | Train › Warm-ups › Advanced warm-up › step 12 of 12 | out | ExerciseScreen | routine-advanced-11-out.jpg |
| routine-advanced-sing-out | Advanced warm-up › a step › Start | out | ExerciseScreen | routine-advanced-sing-out.jpg |
| routine-advanced-paused-out | Advanced warm-up › singing › Pause | out | ExerciseScreen | routine-advanced-paused-out.jpg |
| routine-advanced-result-out | Advanced warm-up › a step sung (Next) | out | ExerciseScreen | routine-advanced-result-out.jpg |
| routine-quiet-0-out | Train › Warm-ups › Quiet session › step 1 of 8 | out | ExerciseScreen | routine-quiet-0-out.jpg |
| routine-quiet-1-out | Train › Warm-ups › Quiet session › step 2 of 8 | out | ExerciseScreen | routine-quiet-1-out.jpg |
| routine-quiet-2-out | Train › Warm-ups › Quiet session › step 3 of 8 | out | ExerciseScreen | routine-quiet-2-out.jpg |
| routine-quiet-3-out | Train › Warm-ups › Quiet session › step 4 of 8 | out | ExerciseScreen | routine-quiet-3-out.jpg |
| routine-quiet-4-out | Train › Warm-ups › Quiet session › step 5 of 8 | out | ExerciseScreen | routine-quiet-4-out.jpg |
| routine-quiet-5-out | Train › Warm-ups › Quiet session › step 6 of 8 | out | ExerciseScreen | routine-quiet-5-out.jpg |
| routine-quiet-6-out | Train › Warm-ups › Quiet session › step 7 of 8 | out | ExerciseScreen | routine-quiet-6-out.jpg |
| routine-quiet-7-out | Train › Warm-ups › Quiet session › step 8 of 8 | out | ExerciseScreen | routine-quiet-7-out.jpg |
| routine-quiet-sing-out | Quiet session › a step › Start | out | ExerciseScreen | routine-quiet-sing-out.jpg |
| routine-quiet-paused-out | Quiet session › singing › Pause | out | ExerciseScreen | routine-quiet-paused-out.jpg |
| routine-quiet-result-out | Quiet session › a step sung (Next) | out | ExerciseScreen | routine-quiet-result-out.jpg |
| routine-cooldown-0-out | Train › Warm-ups › Cool-down › step 1 of 3 | out | ExerciseScreen | routine-cooldown-0-out.jpg |
| routine-cooldown-1-out | Train › Warm-ups › Cool-down › step 2 of 3 | out | ExerciseScreen | routine-cooldown-1-out.jpg |
| routine-cooldown-2-out | Train › Warm-ups › Cool-down › step 3 of 3 | out | ExerciseScreen | routine-cooldown-2-out.jpg |
| routine-cooldown-sing-out | Cool-down › a step › Start | out | ExerciseScreen | routine-cooldown-sing-out.jpg |
| routine-cooldown-paused-out | Cool-down › singing › Pause | out | ExerciseScreen | routine-cooldown-paused-out.jpg |
| routine-cooldown-result-out | Cool-down › a step sung (Next) | out | ExerciseScreen | routine-cooldown-result-out.jpg |
| routine-sheet-out | A routine › singing › the sound gear | out | ExerciseScreen | routine-sheet-out.jpg |
| program-home-out | Profile › Programs › a program › Start (Home shows the program's day) | out | HomePage | program-home-out.jpg |
| program-day-out | Home › the program's day › Start (its first step) | out | ExerciseScreen | program-day-out.jpg |
| ex-mine-link-in | Train › Your exercises › one from a video with its link (the link under it) | in | ExerciseScreen | ex-mine-link-in.jpg |
| ex-media-in | Train › an exercise with a demo video and a sung guide note (the links are given here) | in | ExerciseScreen | ex-media-in.jpg |
| ex-holdnote-part-out | Train › Hold the note › Start › a note held (how steady, Next note) | out | ExerciseScreen | ex-holdnote-part-out.jpg |
| ex-vfe-hold-out | Train › Voice function exercises › Start › a long note (the note you are on, your goal) | out | ExerciseScreen | ex-vfe-hold-out.jpg |
| ex-rangecheck-range-out | Find your range › Start › under way (low notes first, how far) | out | ExerciseScreen | ex-rangecheck-range-out.jpg |
| ex-back-check-out | A level test's step › sung (Back to the test) | out | ExerciseScreen | ex-back-check-out.jpg |
| ex-takes-link-out | Train › Mum › sung › Save take, then back to Mum (Your takes) | out | ExerciseScreen | ex-takes-link-out.jpg |
| ex-draft-thrown-out | Train › Mum › sung and left unsaved › back to Mum › Throw it away (said) | out | ExerciseScreen | ex-draft-thrown-out.jpg |
| tension-saved-out | Train › Tension check › done › a spot ticked (kept) | out | ExerciseScreen | tension-saved-out.jpg |
| ex-vibrato-gear-out | Train › Vibrato › the sound settings (its vowel) | out | ExerciseScreen | ex-vibrato-gear-out.jpg |
| fix-add-out | A program › Arpeggio sung off the note (Add it to your plan) | out | ExerciseScreen | fix-add-out.jpg |
| fix-open-out | … › Add it to your plan (this week or next week) | out | ExerciseScreen | fix-open-out.jpg |
| fix-added-out | … › Add it to your plan › This week (added) | out | ExerciseScreen | fix-added-out.jpg |
| ex-drift-out | Train › Sustained note › Start › long notes sung sagging (Long notes drifted. Keep them steady.) | out | ExerciseScreen | ex-drift-out.jpg |
| ex-holdnote-slid-out | Train › Hold the note › Start › the note held, then sliding down mid-note (its % steady, the line moving) | out | ExerciseScreen | ex-holdnote-slid-out.jpg |
| sound-stalled-out | Train › Mum › Start, the phone's sound clock standing still (Sound stopped, what to do in order, Sound check) (planted) | out | ExerciseScreen | sound-stalled-out.jpg |
| sound-blocked-out | Train › Mum › Start, the phone's sound never starting (Sound didn't start, what to do in order, Sound check) (planted) | out | ExerciseScreen | sound-blocked-out.jpg |
| sound-tap-out | Train › Mum › Start, the tap worn off before the sound woke (Tap Start again to play) (planted) | out | ExerciseScreen | sound-tap-out.jpg |
| sound-load-out | Train › Mum › Start, the piano's sound files not loading (It didn't load. Tap Start to try again.) (planted) | out | ExerciseScreen | sound-load-out.jpg |
| take-full-free-in | Train › an exercise open on free › sung › Save take, previewing free (Saving takes needs a paid plan, Plan A and its price, OK) | in | ExerciseScreen | take-full-free-in.jpg |
| fix-unsent-in | A program › Sustained note sung with the long notes sagging › Add Hold the note to my plan › This week, with no signal (Not sent yet) (planted) | in | ExerciseScreen | fix-unsent-in.jpg |
| program-pick-goals-out | Profile › Programs › a program's goals | out | Programs | program-pick-goals-out.jpg |
| levelup-home-out | Home with the XP bar full (Take the Level 2 test) | out | HomePage | levelup-home-out.jpg |
| levelup-test-out | Home › Take the Level 2 test | out | Levels | levelup-test-out.jpg |
| levelup-step-done-out | Level 2 test › a step sung | out | Levels | levelup-step-done-out.jpg |
| levelup-not-yet-out | A Level test before the bar is full | out | Levels | levelup-not-yet-out.jpg |
| level-1-out | Profile › How XP works › Level 1 (yours already; no test for it) | out | Levels | level-1-out.jpg |
| levelup-passed-out | Level 2 test › every step sung and the lesson right (Passed, Keep these takes) | out | Levels | levelup-passed-out.jpg |
| levelup-kept-out | Level 2 test › Passed › Keep these takes (kept) | out | Levels | levelup-kept-out.jpg |
| levelup-missed-out | Level 2 test › every step sung, under the mark (Not yet; try again tomorrow) | out | Levels | levelup-missed-out.jpg |
| placement-missed-out | Set-up › the placement test, every step sung under the mark (Try again) | out | Levels | placement-missed-out.jpg |
| lesson-highlow-out | Learn › ear › highlow | out | Learn | lesson-highlow-out.jpg |
| lesson-highlow-q1-out | highlow › its quick check, question 1 of 5 | out | Learn | lesson-highlow-q1-out.jpg |
| lesson-highlow-q1-right-out | highlow › its quick check, question 1 of 5, answered right | out | Learn | lesson-highlow-q1-right-out.jpg |
| lesson-highlow-q1-wrong-out | highlow › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-highlow-q1-wrong-out.jpg |
| lesson-highlow-q2-out | highlow › its quick check, question 2 of 5 | out | Learn | lesson-highlow-q2-out.jpg |
| lesson-highlow-q2-right-out | highlow › its quick check, question 2 of 5, answered right | out | Learn | lesson-highlow-q2-right-out.jpg |
| lesson-highlow-q2-wrong-out | highlow › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-highlow-q2-wrong-out.jpg |
| lesson-highlow-q3-out | highlow › its quick check, question 3 of 5 | out | Learn | lesson-highlow-q3-out.jpg |
| lesson-highlow-q3-right-out | highlow › its quick check, question 3 of 5, answered right | out | Learn | lesson-highlow-q3-right-out.jpg |
| lesson-highlow-q3-wrong-out | highlow › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-highlow-q3-wrong-out.jpg |
| lesson-highlow-q4-out | highlow › its quick check, question 4 of 5 | out | Learn | lesson-highlow-q4-out.jpg |
| lesson-highlow-q4-right-out | highlow › its quick check, question 4 of 5, answered right | out | Learn | lesson-highlow-q4-right-out.jpg |
| lesson-highlow-q4-wrong-out | highlow › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-highlow-q4-wrong-out.jpg |
| lesson-highlow-q5-out | highlow › its quick check, question 5 of 5 | out | Learn | lesson-highlow-q5-out.jpg |
| lesson-highlow-q5-right-out | highlow › its quick check, question 5 of 5, answered right | out | Learn | lesson-highlow-q5-right-out.jpg |
| lesson-highlow-q5-wrong-out | highlow › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-highlow-q5-wrong-out.jpg |
| lesson-highlow-done-out | highlow › its quick check, every question answered (its score) | out | Learn | lesson-highlow-done-out.jpg |
| lesson-echo-out | Learn › ear › echo | out | Learn | lesson-echo-out.jpg |
| lesson-sharpflat-out | Learn › ear › sharpflat | out | Learn | lesson-sharpflat-out.jpg |
| lesson-sharpflat-q1-out | sharpflat › its quick check, question 1 of 5 | out | Learn | lesson-sharpflat-q1-out.jpg |
| lesson-sharpflat-q1-right-out | sharpflat › its quick check, question 1 of 5, answered right | out | Learn | lesson-sharpflat-q1-right-out.jpg |
| lesson-sharpflat-q1-wrong-out | sharpflat › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-sharpflat-q1-wrong-out.jpg |
| lesson-sharpflat-q2-out | sharpflat › its quick check, question 2 of 5 | out | Learn | lesson-sharpflat-q2-out.jpg |
| lesson-sharpflat-q2-right-out | sharpflat › its quick check, question 2 of 5, answered right | out | Learn | lesson-sharpflat-q2-right-out.jpg |
| lesson-sharpflat-q2-wrong-out | sharpflat › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-sharpflat-q2-wrong-out.jpg |
| lesson-sharpflat-q3-out | sharpflat › its quick check, question 3 of 5 | out | Learn | lesson-sharpflat-q3-out.jpg |
| lesson-sharpflat-q3-right-out | sharpflat › its quick check, question 3 of 5, answered right | out | Learn | lesson-sharpflat-q3-right-out.jpg |
| lesson-sharpflat-q3-wrong-out | sharpflat › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-sharpflat-q3-wrong-out.jpg |
| lesson-sharpflat-q4-out | sharpflat › its quick check, question 4 of 5 | out | Learn | lesson-sharpflat-q4-out.jpg |
| lesson-sharpflat-q4-right-out | sharpflat › its quick check, question 4 of 5, answered right | out | Learn | lesson-sharpflat-q4-right-out.jpg |
| lesson-sharpflat-q4-wrong-out | sharpflat › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-sharpflat-q4-wrong-out.jpg |
| lesson-sharpflat-q5-out | sharpflat › its quick check, question 5 of 5 | out | Learn | lesson-sharpflat-q5-out.jpg |
| lesson-sharpflat-q5-right-out | sharpflat › its quick check, question 5 of 5, answered right | out | Learn | lesson-sharpflat-q5-right-out.jpg |
| lesson-sharpflat-q5-wrong-out | sharpflat › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-sharpflat-q5-wrong-out.jpg |
| lesson-sharpflat-done-out | sharpflat › its quick check, every question answered (its score) | out | Learn | lesson-sharpflat-done-out.jpg |
| lesson-phrase-out | Learn › ear › phrase | out | Learn | lesson-phrase-out.jpg |
| lesson-phrase-q1-out | phrase › its quick check, question 1 of 5 | out | Learn | lesson-phrase-q1-out.jpg |
| lesson-phrase-q1-right-out | phrase › its quick check, question 1 of 5, answered right | out | Learn | lesson-phrase-q1-right-out.jpg |
| lesson-phrase-q1-wrong-out | phrase › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-phrase-q1-wrong-out.jpg |
| lesson-phrase-q2-out | phrase › its quick check, question 2 of 5 | out | Learn | lesson-phrase-q2-out.jpg |
| lesson-phrase-q2-right-out | phrase › its quick check, question 2 of 5, answered right | out | Learn | lesson-phrase-q2-right-out.jpg |
| lesson-phrase-q2-wrong-out | phrase › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-phrase-q2-wrong-out.jpg |
| lesson-phrase-q3-out | phrase › its quick check, question 3 of 5 | out | Learn | lesson-phrase-q3-out.jpg |
| lesson-phrase-q3-right-out | phrase › its quick check, question 3 of 5, answered right | out | Learn | lesson-phrase-q3-right-out.jpg |
| lesson-phrase-q3-wrong-out | phrase › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-phrase-q3-wrong-out.jpg |
| lesson-phrase-q4-out | phrase › its quick check, question 4 of 5 | out | Learn | lesson-phrase-q4-out.jpg |
| lesson-phrase-q4-right-out | phrase › its quick check, question 4 of 5, answered right | out | Learn | lesson-phrase-q4-right-out.jpg |
| lesson-phrase-q4-wrong-out | phrase › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-phrase-q4-wrong-out.jpg |
| lesson-phrase-q5-out | phrase › its quick check, question 5 of 5 | out | Learn | lesson-phrase-q5-out.jpg |
| lesson-phrase-q5-right-out | phrase › its quick check, question 5 of 5, answered right | out | Learn | lesson-phrase-q5-right-out.jpg |
| lesson-phrase-q5-wrong-out | phrase › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-phrase-q5-wrong-out.jpg |
| lesson-phrase-done-out | phrase › its quick check, every question answered (its score) | out | Learn | lesson-phrase-done-out.jpg |
| lesson-jumps-out | Learn › ear › jumps | out | Learn | lesson-jumps-out.jpg |
| lesson-onethreefive-out | Learn › ear › onethreefive | out | Learn | lesson-onethreefive-out.jpg |
| lesson-majorminor-out | Learn › ear › majorminor | out | Learn | lesson-majorminor-out.jpg |
| lesson-majorminor-q1-out | majorminor › its quick check, question 1 of 5 | out | Learn | lesson-majorminor-q1-out.jpg |
| lesson-majorminor-q1-right-out | majorminor › its quick check, question 1 of 5, answered right | out | Learn | lesson-majorminor-q1-right-out.jpg |
| lesson-majorminor-q1-wrong-out | majorminor › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-majorminor-q1-wrong-out.jpg |
| lesson-majorminor-q2-out | majorminor › its quick check, question 2 of 5 | out | Learn | lesson-majorminor-q2-out.jpg |
| lesson-majorminor-q2-right-out | majorminor › its quick check, question 2 of 5, answered right | out | Learn | lesson-majorminor-q2-right-out.jpg |
| lesson-majorminor-q2-wrong-out | majorminor › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-majorminor-q2-wrong-out.jpg |
| lesson-majorminor-q3-out | majorminor › its quick check, question 3 of 5 | out | Learn | lesson-majorminor-q3-out.jpg |
| lesson-majorminor-q3-right-out | majorminor › its quick check, question 3 of 5, answered right | out | Learn | lesson-majorminor-q3-right-out.jpg |
| lesson-majorminor-q3-wrong-out | majorminor › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-majorminor-q3-wrong-out.jpg |
| lesson-majorminor-q4-out | majorminor › its quick check, question 4 of 5 | out | Learn | lesson-majorminor-q4-out.jpg |
| lesson-majorminor-q4-right-out | majorminor › its quick check, question 4 of 5, answered right | out | Learn | lesson-majorminor-q4-right-out.jpg |
| lesson-majorminor-q4-wrong-out | majorminor › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-majorminor-q4-wrong-out.jpg |
| lesson-majorminor-q5-out | majorminor › its quick check, question 5 of 5 | out | Learn | lesson-majorminor-q5-out.jpg |
| lesson-majorminor-q5-right-out | majorminor › its quick check, question 5 of 5, answered right | out | Learn | lesson-majorminor-q5-right-out.jpg |
| lesson-majorminor-q5-wrong-out | majorminor › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-majorminor-q5-wrong-out.jpg |
| lesson-majorminor-done-out | majorminor › its quick check, every question answered (its score) | out | Learn | lesson-majorminor-done-out.jpg |
| lesson-wrongnote-out | Learn › ear › wrongnote | out | Learn | lesson-wrongnote-out.jpg |
| lesson-wrongnote-q1-out | wrongnote › its quick check, question 1 of 5 | out | Learn | lesson-wrongnote-q1-out.jpg |
| lesson-wrongnote-q1-right-out | wrongnote › its quick check, question 1 of 5, answered right | out | Learn | lesson-wrongnote-q1-right-out.jpg |
| lesson-wrongnote-q1-wrong-out | wrongnote › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-wrongnote-q1-wrong-out.jpg |
| lesson-wrongnote-q2-out | wrongnote › its quick check, question 2 of 5 | out | Learn | lesson-wrongnote-q2-out.jpg |
| lesson-wrongnote-q2-right-out | wrongnote › its quick check, question 2 of 5, answered right | out | Learn | lesson-wrongnote-q2-right-out.jpg |
| lesson-wrongnote-q2-wrong-out | wrongnote › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-wrongnote-q2-wrong-out.jpg |
| lesson-wrongnote-q3-out | wrongnote › its quick check, question 3 of 5 | out | Learn | lesson-wrongnote-q3-out.jpg |
| lesson-wrongnote-q3-right-out | wrongnote › its quick check, question 3 of 5, answered right | out | Learn | lesson-wrongnote-q3-right-out.jpg |
| lesson-wrongnote-q3-wrong-out | wrongnote › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-wrongnote-q3-wrong-out.jpg |
| lesson-wrongnote-q4-out | wrongnote › its quick check, question 4 of 5 | out | Learn | lesson-wrongnote-q4-out.jpg |
| lesson-wrongnote-q4-right-out | wrongnote › its quick check, question 4 of 5, answered right | out | Learn | lesson-wrongnote-q4-right-out.jpg |
| lesson-wrongnote-q4-wrong-out | wrongnote › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-wrongnote-q4-wrong-out.jpg |
| lesson-wrongnote-q5-out | wrongnote › its quick check, question 5 of 5 | out | Learn | lesson-wrongnote-q5-out.jpg |
| lesson-wrongnote-q5-right-out | wrongnote › its quick check, question 5 of 5, answered right | out | Learn | lesson-wrongnote-q5-right-out.jpg |
| lesson-wrongnote-q5-wrong-out | wrongnote › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-wrongnote-q5-wrong-out.jpg |
| lesson-wrongnote-done-out | wrongnote › its quick check, every question answered (its score) | out | Learn | lesson-wrongnote-done-out.jpg |
| lesson-notenames-out | Learn › theory › notenames | out | Learn | lesson-notenames-out.jpg |
| lesson-notenames-q1-out | notenames › its quick check, question 1 of 3 | out | Learn | lesson-notenames-q1-out.jpg |
| lesson-notenames-q1-right-out | notenames › its quick check, question 1 of 3, answered right | out | Learn | lesson-notenames-q1-right-out.jpg |
| lesson-notenames-q1-wrong-out | notenames › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-notenames-q1-wrong-out.jpg |
| lesson-notenames-q2-out | notenames › its quick check, question 2 of 3 | out | Learn | lesson-notenames-q2-out.jpg |
| lesson-notenames-q2-right-out | notenames › its quick check, question 2 of 3, answered right | out | Learn | lesson-notenames-q2-right-out.jpg |
| lesson-notenames-q2-wrong-out | notenames › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-notenames-q2-wrong-out.jpg |
| lesson-notenames-q3-out | notenames › its quick check, question 3 of 3 | out | Learn | lesson-notenames-q3-out.jpg |
| lesson-notenames-q3-right-out | notenames › its quick check, question 3 of 3, answered right | out | Learn | lesson-notenames-q3-right-out.jpg |
| lesson-notenames-q3-wrong-out | notenames › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-notenames-q3-wrong-out.jpg |
| lesson-notenames-done-out | notenames › its quick check, every question answered (its score) | out | Learn | lesson-notenames-done-out.jpg |
| lesson-steps-out | Learn › theory › steps | out | Learn | lesson-steps-out.jpg |
| lesson-steps-q1-out | steps › its quick check, question 1 of 5 | out | Learn | lesson-steps-q1-out.jpg |
| lesson-steps-q1-right-out | steps › its quick check, question 1 of 5, answered right | out | Learn | lesson-steps-q1-right-out.jpg |
| lesson-steps-q1-wrong-out | steps › its quick check, question 1 of 5, answered wrong | out | Learn | lesson-steps-q1-wrong-out.jpg |
| lesson-steps-q2-out | steps › its quick check, question 2 of 5 | out | Learn | lesson-steps-q2-out.jpg |
| lesson-steps-q2-right-out | steps › its quick check, question 2 of 5, answered right | out | Learn | lesson-steps-q2-right-out.jpg |
| lesson-steps-q2-wrong-out | steps › its quick check, question 2 of 5, answered wrong | out | Learn | lesson-steps-q2-wrong-out.jpg |
| lesson-steps-q3-out | steps › its quick check, question 3 of 5 | out | Learn | lesson-steps-q3-out.jpg |
| lesson-steps-q3-right-out | steps › its quick check, question 3 of 5, answered right | out | Learn | lesson-steps-q3-right-out.jpg |
| lesson-steps-q3-wrong-out | steps › its quick check, question 3 of 5, answered wrong | out | Learn | lesson-steps-q3-wrong-out.jpg |
| lesson-steps-q4-out | steps › its quick check, question 4 of 5 | out | Learn | lesson-steps-q4-out.jpg |
| lesson-steps-q4-right-out | steps › its quick check, question 4 of 5, answered right | out | Learn | lesson-steps-q4-right-out.jpg |
| lesson-steps-q4-wrong-out | steps › its quick check, question 4 of 5, answered wrong | out | Learn | lesson-steps-q4-wrong-out.jpg |
| lesson-steps-q5-out | steps › its quick check, question 5 of 5 | out | Learn | lesson-steps-q5-out.jpg |
| lesson-steps-q5-right-out | steps › its quick check, question 5 of 5, answered right | out | Learn | lesson-steps-q5-right-out.jpg |
| lesson-steps-q5-wrong-out | steps › its quick check, question 5 of 5, answered wrong | out | Learn | lesson-steps-q5-wrong-out.jpg |
| lesson-steps-done-out | steps › its quick check, every question answered (its score) | out | Learn | lesson-steps-done-out.jpg |
| lesson-major-out | Learn › theory › major | out | Learn | lesson-major-out.jpg |
| lesson-major-q1-out | major › its quick check, question 1 of 3 | out | Learn | lesson-major-q1-out.jpg |
| lesson-major-q1-right-out | major › its quick check, question 1 of 3, answered right | out | Learn | lesson-major-q1-right-out.jpg |
| lesson-major-q1-wrong-out | major › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-major-q1-wrong-out.jpg |
| lesson-major-q2-out | major › its quick check, question 2 of 3 | out | Learn | lesson-major-q2-out.jpg |
| lesson-major-q2-right-out | major › its quick check, question 2 of 3, answered right | out | Learn | lesson-major-q2-right-out.jpg |
| lesson-major-q2-wrong-out | major › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-major-q2-wrong-out.jpg |
| lesson-major-q3-out | major › its quick check, question 3 of 3 | out | Learn | lesson-major-q3-out.jpg |
| lesson-major-q3-right-out | major › its quick check, question 3 of 3, answered right | out | Learn | lesson-major-q3-right-out.jpg |
| lesson-major-q3-wrong-out | major › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-major-q3-wrong-out.jpg |
| lesson-major-done-out | major › its quick check, every question answered (its score) | out | Learn | lesson-major-done-out.jpg |
| lesson-degrees-out | Learn › theory › degrees | out | Learn | lesson-degrees-out.jpg |
| lesson-degrees-q1-out | degrees › its quick check, question 1 of 3 | out | Learn | lesson-degrees-q1-out.jpg |
| lesson-degrees-q1-right-out | degrees › its quick check, question 1 of 3, answered right | out | Learn | lesson-degrees-q1-right-out.jpg |
| lesson-degrees-q1-wrong-out | degrees › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-degrees-q1-wrong-out.jpg |
| lesson-degrees-q2-out | degrees › its quick check, question 2 of 3 | out | Learn | lesson-degrees-q2-out.jpg |
| lesson-degrees-q2-right-out | degrees › its quick check, question 2 of 3, answered right | out | Learn | lesson-degrees-q2-right-out.jpg |
| lesson-degrees-q2-wrong-out | degrees › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-degrees-q2-wrong-out.jpg |
| lesson-degrees-q3-out | degrees › its quick check, question 3 of 3 | out | Learn | lesson-degrees-q3-out.jpg |
| lesson-degrees-q3-right-out | degrees › its quick check, question 3 of 3, answered right | out | Learn | lesson-degrees-q3-right-out.jpg |
| lesson-degrees-q3-wrong-out | degrees › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-degrees-q3-wrong-out.jpg |
| lesson-degrees-done-out | degrees › its quick check, every question answered (its score) | out | Learn | lesson-degrees-done-out.jpg |
| lesson-key-out | Learn › theory › key | out | Learn | lesson-key-out.jpg |
| lesson-key-q1-out | key › its quick check, question 1 of 3 | out | Learn | lesson-key-q1-out.jpg |
| lesson-key-q1-right-out | key › its quick check, question 1 of 3, answered right | out | Learn | lesson-key-q1-right-out.jpg |
| lesson-key-q1-wrong-out | key › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-key-q1-wrong-out.jpg |
| lesson-key-q2-out | key › its quick check, question 2 of 3 | out | Learn | lesson-key-q2-out.jpg |
| lesson-key-q2-right-out | key › its quick check, question 2 of 3, answered right | out | Learn | lesson-key-q2-right-out.jpg |
| lesson-key-q2-wrong-out | key › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-key-q2-wrong-out.jpg |
| lesson-key-q3-out | key › its quick check, question 3 of 3 | out | Learn | lesson-key-q3-out.jpg |
| lesson-key-q3-right-out | key › its quick check, question 3 of 3, answered right | out | Learn | lesson-key-q3-right-out.jpg |
| lesson-key-q3-wrong-out | key › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-key-q3-wrong-out.jpg |
| lesson-key-done-out | key › its quick check, every question answered (its score) | out | Learn | lesson-key-done-out.jpg |
| lesson-bars-out | Learn › theory › bars | out | Learn | lesson-bars-out.jpg |
| lesson-form-out | Learn › theory › form | out | Learn | lesson-form-out.jpg |
| lesson-form-q1-out | form › its quick check, question 1 of 3 | out | Learn | lesson-form-q1-out.jpg |
| lesson-form-q1-right-out | form › its quick check, question 1 of 3, answered right | out | Learn | lesson-form-q1-right-out.jpg |
| lesson-form-q1-wrong-out | form › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-form-q1-wrong-out.jpg |
| lesson-form-q2-out | form › its quick check, question 2 of 3 | out | Learn | lesson-form-q2-out.jpg |
| lesson-form-q2-right-out | form › its quick check, question 2 of 3, answered right | out | Learn | lesson-form-q2-right-out.jpg |
| lesson-form-q2-wrong-out | form › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-form-q2-wrong-out.jpg |
| lesson-form-q3-out | form › its quick check, question 3 of 3 | out | Learn | lesson-form-q3-out.jpg |
| lesson-form-q3-right-out | form › its quick check, question 3 of 3, answered right | out | Learn | lesson-form-q3-right-out.jpg |
| lesson-form-q3-wrong-out | form › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-form-q3-wrong-out.jpg |
| lesson-form-done-out | form › its quick check, every question answered (its score) | out | Learn | lesson-form-done-out.jpg |
| lesson-third-out | Learn › theory › third | out | Learn | lesson-third-out.jpg |
| lesson-third-q1-out | third › its quick check, question 1 of 3 | out | Learn | lesson-third-q1-out.jpg |
| lesson-third-q1-right-out | third › its quick check, question 1 of 3, answered right | out | Learn | lesson-third-q1-right-out.jpg |
| lesson-third-q1-wrong-out | third › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-third-q1-wrong-out.jpg |
| lesson-third-q2-out | third › its quick check, question 2 of 3 | out | Learn | lesson-third-q2-out.jpg |
| lesson-third-q2-right-out | third › its quick check, question 2 of 3, answered right | out | Learn | lesson-third-q2-right-out.jpg |
| lesson-third-q2-wrong-out | third › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-third-q2-wrong-out.jpg |
| lesson-third-q3-out | third › its quick check, question 3 of 3 | out | Learn | lesson-third-q3-out.jpg |
| lesson-third-q3-right-out | third › its quick check, question 3 of 3, answered right | out | Learn | lesson-third-q3-right-out.jpg |
| lesson-third-q3-wrong-out | third › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-third-q3-wrong-out.jpg |
| lesson-third-done-out | third › its quick check, every question answered (its score) | out | Learn | lesson-third-done-out.jpg |
| lesson-choosekey-out | Learn › theory › choosekey | out | Learn | lesson-choosekey-out.jpg |
| lesson-choosekey-q1-out | choosekey › its quick check, question 1 of 2 | out | Learn | lesson-choosekey-q1-out.jpg |
| lesson-choosekey-q1-right-out | choosekey › its quick check, question 1 of 2, answered right | out | Learn | lesson-choosekey-q1-right-out.jpg |
| lesson-choosekey-q1-wrong-out | choosekey › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-choosekey-q1-wrong-out.jpg |
| lesson-choosekey-q2-out | choosekey › its quick check, question 2 of 2 | out | Learn | lesson-choosekey-q2-out.jpg |
| lesson-choosekey-q2-right-out | choosekey › its quick check, question 2 of 2, answered right | out | Learn | lesson-choosekey-q2-right-out.jpg |
| lesson-choosekey-q2-wrong-out | choosekey › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-choosekey-q2-wrong-out.jpg |
| lesson-choosekey-done-out | choosekey › its quick check, every question answered (its score) | out | Learn | lesson-choosekey-done-out.jpg |
| lesson-movekey-out | Learn › theory › movekey | out | Learn | lesson-movekey-out.jpg |
| lesson-movekey-q1-out | movekey › its quick check, question 1 of 2 | out | Learn | lesson-movekey-q1-out.jpg |
| lesson-movekey-q1-right-out | movekey › its quick check, question 1 of 2, answered right | out | Learn | lesson-movekey-q1-right-out.jpg |
| lesson-movekey-q1-wrong-out | movekey › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-movekey-q1-wrong-out.jpg |
| lesson-movekey-q2-out | movekey › its quick check, question 2 of 2 | out | Learn | lesson-movekey-q2-out.jpg |
| lesson-movekey-q2-right-out | movekey › its quick check, question 2 of 2, answered right | out | Learn | lesson-movekey-q2-right-out.jpg |
| lesson-movekey-q2-wrong-out | movekey › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-movekey-q2-wrong-out.jpg |
| lesson-movekey-done-out | movekey › its quick check, every question answered (its score) | out | Learn | lesson-movekey-done-out.jpg |
| lesson-dminor-out | Learn › theory › dminor | out | Learn | lesson-dminor-out.jpg |
| lesson-dminor-q1-out | dminor › its quick check, question 1 of 2 | out | Learn | lesson-dminor-q1-out.jpg |
| lesson-dminor-q1-right-out | dminor › its quick check, question 1 of 2, answered right | out | Learn | lesson-dminor-q1-right-out.jpg |
| lesson-dminor-q1-wrong-out | dminor › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-dminor-q1-wrong-out.jpg |
| lesson-dminor-q2-out | dminor › its quick check, question 2 of 2 | out | Learn | lesson-dminor-q2-out.jpg |
| lesson-dminor-q2-right-out | dminor › its quick check, question 2 of 2, answered right | out | Learn | lesson-dminor-q2-right-out.jpg |
| lesson-dminor-q2-wrong-out | dminor › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-dminor-q2-wrong-out.jpg |
| lesson-dminor-done-out | dminor › its quick check, every question answered (its score) | out | Learn | lesson-dminor-done-out.jpg |
| lesson-andof-out | Learn › theory › andof | out | Learn | lesson-andof-out.jpg |
| lesson-andof-q1-out | andof › its quick check, question 1 of 2 | out | Learn | lesson-andof-q1-out.jpg |
| lesson-andof-q1-right-out | andof › its quick check, question 1 of 2, answered right | out | Learn | lesson-andof-q1-right-out.jpg |
| lesson-andof-q1-wrong-out | andof › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-andof-q1-wrong-out.jpg |
| lesson-andof-q2-out | andof › its quick check, question 2 of 2 | out | Learn | lesson-andof-q2-out.jpg |
| lesson-andof-q2-right-out | andof › its quick check, question 2 of 2, answered right | out | Learn | lesson-andof-q2-right-out.jpg |
| lesson-andof-q2-wrong-out | andof › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-andof-q2-wrong-out.jpg |
| lesson-andof-done-out | andof › its quick check, every question answered (its score) | out | Learn | lesson-andof-done-out.jpg |
| lesson-relative-out | Learn › theory › relative | out | Learn | lesson-relative-out.jpg |
| lesson-relative-q1-out | relative › its quick check, question 1 of 2 | out | Learn | lesson-relative-q1-out.jpg |
| lesson-relative-q1-right-out | relative › its quick check, question 1 of 2, answered right | out | Learn | lesson-relative-q1-right-out.jpg |
| lesson-relative-q1-wrong-out | relative › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-relative-q1-wrong-out.jpg |
| lesson-relative-q2-out | relative › its quick check, question 2 of 2 | out | Learn | lesson-relative-q2-out.jpg |
| lesson-relative-q2-right-out | relative › its quick check, question 2 of 2, answered right | out | Learn | lesson-relative-q2-right-out.jpg |
| lesson-relative-q2-wrong-out | relative › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-relative-q2-wrong-out.jpg |
| lesson-relative-done-out | relative › its quick check, every question answered (its score) | out | Learn | lesson-relative-done-out.jpg |
| lesson-intervals-out | Learn › theory › intervals | out | Learn | lesson-intervals-out.jpg |
| lesson-intervals-q1-out | intervals › its quick check, question 1 of 2 | out | Learn | lesson-intervals-q1-out.jpg |
| lesson-intervals-q1-right-out | intervals › its quick check, question 1 of 2, answered right | out | Learn | lesson-intervals-q1-right-out.jpg |
| lesson-intervals-q1-wrong-out | intervals › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-intervals-q1-wrong-out.jpg |
| lesson-intervals-q2-out | intervals › its quick check, question 2 of 2 | out | Learn | lesson-intervals-q2-out.jpg |
| lesson-intervals-q2-right-out | intervals › its quick check, question 2 of 2, answered right | out | Learn | lesson-intervals-q2-right-out.jpg |
| lesson-intervals-q2-wrong-out | intervals › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-intervals-q2-wrong-out.jpg |
| lesson-intervals-done-out | intervals › its quick check, every question answered (its score) | out | Learn | lesson-intervals-done-out.jpg |
| lesson-keychords-out | Learn › theory › keychords | out | Learn | lesson-keychords-out.jpg |
| lesson-keychords-q1-out | keychords › its quick check, question 1 of 2 | out | Learn | lesson-keychords-q1-out.jpg |
| lesson-keychords-q1-right-out | keychords › its quick check, question 1 of 2, answered right | out | Learn | lesson-keychords-q1-right-out.jpg |
| lesson-keychords-q1-wrong-out | keychords › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-keychords-q1-wrong-out.jpg |
| lesson-keychords-q2-out | keychords › its quick check, question 2 of 2 | out | Learn | lesson-keychords-q2-out.jpg |
| lesson-keychords-q2-right-out | keychords › its quick check, question 2 of 2, answered right | out | Learn | lesson-keychords-q2-right-out.jpg |
| lesson-keychords-q2-wrong-out | keychords › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-keychords-q2-wrong-out.jpg |
| lesson-keychords-done-out | keychords › its quick check, every question answered (its score) | out | Learn | lesson-keychords-done-out.jpg |
| lesson-function-out | Learn › theory › function | out | Learn | lesson-function-out.jpg |
| lesson-function-q1-out | function › its quick check, question 1 of 2 | out | Learn | lesson-function-q1-out.jpg |
| lesson-function-q1-right-out | function › its quick check, question 1 of 2, answered right | out | Learn | lesson-function-q1-right-out.jpg |
| lesson-function-q1-wrong-out | function › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-function-q1-wrong-out.jpg |
| lesson-function-q2-out | function › its quick check, question 2 of 2 | out | Learn | lesson-function-q2-out.jpg |
| lesson-function-q2-right-out | function › its quick check, question 2 of 2, answered right | out | Learn | lesson-function-q2-right-out.jpg |
| lesson-function-q2-wrong-out | function › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-function-q2-wrong-out.jpg |
| lesson-function-done-out | function › its quick check, every question answered (its score) | out | Learn | lesson-function-done-out.jpg |
| lesson-sevenths-out | Learn › theory › sevenths | out | Learn | lesson-sevenths-out.jpg |
| lesson-sevenths-q1-out | sevenths › its quick check, question 1 of 1 | out | Learn | lesson-sevenths-q1-out.jpg |
| lesson-sevenths-q1-right-out | sevenths › its quick check, question 1 of 1, answered right | out | Learn | lesson-sevenths-q1-right-out.jpg |
| lesson-sevenths-q1-wrong-out | sevenths › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-sevenths-q1-wrong-out.jpg |
| lesson-sevenths-done-out | sevenths › its quick check, every question answered (its score) | out | Learn | lesson-sevenths-done-out.jpg |
| lesson-blues-out | Learn › theory › blues | out | Learn | lesson-blues-out.jpg |
| lesson-blues-q1-out | blues › its quick check, question 1 of 1 | out | Learn | lesson-blues-q1-out.jpg |
| lesson-blues-q1-right-out | blues › its quick check, question 1 of 1, answered right | out | Learn | lesson-blues-q1-right-out.jpg |
| lesson-blues-q1-wrong-out | blues › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-blues-q1-wrong-out.jpg |
| lesson-blues-done-out | blues › its quick check, every question answered (its score) | out | Learn | lesson-blues-done-out.jpg |
| lesson-band-out | Learn › theory › band | out | Learn | lesson-band-out.jpg |
| lesson-band-q1-out | band › its quick check, question 1 of 1 | out | Learn | lesson-band-q1-out.jpg |
| lesson-band-q1-right-out | band › its quick check, question 1 of 1, answered right | out | Learn | lesson-band-q1-right-out.jpg |
| lesson-band-q1-wrong-out | band › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-band-q1-wrong-out.jpg |
| lesson-band-done-out | band › its quick check, every question answered (its score) | out | Learn | lesson-band-done-out.jpg |
| lesson-harmony-out | Learn › theory › harmony | out | Learn | lesson-harmony-out.jpg |
| lesson-harmony-q1-out | harmony › its quick check, question 1 of 1 | out | Learn | lesson-harmony-q1-out.jpg |
| lesson-harmony-q1-right-out | harmony › its quick check, question 1 of 1, answered right | out | Learn | lesson-harmony-q1-right-out.jpg |
| lesson-harmony-q1-wrong-out | harmony › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-harmony-q1-wrong-out.jpg |
| lesson-harmony-done-out | harmony › its quick check, every question answered (its score) | out | Learn | lesson-harmony-done-out.jpg |
| lesson-click-out | Learn › theory › click | out | Learn | lesson-click-out.jpg |
| lesson-click-q1-out | click › its quick check, question 1 of 1 | out | Learn | lesson-click-q1-out.jpg |
| lesson-click-q1-right-out | click › its quick check, question 1 of 1, answered right | out | Learn | lesson-click-q1-right-out.jpg |
| lesson-click-q1-wrong-out | click › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-click-q1-wrong-out.jpg |
| lesson-click-done-out | click › its quick check, every question answered (its score) | out | Learn | lesson-click-done-out.jpg |
| lesson-modes-out | Learn › theory › modes | out | Learn | lesson-modes-out.jpg |
| lesson-modes-q1-out | modes › its quick check, question 1 of 1 | out | Learn | lesson-modes-q1-out.jpg |
| lesson-modes-q1-right-out | modes › its quick check, question 1 of 1, answered right | out | Learn | lesson-modes-q1-right-out.jpg |
| lesson-modes-q1-wrong-out | modes › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-modes-q1-wrong-out.jpg |
| lesson-modes-done-out | modes › its quick check, every question answered (its score) | out | Learn | lesson-modes-done-out.jpg |
| lesson-pentatonic-out | Learn › theory › pentatonic | out | Learn | lesson-pentatonic-out.jpg |
| lesson-pentatonic-q1-out | pentatonic › its quick check, question 1 of 1 | out | Learn | lesson-pentatonic-q1-out.jpg |
| lesson-pentatonic-q1-right-out | pentatonic › its quick check, question 1 of 1, answered right | out | Learn | lesson-pentatonic-q1-right-out.jpg |
| lesson-pentatonic-q1-wrong-out | pentatonic › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-pentatonic-q1-wrong-out.jpg |
| lesson-pentatonic-done-out | pentatonic › its quick check, every question answered (its score) | out | Learn | lesson-pentatonic-done-out.jpg |
| lesson-nashville-out | Learn › theory › nashville | out | Learn | lesson-nashville-out.jpg |
| lesson-nashville-q1-out | nashville › its quick check, question 1 of 1 | out | Learn | lesson-nashville-q1-out.jpg |
| lesson-nashville-q1-right-out | nashville › its quick check, question 1 of 1, answered right | out | Learn | lesson-nashville-q1-right-out.jpg |
| lesson-nashville-q1-wrong-out | nashville › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-nashville-q1-wrong-out.jpg |
| lesson-nashville-done-out | nashville › its quick check, every question answered (its score) | out | Learn | lesson-nashville-done-out.jpg |
| lesson-howsound-out | Learn › voice › howsound | out | Learn | lesson-howsound-out.jpg |
| lesson-howsound-q1-out | howsound › its quick check, question 1 of 2 | out | Learn | lesson-howsound-q1-out.jpg |
| lesson-howsound-q1-right-out | howsound › its quick check, question 1 of 2, answered right | out | Learn | lesson-howsound-q1-right-out.jpg |
| lesson-howsound-q1-wrong-out | howsound › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-howsound-q1-wrong-out.jpg |
| lesson-howsound-q2-out | howsound › its quick check, question 2 of 2 | out | Learn | lesson-howsound-q2-out.jpg |
| lesson-howsound-q2-right-out | howsound › its quick check, question 2 of 2, answered right | out | Learn | lesson-howsound-q2-right-out.jpg |
| lesson-howsound-q2-wrong-out | howsound › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-howsound-q2-wrong-out.jpg |
| lesson-howsound-done-out | howsound › its quick check, every question answered (its score) | out | Learn | lesson-howsound-done-out.jpg |
| lesson-registers-out | Learn › voice › registers | out | Learn | lesson-registers-out.jpg |
| lesson-registers-q1-out | registers › its quick check, question 1 of 2 | out | Learn | lesson-registers-q1-out.jpg |
| lesson-registers-q1-right-out | registers › its quick check, question 1 of 2, answered right | out | Learn | lesson-registers-q1-right-out.jpg |
| lesson-registers-q1-wrong-out | registers › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-registers-q1-wrong-out.jpg |
| lesson-registers-q2-out | registers › its quick check, question 2 of 2 | out | Learn | lesson-registers-q2-out.jpg |
| lesson-registers-q2-right-out | registers › its quick check, question 2 of 2, answered right | out | Learn | lesson-registers-q2-right-out.jpg |
| lesson-registers-q2-wrong-out | registers › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-registers-q2-wrong-out.jpg |
| lesson-registers-done-out | registers › its quick check, every question answered (its score) | out | Learn | lesson-registers-done-out.jpg |
| lesson-cracks-out | Learn › voice › cracks | out | Learn | lesson-cracks-out.jpg |
| lesson-cracks-q1-out | cracks › its quick check, question 1 of 2 | out | Learn | lesson-cracks-q1-out.jpg |
| lesson-cracks-q1-right-out | cracks › its quick check, question 1 of 2, answered right | out | Learn | lesson-cracks-q1-right-out.jpg |
| lesson-cracks-q1-wrong-out | cracks › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-cracks-q1-wrong-out.jpg |
| lesson-cracks-q2-out | cracks › its quick check, question 2 of 2 | out | Learn | lesson-cracks-q2-out.jpg |
| lesson-cracks-q2-right-out | cracks › its quick check, question 2 of 2, answered right | out | Learn | lesson-cracks-q2-right-out.jpg |
| lesson-cracks-q2-wrong-out | cracks › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-cracks-q2-wrong-out.jpg |
| lesson-cracks-done-out | cracks › its quick check, every question answered (its score) | out | Learn | lesson-cracks-done-out.jpg |
| lesson-support-out | Learn › voice › support | out | Learn | lesson-support-out.jpg |
| lesson-support-q1-out | support › its quick check, question 1 of 2 | out | Learn | lesson-support-q1-out.jpg |
| lesson-support-q1-right-out | support › its quick check, question 1 of 2, answered right | out | Learn | lesson-support-q1-right-out.jpg |
| lesson-support-q1-wrong-out | support › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-support-q1-wrong-out.jpg |
| lesson-support-q2-out | support › its quick check, question 2 of 2 | out | Learn | lesson-support-q2-out.jpg |
| lesson-support-q2-right-out | support › its quick check, question 2 of 2, answered right | out | Learn | lesson-support-q2-right-out.jpg |
| lesson-support-q2-wrong-out | support › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-support-q2-wrong-out.jpg |
| lesson-support-done-out | support › its quick check, every question answered (its score) | out | Learn | lesson-support-done-out.jpg |
| lesson-onset-out | Learn › voice › onset | out | Learn | lesson-onset-out.jpg |
| lesson-onset-q1-out | onset › its quick check, question 1 of 2 | out | Learn | lesson-onset-q1-out.jpg |
| lesson-onset-q1-right-out | onset › its quick check, question 1 of 2, answered right | out | Learn | lesson-onset-q1-right-out.jpg |
| lesson-onset-q1-wrong-out | onset › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-onset-q1-wrong-out.jpg |
| lesson-onset-q2-out | onset › its quick check, question 2 of 2 | out | Learn | lesson-onset-q2-out.jpg |
| lesson-onset-q2-right-out | onset › its quick check, question 2 of 2, answered right | out | Learn | lesson-onset-q2-right-out.jpg |
| lesson-onset-q2-wrong-out | onset › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-onset-q2-wrong-out.jpg |
| lesson-onset-done-out | onset › its quick check, every question answered (its score) | out | Learn | lesson-onset-done-out.jpg |
| lesson-vowels-out | Learn › voice › vowels | out | Learn | lesson-vowels-out.jpg |
| lesson-vowels-q1-out | vowels › its quick check, question 1 of 1 | out | Learn | lesson-vowels-q1-out.jpg |
| lesson-vowels-q1-right-out | vowels › its quick check, question 1 of 1, answered right | out | Learn | lesson-vowels-q1-right-out.jpg |
| lesson-vowels-q1-wrong-out | vowels › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-vowels-q1-wrong-out.jpg |
| lesson-vowels-done-out | vowels › its quick check, every question answered (its score) | out | Learn | lesson-vowels-done-out.jpg |
| lesson-tone-out | Learn › voice › tone | out | Learn | lesson-tone-out.jpg |
| lesson-tone-q1-out | tone › its quick check, question 1 of 2 | out | Learn | lesson-tone-q1-out.jpg |
| lesson-tone-q1-right-out | tone › its quick check, question 1 of 2, answered right | out | Learn | lesson-tone-q1-right-out.jpg |
| lesson-tone-q1-wrong-out | tone › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-tone-q1-wrong-out.jpg |
| lesson-tone-q2-out | tone › its quick check, question 2 of 2 | out | Learn | lesson-tone-q2-out.jpg |
| lesson-tone-q2-right-out | tone › its quick check, question 2 of 2, answered right | out | Learn | lesson-tone-q2-right-out.jpg |
| lesson-tone-q2-wrong-out | tone › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-tone-q2-wrong-out.jpg |
| lesson-tone-done-out | tone › its quick check, every question answered (its score) | out | Learn | lesson-tone-done-out.jpg |
| lesson-vibrato-out | Learn › voice › vibrato | out | Learn | lesson-vibrato-out.jpg |
| lesson-vibrato-q1-out | vibrato › its quick check, question 1 of 2 | out | Learn | lesson-vibrato-q1-out.jpg |
| lesson-vibrato-q1-right-out | vibrato › its quick check, question 1 of 2, answered right | out | Learn | lesson-vibrato-q1-right-out.jpg |
| lesson-vibrato-q1-wrong-out | vibrato › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-vibrato-q1-wrong-out.jpg |
| lesson-vibrato-q2-out | vibrato › its quick check, question 2 of 2 | out | Learn | lesson-vibrato-q2-out.jpg |
| lesson-vibrato-q2-right-out | vibrato › its quick check, question 2 of 2, answered right | out | Learn | lesson-vibrato-q2-right-out.jpg |
| lesson-vibrato-q2-wrong-out | vibrato › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-vibrato-q2-wrong-out.jpg |
| lesson-vibrato-done-out | vibrato › its quick check, every question answered (its score) | out | Learn | lesson-vibrato-done-out.jpg |
| lesson-range-out | Learn › voice › range | out | Learn | lesson-range-out.jpg |
| lesson-range-q1-out | range › its quick check, question 1 of 2 | out | Learn | lesson-range-q1-out.jpg |
| lesson-range-q1-right-out | range › its quick check, question 1 of 2, answered right | out | Learn | lesson-range-q1-right-out.jpg |
| lesson-range-q1-wrong-out | range › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-range-q1-wrong-out.jpg |
| lesson-range-q2-out | range › its quick check, question 2 of 2 | out | Learn | lesson-range-q2-out.jpg |
| lesson-range-q2-right-out | range › its quick check, question 2 of 2, answered right | out | Learn | lesson-range-q2-right-out.jpg |
| lesson-range-q2-wrong-out | range › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-range-q2-wrong-out.jpg |
| lesson-range-done-out | range › its quick check, every question answered (its score) | out | Learn | lesson-range-done-out.jpg |
| lesson-myths-out | Learn › voice › myths | out | Learn | lesson-myths-out.jpg |
| lesson-myths-q1-out | myths › its quick check, question 1 of 2 | out | Learn | lesson-myths-q1-out.jpg |
| lesson-myths-q1-right-out | myths › its quick check, question 1 of 2, answered right | out | Learn | lesson-myths-q1-right-out.jpg |
| lesson-myths-q1-wrong-out | myths › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-myths-q1-wrong-out.jpg |
| lesson-myths-q2-out | myths › its quick check, question 2 of 2 | out | Learn | lesson-myths-q2-out.jpg |
| lesson-myths-q2-right-out | myths › its quick check, question 2 of 2, answered right | out | Learn | lesson-myths-q2-right-out.jpg |
| lesson-myths-q2-wrong-out | myths › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-myths-q2-wrong-out.jpg |
| lesson-myths-done-out | myths › its quick check, every question answered (its score) | out | Learn | lesson-myths-done-out.jpg |
| lesson-warmup-out | Learn › care › warmup | out | Learn | lesson-warmup-out.jpg |
| lesson-warmup-q1-out | warmup › its quick check, question 1 of 2 | out | Learn | lesson-warmup-q1-out.jpg |
| lesson-warmup-q1-right-out | warmup › its quick check, question 1 of 2, answered right | out | Learn | lesson-warmup-q1-right-out.jpg |
| lesson-warmup-q1-wrong-out | warmup › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-warmup-q1-wrong-out.jpg |
| lesson-warmup-q2-out | warmup › its quick check, question 2 of 2 | out | Learn | lesson-warmup-q2-out.jpg |
| lesson-warmup-q2-right-out | warmup › its quick check, question 2 of 2, answered right | out | Learn | lesson-warmup-q2-right-out.jpg |
| lesson-warmup-q2-wrong-out | warmup › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-warmup-q2-wrong-out.jpg |
| lesson-warmup-done-out | warmup › its quick check, every question answered (its score) | out | Learn | lesson-warmup-done-out.jpg |
| lesson-rest-out | Learn › care › rest | out | Learn | lesson-rest-out.jpg |
| lesson-rest-q1-out | rest › its quick check, question 1 of 2 | out | Learn | lesson-rest-q1-out.jpg |
| lesson-rest-q1-right-out | rest › its quick check, question 1 of 2, answered right | out | Learn | lesson-rest-q1-right-out.jpg |
| lesson-rest-q1-wrong-out | rest › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-rest-q1-wrong-out.jpg |
| lesson-rest-q2-out | rest › its quick check, question 2 of 2 | out | Learn | lesson-rest-q2-out.jpg |
| lesson-rest-q2-right-out | rest › its quick check, question 2 of 2, answered right | out | Learn | lesson-rest-q2-right-out.jpg |
| lesson-rest-q2-wrong-out | rest › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-rest-q2-wrong-out.jpg |
| lesson-rest-done-out | rest › its quick check, every question answered (its score) | out | Learn | lesson-rest-done-out.jpg |
| lesson-howmuch-out | Learn › care › howmuch | out | Learn | lesson-howmuch-out.jpg |
| lesson-howmuch-q1-out | howmuch › its quick check, question 1 of 2 | out | Learn | lesson-howmuch-q1-out.jpg |
| lesson-howmuch-q1-right-out | howmuch › its quick check, question 1 of 2, answered right | out | Learn | lesson-howmuch-q1-right-out.jpg |
| lesson-howmuch-q1-wrong-out | howmuch › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-howmuch-q1-wrong-out.jpg |
| lesson-howmuch-q2-out | howmuch › its quick check, question 2 of 2 | out | Learn | lesson-howmuch-q2-out.jpg |
| lesson-howmuch-q2-right-out | howmuch › its quick check, question 2 of 2, answered right | out | Learn | lesson-howmuch-q2-right-out.jpg |
| lesson-howmuch-q2-wrong-out | howmuch › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-howmuch-q2-wrong-out.jpg |
| lesson-howmuch-done-out | howmuch › its quick check, every question answered (its score) | out | Learn | lesson-howmuch-done-out.jpg |
| lesson-stop-out | Learn › care › stop | out | Learn | lesson-stop-out.jpg |
| lesson-stop-q1-out | stop › its quick check, question 1 of 2 | out | Learn | lesson-stop-q1-out.jpg |
| lesson-stop-q1-right-out | stop › its quick check, question 1 of 2, answered right | out | Learn | lesson-stop-q1-right-out.jpg |
| lesson-stop-q1-wrong-out | stop › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-stop-q1-wrong-out.jpg |
| lesson-stop-q2-out | stop › its quick check, question 2 of 2 | out | Learn | lesson-stop-q2-out.jpg |
| lesson-stop-q2-right-out | stop › its quick check, question 2 of 2, answered right | out | Learn | lesson-stop-q2-right-out.jpg |
| lesson-stop-q2-wrong-out | stop › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-stop-q2-wrong-out.jpg |
| lesson-stop-done-out | stop › its quick check, every question answered (its score) | out | Learn | lesson-stop-done-out.jpg |
| lesson-doctor-out | Learn › care › doctor | out | Learn | lesson-doctor-out.jpg |
| lesson-doctor-q1-out | doctor › its quick check, question 1 of 3 | out | Learn | lesson-doctor-q1-out.jpg |
| lesson-doctor-q1-right-out | doctor › its quick check, question 1 of 3, answered right | out | Learn | lesson-doctor-q1-right-out.jpg |
| lesson-doctor-q1-wrong-out | doctor › its quick check, question 1 of 3, answered wrong | out | Learn | lesson-doctor-q1-wrong-out.jpg |
| lesson-doctor-q2-out | doctor › its quick check, question 2 of 3 | out | Learn | lesson-doctor-q2-out.jpg |
| lesson-doctor-q2-right-out | doctor › its quick check, question 2 of 3, answered right | out | Learn | lesson-doctor-q2-right-out.jpg |
| lesson-doctor-q2-wrong-out | doctor › its quick check, question 2 of 3, answered wrong | out | Learn | lesson-doctor-q2-wrong-out.jpg |
| lesson-doctor-q3-out | doctor › its quick check, question 3 of 3 | out | Learn | lesson-doctor-q3-out.jpg |
| lesson-doctor-q3-right-out | doctor › its quick check, question 3 of 3, answered right | out | Learn | lesson-doctor-q3-right-out.jpg |
| lesson-doctor-q3-wrong-out | doctor › its quick check, question 3 of 3, answered wrong | out | Learn | lesson-doctor-q3-wrong-out.jpg |
| lesson-doctor-done-out | doctor › its quick check, every question answered (its score) | out | Learn | lesson-doctor-done-out.jpg |
| lesson-habits-out | Learn › care › habits | out | Learn | lesson-habits-out.jpg |
| lesson-habits-q1-out | habits › its quick check, question 1 of 1 | out | Learn | lesson-habits-q1-out.jpg |
| lesson-habits-q1-right-out | habits › its quick check, question 1 of 1, answered right | out | Learn | lesson-habits-q1-right-out.jpg |
| lesson-habits-q1-wrong-out | habits › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-habits-q1-wrong-out.jpg |
| lesson-habits-done-out | habits › its quick check, every question answered (its score) | out | Learn | lesson-habits-done-out.jpg |
| lesson-cold-out | Learn › care › cold | out | Learn | lesson-cold-out.jpg |
| lesson-cold-q1-out | cold › its quick check, question 1 of 2 | out | Learn | lesson-cold-q1-out.jpg |
| lesson-cold-q1-right-out | cold › its quick check, question 1 of 2, answered right | out | Learn | lesson-cold-q1-right-out.jpg |
| lesson-cold-q1-wrong-out | cold › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-cold-q1-wrong-out.jpg |
| lesson-cold-q2-out | cold › its quick check, question 2 of 2 | out | Learn | lesson-cold-q2-out.jpg |
| lesson-cold-q2-right-out | cold › its quick check, question 2 of 2, answered right | out | Learn | lesson-cold-q2-right-out.jpg |
| lesson-cold-q2-wrong-out | cold › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-cold-q2-wrong-out.jpg |
| lesson-cold-done-out | cold › its quick check, every question answered (its score) | out | Learn | lesson-cold-done-out.jpg |
| lesson-cooldown-out | Learn › care › cooldown | out | Learn | lesson-cooldown-out.jpg |
| lesson-cooldown-q1-out | cooldown › its quick check, question 1 of 1 | out | Learn | lesson-cooldown-q1-out.jpg |
| lesson-cooldown-q1-right-out | cooldown › its quick check, question 1 of 1, answered right | out | Learn | lesson-cooldown-q1-right-out.jpg |
| lesson-cooldown-q1-wrong-out | cooldown › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-cooldown-q1-wrong-out.jpg |
| lesson-cooldown-done-out | cooldown › its quick check, every question answered (its score) | out | Learn | lesson-cooldown-done-out.jpg |
| lesson-recorded-out | Learn › mind › recorded | out | Learn | lesson-recorded-out.jpg |
| lesson-recorded-q1-out | recorded › its quick check, question 1 of 1 | out | Learn | lesson-recorded-q1-out.jpg |
| lesson-recorded-q1-right-out | recorded › its quick check, question 1 of 1, answered right | out | Learn | lesson-recorded-q1-right-out.jpg |
| lesson-recorded-q1-wrong-out | recorded › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-recorded-q1-wrong-out.jpg |
| lesson-recorded-done-out | recorded › its quick check, every question answered (its score) | out | Learn | lesson-recorded-done-out.jpg |
| lesson-slow-out | Learn › mind › slow | out | Learn | lesson-slow-out.jpg |
| lesson-slow-q1-out | slow › its quick check, question 1 of 2 | out | Learn | lesson-slow-q1-out.jpg |
| lesson-slow-q1-right-out | slow › its quick check, question 1 of 2, answered right | out | Learn | lesson-slow-q1-right-out.jpg |
| lesson-slow-q1-wrong-out | slow › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-slow-q1-wrong-out.jpg |
| lesson-slow-q2-out | slow › its quick check, question 2 of 2 | out | Learn | lesson-slow-q2-out.jpg |
| lesson-slow-q2-right-out | slow › its quick check, question 2 of 2, answered right | out | Learn | lesson-slow-q2-right-out.jpg |
| lesson-slow-q2-wrong-out | slow › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-slow-q2-wrong-out.jpg |
| lesson-slow-done-out | slow › its quick check, every question answered (its score) | out | Learn | lesson-slow-done-out.jpg |
| lesson-habit-out | Learn › mind › habit | out | Learn | lesson-habit-out.jpg |
| lesson-habit-q1-out | habit › its quick check, question 1 of 1 | out | Learn | lesson-habit-q1-out.jpg |
| lesson-habit-q1-right-out | habit › its quick check, question 1 of 1, answered right | out | Learn | lesson-habit-q1-right-out.jpg |
| lesson-habit-q1-wrong-out | habit › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-habit-q1-wrong-out.jpg |
| lesson-habit-done-out | habit › its quick check, every question answered (its score) | out | Learn | lesson-habit-done-out.jpg |
| lesson-plan-out | Learn › mind › plan | out | Learn | lesson-plan-out.jpg |
| lesson-plan-q1-out | plan › its quick check, question 1 of 1 | out | Learn | lesson-plan-q1-out.jpg |
| lesson-plan-q1-right-out | plan › its quick check, question 1 of 1, answered right | out | Learn | lesson-plan-q1-right-out.jpg |
| lesson-plan-q1-wrong-out | plan › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-plan-q1-wrong-out.jpg |
| lesson-plan-done-out | plan › its quick check, every question answered (its score) | out | Learn | lesson-plan-done-out.jpg |
| lesson-nerves-out | Learn › mind › nerves | out | Learn | lesson-nerves-out.jpg |
| lesson-nerves-q1-out | nerves › its quick check, question 1 of 2 | out | Learn | lesson-nerves-q1-out.jpg |
| lesson-nerves-q1-right-out | nerves › its quick check, question 1 of 2, answered right | out | Learn | lesson-nerves-q1-right-out.jpg |
| lesson-nerves-q1-wrong-out | nerves › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-nerves-q1-wrong-out.jpg |
| lesson-nerves-q2-out | nerves › its quick check, question 2 of 2 | out | Learn | lesson-nerves-q2-out.jpg |
| lesson-nerves-q2-right-out | nerves › its quick check, question 2 of 2, answered right | out | Learn | lesson-nerves-q2-right-out.jpg |
| lesson-nerves-q2-wrong-out | nerves › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-nerves-q2-wrong-out.jpg |
| lesson-nerves-done-out | nerves › its quick check, every question answered (its score) | out | Learn | lesson-nerves-done-out.jpg |
| lesson-heard-out | Learn › mind › heard | out | Learn | lesson-heard-out.jpg |
| lesson-heard-q1-out | heard › its quick check, question 1 of 1 | out | Learn | lesson-heard-q1-out.jpg |
| lesson-heard-q1-right-out | heard › its quick check, question 1 of 1, answered right | out | Learn | lesson-heard-q1-right-out.jpg |
| lesson-heard-q1-wrong-out | heard › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-heard-q1-wrong-out.jpg |
| lesson-heard-done-out | heard › its quick check, every question answered (its score) | out | Learn | lesson-heard-done-out.jpg |
| lesson-stick-out | Learn › practice › stick | out | Learn | lesson-stick-out.jpg |
| lesson-stick-q1-out | stick › its quick check, question 1 of 2 | out | Learn | lesson-stick-q1-out.jpg |
| lesson-stick-q1-right-out | stick › its quick check, question 1 of 2, answered right | out | Learn | lesson-stick-q1-right-out.jpg |
| lesson-stick-q1-wrong-out | stick › its quick check, question 1 of 2, answered wrong | out | Learn | lesson-stick-q1-wrong-out.jpg |
| lesson-stick-q2-out | stick › its quick check, question 2 of 2 | out | Learn | lesson-stick-q2-out.jpg |
| lesson-stick-q2-right-out | stick › its quick check, question 2 of 2, answered right | out | Learn | lesson-stick-q2-right-out.jpg |
| lesson-stick-q2-wrong-out | stick › its quick check, question 2 of 2, answered wrong | out | Learn | lesson-stick-q2-wrong-out.jpg |
| lesson-stick-done-out | stick › its quick check, every question answered (its score) | out | Learn | lesson-stick-done-out.jpg |
| lesson-learnsong-out | Learn › practice › learnsong | out | Learn | lesson-learnsong-out.jpg |
| lesson-learnsong-q1-out | learnsong › its quick check, question 1 of 1 | out | Learn | lesson-learnsong-q1-out.jpg |
| lesson-learnsong-q1-right-out | learnsong › its quick check, question 1 of 1, answered right | out | Learn | lesson-learnsong-q1-right-out.jpg |
| lesson-learnsong-q1-wrong-out | learnsong › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-learnsong-q1-wrong-out.jpg |
| lesson-learnsong-done-out | learnsong › its quick check, every question answered (its score) | out | Learn | lesson-learnsong-done-out.jpg |
| lesson-pick-out | Learn › practice › pick | out | Learn | lesson-pick-out.jpg |
| lesson-pick-q1-out | pick › its quick check, question 1 of 1 | out | Learn | lesson-pick-q1-out.jpg |
| lesson-pick-q1-right-out | pick › its quick check, question 1 of 1, answered right | out | Learn | lesson-pick-q1-right-out.jpg |
| lesson-pick-q1-wrong-out | pick › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-pick-q1-wrong-out.jpg |
| lesson-pick-done-out | pick › its quick check, every question answered (its score) | out | Learn | lesson-pick-done-out.jpg |
| lesson-tosong-out | Learn › practice › tosong | out | Learn | lesson-tosong-out.jpg |
| lesson-tosong-q1-out | tosong › its quick check, question 1 of 1 | out | Learn | lesson-tosong-q1-out.jpg |
| lesson-tosong-q1-right-out | tosong › its quick check, question 1 of 1, answered right | out | Learn | lesson-tosong-q1-right-out.jpg |
| lesson-tosong-q1-wrong-out | tosong › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-tosong-q1-wrong-out.jpg |
| lesson-tosong-done-out | tosong › its quick check, every question answered (its score) | out | Learn | lesson-tosong-done-out.jpg |
| lesson-perform-out | Learn › practice › perform | out | Learn | lesson-perform-out.jpg |
| lesson-perform-q1-out | perform › its quick check, question 1 of 1 | out | Learn | lesson-perform-q1-out.jpg |
| lesson-perform-q1-right-out | perform › its quick check, question 1 of 1, answered right | out | Learn | lesson-perform-q1-right-out.jpg |
| lesson-perform-q1-wrong-out | perform › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-perform-q1-wrong-out.jpg |
| lesson-perform-done-out | perform › its quick check, every question answered (its score) | out | Learn | lesson-perform-done-out.jpg |
| lesson-mic-out | Learn › practice › mic | out | Learn | lesson-mic-out.jpg |
| lesson-mic-q1-out | mic › its quick check, question 1 of 1 | out | Learn | lesson-mic-q1-out.jpg |
| lesson-mic-q1-right-out | mic › its quick check, question 1 of 1, answered right | out | Learn | lesson-mic-q1-right-out.jpg |
| lesson-mic-q1-wrong-out | mic › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-mic-q1-wrong-out.jpg |
| lesson-mic-done-out | mic › its quick check, every question answered (its score) | out | Learn | lesson-mic-done-out.jpg |
| lesson-coach-out | Learn › practice › coach | out | Learn | lesson-coach-out.jpg |
| lesson-coach-q1-out | coach › its quick check, question 1 of 1 | out | Learn | lesson-coach-q1-out.jpg |
| lesson-coach-q1-right-out | coach › its quick check, question 1 of 1, answered right | out | Learn | lesson-coach-q1-right-out.jpg |
| lesson-coach-q1-wrong-out | coach › its quick check, question 1 of 1, answered wrong | out | Learn | lesson-coach-q1-wrong-out.jpg |
| lesson-coach-done-out | coach › its quick check, every question answered (its score) | out | Learn | lesson-coach-done-out.jpg |
| lesson-menu-out | A lesson done › its ⋯ menu | out | Learn | lesson-menu-out.jpg |
| library-song-menu-out | Library › a song's ⋯ menu | out | LibraryHome | library-song-menu-out.jpg |
| library-playlist-menu-out | Library › Playlists › a playlist's ⋯ menu | out | LibraryHome | library-playlist-menu-out.jpg |
| library-add-playlist-out | Library › Playlists › + (a new playlist) | out | LibraryHome | library-add-playlist-out.jpg |
| free-take-out | Free sing › Start › Stop (your take) | out | FreeSing | free-take-out.jpg |
| free-keep-out | Free sing › your take › Keep (name it) | out | FreeSing | free-keep-out.jpg |
| free-sound-out | Free sing › Sound | out | FreeSing | free-sound-out.jpg |
| free-singing-out | Free sing › Start (singing) | out | FreeSing | free-singing-out.jpg |
| takes-list-out | Library › Your takes (with a take) | out | LibraryHome | takes-list-out.jpg |
| take-menu-out | Library › Your takes › a take's ⋯ menu | out | Library | take-menu-out.jpg |
| song-playing-out | A song › Play | out | SongScreen | song-playing-out.jpg |
| send-not-sent-in | Library › a take › Send, with no signal (Not sent) | in | SendTake | send-not-sent-in.jpg |
| picture-menu-in | Your picture › Profile › your picture (change it) | in | ProfilePage | picture-menu-in.jpg |
| library-empty-out | Library with no songs (a first visit: the Songs side) | out | LibraryHome | library-empty-out.jpg |
| songs-empty-out | Sing › Learn a song with no songs | out | SongList | songs-empty-out.jpg |
| takes-empty-out | Library › Your takes, none yet | out | LibraryHome | takes-empty-out.jpg |
| parts-empty-out | Sing › Practice a part with no songs | out | SongParts | parts-empty-out.jpg |
| perform-empty-out | Prepare for a performance with no songs | out | Performance | perform-empty-out.jpg |
| perform-date-out | Prepare for a performance › a date and a song picked | out | Performance | perform-date-out.jpg |
| perform-home-out | A performance ahead › Home (its countdown) | out | HomePage | perform-home-out.jpg |
| progress-empty-out | Profile › Progress, nothing sung yet | out | Months | progress-empty-out.jpg |
| progress-more-out | Profile › Progress › More (breath, lessons, songs, how it felt) | out | Months | progress-more-out.jpg |
| progress-unreached-in | Profile › Progress, with no signal (it couldn't reach your account) | in | Months | progress-unreached-in.jpg |
| loading-in | Your coaches while they load (signed in) | in | Coaches | loading-in.jpg |
| signin-wrong-out | Account › Sign in with the wrong password | out | Account | signin-wrong-out.jpg |
| signup-problem-out | Account › Make an account with a box left empty | out | Account | signup-problem-out.jpg |
| account-bad-name-in | Account › your name cleared › Save (Type your name.) | in | Account | account-bad-name-in.jpg |
| account-bad-username-in | Account › a username with a space › Save (its problem) | in | Account | account-bad-username-in.jpg |
| account-names-unsent-in | Account › Save your name with no signal (Not saved) | in | Account | account-names-unsent-in.jpg |
| account-pass-short-in | Account › a new password under 8 letters › Change password (its problem) | in | Account | account-pass-short-in.jpg |
| account-pass-unsent-in | Account › a new password › Change password, with no signal (Couldn't change it) | in | Account | account-pass-unsent-in.jpg |
| canta-out | Ask Canta (signed out) | out | Assistant | canta-out.jpg |
| canta-in | Ask Canta (signed in) | in | Assistant | canta-in.jpg |
| canta-off-in | Ask Canta with no signal (its error) | in | Assistant | canta-off-in.jpg |
| home-free-in | Home, previewing free | in | HomePage | home-free-in.jpg |
| sing-free-in | Sing, previewing free | in | SingPage | sing-free-in.jpg |
| perform-free-in | Prepare for a performance, previewing free | in | Performance | perform-free-in.jpg |
| billing-free-in | Plan, previewing free | in | Billing | billing-free-in.jpg |
| parts-free-in | Practice a part, previewing free | in | SongParts | parts-free-in.jpg |
| home-planA-in | Home, previewing planA | in | HomePage | home-planA-in.jpg |
| sing-planA-in | Sing, previewing planA | in | SingPage | sing-planA-in.jpg |
| perform-planA-in | Prepare for a performance, previewing planA | in | Performance | perform-planA-in.jpg |
| billing-planA-in | Plan, previewing planA | in | Billing | billing-planA-in.jpg |
| parts-planA-in | Practice a part, previewing planA | in | SongParts | parts-planA-in.jpg |
| home-planC-in | Home, previewing planC | in | HomePage | home-planC-in.jpg |
| sing-planC-in | Sing, previewing planC | in | SingPage | sing-planC-in.jpg |
| perform-planC-in | Prepare for a performance, previewing planC | in | Performance | perform-planC-in.jpg |
| perform-past-out | Prepare for a performance › today picked as the date (pick a later day) | out | Performance | perform-past-out.jpg |
| perform-pick-out | Prepare for a performance › Add a song (your songs to pick) | out | Performance | perform-pick-out.jpg |
| perform-active-out | Prepare for a performance, with one planned (Stop preparing) | out | Performance | perform-active-out.jpg |
| billing-planC-in | Plan, previewing planC | in | Billing | billing-planC-in.jpg |
| parts-planC-in | Practice a part, previewing planC | in | SongParts | parts-planC-in.jpg |
| part-locked-in | A song's Practice a part, locked (previewing free, locks on) | in | SongParts | part-locked-in.jpg |
| home-coach-card-in | Home with a coach who assigned work (the coach card; the assignment is a sample, given to the picture only) | in | HomePage | home-coach-card-in.jpg |
| week-ready-in | Home with a week ready (its wrap-up card) | in | HomePage | week-ready-in.jpg |
| library-song-removed-out | Library › a song's ⋯ › Remove (Undo) | out | LibraryHome | library-song-removed-out.jpg |
| library-song-removed-in | Library › a song's ⋯ › Remove (Undo) | in | LibraryHome | library-song-removed-in.jpg |
| songs-song-removed-out | Sing › Learn a song › Options › Delete a song › the song (Undo) | out | SongList | songs-song-removed-out.jpg |
| songs-song-removed-in | Sing › Learn a song › Options › Delete a song › the song (Undo) | in | SongList | songs-song-removed-in.jpg |
| songs-options-out | Sing › Learn a song › Options (the sheet) | out | SongList | songs-options-out.jpg |
| songs-options-in | Sing › Learn a song › Options (the sheet) | in | SongList | songs-options-in.jpg |
| songs-options-pick-out | Sing › Learn a song › Options › Rename a song (pick the song) | out | SongList | songs-options-pick-out.jpg |
| songs-options-pick-in | Sing › Learn a song › Options › Rename a song (pick the song) | in | SongList | songs-options-pick-in.jpg |
| songs-options-rename-out | Sing › Learn a song › Options › Rename a song › the song | out | SongList | songs-options-rename-out.jpg |
| songs-options-rename-in | Sing › Learn a song › Options › Rename a song › the song | in | SongList | songs-options-rename-in.jpg |
| songs-options-reorder-out | Sing › Learn a song › Options › Reorder the list | out | SongList | songs-options-reorder-out.jpg |
| songs-options-reorder-in | Sing › Learn a song › Options › Reorder the list | in | SongList | songs-options-reorder-in.jpg |
| songs-no-storage-out | Sing › Learn a song, when the phone won't open its storage (it says so) | out | SongList | songs-no-storage-out.jpg |
| songs-list-full-in | Sing › Learn a song, previewing free, more songs than the plan keeps on the list (the list is full) | in | SongList | songs-list-full-in.jpg |
| songs-off-list-in | Sing › Learn a song, with songs moved off the list (Off the list) | in | SongList | songs-off-list-in.jpg |
| library-playlist-deleted-out | Library › Playlists › a playlist's ⋯ › Delete playlist (Undo) | out | LibraryHome | library-playlist-deleted-out.jpg |
| library-playlist-deleted-in | Library › Playlists › a playlist's ⋯ › Delete playlist (Undo) | in | LibraryHome | library-playlist-deleted-in.jpg |
| part-removed-out | Practice a part › a song › Edit parts › a part › Remove (Undo) | out | SongParts | part-removed-out.jpg |
| part-removed-in | Practice a part › a song › Edit parts › a part › Remove (Undo) | in | SongParts | part-removed-in.jpg |
| take-delete-sure-out | Library › Your takes › Free sing › a take's ⋯ › Delete (asks first) | out | Library | take-delete-sure-out.jpg |
| take-deleted-out | Library › Your takes › a take › Delete › Delete (Undo) | out | Library | take-deleted-out.jpg |
| free-take-deleted-out | Free sing › Your takes › a take's ⋯ › Delete (Undo) | out | FreeSing | free-take-deleted-out.jpg |
| free-thrown-out | Free sing › your take › Throw away (Undo) | out | FreeSing | free-thrown-out.jpg |
| free-wireless-out | Free sing, with wireless headphones on (they add delay) | out | FreeSing | free-wireless-out.jpg |
| free-over-out | Library › a Free sing take › Sing over it › Sound (singing over your take, its volume) | out | FreeSing | free-over-out.jpg |
| free-limit-in | Free sing › sung, previewing free (takes aren't kept on the free plan) | in | FreeSing | free-limit-in.jpg |
| take-full-in | Free sing › sung › Keep › Save, previewing Plan A with its 25 takes kept (Your plan keeps 25 takes, Plan B and its price, OK) (planted) | in | FreeSing | take-full-in.jpg |
| song-take-removed-out | A song › Play (sung) › Stop › Try again (the take thrown away, Undo) | out | SongScreen | song-take-removed-out.jpg |
| takes-hidden-out | Library › Your takes › Hidden (1) › opened (Show) | out | LibraryHome | takes-hidden-out.jpg |
| speak-delete-sure-out | Library › Your takes › Speak it › a pair's ⋯ › Delete (Delete both recordings?) | out | Library | speak-delete-sure-out.jpg |
| speak-deleted-out | Library › Your takes › Speak it › a pair › Delete › Delete (Deleted.) | out | Library | speak-deleted-out.jpg |
| plan-delete-sure-in | Profile › Programs › a plan Canta built › Delete (Delete this plan?) | in | Programs | plan-delete-sure-in.jpg |
| programs-chosen-out | Profile › Programs › Choose a program (how to adjust it, Start) | out | Programs | programs-chosen-out.jpg |
| programs-on-out | Profile › Programs, with a program under way (Your program) | out | Programs | programs-on-out.jpg |
| program-progress-out | Profile › Programs › your program › Your progress (End the program) | out | Programs | program-progress-out.jpg |
| program-end-sure-out | Your progress › End the program (asks first) | out | Programs | program-end-sure-out.jpg |
| programs-make-out | Profile › Programs › Make me a plan, signed out (sign in first) | out | Programs | programs-make-out.jpg |
| programs-make-in | Profile › Programs › Make me a plan (what you want, Make it) | in | Programs | programs-make-in.jpg |
| make-locked-in | Profile › Programs › Make me a plan › Make it, previewing free (locked) | in | Programs | make-locked-in.jpg |
| make-error-in | Profile › Programs › Make me a plan › Make it, with no signal (it couldn't) | in | Programs | make-error-in.jpg |
| make-fell-in | Profile › Programs › Make me a plan › Make it, Canta's two tries both unusable (the closest program instead; answers given here) | in | Programs | make-fell-in.jpg |
| program-locked-in | Profile › Programs › a program › Start, previewing free (locked) | in | Programs | program-locked-in.jpg |
| plan-made-in | Profile › Programs, with a plan Canta built (its Delete) | in | Programs | plan-made-in.jpg |
| talk-menu-in | Your coaches › your coach › hold your own message (Edit, Delete) | in | Coaches | talk-menu-in.jpg |
| talk-editing-in | Your coach › hold your message › Edit (the words back in the box, Save) | in | Coaches | talk-editing-in.jpg |
| talk-delete-sure-in | Your coach › hold your message › Delete (Delete this message?) | in | Coaches | talk-delete-sure-in.jpg |
| talk-not-sent-in | Your coach › a message › Send, with no signal (Not sent) | in | Coaches | talk-not-sent-in.jpg |
| help-question-in | Profile › Help › your question, waiting (Withdraw) | in | Help | help-question-in.jpg |
| help-withdraw-failed-in | Profile › Help › your question › Withdraw, with no signal (Not sent. Try again.) | in | Help | help-withdraw-failed-in.jpg |
| help-withdrawn-in | Profile › Help › your question › Withdraw (withdrawn) | in | Help | help-withdrawn-in.jpg |
| split-stop-in | A song being split (Stop) | in | SongScreen | split-stop-in.jpg |
| split-stopped-in | A song being split › Stop (stopped) | in | SongScreen | split-stopped-in.jpg |
| song-notsplit-in | A song added, not split yet (Split this song) | in | SongScreen | song-notsplit-in.jpg |
| song-toolong-in | A song over 15 minutes (Over 15 minutes. Pick a shorter song.) | in | SongScreen | song-toolong-in.jpg |
| song-long-name-in | A song with a long name (it ends in "…" before your picture) | in | SongScreen | song-long-name-in.jpg |
| song-failed-in | A song whose split failed (Try again) | in | SongScreen | song-failed-in.jpg |
| song-paused-out | A song › Play › Pause (paused) | out | SongScreen | song-paused-out.jpg |
| group-leave-sure-in | Profile › Plan › your duo › Leave the group (asks first) | in | GroupPage | group-leave-sure-in.jpg |
| group-end-sure-in | Profile › Plan › your family (you pay) › End the group (asks first) | in | GroupPage | group-end-sure-in.jpg |
| group-remove-sure-in | Profile › Plan › your family (you pay) › Remove someone (asks first) | in | GroupPage | group-remove-sure-in.jpg |
| group-code-in | Profile › Plan › your family (you pay) › Make a code (the code to share; a sample) | in | GroupPage | group-code-in.jpg |
| group-share-take-in | Profile › Plan › your duo › Share a take, with no signal (Couldn't share) | in | GroupPage | group-share-take-in.jpg |
| send-offline-in | Library › a take › Send, with no signal (the coaches not reached) | in | SendTake | send-offline-in.jpg |
| send-signin-out | Library › a take › Send, signed out (sign in first) | out | SendTake | send-signin-out.jpg |
| send-pick-in | Library › a take › Send › a coach ticked (Send) | in | SendTake | send-pick-in.jpg |
| send-waiting-in | Library › a take › Send › a coach › Send, with no signal (Sending, waits for the signal) | in | Library | send-waiting-in.jpg |
| takes-search-out | Library › Your takes › Free sing, a long list › search for one not there (No match) | out | Library | takes-search-out.jpg |
| take-playlist-locked-in | Library › Your takes › a take's ⋯ › Add to playlist, previewing free (New playlist, locked: Plan A and its price) (planted) | in | Library | take-playlist-locked-in.jpg |
| picture-failed-in | Profile › your picture › Choose a photo, with no signal (Not sent, Try again) | in | ProfilePage | picture-failed-in.jpg |
| help-person-offline-in | Profile › Help › a question › Ask a person, with no signal | in | Help | help-person-offline-in.jpg |
| week-rate-unsent-in | Home › the week's wrap-up › rated › Save, with no signal (Not sent yet) | in | Weeks | week-rate-unsent-in.jpg |
| week-shown-out | Home › the week's wrap-up, a week sung (wins, the challenge, rate it) | out | Weeks | week-shown-out.jpg |
| week-no-wins-out | Home › the week's wrap-up, a week with nothing better yet (no wins) | out | Weeks | week-no-wins-out.jpg |
| week-rated-out | Home › the week's wrap-up › rated › Save (kept on this phone) | out | Weeks | week-rated-out.jpg |
| week-range-out | Home › the week's wrap-up, a month since your range was found (find it again) | out | Weeks | week-range-out.jpg |
| week-ease-out | Home › the week's wrap-up in a program › a hard week rated low › Save (Make next week easier?) | out | Weeks | week-ease-out.jpg |
| week-eased-out | Home › the week's wrap-up › Make next week easier? › Keep it as it is | out | Weeks | week-eased-out.jpg |
| week-unreached-in | Home › the week's wrap-up, with no signal (it couldn't reach your account) | in | Weeks | week-unreached-in.jpg |
| weeks-unreached-in | Profile › Progress › Past weeks, with no signal (it couldn't reach your account) | in | Weeks | weeks-unreached-in.jpg |
| checkin-unsent-in | Today's session finished › the check-in › Save, with no signal (kept on this phone) | in | CoachMe | checkin-unsent-in.jpg |
| checkin-in | Today's session finished › the check-in, nothing picked yet (How was today? Save, Not today) | in | CoachMe | checkin-in.jpg |
| session-note-in | Today's session finished, signed in, with Canta's note (a sample answer, given to the picture only) | in | CoachMe | session-note-in.jpg |
| checkin-sore-in | Today's session finished › the check-in › a sore throat › Save (rest it) | in | CoachMe | checkin-sore-in.jpg |
| coach-limit-in | Today's session a second time this week, previewing free (the free plan's limit) | in | CoachMe | coach-limit-in.jpg |
| train-free-in | Train, previewing free | in | TrainPage | train-free-in.jpg |
| learn-free-in | Learn, previewing free | in | Learn | learn-free-in.jpg |
| profile-free-in | Profile, previewing free | in | ProfilePage | profile-free-in.jpg |
| profile-planA-in | Profile, previewing planA | in | ProfilePage | profile-planA-in.jpg |
| profile-planC-in | Profile, previewing planC | in | ProfilePage | profile-planC-in.jpg |
| library-takes-free-in | Library › Your takes, previewing free | in | LibraryHome | library-takes-free-in.jpg |
| song-free-in | A song, previewing free | in | SongScreen | song-free-in.jpg |
| song-planA-in | A song, previewing planA | in | SongScreen | song-planA-in.jpg |
| part-free-in | Practice a part › a song › a part, previewing free | in | PractisePart | part-free-in.jpg |
| part-planA-in | Practice a part › a song › a part, previewing planA | in | PractisePart | part-planA-in.jpg |
| home-off-in | Home, signed in with the locks off (as the live app is today) | in | HomePage | home-off-in.jpg |
| home-check-out | Home with a level test begun (Pick up where you left off › the test) | out | HomePage | home-check-out.jpg |
| level-wait-out | Home with the XP bar full, the Level 2 test missed today (Try again tomorrow) | out | HomePage | level-wait-out.jpg |
| perform-fit-out | A performance ahead › Home › Start › time and feel (the day's work, fitted to your time) | out | HomePage | perform-fit-out.jpg |
| program-fit-out | Home › the program's day › Start › time and feel › back Home (fitted to your time) | out | HomePage | program-fit-out.jpg |
| program-cool-out | Home › the program's day with only the cool-down left (Cool down) | out | HomePage | program-cool-out.jpg |
| program-day-done-out | Home › the program's day, every part done (Done for today, the check-in, extras) | out | HomePage | program-day-done-out.jpg |
| program-offer-out | Home › First steps, high scores on a step for days (Move it up? Yes or Not yet) | out | HomePage | program-offer-out.jpg |
| program-moved-out | Home › Move it up? › Yes (moved up, said) | out | HomePage | program-moved-out.jpg |
| program-over-out | Home › a program past its last day (Program done, what's next) | out | HomePage | program-over-out.jpg |
| day1-kept-out | Home › a program's first days, with the Day 1 take kept | out | HomePage | day1-kept-out.jpg |
| day1-now-out | Home › a program at week 1, with the Day 1 take and a new one (both, with their scores) | out | HomePage | day1-now-out.jpg |
| home-plan-ended-in | Home, a plan that ended (scores and takes kept until a day, Pick a plan, the downloads) (planted) | in | HomePage | home-plan-ended-in.jpg |
| home-plan-ended-warn-in | Home, a plan that ended, its last week (deleted for good on a day) (planted) | in | HomePage | home-plan-ended-warn-in.jpg |
| home-plan-ended-saving-in | Home, a plan that ended › Download my takes (Saving 1 of 3, Stop) (planted) | in | HomePage | home-plan-ended-saving-in.jpg |
| home-plan-ended-said-in | Home, a plan that ended › Download my takes, finished with one that couldn't be fetched (That did not download. Try again.) (planted) | in | HomePage | home-plan-ended-said-in.jpg |
| home-sale-ending-in | Home, the half price ending within a month (Your half price ends …) (planted) | in | HomePage | home-sale-ending-in.jpg |
| home-trial-ended-in | Home, a trial that ended with no answer yet (Pick a plan, Stay on free) (planted) | in | HomePage | home-trial-ended-in.jpg |
| program-limit-in | Home, a 30-day program past its third day, previewing free (The free plan has the first 3 days, Plan A and its price) (planted) | in | HomePage | program-limit-in.jpg |
| train-off-in | Train, signed in with the locks off (as the live app is today) | in | TrainPage | train-off-in.jpg |
| learn-off-in | Learn, signed in with the locks off (as the live app is today) | in | Learn | learn-off-in.jpg |
| lesson-locked-in | Learn › a lesson above your level (opens at its level, and how to get there) | in | Learn | lesson-locked-in.jpg |
| lesson-for-check-out | A level test's lesson › its quick check, every question answered (Back to the test) | out | Learn | lesson-for-check-out.jpg |
| sing-off-in | Sing, signed in with the locks off (as the live app is today) | in | SingPage | sing-off-in.jpg |
| sing-part-locked-in | Sing › Practice a part, previewing free (locked) | in | SingPage | sing-part-locked-in.jpg |
| profile-off-in | Profile, signed in with the locks off (as the live app is today) | in | ProfilePage | profile-off-in.jpg |
| profile-new-out | Profile, before your range is found (Find your range) | out | ProfilePage | profile-new-out.jpg |
| profile-nostreak-in | Profile, signed in, no streak yet (how to start one) | in | ProfilePage | profile-nostreak-in.jpg |
| picture-remove-in | Profile › your picture, with one on the account (Take, Choose, Remove photo; the picture is given here) | in | ProfilePage | picture-remove-in.jpg |
| profile-team-in | Profile, as the owner (Team) (planted) | in | ProfilePage | profile-team-in.jpg |
| settings-off-in | Settings, signed in with the locks off (as the live app is today) | in | Settings | settings-off-in.jpg |
| billing-off-in | Plan, signed in with the locks off (as the live app is today) | in | Billing | billing-off-in.jpg |
| billing-planb-in | Profile › Plan, paying for Plan B (renews on a day, Manage, the trial used) (planted) | in | Billing | billing-planb-in.jpg |
| billing-ending-in | Profile › Plan, Plan B canceled (yours until a day) (planted) | in | Billing | billing-ending-in.jpg |
| billing-grace-in | Profile › Plan, a payment that didn't go through (kept until a day) (planted) | in | Billing | billing-grace-in.jpg |
| billing-trial-on-in | Profile › Plan, a trial running (Trial until a day) (planted) | in | Billing | billing-trial-on-in.jpg |
| billing-paused-in | Profile › Plan, paused (Paused until a day) (planted) | in | Billing | billing-paused-in.jpg |
| billing-paid-in | Profile › Plan, back from the card page having paid (Thanks. Your plan updates in a moment.) | in | Billing | billing-paid-in.jpg |
| billing-not-paid-in | Profile › Plan, back from the card page without paying (No charge was made.) | in | Billing | billing-not-paid-in.jpg |
| billing-offline-in | Profile › Plan › Plan A monthly, with no signal (No signal. Try again.) | in | Billing | billing-offline-in.jpg |
| billing-owner-in | Profile › Plan, as the owner (Set up test prices) (planted) | in | Billing | billing-owner-in.jpg |
| library-off-in | Library, signed in with the locks off (as the live app is today) | in | LibraryHome | library-off-in.jpg |
| library-no-songs-out | Library › Songs, with no songs | out | LibraryHome | library-no-songs-out.jpg |
| library-no-playlists-out | Library › Playlists, with none | out | LibraryHome | library-no-playlists-out.jpg |
| library-songs-search-out | Library › Songs, a long list › search for one not there (No match) | out | LibraryHome | library-songs-search-out.jpg |
| library-no-storage-out | Library, when the phone won't open its storage (it says so) | out | LibraryHome | library-no-storage-out.jpg |
| library-part-locked-in | Library › a song's ⋯ › Practice a part, previewing free (locked) | in | LibraryHome | library-part-locked-in.jpg |
| library-kind-locked-in | Library › Playlists › + › a practice playlist, previewing free (locked) | in | LibraryHome | library-kind-locked-in.jpg |
| library-playlist-not-kept-out | Library › Playlists › + › a name, when the phone won't keep it (Not kept) | out | LibraryHome | library-playlist-not-kept-out.jpg |
| library-list-full-in | Library › Songs, previewing free, more songs than the plan keeps on the list (the list is full) | in | LibraryHome | library-list-full-in.jpg |
| song-off-in | A song, signed in with the locks off (as the live app is today) | in | SongScreen | song-off-in.jpg |
| song-take-out | A song › Start (sung) › Pause (your take: how it went, Hear it, Save, Send to a coach, Try again) | out | SongScreen | song-take-out.jpg |
| song-compare-out | A song › Your takes › a take's ⋯ › Next to your Before (the two lines, Hear Before or This take) | out | SongScreen | song-compare-out.jpg |
| song-compare-apart-out | A song › a take › Next to your Before, sung at different places in the song (not together) | out | SongScreen | song-compare-apart-out.jpg |
| song-headphones-out | A song › Hear yourself, the first time (Wired headphones work best) | out | SongScreen | song-headphones-out.jpg |
| line-sign-in-out | A song that needs you signed in to split (Sign in) | out | SongScreen | line-sign-in-out.jpg |
| song-switch-locked-in | A song › Parts, locked (previewing free, locks on) | in | SongScreen | song-switch-locked-in.jpg |
| parts-off-in | Practice a part › a song, signed in with the locks off (as the live app is today) | in | SongParts | parts-off-in.jpg |
| parts-none-out | A song's Practice a part, every part removed (No parts found) | out | SongParts | parts-none-out.jpg |
| parts-picked-out | Practice a part › a song › Edit parts › a part (its name, Save, Remove) | out | SongParts | parts-picked-out.jpg |
| parts-full-out | Practice a part › a song › Edit parts › Add a part, with no room left (No room) | out | SongParts | parts-full-out.jpg |
| part-needs-split-out | Practice a part › a song not split yet (Split it first) | out | SongParts | part-needs-split-out.jpg |
| edit-needs-split-out | Practice a part › a song not split yet › Edit parts (Split it first) | out | SongParts | edit-needs-split-out.jpg |
| part-off-in | Practice a part › a song › a part, signed in with the locks off (as the live app is today) | in | PractisePart | part-off-in.jpg |
| part-missing-out | Practice a part › a part that was removed (That part was removed) | out | PractisePart | part-missing-out.jpg |
| part-practice-locked-in | Practice a part › a part, locked (previewing free, locks on) | in | PractisePart | part-practice-locked-in.jpg |
| part-more-out | Practice a part › a part › ⋯ (speed, key, words, Mark done) | out | PractisePart | part-more-out.jpg |
| part-mic-out | Practice a part › a part › Sing, with the mic blocked | out | PractisePart | part-mic-out.jpg |
| part-take-out | Practice a part › a part › Sing › Stop (your take, its score, Keep) | out | PractisePart | part-take-out.jpg |
| part-kept-out | Practice a part › a part › Sing › Stop › Keep (Kept) | out | PractisePart | part-kept-out.jpg |
| part-takes-in | Practice a part › a part › Your takes (each take, Send your best to your coach) | in | PractisePart | part-takes-in.jpg |
| part-making-out | Practice a part › a part › ⋯ › 80% (the part being made slower) | out | PractisePart | part-making-out.jpg |
| speak-off-in | A song › Speak it, signed in with the locks off (as the live app is today) | in | SpeakSing | speak-off-in.jpg |
| speak-none-out | Speak it, a song with no singing in it | out | SpeakSing | speak-none-out.jpg |
| speak-no-mic-out | A song › Speak it › Speak it, with no mic (No microphone, so nothing was recorded) | out | SpeakSing | speak-no-mic-out.jpg |
| coaches-off-in | Your coaches, signed in with the locks off (as the live app is today) | in | Coaches | coaches-off-in.jpg |
| coach-off-in | Your coach, signed in with the locks off (as the live app is today) | in | Coaches | coach-off-in.jpg |
| coach-add-bad-in | Your coaches › Add a coach › a code too short › Connect (That isn't a code) | in | Coaches | coach-add-bad-in.jpg |
| coach-notes-in | Your coaches with a note from your coach (the note is a sample, given to the picture only) | in | Coaches | coach-notes-in.jpg |
| coach-sent-in | Your coaches with a take you sent (Sent to …) | in | Coaches | coach-sent-in.jpg |
| talk-paused-in | Your coach, paused (no messages either way until you resume) | in | Coaches | talk-paused-in.jpg |
| talk-deleted-in | Your coach › hold your message › Delete › Delete (Deleted.) | in | Coaches | talk-deleted-in.jpg |
| coach-paused-in | Your coach › Pause › Pause (Paused., then back to your coach) | in | Coaches | coach-paused-in.jpg |
| coach-act-failed-in | Your coach › Pause › Pause, with no signal (Not sent) | in | Coaches | coach-act-failed-in.jpg |
| coach-add-unsent-in | Your coaches › Add a coach › an email › Connect, with no signal (Not sent) | in | Coaches | coach-add-unsent-in.jpg |
