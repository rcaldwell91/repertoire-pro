# What the app makes, and what you can do with each

Robert, 11 Dec: "List every thing the app creates, stores or shows that a singer owns or acts on ... every action ...
marked there, built tonight, missing (with the reason), or not wanted (with whose decision)." Claude reads this to walk
the app. First made in Build 13 (11 Dec) from a read of the code, the database rules and the docs.

Build 15 (Robert, 13 Dec, the screen design): "Every action in web/docs/actions.md must still be reachable after this
build. Add a check that walks each one from the new screens, and list anything that moved and where it now lives."
Each row now says where the action is on the new screens. The check is `tests/reach.test.mjs`: for every row marked
there or built it starts on Home and only taps what is on the screen, and the action's own control must be there to
tap at the end. Its list is `src/core/reach.ts`, held to this file both ways by `src/core/reach.test.ts`. What the app
does by itself has nothing to tap; its row names the check that proves it. What moved is listed at the end.

Marks: **there** (it works today) · **built tonight** (Build 13, with its check) · **built (Build 14)** ·
**built (Build 15)** · **built (Build 16)** · **built (Build 19)** · **missing** (not built; the reason, and it is listed for Robert in REPORTS/latest.md) ·
**not wanted** (left out on purpose; whose decision).

Roles: singer, test account (a singer, plus clean-up and the plan previews), owner, admin (by power), content designer.
Unless a row says otherwise, only the singer reads or changes their own things; the owner, admins and content
designers have no access to a singer's things (database rules: `scripts/db`).

"Your picture" is the picture or initials in the top corner of Home, Train, Learn and Sing; it opens the profile.

## Songs

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Add | there | Sing › Library › + (also Sing › Learn a song) | signed in; "I own this copy"; splitting starts at once |
| Name from the file | built tonight; fixed Build 20 | by itself, then shown in a box to change before saving | dashes and underscores become spaces; site names, video codes and bitrate tags go; no real word is dropped (Robert's file kept "Daily" and "VOCAL") (`songlist:add-clean-name`, `add-robert-name`, `unit:core/songname.test.ts`) |
| Add a song up to 15 minutes | built (Build 20) | Sing › Learn a song › Add a song | over 15 minutes: "Over 15 minutes. Pick a shorter song." (the app, the server and the splitter all check) |
| Find (search, sort, filter) | built (Build 16) | Sing › Library › Songs › Search, once there are more than 8 | newest first, or the singer's own order; the search box shows past 8 songs (`playlists:pl-search`) |
| Open | there | Sing › Library › the song's Learn (also Sing › Recent › Learn) | opens it in Learn a song |
| Play | built (Build 15) | Sing › Library › the song's play button (also Sing › Recent) | `singlib:song-row`, `sing-recent` |
| Rename | built tonight | Sing › Library › hold the song (or its More button) › Rename | `singlib:song-rename`, `song-long-press` (Build 13: `songlist:list-rename`) |
| Reorder | built tonight | Sing › Library › the song's More › Move up, Move down | `singlib:song-move` |
| Delete, with Undo | built tonight | Sing › Library › the song's More › Remove, then Undo | removed at once, Undo for 8 seconds, then gone from the phone (`singlib:song-remove-undo`, `songlist:list-remove-gone`) |
| Move off the list | there | Sing › Learn a song, when the list is over the plan's size | where limits apply (Robert, 9 Dec); putting it back is free (`billing:song-list-cap`) |
| Practice a part of a song | there | Sing › Library › the song's More › Practice a part (also Sing › Practice a part) | `singlib:song-part` |
| Share, download | not wanted | | Robert, 8–9 Dec: a song's split voice and music are never downloadable or shared |
| On another phone, after sign-out | not wanted | | Robert, 10 Dec: songs stay on the phone that added them; said in Help, under Good to know |
| A split that stopped partway | built tonight | by itself; the song's page shows the way to finish | carries on by itself when the app opens; if the separator lost the job, starts again with no new song used (`songlist:resume-first30`, `resume-gone`, `finish-shown`) |
| Cancel a split under way | built (Build 14) | the song's page, while it splits: Stop | the job is ended on the splitter, the song is kept, and Split now starts it again with no new song (`songlist:split-stop`) |
| Who else | — | | nobody: no song audio is kept online |

## Takes

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make | there | Sing › Free sing; a song in Learn a song; an exercise | kept on the phone at once, then sent to the account |
| Find | there | Sing › Library › Takes: a folder per kind, newest first | no search (design call) |
| Open, hear | there | Sing › Library › Takes › a folder › the take | |
| Rename | built (Build 14) | Sing › Library › Takes › a folder › the take's More › Rename | Build 15: the name holds on every phone; another account can't change it; with no signal it goes up later (`songlist:take-rename`, `take-rename-everywhere`; database rule in `scripts/db/2026-12-13-take-rename.sql`) |
| Delete, with Undo | there | the take's More › Delete, then Undo | 6 seconds of Undo |
| Deleted with no signal | built tonight | by itself | the account's copy goes once the phone is back, and the next sync never brings it back (`songlist:take-delete-later`) |
| Hide | built (Build 16) | the take's More › Hide; Sing › Library › Takes › Hidden (n) › Show | kept on this phone for each account, like playlists (my choice); nothing is deleted (`small:hide-take`) |
| Download | there | the take's More › Download | one at a time; all at once on the plan-ended card, with progress and Stop (`billing:plan-ended-stop`) |
| Send to a coach | built (Build 15) | the take's More › Send to a coach, for a singer with a coach | any take now, Free sing and exercise takes too (Build 13 listed that as missing) (`yourtakes:lib-send`, `lib-send-any`) |
| Add to a playlist | built (Build 15) | the take's More › Add to playlist | `singlib:playlist-add-take` |
| Share in a duo or family | there | your picture › Settings › Duo or family | each time, as a link that lasts a week (`billing:group-page`) |
| Another account on the same phone | built tonight | by itself | a take belongs to whoever sang it; one with no owner is hidden while anyone is signed in and never sent to an account (`songlist:takes-own`, `ownerless-hidden`) |
| On another phone | there | by itself | the account's takes come back down (`takes:take-new-phone`) |
| Who else | — | | a coach, only for takes sent to them; a group member, only for a take shared with them |

## Befores

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make, choose another, compare | there | Sing › Library › Takes › Learn a song › a take's More › Make this my Before, Next to your Before | the first take is the Before until another is chosen (`yourtakes:lib-make-before`, `lib-compare`) |
| Clear the choice | built (Build 16) | the Before's More › Clear Before (Library, and the song's own takes) | then no take is the Before, not even the first, until one is made again; kept on the account like a choice (`small:clear-before`) |
| On another phone | there | by itself | on the account (`songlines:before-new-phone`) |

## Scores and results

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make | there | Train › a group › an exercise › Start | phone first, then the account; free plan: phone only, never sent (Robert, 9 and 11 Dec) |
| Find | there | your picture › Your progress (it was Train › Month by month); each exercise's "last time" | no full list or search (design call) |
| Edit | not wanted | | a score is what was measured |
| Delete | not wanted | | Robert, 2 Dec: no one can delete a result; test accounts clear their own last six hours only |
| Hidden when a plan stops | there | by itself | Build 13 Part 1 (`billing:data-hidden`) |
| Download | there | the plan-ended card on Home: "Download my records" | `billing:plan-ended` |
| On another phone | there | by itself | on the account (`train:vibrato-online`) |
| Who else | — | | a linked coach reads them |

## Levels and Level-up tests

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| See your level, and what each level needs | there | the level card on Home, Train and Learn; your picture › How XP works | "Level N · Name"; the plain line shows when the name is tapped (`levels:levels-still-work`, `xp:xp-how`) |
| Take a Level-up test | built (Build 15) | the level card on Home, Train and Learn, once the bar is full: "Take your Level-up test" | the level check, renamed; pass: up one level, bar back to 0; miss: try again tomorrow, no XP lost (`xp:xp-full`, `xp-pass`, `xp-miss`) |
| Placement tests | there | the start: after Find your range, "How much singing have you done?" | Build 13 Part 2; in the start since Build 15 (`home:start-flow`) |
| Delete | not wanted | | made from results, which are never deleted |
| On another phone | there | by itself | worked out again from the account's results; read in the code, no check of its own yet |
| A test under way, app closed | built (Build 14) | Home › Pick up where you left off | kept on the phone for each account; opens at the same step with the takes already sung (`wayout:check-resume`, `home:home-pickup`) |

## XP

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Earn | built (Build 15) | by itself, when a warm-up, exercise, lesson or all of Today's session is done | each item counts once a day; the numbers are in one settings file (`xp:xp-warmup`, `xp-lesson`, `xp-session`, `xp-tuned`) |
| See the bar | built (Build 15) | the level card on Home, Train and Learn | bar only, no numbers (`xp:xp-start-zero`) |
| See the numbers | built (Build 15) | your picture | "420 / 1,500 XP" |
| How XP works | built (Build 15) | your picture › How XP works | what each thing is worth and what each level needs (`xp:xp-how`) |
| Earned with no signal | built (Build 15) | by itself | counted once, sent later (`xp:xp-sent-later`) |
| On another phone | built (Build 15) | by itself | kept on the account (`xp:xp-account`; database: `scripts/db/2026-12-13-xp.sql`) |
| Edit, delete | not wanted | | XP is what was earned; test accounts clear their own last six hours only |
| Who else | — | | nobody: a singer reads only their own XP |

## Programs and Canta's plans

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Start a preset or a plan built by Canta | there | Home › Change today's session › Programs (also your picture › Programs) | 15, 30 and 60 days (`home:home-program`, `programs:start-saved`) |
| Started with no signal | built tonight | by itself | reaches the account once the phone is back (`tracking:run-later`) |
| Change the plan (Canta, 1 to 5 a day by plan) | there | Ask Canta, signed in | by asking; asking a question is not a change |
| Change "by itself / asks first" after starting | built (Build 16) | your picture › Settings › Canta | any time, mid-program too; the program under way takes it at once (`small:canta-setting`) |
| End | there | Programs, while one is under way: End this program | asks first; no Undo (`programs:end-program`) |
| Past programs | built (Build 16) | your picture › Programs › Past, with Start again | asks first when another is under way (`small:programs-past`) |
| Delete a plan built by Canta | built (Build 16) | your picture › Programs › the plan's Delete | asked first; hidden on the account, never deleted; not offered on the plan under way (`small:plan-delete`; database: `scripts/db/2026-12-14-small-items.sql`) |
| Download | there | the plan-ended card on Home | the run; Canta's plans are not in it (missing) (`billing:plan-ended`) |
| Who else | — | | nobody, a coach included |

## Daily check-ins

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make | there | Home, once a program's day is done | optional, with Skip (`programs:checkin-one-screen`) |
| Saved with no signal | built tonight | by itself | sent once the phone is back, never twice for a day (`tracking:checkin-later`) |
| Edit, delete | not wanted | | Robert, Big build 3: a check-in can't be changed |
| See past ones | built (Build 16) | your picture › Your progress › Past weeks | each week's check-ins under it (`small:past-weeks`) |
| Who else | — | | nobody |

## Weekly wrap-ups

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Rate a week, rate again | there | Home › "Your week is ready" (it was on Train) | shows after a week with practice (`weeks:wrapup-card`, `rate-saved`) |
| Re-rated with no signal, a week already on the account | missing | | the newer rating stays on the phone; rare; listed |
| Past weeks | built (Build 16) | your picture › Your progress › Past weeks | every week that ended, newest first: days practiced, wins, the rating and note, the check-ins (`small:past-weeks`) |
| Who else | — | | nobody |

## Reminders

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Turn on, change times, turn off | there | your picture › Settings › Your set-up (also asked in the start) | signed in |
| Delete | not wanted | | turning off is the off switch (Big build 6) |
| Signing out | built tonight | by itself | this phone stops getting the account's reminders (`songlist:signout-reminders`) |

## Set-up answers

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Answer, change, skip | there | the start, right after Find your range; later, your picture › Settings › Your set-up | saved at once (`home:start-flow`, `start-leave`) |
| Another account on the same phone | built tonight | by itself | each account's answers are its own (`songlist:setup-own`) |
| On another phone | there | by itself | on the account; read in the code, no check of its own yet |
| The range, on another phone | built (Build 14) | by itself | the account's range comes down whenever the app opens signed in (`tracking:home-range-later`) |
| Measure the range again | there | Train › Exercises › Range › Find your range | the profile shows the range and the closest voice type (`profile:profile-voice`) |

## The tour

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Replay | built (Build 15) | your picture › Help › Replay the tour | `home:tour` |
| Skip | built (Build 15) | on the tour itself | `home:tour` |

## The account

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make | there | your picture › Sign in › Make an account (also the welcome) | no phone number (Robert, 10 Dec) |
| Sign in | there | your picture › Sign in | |
| Change password | built tonight | your picture › Settings › Account | signed in (`songlist:change-password`); with "Email me a link" it is also the way back in after a forgotten password |
| Change name, username | built (Build 14) | your picture › Settings › Account | on the account and the profile coaches see (`songlist:change-names`) |
| Change email | missing | | needs the email sender (Resend), not set up yet |
| Change picture | built (Build 16) | your picture › tap the picture: Take a photo, Choose a photo, Remove picture | kept on the account (only its owner can change it), so it shows on every phone; no signal: "Not sent." with Try again (`small:picture`, `picture-offline`; database: `scripts/db/2026-12-14-small-items.sql`) |
| Sign out | there | your picture › Settings › Account (this phone only, Build 21: other phones stay signed in) | |
| Delete | there | your picture › Settings › Account › Delete my account | asks first; can't be undone (said) |
| Who else | — | | the owner can stop or close an account (your picture › Team, owner and admins only); Team › look up a stopped account › Let back in, for whoever can stop accounts (Build 16, `small:let-back-in`) |

## The plan and the trial (billing off)

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Subscribe, trial, pause, discount, cancel | there | your picture › Plan and billing | test accounts and the owner only while billing is off (`billing:billing-hidden`, `billing-testers`) |
| Cancel | there | Plan and billing › Cancel, for an account with a plan | one screen, cancel button always in view (Robert, 9 Dec) (`billing:cancel-screen`) |
| Who else | — | | only Stripe's signed webhook writes a plan |

## Duo and family (billing off)

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make, join, code | there | your picture › Settings › Duo or family | test accounts only while billing is off |
| Leave, end, remove someone | built tonight | Duo or family, once in one | asks first (`billing:group-asks`) |
| Share an exercise or a take; take it back | there | Duo or family, once in one | `billing:group-page` |

## Canta (the assistant, Help)

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Ask | there | the "Ask Canta" bubble, bottom right of every screen, signed in; a round speech bubble on screens with a bottom bar (Build 21) | opens as a sheet from the bottom, at most 60% of the screen, the page dimmed (`canta:sheet-60`, `sheet-dim`, `button-icon`) |
| Close the sheet | built (Build 21) | tap the dimmed page, the X, or drag the sheet down | (`canta:close-page`, `close-x`, `close-drag`) |
| Type with the keyboard up | built (Build 21) | the typing box and Send sit just above the keyboard; the latest answer stays seen | (`canta:keyboard`, `long-scroll`) |
| An answer that never comes | built tonight | by itself | after 45 seconds (a plan: 150) the singer is told and can ask again (`ai:assistant-no-answer`) |
| It only offered to open something | built tonight | by itself | asks first, "Open it" (`ai:assistant-offers`) |
| Keep, find, delete | not wanted | | Big build 5: chats are kept nowhere |

## Today's session

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Start, stop | there | Home › Start (it was Train › Coach me) | still asks how much time and how the voice feels |
| Skip any step | built (Build 18) | on each step of the session, the small Skip link | an exercise step too (`session`) |
| Change today's session | built (Build 15) | Home › Change today's session | a program, a ready-made session, or let Canta pick (`home:home-sessions`, `home-program`) |
| A session after the app is closed | built (Build 14) | by itself | kept on the phone for each account, for the day it began; opens at the same step (`wayout:coach-resume`) |
| Prepare for a performance | built (Build 16) | Home › Change today's session › Prepare for a performance | Plan C; a date, the set in order, Build my plan; until the date it is Today's session (`perform:perform-setup`, `perform-home`) |
| Reorder the set | built (Build 16) | Prepare for a performance › drag a song, or its arrow keys | `perform:perform-setup` |
| Stop preparing | built (Build 16) | Prepare for a performance › Stop preparing | Today's session is the program's or Canta's again (`perform:perform-stop`) |
| After the date | built (Build 16) | by itself | Today's session goes back to the program or Canta (`perform:perform-after`) |

## Daily warm-up and sessions

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Skip a step, before it starts or while it runs | built tonight | Home › Change today's session › Sessions › a session › Skip (they were Train › More sessions) | `wayout:skip-before`, `skip-running`, `skip-last` |
| End the session | there | on each step: End session | |

## Exercises and warm-ups

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Find (groups, Quiet only) | built (Build 15) | Train: Warm-ups (Body, Lips and tongue, Hum and slide) or Exercises (six skill groups); the Quiet only switch | `train:train-tab`, `quiet-only` |
| Open a warm-up | there | Train › Warm-ups › a group › the warm-up | the warm-up list is now three groups |
| Stop at any moment | there | on the exercise: Close, Pause, Restart | always shown |
| The app hidden part way | built tonight | by itself | the rounds already sung give their result, as Close does (`wayout:hidden-keeps`) |
| The breath hiss in a noisy room | built tonight | by itself | never counts the room (`unit:core/exercises.test.ts:the noise alone never starts the clock`) |

## Lessons

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Find (topics) | built (Build 15) | Learn: six topic cards, each with "x of y done" | `learn:topic-cards`, `topic-count` |
| Open, do its quick check | there | Learn › a topic › the lesson | Voice care stays open on every plan |
| Undo "Done" | built (Build 16) | the lesson's More › Mark not done | its results are kept; a new check after it counts done again (`small:lesson-not-done`) |

## Speak it, then sing it

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make, hear, delete | there | a song in Learn a song › Speak it, then sing it | asks first |
| Download, on another phone | not wanted | | Robert, 16 Nov: kept on the phone, not online |
| Another account on the same phone | built (Build 14) | by itself | each pair is kept for the account that made it (`songlist:ownerless-hidden`) |

## Song parts (Practice a part of a song, Build 16 Part 3)

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Suggest a song's parts | built (Build 16) | by itself | once, from the song's sung line (repeats like the chorus); only a suggestion (`part:parts-suggested`) |
| Open a song's parts | built (Build 16) | a song › the Whole song / Parts switch › Parts | Plan B and up (`part:song-switch`) |
| Rename a part | built (Build 16) | Parts › Edit parts › tap a box | any words (`part:parts-rename`) |
| Move a part's edges | built (Build 16) | Edit parts › drag a box's edge | `part:parts-edge` |
| Remove a part, with Undo | built (Build 16) | Edit parts › a box › Remove, then Undo | `part:parts-remove-undo` |
| Add a part | built (Build 16) | Edit parts › Add a part | `part:parts-add` |
| Practice a part | built (Build 16) | Parts › a part's Practice | the strip, the note map, three sliders, Sing the [part], Your takes; it loops (`part:part-screen`, `part-loop`) |
| Keep a take of a part | built (Build 16) | a part › Sing › Keep this take | two quick taps keep one (`part:part-keep-twice`) |
| Mark a part done, or not done | built (Build 16) | a part's More › Mark done / Mark not done | a green check, also at 80% or better (`part:part-done`, `part-nailed`) |
| Send your best to your coach | built (Build 16) | a part › Your takes › Send your best to your coach | only with a coach; uses the existing send; its own check from Build 17 (coachside: part-send-best) |
| A part after the app is closed | built (Build 16) | by itself | the parts and their takes are kept on the phone (`part:part-come-back`) |

## Playlists

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Make | built (Build 15) | Sing › Library › Playlists › + | two quick taps make one (`singlib:playlist-make`, `tap-twice`) |
| Open, play | built (Build 15) | Sing › Library › Playlists › the playlist | plays on from one to the next (`singlib:playlist-page`, `playlist-plays-on`) |
| Rename | built (Build 15) | the playlist's More › Rename | `singlib:playlist-rename` |
| Delete, with Undo | built (Build 15) | the playlist's More › Delete, then Undo | the songs and takes in it stay (`singlib:playlist-delete-undo`) |
| Add a song or a take | built (Build 15) | a song's or a take's More › Add to playlist | `singlib:playlist-add-song`, `playlist-add-take` |
| Take something out | built (Build 15) | the playlist › the item's remove button | `singlib:playlist-remove-from` |
| Reorder inside a playlist | built (Build 16) | the playlist › drag the handle on a row | `playlists:pl-drag` |
| Pick what it holds | built (Build 16) | Playlists › + › Songs to listen to, Takes or Practice | Takes is Plan A and up, Practice Plan B and up; a locked kind shows its plan and price (`playlists:pl-kinds`) |
| Play all | built (Build 16) | the playlist › Play all | songs and takes back to back; practice items open in turn with Start, Skip and Stop (`playlists:pl-run`, `pl-run-done`) |
| Search | built (Build 16) | Takes, or the playlist, once more than 8 | `playlists:pl-search` |
| Send a takes playlist to your coach | built (Build 16) | a takes playlist › Send all to your coach | only with a coach (`playlists:pl-send`) |
| Another account on the same phone | built (Build 15) | by itself | each account's playlists are its own (`singlib:playlist-own`) |
| On another phone | missing | | playlists are kept on the phone that made them; keeping them on the account needs a decision (songs stay on their phone) |

## Your coaches

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| See your coaches and their assignments | built (Build 15) | your picture › Your coaches (a blue card per coach, was gold; also a blue card on Home while something is still to do or a message is unread) | the Coach tab is gone (`profile:coaches-card`, `home:home-coach`) |
| Start an assignment | built (Build 15) | the coach's blue card › Start | opens the exercise (`profile:coaches-card`) |
| Tick an assignment off | built (Build 16) | Home's coach card, or Your coaches: tap its box | "1 of 3 done"; on the account (assignments.done_at); with no signal it waits on the phone (`coachside:coach-ticks`, `coach-tick-no-signal`) |
| An assignment ticked by itself | built (Build 16) | by itself | finishing that exercise in the app ticks it (`coachside:coach-auto-tick`) |
| A tick with no signal | built (Build 16) | by itself | it waits on this phone, still shown ticked, and goes when the signal comes back (`coachside:coach-tick-no-signal`) |
| See a new message from a coach | built (Build 16) | one line on Home's coach card, and a blue dot on your picture | `coachside:coach-new-message` |
| Message a coach | built (Build 15) | your picture › Your coaches › Message | only the singer and that coach read them (`profile:coach-message`, `message-no-signal`) |
| Change or delete a message | built (Build 16), real since Build 18 | long-press your own message › Edit or Delete | saved for both of you; the coach sees the change (`coachside:message-edit`, `message-delete`) |
| Read a coach's notes | built (Build 15) | your picture › Your coaches › Notes from your coach | the notes a coach wrote with an assignment (`profile:coaches-card`) |
| See the takes you sent | built (Build 15) | your picture › Your coaches › Takes you've sent | `yourtakes:lib-send-any` |
| Add a coach, answer an invite | built (Build 15) | your picture › Your coaches › Add a coach (its own screen since Build 16) | by the coach's email; a coach's invite is answered Yes or No on Your coaches (`profile:coach-add`) |
| Add a coach by their code | built (Build 16) | your picture › Your coaches › Add a coach › Your coach's code | the code the old app shows each coach; links at once (`coachside:add-coach`) |
| A message written and not sent | built (Build 15) | by itself | still there after leaving, closing the app, or the phone sleeping (`profile:message-leave`) |
| Pause a coach | built (Build 16), real since Build 18 | a coach's page › Pause, its own confirm | the coach can't add new work while paused; resuming lets it through again (`coachside:coach-pause`) |
| Leave a coach | built (Build 16), real since Build 18 | a coach's page › Stop working together, its own confirm | the coach loses access to everything of the singer's (sent takes, progress, the notes the singer sees, messages) and the singer keeps all of it (Robert, 15 Dec, Build 17; dry run in `scripts/db/2026-12-14-coach-student.dryrun.sql`) (`coachside:coach-stop`) |
| Who else | — | | the coach: the singer's results, the takes sent to them, and their messages |

## The coach side (a preview on sample data, Build 16 Part 8)

Robert, 14 Dec: "Build these screens as a working preview on sample data ... Nothing in it changes real data, and
nothing is sent to anyone." Six made-up students. Only the owner and the test accounts (the test coach among them) see
it. Every screen shows "Sample data"; anything saved or sent shows its result on screen, then resets. None of it is a
real coach workflow yet: Robert has not walked it end to end.

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Open the coach side | built (Build 16), preview only | your picture › Settings › Preview the coach side | owner and test accounts only; anyone else's address goes back to Settings (`coachpreview:cp-who`) |
| See your students | built (Build 16), preview only | the coach side › Your students | one line each on what matters, "1 new", Check in (`coachpreview:cp-students`) |
| Add a student | built (Build 16), preview only | Your students › the add button, top right | your code, or their email › Invite; shown, then reset (`coachpreview:cp-add`) |
| A student's overview | built (Build 16), preview only | a student › Overview | New takes to hear, or Assign; done this week, average score, Canta's read, this week's work (`coachpreview:cp-overview`) |
| Hear a student's takes | built (Build 16), preview only | a student › Takes | first take vs latest; This week, Earlier; new ones marked; Play (`coachpreview:cp-takes`) |
| A note on a take | built (Build 16), preview only | a student › Takes › a take | Write it for me, Undo, Save; "What Maya sees" (`coachpreview:cp-note`) |
| A note on the week, private notes | built (Build 16), preview only | a student › Work | the student sees the week's note; only you see private notes (`coachpreview:cp-work`) |
| A student's stats | built (Build 16), preview only | a student › Stats | chart by Score, Work done, Practice days; a table by week; range and level gained; earnings last (`coachpreview:cp-stats`) |
| Assign work | built (Build 16), preview only | a student › Assign | four categories, ticks carry across, Review with days, a link, a note, Send (`coachpreview:cp-assign`) |
| Build a week with Canta | built (Build 16), preview only | Assign › Build it with Canta | the coach changes it before Review (`coachpreview:cp-canta-week`) |
| Message a student, check in | built (Build 16), preview only | a student › Message; Your students › Check in | (`coachpreview:cp-message`) |
| Multi-week programs from a coach, courses, coach payments, live sessions | missing | | not in this build (Robert, 14 Dec); listed under "Missing, needs design" |

## Help requests to a person

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Ask, see the answer | there | your picture › Help | signed in |
| Withdraw | built (Build 16) | your picture › Help › Your questions › Withdraw | on a question still waiting; closed on the account, nothing deleted (`small:withdraw`) |
| Close (staff) | built (Build 16) | Team › a request › Close | the owner, or an admin with "help users"; logged (`small:staff-close`) |

## Your exercises (Build 19, Part 5: a hidden page only Robert's account sees; Build 20: its owner can change them)

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Open the list | built (Build 19) | Train › Your exercises (the third side shows only for an account the server returns exercises for) | no account has any until Robert's are added (`mine:mine-shows`, `mine-none`, `mine-out`) |
| Sing one | built (Build 19) | Train › Your exercises › one › Start | the app's own player, on the standard note map, with a lead note per round and scoring (`mine:mine-runs`) |
| See where it came from | built (Build 19) | the exercise page, under its line | "From a video Robert added", a link only when one is stored (`mine:mine-open`) |
| Change one: rename it, its notes, sounds, start note, climb, rhythm and speed; hear it; save or cancel | built (Build 20) | the exercise › Edit (tap a note: Up, Down, Add a note, Remove note; Sung on; Start note; Climb; Rhythm; Speed; Hear it) › Save or Cancel | only the owner, checked on the server (`mine-edit:edit-all`, `server-owner-only`, `edit-hear`, `edit-cancel`); a draft survives leaving, the phone sleeping and a reload (`edit-leave`, `edit-sleep`); no signal, a double tap and two phones are each handled (`edit-offline`, `edit-twice`, `edit-two-phones`) |
| Delete one, with Undo | built (Build 20) | the exercise › Edit › Delete exercise (Undo on the list for 8 s) | gone from the server only after Undo runs out (`mine-edit:delete-undo`, `delete-gone`) |
| Put the list in order | built (Build 20; on since Build 21) | Train › Your exercises › Edit the list › Move up / Move down | the order column was added 19 Dec (script 2026-12-18-my-exercises-position.sql, applied by Claude 19 Dec) (`mine-edit:order`) |
| Make a new one | missing | | not asked for yet: only Robert's five, from his video |

## Build 21 (19 Dec): looking back, your picture, a take's Save

| Action | Mark | Where it is now | Note |
|---|---|---|---|
| Look back at what you sang | built (Build 21) | any note map, paused (an exercise, a session step, a routine, Your exercises, Free sing, a song): drag it sideways | Start or Resume snaps back to where it stopped; no drag while singing (`lookback:ex-drag-back`, `ex-resume`, `ex-no-drag-singing`, `free-drag-back`) |
| Open your profile | built (Build 21) | your picture, top right of every screen; away only while singing | a gear or other icon there sits just left of it (screen test "NO PICTURE BUTTON", "PICTURE OVER") |
| Save a take | built (Build 21) | Learn a song, a take waiting: Save in the bottom row, where Start was | Hear it, Send to a coach and Try again are small links; Start comes back once it's saved or thrown away (`takes:take-save-bottom`) |

## What moved in Build 15, and where it lives now

Old addresses open the new place (`home:home-moved`, `unit:core/profile.test.ts`).

| It was | It is now |
|---|---|
| The Coach tab | gone; your picture › Your coaches |
| The Library tab | Sing › Library, and your picture › Library |
| The Profile tab, and the gear | your picture, in the top corner of every tab |
| Train › Coach me | Home › Today's session › Start |
| Train › today's routine card, and "More sessions" | Home › Change today's session › Sessions |
| Train › Programs | Home › Change today's session › Programs, and your picture › Programs |
| Train › the weekly wrap-up | Home › "Your week is ready" |
| Train › Month by month | your picture › Your progress |
| Train › the warm-up list | Train › Warm-ups: Body, Lips and tongue, Hum and slide |
| The welcome's questions (goals, experience, how often, reminders) | the start, straight after Find your range |
| Library › "Your takes" | Library › Takes |
| Profile › Singer levels | your picture › How XP works |
| Profile's list: Account, Your set-up, Look, Sound check, the tips and what-to-fix switches, Duo or family, Demos and guide notes | your picture › Settings |
| Profile › Plan (test) | your picture › Plan and billing (owner and test accounts only) |
| Profile › Team | your picture › Team (owner and admins only) |
| "Songs stay on the phone that added them." and the voice-type guide line | Help › Good to know |
