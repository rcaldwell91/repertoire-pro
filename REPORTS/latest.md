# Report, 14 Dec 2026, commit efcd8c0

Big build 15: the screen design. Robert's decisions from the mockups (11 to 13 Dec) are written word for word in `web/docs/screens.md`, and this build follows them.

## Short version

- **All ten parts are live.** Each went to main and live before the next: Parts 1, 2 and 3, then 9 (the level card needs XP), then 4, 5, 6, 7, 8 and 10. The live site's 30 app files match what was pushed. Billing and the locks are still off everywhere.
- **The new app:** four tabs (Home, Train, Learn, Sing); your picture in the top corner opens the profile; the AI is Canta; Coach me is Today's session; level checks are Level-up tests, opened by a full XP bar.
- **Live walk at phone size:** done twice, once as a brand-new person (26 screens) and once as the test account previewing Plan B (38 screens). Nothing was broken, blank or too wide, and no line failed the line rule. Canta answered "What is Today's session?" correctly, live.
- **One thing is waiting on Robert:** a test clean-up for practice dates. The database tool asked for his yes before its dry run and got no answer, so I skipped it and finished the rest. One streak check can't pass until it's in.
- **Not run this build:** the scoring-accuracy lab. Its real voice recordings were lost when this machine restarted. No scoring code changed in Build 15.

## Skipped, waiting on Robert

1. **Test clean-up for practice dates** (new, small). Since Build 13 the app counts a day as practiced from the dates kept on the account. The test clean-up can't empty those yet, so one streak check (`streak-lesson-day`) can't start from an empty day. The script is written and marked not applied: it lets only the three test accounts remove their own dates from yesterday and today.
   - Fewest steps: say "apply the practice-date clean-up" in this chat while you're around, and tap Allow when the database asks. I'll run the dry run (predicted: 2 dates removed for rp-test, 0 for rp-test2, everyone else refused), apply it, read it back, and rerun the streak checks.
2. **Stripe** (anything that takes money), unchanged: make a Stripe account and stay in its test area. Put its secret key in Supabase (Edge Functions, Secrets, name `STRIPE_SECRET_KEY`), then tell me "Stripe is in".
3. **Sign-up emails and changing an email**, unchanged: a domain for Repertoire, a Resend account, and the key in Supabase. The exact steps are in Build 13's report in `REPORTS/log.md`.

## Missing, needs design

Worst first. Nothing is shown for any of these; none were invented.

1. **Prepare for a performance.** Not built, so Change today's session doesn't offer it.
2. **Ticking off a coach's assignment.** The old app can; the new screens have no place for it.
3. **A coach's note on a take the singer sent.** The database has no place for it.
4. **Where a new coach message shows** outside Your coaches. Home shows nothing.
5. **Joining a coach by pairing code** in the new app. Add a coach works by the coach's email, or by answering their invite.
6. **Leaving a coach.** No way to end the link from the new screens.
7. **Playlists on the account.** They're kept on the phone that made them, like songs; keeping them on the account is your call.
8. **Your picture.** Initials only; a real picture needs design and somewhere to keep it.
9. **Changing or deleting a sent message** to a coach (the database refuses).
10. **Reordering inside a playlist.**
11. **Undoing a lesson's "Done".**
12. **Searching songs.** Lists are 2 to 25 songs by plan.
13. **Hiding or archiving takes.**
14. **Clearing a chosen Before.**
15. **Past programs, deleting a plan Canta built, and changing "by itself / asks first"** after a program starts.
16. **Past check-ins and past weekly wrap-ups.**
17. **Withdrawing a help request**, and staff closing one.
18. **Team can't let a stopped account back in.**
19. **The song menu's buttons wrap unevenly** at phone size (a look-stage call).

## Not checked

- **Nothing on a real phone.** All checks and both walks ran in a real Chrome at phone size (390 by 844).
- **The scoring-accuracy lab** wasn't rerun. Its recordings (real separated voices and the pitch model) were lost when this machine was replaced mid-build. Scoring code wasn't touched: no sound or scoring file changed in Build 15. It passed 22 of 22 at Build 14.
- **A real long press on a touch screen.** The checks use the visible More button and a held mouse button.
- **Team as the owner.** The test account isn't the owner, so on the walk the Team row correctly didn't show. The reach check proves the row and its screen only for owner and admins in the browser checks, not live.
- **Two rows in the actions table aren't proved by any check:** your level and Level-up tests on another phone, and set-up answers on another phone. Both come from the account by the app's own code.
- **Roles (a limited admin's powers):** not run. It needs a test account made a limited admin, and nothing about roles changed.
- **The live AI checks in full:** not run, to keep cost down. I asked live Canta one question after updating what it knows.
- **The streak check `streak-lesson-day`:** fails honestly until the practice-date clean-up is applied (above). The other six streak checks pass.
- **Free sing's timing check (`free-fx-readout`)** is noisy. It failed twice in a row on Build 14's code too, and passed twice in a row on this build, so it's not this build. Sound and mic weren't touched.
- **Songs on the walk** were put on the test browser directly, not split, to save splitter cost.
- **Real coach data:** only the test coach was used.
- **The dark look on the live walk:** the test browser showed the light look, because the app follows the phone's setting.
- **The take-rename dry run's exact output** wasn't saved. The record says it matched the predictions; the live rule was read back today (below).
- **The full browser run wasn't repeated** after Parts 5 to 8 were split into separate live steps. Each part's own checks ran on its own saved state instead (below).
- **Stripe and sign-up emails**, as before.

## Not tried on a real phone

Everything in this build. I can't use a phone, and you asked me not to ask you to try. The checks and both live walks ran in a real Chrome at phone size.

## What works

What I checked myself, with proof, part by part.

**Part 1, two fixes from Build 14** (live at commit f74189f)

1. **A renamed take keeps its name on every phone.** New database rule: a signed-in singer may change only the title, and only of their own takes. It was dry-run first in a rolled-back transaction, then applied.
   - Read back live today: the take-rename row rule exists; signed-in users may change the title column only; nothing else on a take can be changed.
   - Proof, `take-rename-everywhere` (passes): a take put on the test account and renamed shows the new name on a second browser signed in as the same account. Another account's try changed 0 rows. Renamed with no signal, it reached the account once, when back online. Emptied, the first name came back. The take was removed afterwards.
2. **No "Draft" tags on programs and exercises.** Proof: `harmony-draft` (no Draft tag, no word Draft on the page) and `lesson-reads` pass.

**Part 2, names and words** (live at commit 6a3b6f7)

- The AI is Canta. The bubble says "Ask Canta" on all four tabs and fits on each (`canta-bubble`). What it builds says "Built by Canta".
- Coach me is Today's session, and level checks are Level-up tests, everywhere (wording checks 6 of 6).
- The 16 level names show as "Level N · Name", with the plain line on a tap. `expert-name` checks all 16 names in the names file and on the served page.
- The eight exercise renames are in; tongue-out exercises still say so.
- What Canta knows was updated with all of this (see Part 10).

**Part 3, navigation** (live at commit e65aaa1)

- Proof, `tabs`: 4 of 4 tabs reached by tap, each named under its icon, only the active one marked. There's no Coach, Library or Profile tab. Your picture is in the top right of every tab screen (48 px) and opens the profile. At 360 wide all four names fit.
- `coach-tab-gone`: no Coach tab, "Coaches are coming" gone, and the old Coach address lands on Your coaches.
- `home-moved`: every old address lands in its new place (for example Train's Coach me goes to Today's session, Month by month to Your progress, and Singer levels to How XP works).

**Part 9, XP and the Level-up test** (live at commit f051272)

- All numbers are in one settings file. `xp-tuned` proves it: changing the file changed what a warm-up earns, what How XP works says, and what the profile shows.
- Proof (xp checks, 15 of 15):
  - `xp-warmup` 10 XP, once a day.
  - `xp-lesson` 30, plus 10 for a passed quick check.
  - `xp-session` 50 for finishing Today's session, 0 if stopped early.
  - `xp-how` lists every amount, the multipliers and each level's need.
- **The Level-up test:**
  - `xp-not-yet`: no test before the bar is full.
  - `xp-full`: a full bar turns the card on Home, Train and Learn into "Take your Level-up test". Two quick taps open one test.
  - `xp-pass`: passing goes up one level with the bar back to 0.
  - `xp-miss`: missing keeps the bar full, says try again tomorrow, loses no XP, and offers a fresh test the next day.
  - `xp-leave`: a test left partway picks up with the take already sung kept.
- **XP on the account:** dry-run first (17 of 17 as predicted, rolled back), then applied. `xp-account`: one row per item per day, another account reads 0, signed out refused, and it comes down on a phone without it. `xp-sent-later`: XP earned with no signal is sent once when back online.
- **Free plan:** `xp-free-locked`, previewing free with locks on: the bar shows with "Leveling comes with a plan", and no XP is earned. With locks off, everyone levels.
- **Existing accounts:** `xp-start-zero`: same level, 0 XP.

**Part 4, Home** (live at commit 041c577)

- `home-first`: a brand-new person sees one card only: "Find your range", "2 minutes. Then you start singing.", Start.
- `start-flow`: after the range comes goals, then experience (the placement test offered: "Test into Level 5"), then how often with reminder times, then the tour, then the normal Home.
- `tour`: six steps (the four tabs, your picture, Canta). Each step is ringed and readable; a double tap moves one step; it can be skipped; Help's "Replay the tour" starts it again.
- `home-program`: in a program, Today's session shows "Day 1 of 30". "Let Canta pick" gives a session built by Canta, and one tap brings the program back.
- `home-coach`: a coach's gold card ("From your coach", their initials, what's still to do, Start in gold).
- The checks for programs (20), weeks (17), Day 1 (11), Home (13), tracking (7), set-up (28), Train (95), AI (30) and fix a line (15) all passed on Part 4's state, as did 738 unit tests.

**Part 5, Train** (live at commit 7bbb2f1)

- Warm-ups | Exercises switch, warm-ups first; warm-ups in Body, Lips and tongue, Hum and slide; the six skill groups; "Quiet only"; harder rows labelled "Level N".
- Proof on its own saved state: Train 5 of 5 (tab, groups, Quiet only, titles, no page errors), levels 4 of 4, wording 6 of 6, browser 15 of 15, 738 unit tests. Live look: nothing broken, blank or too wide.

**Part 6, Learn** (live at commit 3030e36)

- The level card, then six topic cards, each with "x of y done". A topic's lessons have Done, Start, or "Level N". Voice care is always open.
- Proof: Learn 26 of 26, levels 5 of 5, browser 15 of 15, 738 unit tests. Live look clean.

**Part 7, Sing and Library** (live at commit d4eb46f)

- Sing has four buttons and Recent. Library has Songs | Takes | Playlists, a +, and long-press (or More) menus.
  - Songs: Rename, Move, Add to playlist, Practice a part, Remove with Undo.
  - Takes: Rename, Add to playlist, Send to coach (only with a coach; Free sing and exercise takes can now be sent), Remove.
  - Playlists: make, rename, delete, and add songs and takes.
- Proof: Sing and Library 31 of 31, Your takes 18 of 18, song list 20 of 20, billing's locked-stays-visible 2 of 2, Free sing's door 2 of 2, browser 15 of 15, 744 unit tests. Live look clean.

**Part 8, the profile** (live at commit af0f399)

- Picture, name, plan and username. The level card with "Level N · Name", the bar, "0 / 500 XP" and How XP works. Then the streak, and your range with its closest voice type (for example "F3 to C♯5 · Alto").
- Then the rows: Your coaches, Library, Your progress, Programs, Plan and billing, Settings and Help. Team shows only for the owner and admins.
- `help-voice`: the voice-type Help line is in Good to know, and Help offers Replay the tour.
- Proof: profile 17 of 17, account 16 of 16, Your takes 18 of 18, XP 15 of 15, browser 15 of 15, wording 6 of 6, 748 unit tests. Live look clean (profile, Your coaches, Library, Your progress, Programs, Settings, Help, How XP works).

**Part 10, walk it and check it** (live at commits 706e281, bfa40dc, efcd8c0)

- **Every action is still reachable.** A new check walks all 102 actions in `web/docs/actions.md` from the new screens (`reach`, 61 of 61):
  - 58 are walked by taps.
  - 25 the app does by itself.
  - 17 show only in a state their own named check makes.
  - The check fails if the table and the walk disagree in either direction.
- **Broken builds:** all caught.
  - 27 of 27 for Parts 5 to 7, and 26 of 26 for Part 8.
  - All 14 in the last batch, including the 5 that first slipped through. I made three checks stronger, and fixed two broken builds that weren't really broken.
- **The four reruns alone** (Robert's step 2):
  - Train's `ex-take-online`: 2 of 2 alone. Its earlier failure came from two runs sharing the test account.
  - Song lines: 29 of 29 alone. Same cause.
  - The streak: a real fault in the check, fixed. It didn't read the practice dates the app has counted since Build 13. Now 6 of 7; the seventh waits on the clean-up above.
  - Free sing: 21 of 22 alone. The failure is the timing check that also fails on Build 14 (see Not checked).
- **Canta's knowledge:** updated with its name, Today's session, Level-up tests, the four tabs and where everything moved, and redeployed. Asked live "What is Today's session?", it answered:
  > "Today's session is a guided session from the "Today's session" button on Home. First you pick how much time you have (10, 20 or 30 minutes) and how your voice feels. Then the app gives you one step at a time, warm-up first. After a sore or tired day it is gentler. Stop is always one tap, and every take you've sung stays saved."
- **The live walk at 390 by 844:**
  - As a new person (26 screens): welcome, sign-up with no phone number (no account made), Home's one card, Find your range with a recorded voice, the start's three questions, the tour, the normal Home, Today's session, Sing, Library and the profile. Signed out, + in Library says to sign in.
  - As the test account previewing Plan B (38 screens): every tab, both sides of Train and a group, an exercise started and closed, a lesson, Voice care, and Sing with Recent. Library: rename, Move up, Add to playlist, and Remove then Undo on a test song. Also the profile (Plan B, @rp_test, "F3 to G♯4 · Tenor"), How XP works, Your progress, Your coaches (the gold test-coach card), Settings and Help.
  - Result: nothing broken, blank or too wide, and no line failing the line rule. Nothing needed fixing.
- **Clean-up:** 19 leftover test results and their XP removed through the app's own test clean-up. Read back: 0 results, 0 XP, 0 takes on rp-test. Two practice dates remain on rp-test (13 and 14 Dec); they wait on the new clean-up.
- **Loudness:** 16 of 16 on the live commit (what you hear and what is sent, unchanged by this build).
- **Unit tests:** 751 of 751. Style check: no errors (one old warning, unchanged).
- **Live files:** 30 of 30 match commit efcd8c0.

## What moved and where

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

Every old address opens the new place (`home-moved`).

## What was measured

- **`web/docs/lines.md`:** stays 2,092 · goes 90 · moves 30 · not shown 39 · design 4 · 2,255 in all. Build 15 added 126 new lines, reworded 34 by your names, took 15 off and stopped showing 18.
- **`web/docs/actions.md`:** 24 things, 142 rows.
  - 47 there; 29 built in Build 15; 19 built in Build 13; 7 built in Build 14.
  - 20 still missing (listed above under Missing, needs design); 10 not wanted; 10 rows say who else can see.
- **The reach check:** 102 actions (58 walked by taps, 25 by the app itself, 17 by their own check, 2 not proved).
- **Broken builds on record:** 579 → 721 (142 new in Build 15). Checklist lines: 445 → 481.
- **Unit tests:** 719 → 751.

## My choices

- I did Part 9 (XP) before Parts 4 to 8, because the level card on every tab needs XP.
- The AI's tag is "Canta, the app's AI"; Canta says "coach" only for a real person.
- Lists show "Level N"; full pages show "Level N · Name"; the placement button says "Test into Level N".
- XP for an item is the better go that day; an item's level is where it sits on the ladder at its easiest setting.
- XP counts for doing an item even when a take wasn't scored; the bonus needs 80%.
- Find your range earns no XP.
- Session XP needs the end reached (not Stop) with at least one take.
- The bar counts XP since the level began, capped at what the level needs; extra isn't carried over.
- After a missed test, no "Try again" until the next day.
- Locked items no longer offer a test button; the test opens only from a full bar.
- XP on the account is capped at 500 per item per day.
- XP is kept if paid data is deleted. **You haven't decided this; say if it should go with the paid data.**
- Your picture is initials for now.
- The old Coach address opens Your coaches.
- The rulebook now says four tabs.
- In a program, Start runs the program's day as planned. The time and voice questions are only for a session Canta builds.
- "Let Canta pick" is for today only; the program comes back tomorrow, or with one tap.
- The ready-made sessions live under Change today's session.
- The start is three screens with Next, and an unanswered question is skipped; answers are kept per phone.
- Signed out, the experience answer is kept on the phone and asked once more after making an account.
- Someone already set up or already practicing isn't sent through the start.
- The tour's six lines and the "Pick up where you left off" rows are draft words.
- A coach's gold card shows only what's still to do, and Start opens the first app exercise.
- Gold and Canta purple are placeholders kept in one place.
- Home shows only its title for the moment a signed-in account's range is on its way.
- The weekly challenge card left Home; it's still in the weekly wrap-up.
- Start on a Train or Learn row opens the item's own screen, where Start begins.
- With locks off, harder rows show "Level N" as a plain label and still have Start.
- Train rows keep their difficulty line with Quiet; "Quiet only" also hides groups with nothing quiet.
- Train remembers which side of the switch you were on, for the visit.
- Lessons in a topic show what you can do first, harder below; topic cards drop their second line.
- Train's own plan card is gone.
- Library's Takes keeps its four folders.
- A visible More button opens the same menu as a long press, and a Done button closes each menu.
- "Move" is Move up / Move down.
- Play on a song row plays the original file.
- Playlists are kept on the phone and play down the list.
- Recent is the three most recently added songs.
- "Send to a coach" and the "Practice a part" button keep their existing words.
- Signed out, Library's + opens Learn a song, which says to sign in.
- Song changes now run one at a time.
- The closest voice type uses the app's existing rule.
- The plan shows on the profile only while plans apply (previewing). Plan and billing shows only for the owner and test accounts.
- Settings is a new page holding the old profile list.
- The page title "Profile" is kept for screen readers.
- Month by month is now titled "Your progress".
- Messages use the coach messages the old app already uses.
- "Notes from your coach" are the notes a coach wrote with an assignment.
- "Add a coach" asks for the coach's email and answers a coach's invite.
- "Takes you've sent" rows open that kind of take in Library.
- The voice-type Help line is four short lines.
- Back on Account, Your set-up and Look says "Back".
- Test XP is cleared along with test results.
- "Reachable" means in view, at least 44 big, not switched off and not covered.
- Words no screen shows any more are left in the words file, marked not shown.
- I split Parts 5 to 7 into three live steps from one saved step, so each went live on its own.
- The streak check now reads the practice dates, and a new test clean-up for them is written (not applied).
- Canta's map of the app leaves out Plan and billing and Team.
- Free sing's timing check is judged noise, after comparing it with Build 14's code.

Also worth saying plainly:
- This machine was replaced once mid-build and restarted twice later. Unsaved XP work was rebuilt, the test recordings were fetched again from your Drive (read only), and one test split was used (about $0.03).
- I overwrote one test file by mistake and restored it unchanged from git.
- A stopped test run left 3 test messages; they were removed through the test clean-up.
- The broken builds for Part 7 were first pointed at the wrong checks; fixed and run before reporting.

## Your taps

1. **When you're around:** "apply the practice-date clean-up", then tap Allow when the database asks. Nothing else is waiting on you.
2. **Decide:** should XP be kept or deleted when someone stops paying?
3. When you want money in: "Stripe is in" (steps above). When you want sign-up emails: the Resend steps in Build 13's report.
