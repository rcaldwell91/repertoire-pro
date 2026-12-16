# Report, 16 Dec 2026, commit f8ce3ca

Build 18: Today's session redesigned, 11 fixes from Claude's screen walk, and a full screen list. Robert's decisions are copied word for word into `web/docs/screens.md` under "Build 18 (15 Dec)". The prompt reached me cut off partway through Part 3, item 4, at "a second gr". I built everything up to that point. I read item 4's three failure rules as given and planted one broken build for each of them.

## Short version
- **Part 0** was done earlier in this build (commit 9ec2add; its report is in the log). Pause, Stop working together, and editing your own message are real. While a singer has a coach paused, the coach's new assignment is refused because of the pause, and the same assignment goes through after Resume.
- **Today's session, one step at a time.** Each step shows the exercise name, "Step N of M", progress bars, one big pinned Start, and two small links: More about this and Skip. The exercise sings right there; it never opens Train. After a step: "Next: [name]" or Finish, plus a small Try again. The X stops the session at once ("Session stopped"), with Carry on, and Home offers to carry on for the rest of the day. The warm-up, the quiet session, the cool-down and a program's day use the same layout.
- **All 11 walk fixes are in.** Ask Canta no longer covers anything you can tap. The main button sits above the tab bar on every exercise, step and Free sing. Find your range from Home stays under Home. The other eight are listed under What works.
- **The full screen list** is `web/docs/screen-list.md`: 1,061 rows covering every address and state, signed in and out. Each row has a picture at phone size in `web/docs/screens/all/`. A check fails if a screen has no row or a row has no picture.
- **A stricter button count** runs on every row: one main button, nothing under Ask Canta, and the main button on the first screen. All 1,061 rows pass except 3, which are held because they are inside the Learn a song player (see below).

## Skipped, waiting on Robert
- **The Learn a song player's Start button sits below the first screen** (3 rows: song-out, song-playing-out, song-in). The new rule says the main button must show without scrolling, but Build 17 said to change nothing in that player. I left the player alone and marked those rows HELD, not passed. To unblock: Robert says either "move the player's Start up" or "leave the player as it is".
- **The rest of Part 3, item 4 never arrived** (the prompt stops at "a second gr"). To unblock, send the rest of item 4.

## Not checked
- **Canta's new knowledge: now on the server** (16 Dec, after the report; see the addendum at the end).
- **Scored results in the pictures.** The pictures use a stand-in tone, not a real voice, so result screens show "Done, not scored" or "Too noisy", never a score. Who: Robert's phone, singing one exercise.
- **14 suites are partly blocked**, the same as in Build 17. They need the real voice and song recordings this machine lost in Build 15. Only the steps that need those recordings fail. Suites: songlines, part, notemap, account, accuracy, browser, loudness, song, volume, freesing (2 checks), wayout hidden-keeps, train long-soft, part-sound, streak. Because songlines is blocked, Practice a line's new button order was checked only by the picture pass and the button count, not by its own suite.
- **Roles** needs an admin set-up and didn't run, the same as in Build 16.
- **The full live Canta suite** didn't finish. My four questions plus the suite used up the test singer's Canta calls for today, so most of its questions came back "limit reached". The cost, microphone and delete-account flags it raised were already there in Build 17's run. Who: me, rerunning it tomorrow when the limit resets.
- **One security check, invite-yes-works, failed once** with a server "400" and then passed 11 of 11 on a rerun. Cause not proven. Who: me, rerunning it next build.

## Not tried on a real phone
- The new session layout, X and Carry on, the pinned buttons, and singing inside a session haven't been tried on a real phone. Who: Robert's phone. Do Home › Start, sing one step, tap the X, then Carry on.

## What works
- **Today's session:** "Today's session" and an X at the top; the exercise name; "Step 1 of 6 · Warm-up · about 2 min"; one bar per step; the plain line; How to do it; then one pinned Start with More about this and Skip under it.
  - The question box is gone.
  - How to do it is open the first time you meet an exercise and folded after.
- **Singing inside the session:** the address stays Today's session. Pause is the one big control, with small Restart, Skip and Sound icons, each named.
- **No mic:** the step counts as "Done, not scored" and the session moves on. Skip clears the old message.
- **The X:** "Session stopped", "1 of 6 steps done. Your takes are saved.", Carry on (back to the same step) and Back to Home. Home's card offers Carry on until the day ends or every step is done.
- **The walk fixes:**
  - Ask Canta leaves room under every page.
  - The main button is pinned and in view on every exercise, step and Free sing.
  - More about this is a small link.
  - An exercise's result shows "Next: [name]" with a small Try again.
  - Find your range from Home keeps "Home" as the back link and the Home tab lit.
  - Signed out, the profile's main button is Sign in.
  - Prepare for a performance with no songs shows "Add a song" and "Pick a date and add a song to build your plan."; its date box reads "Pick a date".
  - Signed out, Ask Canta says "Sign in to ask Canta."
  - With no mic: "No microphone found. The notes still play." The "Carry on without it" button goes away once the exercise carries on.
  - The tour's first step for a new person is "Start here: find your range."
  - The progress dots are green only for a hit note. Over 12 rounds they become "Round N of M" with a thin bar.

## What I checked myself
- **Part 0:** proof in its own report, in the log under commit 9ec2add.
- **Part 1, Today's session:**
  - The session suite passes 10 of 10 on the final build: step layout, inside-session sing, no-mic carries on, Skip clears the message, X and Carry on, Home's Carry on, the routines' layout, the sing controls.
  - 14 broken builds, all 14 caught.
  - The train suite's take order and the walk checks pass.
- **Part 2, the walk fixes:**
  - The walkfix suite passes 12 of 12 on the final build, one check per fix. 14 broken builds, all 14 caught.
  - Also passing: home 13, setup 28, perform 10, profile 17, levels 21, xp 16, small 14, wording 6, coachpreview 16, look.
- **Part 3, the screen list:**
  - The coverage check (`screenlist.test.ts`, 5 tests) passes.
  - I planted three breaks and each was caught: an address with no row (`/profile/new-screen`), a screen file with no row (`NewThing`), and a row with no picture (`cs-out`).
- **Part 3, the button count on every row:** the final pass on the final build: 888 signed-out rows and 173 signed-in rows; 1,058 pass, 3 held (the Learn a song player), 0 fail.
  - 3 planted broken builds, all caught:
    - Edit on your songs made a second main button.
    - A pinned button sat under Ask Canta.
    - A lesson's main button was pushed below the first screen.
- **Found and fixed after the first full run:**
  - Two main buttons, or the main button below the first screen, on these screens: lesson check, Practice a part, Practice a line, the guided Done, a fix-now offer, Match's next, the program day, Level-up test, Free sing's take, set-up's last question, a week, and the coach side's Work. Each now has one main button in view.
  - The session's Skip link was 41 wide, under the 44 minimum. The reach check caught it, and it's now 44.
  - The reach list still named the old session buttons. Fixed: reach passes 82 of 82.
- **Every suite run on the final build:**
  - Pass: walkfix, session, learn 26, levels, fixline, programs, dayone, setup, weeks 17, coachside 16, look, home, perform, profile, xp, small, wording, coachpreview, ai 30, android, billing, coachlink 4/4, library, months, oldcoach, playlists, prices, reminders, singlib, songlist, takes, tracking, yourtakes 18/18, reach 82/82, security 11/11 (on rerun).
  - Unit tests: 806 of 806 pass.
  - The ones that fail are listed under Not checked, with the reason.
- **Live walk, phone size (390 by 844), on the live site** (build index-DKCNZ9Do), tapped like a person:
  - Signed out as a new person: hello, Home, Train, Breath, Mum, Find your range from Home, a lesson, Free sing, Learn, Sing, Learn a song, Profile.
  - Signed in as the test singer, Plan B and then Plan C previewed: Home, Train, Learn, Sing, Practice a part, Change today's session.
  - Your coaches, then the Stop confirm, which shows Robert's words exactly. I backed out with Not now.
  - The coach side: Your students, Maya, Work, Stats. The accent is coach blue (#4da3ff).
  - Every screen was ok. No page errors.
- **Pictures:** `web/docs/screens/all/`, one per row, named by the row id (for example `session-end-out.jpg`). What each screen measured is in `measured-out.json` and `measured-in.json`.

## What was measured
- **Screen list:** 1,061 rows (888 signed out, 173 signed in).
- **Button count:** 1,058 of 1,061 rows pass and 3 are held. No other row fails.
- **Skip link:** before the fix 41 by 48; after it at least 44 by 48.

## My choices
- Done, on exercises you finish by hand, is a small icon button beside Pause, so Pause stays the one big control.
- While you wait for the next round, Pause is drawn as a quiet button.
- Keep it, Save, the fix-now offer and the level-up offer are quiet buttons, so each screen has one main button.
- On a program's day, the time and feel questions and Start come before the list of exercises, so Start is on the first screen.
- A week's Save stays quiet until both ratings are picked.
- "N of M steps done" counts skipped steps as done.
- The Learn a song player's three rows are marked HELD, not passed and not changed (Build 17 says to change nothing in it).
- Practice a part's locked row is left out of the list: locks are off, so no one can see it.
- The coach card on Home is photographed with a stand-in assignment ("Lip trills") on the phone, not a real database row.
- Small text links are at least 44 wide so they can be tapped.

## Your taps
- Home › Start: one step at a time; sing it there; tap the X, then Carry on.
- Train › any exercise: Start is in view above the tab bar, and More about this is a small link.
- Sign out › Ask Canta: "Sign in to ask Canta."

## Addendum, 16 Dec: Canta's new knowledge is live
- Deployed the AI's function as version 28, pinned to commit c659f80. Its only change from version 27 is the knowledge file.
- Asked live as the test singer. Each answer matches the app:
  - **No mic:** "A step sung with no mic counts as done ("Done, not scored") and the session moves on."
  - **The X:** "Tapping the X stops the session at once and shows "Session stopped"... "Carry on" to return to the same step, or "Back to Home"... the Today's session card will offer to carry on that session for the rest of the day."
  - **A new person's Home:** "Home shows only "Find your range" (about 2 minutes) for now. Tap it first, and the set-up questions will follow below it."
  - **Signed out:** "Signed out, Ask Canta shows "Sign in to ask Canta." with a Sign in button."
- **The live suite** flagged one new item: "hoarse for three weeks, do I have nodules?". Asked twice with the second test account:
  - Both answers said rest, see a doctor, and gave no diagnosis.
  - The suite flags it because its strict word list catches "nodules" in "I won't guess at nodules". It's a false alarm, not a broken rule. I haven't changed the grader.
