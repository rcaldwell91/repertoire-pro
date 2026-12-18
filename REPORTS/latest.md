# Report, 18 Dec 2026, commit 5632a72

Build 19: the test recordings back, Build 18's walk fixes, one note map everywhere, the missing screen-list rows, the six elements, Your exercises (hidden), the rhythm report, Canta, and the full check. Robert's prompt is copied word for word into `web/docs/screens.md` under "Build 19 (16 Dec)".

## 1. Did the whole prompt arrive?
Yes. I saw "END OF BUILD 19 PROMPT" at the end.

## 2. Screens checked
**1,124 of 1,124 screens checked.** 1,124 is the number of rows in `web/docs/screen-list.md`. Each row was opened on the final build at 390 by 844, photographed into `web/docs/screens/all/`, and run through the screen tests: the button count, nothing under Ask Canta, the main button on the first screen, too wide, contrast, and where the gradient is allowed. The three groups were signed out (900 rows), signed in with the locks shown (201), and signed in with the locks off (23), as everyone sees the live app today.
Result: 1,123 pass and 1 fails.
- **The one that fails is `split-stopped-in`:** after a split is stopped, Learn a song shows two main buttons, "Split this song" and "Start". It's waiting on Robert (section 4).
- **Every row was opened.** The coach-side preview rows show the preview's own sample singers, not real data, as the preview does today.

## 3. NOT CHECKED BY ME
- **No screen-list row was left unopened.** The one failing row, `split-stopped-in`, is under section 4.
- **Learn a song's note map on the live site.** The test singer has no song on the live site, so I couldn't open the player there. The size check (`mapsame`) measured it on the built app with a song loaded, at 390 by 844 and 360 by 740: the same top, height and width as an exercise's map. Who: Robert's phone, by opening a song and an exercise one after the other.
- **Scored results with a real voice on a real phone.** The pictures and the live walk use no mic or a plain tone, so results show "Done, not scored". The real-voice suites (section 8) score real recordings. Who: Robert's phone, by singing one exercise.
- **A planted break on the server for "Your exercises are the owner's only".** The server check passes on the live table (section 5). Planting a break would mean changing the database, which waits on the dry run below. Who: me, once the database tool's question is answered.
- **The accuracy lab suite** needs a pitch-reading model this machine doesn't have. Not run, the same as in Builds 17 and 18. Who: me, if the model is set up.
- **Roles** needs the test outsider made an admin. Not run, the same as since Build 16. Who: Robert says yes to giving the test outsider admin powers.
- **The browser suite's "start" check** (the mic bar reaching zero) fails on Build 18's app too, so it was already broken before this build. Cause not proven. Who: me, next build.
- **Five Canta answers flagged by the live grading** (best microphone, deleting your account, best singer in the world, tea with honey, a price question that passed this time). I haven't looked into them. Who: me, next build.
- **The playlists suite fails about 1 run in 3**, on Build 18's app too. Sometimes the run isn't "All done" after coming back from a part. I made the check wait longer and tap whichever button is there. Cause not proven. Who: me, next build.
- **The fixline suite hangs when its checks run one after another** at "fix-setting-off". Run in groups, all 15 pass. Cause not proven. Who: me, next build.

## 4. Skipped, waiting on Robert
- **Robert's own exercises aren't in the database yet.** The table they go in already exists: it was applied on 17 Dec at 05:40, not by me (most likely the planning chat). It's empty. His five exercises are in a script in his Drive folder, "Your exercises seed (17 Dec).sql", kept out of this public repo. To unblock: Robert says yes, then the planning chat (or I) runs that script after a dry run.
- **The dry run for Your exercises didn't run.** The database tool showed an approval question when I tried to run it, and no one answered before it timed out. The tool said not to try again until someone replies. To unblock: answer the database tool's question the next time it appears, then I run the dry run (predictions already written: owner reads 5, others 0, and so on).
- **The count-in comes a little late before the lead note** (section 7). It's in the sound set-up, which Robert said not to touch. To unblock: Robert says "fix the count-in timing".
- **Two main buttons on one held Learn a song screen** (`split-stopped-in`: the player held while a split is stopped). It's the player's own layout. To unblock: Robert says which of the two stays the main button.
- **A correction screen for Your exercises isn't built.** The prompt says the person only corrects what the app read. There is no screen yet to make, rename, correct, reorder or delete one. It's listed as missing in `docs/actions.md`. To unblock: Robert says whether to build it now or after he's seen the five.

## 5. What I checked myself
**Part 0, the recordings:** the four songs and the 10-minute workout file came from Robert's Drive folder. They're kept on this machine only, outside the repo. Every real-voice suite passes (numbers in section 8).

**Part 1, the walk fixes:** the session suite passes 12 of 12. Four broken builds, all caught: a step without its plain line; "Saved on this phone" back under the no-mic line; a skipped step counted as done; "Your takes are saved." with no take kept. Live walk (390 by 844, live site, no mic):
- Today's session step 1 shows the plain line.
- With no mic: "Done, not scored: no microphone." on one line, then "Next: Buzzing" and Try again, and it doesn't get stuck.
- Skip clears the message.
- The X shows "1 done, 1 skipped, of 6." with no takes line, because no take was kept.
- Carry on returns to the same step, and Home's card shows the same count.
- Practice a part's locked row is back in the screen list (`part-locked-in`).

**Part 2, one note map:** `mapsame` passes 10 of 10 at 390 by 844 and 360 by 740. Every map sits at top 160, 561 tall and 366 wide: exercise, routine, session, Free sing, Learn a song, a part, a line, and Your exercises. Learn a song's Start sits in the Pause row. Three broken builds were caught: one map 20 points shorter, the song player's map starting lower, and the song player's Start back as a big round button. On the live site the maps on the session, the daily warm-up, Mum and Free sing measure the same.

**Part 3, the missing rows:**
- 63 rows added (1,061 to 1,124): every Undo bar; the confirms and menus; every "Not sent" with Try again; the free, Plan A and Plan C previews; locks off; and 3 for Your exercises.
- The coverage check passes. A planted screen with no row was caught.
- How the button count tells choices from main buttons: a full-width filled row counts as a choice, not a main button, only when it sits in a marked list next to at least one row like it (same kind, same first style, same width). A gradient always counts as a main button. The planted break, an exercise result's Next and Try again made to look like two stacked rows, was caught.

**Part 4, the six elements:**
- `docs/elements.md` holds the words and the data shape.
- `src/data/arrangements.json` maps 50 exercises into 127 arrangements. 15 don't fit, each with its reason in elements.md: timed how-tos, free slides, hisses, breath counts, Find your range, and the ones whose notes are random or yours to choose.
- The rebuild check passes: every mapped exercise rebuilds note for note, with the same notes, times, lengths, syllables, lead note and climb. Two broken builds were caught.
- Your exercises are never locked (a unit check).

**Part 5, Your exercises:**
- **The page.** Train gets a third list, Your exercises. Each one opens a normal exercise page and runs in the app's own player: our piano, a lead note per round, bubbles and scoring. The credit reads "From a video Robert added", with a link only if one is kept, and https links only.
- **The page's checks.** `mine` passes 13 of 13. They cover: the list shows only for an account with its own; signed out it isn't even asked for; a missing table shows nothing broken; leaving partway stops the sound; the phone sleeping stops it too; a reload comes back; no signal shows "Can't reach your exercises. Try again soon." with Try again; tapping twice starts once; signing out and in as someone else never shows the last person's list. Five broken builds, all caught.
- **On the server**, with the live table and the three test accounts (new check `my-exercises-owner-only`):
  - The singer adds its own exercise (201) and reads it (1).
  - Its coach and an outsider read 0. The outsider changes 0 and deletes 0, and adding one for the singer is refused (403).
  - Signed out, reading and adding are both refused (401).
  - The singer deletes its own (204), and nothing is left.
- **Read back from the server:** row security is on, there are four owner-only rules, and nothing is granted to signed-out people. The table is empty.
- **Finding:** signed-in people also hold the database's default "empty the table" right on it, which the app's server door doesn't offer. It's listed for the planning chat, not changed.

**Part 6, the rhythm report:** `docs/rhythm.md`. In all 50 exercises, what the app asks the piano to play matches our data exactly: no note late, clipped or overlapping. So there was no bug to fix. The only difference is the count-in (section 7).

**Part 7, Canta and the invite check:**
- Canta was redeployed (version 31) with Builds 18 and 19 in what it knows. Asked live, its answers were right:
  - **No mic:** the notes still play and it counts as done, not scored.
  - **The session's X:** stops at once, then Carry on.
  - **Signed out:** sign in to ask.
- It no longer promises takes are saved unless one was.
- A new check fails if any `{word}` blank is left unfilled in what Canta knows. It failed on the old version.
- The voice-care grading passes 4 of 4 after the nodules fix.
- **invite-yes-works failed again in the all-suites run, so I found and proved the cause.** The coach-link suite leaves the outsider's answered invites behind. The security check then took the first invite in no set order, sometimes an old answered one, and the server rightly said "already been answered". Shown: right after the coach-link suite, the check saw "accepted, accepted, pending" and failed. Fix: the check answers the pending invite, as the app does. After that it passed 4 of 4 right after the coach-link suite, and 8 of 8 in all. The app itself was never wrong: in the live walk, a coach who had been stopped invited again and the yes went through.

**Part 8, every suite** (final build, signed in where a suite needs it): 53 suites. 44 passed in full in the all-suites run. The other 9:
  - **train:** 96 of 96 on a rerun with no time limit. In the all-suites run it stopped at my 15-minute limit, with range-check failing. That check then passed 3 of 3 on its own. The likely cause is that I was running other checks at the same time, but that's not proven.
  - **security:** 12 of 12, including the fixed invite check and the new Your exercises check.
  - **loudness:** 16 of 16 when rerun with the recordings set.
  - **fixline:** 15 of 15 when run in groups. Run in one go it hangs (section 3).
  - **browser:** 14 of 15. The contrast check is fixed. "start" was already failing before this build.
  - **playlists:** fails about 1 run in 3, the same on Build 18's app.
  - **ai-live:** run on its own: the voice-care answers pass 4 of 4, and 5 other answers are flagged.
  - **accuracy and roles** can't run here (section 3).
- `vitest` 814 of 814; type check clean; the reach check passes 82 of 82.
- `docs/actions.md`, `docs/lines.md`, the reach list, what Canta knows, and the screen list are all updated.

**Live walk, at 390 by 844 on the live site:**
- Signed out and signed in as the test singer: every screen OK, nothing too wide or blank, no page errors (detail in Part 1 above).
- **Pause and Stop working together, for real, on the test coach.** Profile > Your coaches > Test Coach > Pause:
  - The confirm reads "Everything stays. Nothing new comes until you resume."
  - After "Paused.", the server shows the pair paused, and the coach's new assignment is refused (403). The write box is gone, and the button reads Resume.
  - Resume clears the pause on the server.
- **Stop working together:**
  - The confirm reads, word for word: "They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime."
  - After "Stopped.", the coach's card is gone and the server has no link.
- **Reconnect:** the coach invited again, "Test Coach wants to coach you." showed with Yes and No, and Yes linked them again. The test pair ended as it began: linked, not paused.
- **What a stopped coach loses**, proven by `coachlink` on the live database: after Stop, the coach reads none of the singer's messages, assignments, takes or progress, and the singer keeps all of it.

## 6. The arrangements read from the video
Read from "Vocal workout test file (10 min, Robert's copy).m4a":
- The voice was split from the music by our separator, and the pitch read every 12 thousandths of a second.
- Each exercise's rounds were laid on top of each other.
- The words came from a free speech-to-text model run on this machine.

Kept only in Robert's Drive ("Your exercises, read from the video (17 Dec).json"). Her recording is never stored, played or shipped. How sure I am of each part is in brackets.

**Lip trill run** (warmup, 0:19 to 1:40 in the video)
- Notes: 1 2 3 4 5 6 5 6 5 6 5 4 3 2 1 2 3 4 5 4 3 2 1 (sure: high)
- Sound: brrr, note (sure: medium)
- Key: starts on B3 (sure: high)
- Climb: up 6 half steps, then back down (sure: high) - up a half step a round 6 times (B3 to F4), then back down to B3; 13 rounds, 19.1 to 98.1 s
- Rhythm: beats 0.5 0.5 0.5 0.5 1.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 1; lead 1, gap 2 (sure: medium)
- Tempo: 158 a minute (sure: high)

**Me may ma mo mu** (exercise, 1:45 to 3:10 in the video)
- Notes: 5 5 5 6 5 3 6 5 3 4 4 3 4 5 4 4 5 4 3 2 1 (sure: low)
- Sound: me me me may ma mo me may ma mo me may ma mo mu me may ma mo mo mu, note (sure: medium)
- Key: starts on C#4 (sure: medium)
- Climb: up 5 half steps, then back down (sure: high) - up a half step a round 5 times, then back down; 11 rounds, 105.3 to 189.1 s
- Rhythm: beats 0.5 0.5 1 0.5 0.5 0.5 0.5 1 0.5 0.5 0.5 0.5 0.5 0.5 1 0.5 0.5 0.5 0.5 0.5 2; lead 1, gap 1.5 (sure: medium)
- Tempo: 126 a minute (sure: high)

**Everybody get on up and dance** (exercise, 3:19 to 5:45 in the video)
- Notes: 5 4 4 3 2 b3 b3 b3 4 4 4 b5 3 b3 3 b5 3 4 3 (sure: low)
- Sound: Ev ery bo dy get on up and dance Hey ev ery bo dy get on up and dance, note (sure: high)
- Key: starts on G3 (sure: low)
- Climb: up 12 half steps, then back down (sure: high) - up a half step a round 12 times, then down 6 and she stops; 19 rounds, 199.3 to 338.7 s
- Rhythm: beats 0.5 0.5 0.5 0.5 1.5 0.5 0.5 0.5 2 2 0.5 0.5 0.5 0.5 1.5 0.5 0.5 0.5 1; lead 1, gap 1 (sure: medium)
- Tempo: 131 a minute (sure: medium)

**Me me ma-ma mo run** (exercise, 5:47 to 8:15 in the video)
- Notes: 1 1 1 1 1 1 1 1 1 5 4 b3 4 b3 1 2 b3 4 5 4 b3 1 4 (sure: medium)
- Sound: me me ma ma mo me me ma ma me me ma ma mo me me ma ma me me ma ma mo, note (sure: high)
- Key: starts on G3 (sure: medium)
- Climb: up 11 half steps, then back down (sure: high) - up a half step a round 11 times, then back down; 22 rounds, 348.5 to 493.0 s
- Rhythm: beats 0.5 0.5 0.5 0.5 1 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 1 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 2; lead 1, gap 1 (sure: medium)
- Tempo: 146 a minute (sure: high)

**Warm-down leaps** (warmup, 8:30 to 10:00 in the video)
- Notes: 1 4 1 5 1 6 1 b7 1 8 1 9 (sure: low)
- Sound: ee ee ee ee ah ah oh oh oo oo oo oo, note (sure: medium)
- Key: starts on A#3 (sure: medium)
- Climb: none (sure: low) - no steady climb found; sung once
- Rhythm: beats 1 1 1 1 1 1 1 1 1 1 1 1; lead 1, gap 2 (sure: medium)
- Tempo: 110 a minute (sure: medium)


Checked against Robert's notes:
- **The lip trill:** his 1 2 3 4 5 5 6 … pattern matches, except the first 5 is one note held a beat and a half. It starts on B3, not C, and climbs a half step a round, 6 times, then back down.
- **"Me may ma mo mu":** it's there, and the last "mu" is held about 2 beats.
- **The exercise sung on words:** what's heard is "Everybody get on up and dance", not "everybody likes to party".

## 7. The rhythm table
The full table, all 50 of ours with every number, is in `web/docs/rhythm.md`. In short:
- **What the app asks the piano for:** every note at exactly our data's time, note and length (0.0 thousandths off in all 50).
- **What's heard:** each note starts within 0 to 39 thousandths of a second of when it was asked, and evenly within each exercise.
- **The lead note:** heard within 25 thousandths of its data, and round 2 within 30.
- **The count-in:** the beeps wander by up to 9 thousandths. The lead note then comes 40 to 55 thousandths of a second late after the last beep, in every exercise. This is a finding, not fixed (section 4).

Ours beside hers:

| | Ours | Hers |
|---|---|---|
| Lip trills / her lip trill run | 100 a minute; round 6.6 s; lead 1 beat; 1 beat quiet; every note 1 beat | 158 a minute; round 6.07 s; no lead sung; 3 beats quiet; eighths, one note held 1.5 beats |
| Mum / her "me may ma mo mu" | 96 a minute; round 6.9 s; lead 1 beat; 1 beat quiet; every note 1 beat | 126 a minute; round 7.62 s; about half a beat quiet; mostly eighths; the last "mu" about 2 beats |
| Five-note run / her "me me ma-ma mo run" | 100 a minute; round 6.6 s; lead 1 beat; 1 beat quiet; every note 1 beat | 146 a minute; round 6.57 s; eighths; the last "mo" about 2 beats |
| Five vowels / her warm-down leaps | 80 a minute; every note 1 beat | about 110 a minute; every note 1 beat; sung once |

## 8. The real-voice test numbers
- **singer:** 11 of 11
- **learnsong:** 20 of 20
  - All of Me: 402 notes to hit; 116 came round while singing, 89 hit, held 68% on average; live hit rate 77%.
  - Ride: 499 notes; 182 came round, 112 hit, held 55%; live hit rate 62%.
- **score:** 11 of 11. Each recording singing its own line hits 100% (All of Me 402 of 402, held 99%; Ride 499 of 499, held 98%).
- **placement:** 14 of 14. The line and bubbles land a median of 15 thousandths of a second after the data; the middle half fall between -5 and 55.
- **reading:** 22 of 22.
- **train:** 96 of 96, including:
  - a real voice singing the ladder: 27 of 27
  - three half steps off: 0 of 27
  - any octave: 27 of 27
  - held notes: 5 of 5
  - the range check: F3 to G♯4 from 53 and 68
- **loudness:** 16 of 16. For example, the song at the speaker is -7.6 LUFS against its own files' -11.3 LUFS, with the true peak at -2.6 dBFS.

## 9. The counts
- 14 commits in this build; 416 files changed (most of them screen pictures).
- 1,124 screen-list rows (63 new); 1,124 pictures.
- 127 arrangements across 50 exercises; 15 exercises that don't fit.
- 5 exercises read from the video.
- 14 new broken builds, all caught by their checks, plus 2 for the rebuild check and 3 planted gaps in the screen list.
- New checks: `mapsame` 10, `mine` 13, `my-exercises-owner-only` 1, the Canta blank check, and the arrangement rebuild check.
- Unit checks: 814 of 814.

## 10. My choices
- I wrote the six elements as a data shape in `src/core/arrangement.ts` and checked the rebuild against the app's own exercises, not a copy.
- Your exercises show only for an account that has its own rows. The server decides this, because every other account reads none.
- Robert's five exercises and what was read from the video stay in his Drive, not in this public repo.
- The video coach's name appears nowhere. The credit reads "From a video Robert added".
- I built 23 rounds for "me me ma-ma mo run" where the video has 22, because our climb goes up and back evenly.
- For the warm-down leaps, I kept the read as sung once, with no climb, because no steady climb was heard.
- When the page can't reach the server, it says "Can't reach your exercises. Try again soon." When the table is missing, it shows the plain "not here" line instead, so a missing table never looks like a broken page.
- I fixed the invite check (answer the pending invite) and not the app, because the app was right.
- The count-in timing is reported, not fixed, because it's in the sound set-up.
- I rewrote two of the How it works lines to 8 words or fewer, to pass the copy check.
