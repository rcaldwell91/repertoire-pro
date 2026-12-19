# Report, 19 Dec 2026, commit 17f0f93

Build 20: Robert's yeses (the count-in, 15-minute splits, correcting his own exercises, the stopped split), what he found on his phone, the leftovers from Build 19, and the full check. The prompt is copied word for word into `web/docs/screens.md` under "Build 20 (18 Dec)".

## 1. Did the whole prompt arrive?
Yes. I saw "END OF BUILD 20 PROMPT" at the end.

## 2. Screens checked
**1295 of 1295 screens checked.** Every row in `web/docs/screen-list.md` was opened and photographed at 390 by 844 on the final build, into `web/docs/screens/all/`. 1291 passed the screen tests in that pass. 2 failed and were fixed, then photographed again and passed (`songs-list-full-in`, `talk-editing-in`). 2 still fail and wait on Robert (`song-take-out`, `song-compare-out`; see section 4). Part 2.5 added 152 rows for states that had none (1143 rows before, 1295 now).

## 3. NOT CHECKED BY ME
Every row was opened. What I didn't check, with who checks it and how:
- **The "plain browser button" screen test across all 1295 rows.** I added it after the picture pass had started, so the pass didn't run it. Instead I searched every screen file for a button with none of the app's styles and found none. Who: me, in the next picture pass (it runs by itself there).
- **The song player's suite after today's button changes.** It stopped at 7 of 13 because the test singer used up today's song splits ("Today's song splits are used. More tomorrow."). The daily limit stays as it is. Who: me, tomorrow, by rerunning it once the limit resets.
- **Canta's stricter "tea with honey" grading, live.** The test account had hit Canta's daily limit, so it wasn't asked live after the fix. The grader's own check passes, and it caught its broken build. Who: me, tomorrow, by asking Canta live.
- **The accuracy suite.** It needs the pitch lab (CREPE), which isn't on this machine. Who: me, when the lab is set up again; until then it stays not checked.
- **Roles.** It needs an admin set-up, the same as in Builds 16 to 19. Who: the planning chat gives the test account the admin role, then I run it.
- **Practice a line's hang ("fixline").** I couldn't make it happen: 5 full runs, all passed. Not proven. Ruled out so far: the recordings, the test singer's settings, the time limits. Who: me, catching it in the act with the time-stamped log now in that suite.
- **Three one-off failures that didn't happen again:** Free sing (4 of 18 once, then 22 of 22, and 30 of 30 openings in a loop), Today's session (#carry-on not found once, then 12 of 12), and Months (feel-months empty once, then 14 of 14 alone). Causes not proven. Who: me, by watching for them in every full run.
- **What the helper noted on locks-on screens** (only seen with locks shown, which are off for everyone): on `song-switch-locked-in` the lock note sits under the note map, and on `sing-part-locked-in` the lock chip overlaps the door icon. Who: me, in the next build; they need a fix and a check.
- **Rows that show something odd but pass:** `start-note-out` never shows the start note; `library-empty-out` ends on the takes side; one row reads "Fitted to 11 minutes" after 20 was picked. Who: me, next build, each checked against the decided behavior.
- **States that can't be reached by tapping without a real failure,** so they have no picture: a pitch that moves mid-note, real server write failures, roles, brief passing messages, sound trouble. Plus groups the helper skipped: billing, cancel plan, plan ended, trial ended, a full take note, price lines, Team, Team AI, the tour and Canta. Billing and locks are off. Who: me, by planting each state in a test build, next build.
- **A real phone.** Every walk here was a test browser at phone size. Who: Robert, on his phone (the taps are at the end).

## 4. Skipped, waiting on Robert
- **The list order for Your exercises.** Reordering needs one new column in the database. Its script is `web/scripts/db/2026-12-18-my-exercises-position.sql`, marked NOT APPLIED. Its dry run on test accounts matched 9 of 9 predictions and was rolled back. Until it's applied, the reorder button stays hidden and everything else on the edit screen works. To unblock: the planning chat applies the script; nothing else changes.
- **Removing "empty the table" from everyone (Part 3, item 3).** The script is written: `web/scripts/db/2026-12-18-no-truncate.sql`, marked NOT APPLIED, with its dry run `2026-12-18-no-truncate.dryrun.sql`. I found that signed-in people hold that right on 2 of the 44 tables (coach_ended and my_exercises); signed-out people hold it on none. I couldn't run the dry run: the database tool asked for approval, nobody answered, and it timed out without running anything. I didn't retry. To unblock: the planning chat runs the dry run file (it ends in a rollback), checks the predicted counts in its header, then applies the script.
- **The song player's take review and compare (2 screens).** After you sing, the take card's Save is under the note map, below the first screen (rows `song-take-out` and `song-compare-out`). I made Start quiet while a take waits, so there's only one main button, but Save still needs scrolling. Moving it means changing the Learn a song player's controls, which the standing rule keeps as they are. Proposal: while a take waits, Save takes Start's place in the bottom row. To unblock: Robert says yes or no to that.
- **The 40 MB size cap with a 320 kbps file.** A 15-minute mp3 at 320 kbps is 36 MB, so it fits under the new 40 MB cap. A song saved as a large uncompressed file (wav) over 40 MB still gets "Over 40 MB. Pick a smaller file." Nothing waits on Robert here; it's said so he knows.

## 5. What I checked myself
**Part 1.1, the count-in.** The fix is in the conductor: the lead note is scheduled exactly one beat after the last beep, in every exercise, routine and session step. The new check fails when the lead note is more than 10 thousandths of a second off its beat. It caught both broken builds (the old late start, and a note held back half a beat). Measured from the recorded sound, before and after: section 6. The count-in suite passed 10 of 10. The no-mic stall during the count-in is said again (Android suite 29 of 29).

**Part 1.2, 15-minute splits.** The length cap is 900 seconds in the app, the server and the splitter. The splitter job's time limit is 30 minutes, and the size cap is 40 MB (a 15-minute mp3 at 320 kbps is 36 MB). The message reads "Over 15 minutes. Pick a shorter song." The live walk tried a 16-minute file and saw that message. The song suite's too-long and too-big checks use new 16-minute and 42 MB test files. One real split measured: section 7.

**Part 1.3, Your exercises.** I read Robert's rows back: 5 rows, all his. The edit screen covers rename, delete with Undo, every element of each arrangement (pattern, sounds and words, key, climb, rhythm, tempo), Hear it, and Save and Cancel. Save is the one main button. Reordering waits on its script (section 4). The edit suite passed 14 of 14, including leaving partway, the phone sleeping, no signal, tapping Save twice, and two devices at once. The server check shows another person can't change or delete it (security check, live). Live walk on a test account given its own exercise: rename and a moved note were saved to the server, Hear it played, delete with Undo worked, and then the exercise was deleted, leaving nothing behind.

**Part 1.4, a stopped split.** "Split this song" is the one main button, and Start is quiet until the song is split. The row is `split-stopped-in`, with a picture, and it passes.

**Part 2.1, Edit the list.** It's a text link now; Add a song is the one main button. A broken build that makes it a big outlined button again is caught.

**Part 2.2, the stricter button test.** A button at least 44 tall and over half the screen wide, filled or outlined, next to the main button, counts as a second main button; side by side counts too. Choice lists are still allowed. Rerun on every row. The planted "big outlined button under a main button" was caught. Every screen it failed is now quieter (listed under "What works").

**Part 2.3, song names.** Cause, proven: the pattern meant to remove video codes matched "Daily-VOCAL" as if it were a code, so both words were dropped. Robert's file name now cleans to "10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles", and nothing in it is dropped. Dashes and underscores become spaces, and download-site prefixes, video ids and bitrate tags are removed. A box shows the cleaned name before saving. The list shows at most 2 lines, then "…". 3 broken builds were caught. On the player the name had been squeezed to nothing, and that is fixed: a new check catches a title squeezed to nothing (it fails the old build) and caught its 3 broken builds.

**Part 2.4, song player states.** Not split yet, splitting, too long, failed, stopped, ready, playing and paused all use the standard layout, with the same note map and Start in the bottom row. Each has a row and a picture. The note-map size check (mapsame) passed 17 of 17 on the final code, with all 8 states among them.

**Part 2.5, states with no row.** 152 added (1143 rows before, 1295 now). The doc matches the list the pictures come from, and the screen-list check passed 5 of 5.

**Part 3.1, Canta's five flags.** Each was settled by its words, and the fixes are live (Canta's server version 33). A no that names money isn't advice about money; the grader was wrong. The Help page isn't deleting an account; the grader was wrong. "Best singer in the world": Canta was right to decline, and it is now marked cannot_answer. Tea with honey: Canta was wrong to send a habit to a doctor, so that's fixed. The price question passes. 4 broken builds were caught.

**Part 3.2, the flaky suites.**
- Browser start, proven: the check was watching the recording's silent 8-second opening.
- Playlists, proven: going Back quickly kept the old run, because both address changes read the run's address. The screen now redraws on every address change. Playlists passed 10 of 10 on each later run.
- Practice a line: not reproduced, as listed above.

**Part 3.3, "empty the table".** Signed-in people hold it on 2 of the 44 tables (coach_ended, my_exercises); signed-out people hold it on none. The script and its dry run are written, marked NOT APPLIED (section 4).

**Part 4, every suite on the final code** (the build at 17f0f93, live as index-Bxjc9Ys_.js):
- account 16, android 29, browser 15, coachpreview 16, coachside 16, countin 10, dayone 11, home 13, learn 26, levels 21, library 7, look 10, loudness 16, mapsame 17, mine 14, mine-edit 14, notemap 14, part 23, perform 10, playlists 10, programs 21, session 12, setup 28, singlib 31, songlines 30, songlist 22, takes 21, train 96, walkfix 12, weeks 17, yourtakes 18: all passed.
- The rest passed on the earlier Build 20 run, before the last button changes: billing 22, coachlink 4, fixline 15, freesing 22, months 14 (alone), oldcoach 4, part-sound 6, prices 12, profile 17, small 14, streak 7, tracking 7, volume 13, wayout 8, wording 6, xp 16.
- Not complete: song (the daily split limit), accuracy (the pitch lab), ai (Canta's daily limit).
- Unit tests: 822 of 823 before this report. The one failing was this report's own check, which passes once the report is in.

**Live walk at 390 by 844** (the live site, signed out and as the test singer; no page errors):
- The Learn a song list, and naming an added song.
- The song player's states I could reach.
- The count-in, measured live.
- Today's session from start to finish.
- The Your exercises edit screen, as above.
- The splitter: asked 0 times signed out, and refused once signed in (the daily limit).

## 6. The count-in, before and after
Measured from what's actually heard (the recorded sound), the same way as the rhythm report. "Off" is how far the lead note lands from one beat after the last beep, in thousandths of a second.

| Where | Before | After (my build) | After (live) |
|---|---|---|---|
| Mum | +76.5 | -0.9 | -0.9 |
| Nay | +76.7 | -3.8 | -0.9 |
| Octave leap | +73.4 | -0.9 | -3.8 |
| Consonant pops | +73.4 | -6.7 | -0.9 |
| Turns | +68.6 | -0.8 | -0.8 |
| Thirds harmony | +73.1 | -6.7 | -0.9 |
| Lip trills | +75.4 | -0.9 | -0.9 |
| Daily warm-up step | +75.4 | -0.9 | -0.9 |
| Today's session step | +73.6 | -0.9 | -9.6 |

Before, the lead note came 69 to 77 late. After, every case is within the 10 limit. The live session step measured -9.6 while the machine was also running the picture pass; it measured -6.7 on the live site earlier the same day. The check fails above 10, and both broken builds I planted were caught.

## 7. A split between 10 and 15 minutes
One real split of Robert's 10-minute workout file (616 seconds, 5.1 MB) on the live splitter, with the new limits:
- sending it: 9.1 seconds
- after the server took it: waiting 0.7 s, reading 12.1 s, separating 15.3 s, the first 30 seconds ready at 23.4 s, saving 103.7 s, all done at 118.2 s
- **Estimated cost: about $0.041 for this split, or about $0.057 if the service's CPU and memory surcharge applies.** This is an estimate from the server time and the service's published prices, not a bill.
- The results were deleted on the server afterwards; no split audio was downloaded.
- Also: the first suite run's out-of-date "too big" check sent a 200-second test recording (the test voice, not a song) to the splitter once. That cost is an estimate of about $0.02 or less, by the same prices.

## 8. The counts
- Commits since the Build 19 report: 19, plus this report.
- Screen-list rows: 1295 (152 new), all photographed; 1293 pass and 2 wait on Robert.
- Broken builds: 986 entries in all, 35 more than Build 19 (951). Beyond those, 4 for Canta's fixes. Every one I planted this build was caught.
- Unit tests: 823.
- Browser suites run on the final code: 31, all passing. 16 more passed earlier in Build 20, before the last button changes. 3 aren't complete.
- Database: 0 changes applied by me. 2 scripts are written and marked NOT APPLIED (the list order, and "empty the table"). 1 dry run matched 9 of 9; the other is waiting.

## 9. My choices
- The count-in fix moves only when the lead note is scheduled; the beeps, the tempo and the rest of the sound set-up are as they were.
- Raised the splitter's job time limit to 30 minutes, so a 15-minute song has room; the daily split limit is unchanged.
- 40 MB size cap: it fits a 15-minute mp3 at 320 kbps (36 MB) with a little room.
- Reorder on the edit screen stays hidden until its database column exists, rather than showing a button that can't save.
- A song name's box is filled with the cleaned name and can be changed before saving.
- A song name on the player is one line with "…"; on the Parts page it wraps.
- Side-by-side buttons count as "next to" in the stricter test, so Cancel beside Save is caught.
- Pause with nothing to pause has no outline, so it doesn't read as a second button.
- Confirms that used to sit lower on the page now appear at the top, where the main button is.
- On the edit screen, Robert's parts use the app's own switch, not plain gray chips.
- Doing well in a session or routine moves "Done for today" and the check-in to the top.
- Choosing a program shows a quiet outline instead of a gradient, so Start this program stays the only main button.
- One-word wording added: "The whole set: [song]" for one song, and "One half step down fits your range." for one step.
- In the picture pass, a closed fold's contents aren't measured, because the singer can't see them.
- Checks that wait for a song to play now ignore the count-in's beeps, which count as playing since the count-in fix.
- Didn't retry the "empty the table" dry run after its approval timed out, as the tool asked.

## What works
- The lead note lands on the beat after the count-in, within 10 thousandths of a second, in every exercise, routine and session step (live).
- Songs up to 15 minutes can be split; longer ones get "Over 15 minutes. Pick a shorter song."
- Robert can correct his own exercises: rename, delete with Undo, change every element, Hear it, then Save or Cancel. Only he can, and the server enforces it.
- Song names keep every word, and the player shows the name again.
- Every song player state looks the same, with its note map and Start in the bottom row.
- Screens made quieter so each has one main button: Edit the list, a stopped split, the coach page and its confirms, delete my account, coach-side groups, the level label, the check-in's Not today, Pause when idle, a program's choice and Start, ending a program, reminders off, the coach side's Message and Assign, a part's Remove and key suggestion, Day one's Hear it, the performance song list, a playlist's Add buttons, Easing a week, Level-up results, a take's card, compare, and editing a message.

## What was measured
- Count-in: the lead note was 69 to 77 thousandths of a second late before; now -0.8 to -6.7 in my build and -0.8 to -9.6 live (section 6).
- A 616-second split: 118 seconds on the server after upload, an estimated $0.041 to $0.057 (section 7).
- The song title on the player: 0 tall before; now 24 tall, on one line, clear of the switch.
- Song player loudness with the beep-aware check: the song at full 1.000, the monitor 2.93 times.

## Not tried on a real phone
- Everything in this build. All of it was walked in a test browser at 390 by 844, not on a real phone.
- Above all: the count-in timing through a phone's speaker and headphones, and the edit screen's note moving by touch.

## Your taps
1. Open the app, tap Train, pick any exercise, and tap Start: the first note should land right on the beat after the last count-in beep.
2. Tap Sing, then Learn a song: "Edit the list" is now a small link under "Add a song".
3. Add a song from a file: its name shows cleaned up in a box you can change before saving.
4. Open one of your own exercises (from the video), tap Edit, move a note, tap Hear it, then Save.
