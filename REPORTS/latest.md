# Report, 16 Dec 2026, commit 9ec2add

Build 18, Part 0 (progress report; the whole build's report replaces this one when Parts 1 to 3 are done). Robert's decisions are copied word for word into `web/docs/screens.md` under "Build 18 (15 Dec)". The prompt that reached me stops partway through Part 3, item 4 ("a second gr"); the rest never arrived.

## Short version
- Both database changes are live, and I read them back myself: every column, table, rule and function matches the scripts word for word.
- Pause, Stop working together, and editing or deleting your own message are real now. The "Preview" labels are gone.
- Proven on the live database with the test accounts: while a singer has a coach paused, that coach's new assignment is refused because of the pause, and the same one goes through once the singer resumes.
- Canta knows Pause and Stop are real (checked by asking it live).
- Also fixed: my Build 17 report left out three sections every report must have ("What works", "Not tried on a real phone", "Your taps"), so one automatic check failed. This report has them; Build 17's stays as written in the log.

## Skipped, waiting on Robert
- Nothing.

## Not checked
- The live walk at phone size of Part 0 is done with the whole build's walk, after Parts 1 to 3.
- Three streak checks stop at the missing recorded voice file (lost in Build 15), as in Build 17.

## Not tried on a real phone
- Pause, Resume, Stop working together, and editing or deleting a message have not been tried on a real phone. Who: Robert's phone, signed in, on a coach's page.

## What works
- Pause: the coach's page loses its message box, says "Paused.", and offers Resume. Resume brings the box back.
- Stop working together: Robert's words on its confirm; after it, Your coaches no longer lists that coach.
- Your own message: press and hold, Edit or Delete. An edited message shows "Edited". A deleted one is gone for both of you.
- If the server says no, the screen says "Not sent. Check your connection and try again." and nothing changes.

## What I checked myself
- Database read back (16 Dec): the paused and edited columns, the stop record table, all 7 functions (word for word, by fingerprint) and all 9 access rules match the two scripts. Both script headers now say applied on 15 Dec.
- The pause proof, in a rolled-back transaction first (predicted vs actual all matched: refused while paused with the coach still a coach who teaches the singer, 1 row once resumed, 0 left after), saved as `web/scripts/db/2026-12-16-pause-proof.dryrun.sql`.
- The live check `web/tests/coachlink.test.mjs`, 4 of 4 pass on the test accounts: pause-refuses-assignment (201 before, 403 while paused, messages both ways 403, 201 after resume), pause-only-mine (an outsider and the coach can't pause: 400), message-edit-own (the coach can't edit or delete the singer's message), stop-loses-access (after Stop the coach reads 0 messages, assignments, takes and profile; the singer keeps all 3; reconnecting gives access back). Read back after: nothing left over, the test pair linked and not paused.
- Two database broken builds, each in a rolled-back transaction: the pause rule left out (the paused assignment went through, so the check fails = caught) and Stop leaving the coach reading takes (1 take read, so the check fails = caught). Saved as `web/scripts/db/2026-12-16-coach-broken-builds.dryrun.sql`; read back after: the live rules unchanged.
- The app suite `coachside`: coach-pause, coach-stop, coach-refused (new), message-edit, message-delete and no-page-errors all pass. 12 broken builds, all 12 caught (for example "Pause and Stop say done but never reach the server", "a refused Pause says Paused anyway", "Delete never reaches the server").
- Streak: streak-lesson-day passes now (it needed the practice-date clean-up).
- Canta (version 27) asked live "If I pause my coach, can they still send me new assignments? Is pausing real yet?": "Pausing is real. When you pause a coach, nothing new comes either way: no new assignments, and no messages from you or from them..."
- Unit tests, types and lint: clean apart from the one old lint warning.

## What was measured
- The pause proof: 403 while paused, 201 before and after.
- After Stop, what the stopped coach can read: 0 of 4 kinds; the singer: 3 of 3.

## My choices
- The live checks use the third test account as a second coach for Stop, so the main test pair is never broken apart.
- After Stop the app goes to Your coaches (that coach is gone from it); after Pause it goes back to the coach's page.
- A deleted message disappears and the page says "Deleted." for a moment.
- The two "Preview" lines in the words file are marked as gone in the line list.

## Your taps
- Profile › Your coaches › a coach › Pause › Pause: the page says Paused, the message box goes. Tap Resume to undo.
- Press and hold one of your own messages › Edit, change it, Save.
