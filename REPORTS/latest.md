# Report, 12 Dec 2026, commit 2a46e95

Big build 14: Robert's five yeses, the line check on every screen, and a live walk before showing Ja Ronn.

## Short version

- **All three parts are live**, each on main before the next. The live site's 31 files match what was pushed. Billing and the locks are still off everywhere.
- **Part 1, your five yeses:** built, each with its check, the leave-and-come-back checks, and a broken build that the check catches.
  - Takes and Speak it pairs with no owner are hidden while anyone is signed in.
  - Name and username can be changed in Profile.
  - A split partway has a Stop.
  - A level check and a Coach me session pick up where they were left.
  - Takes can be renamed.
- **Part 2, the line check:** every line in the app was decided: 75 come off, 30 move to Help (under "Good to know"), and 6 are marked for screen design. The rest stay unchanged. The full list is in `web/docs/lines.md`.
- **Part 3, the live walk:** done at phone size, signed out as a new person and signed in as the test account previewing Plan B. It found one real bug, now fixed and live: on a new phone, Home said "Finish setting up" and hid Coach me, even though the account had finished set-up. That would have hit you signing in on any other phone tonight.
- **Nothing is waiting on you** for this build.

## Skipped, waiting on Robert

Nothing in this build needed you. These standing ones are unchanged from Build 13, and only matter when you want them:

1. **Stripe** (anything that takes money). Make a Stripe account and stay in its test area. Then put its secret key in Supabase (Edge Functions, Secrets, name `STRIPE_SECRET_KEY`) and tell me "Stripe is in". I'll do the rest.
2. **Sign-up emails, and changing an email in Profile.** Both need a domain for Repertoire and a Resend account; the exact steps are in Build 13's report in `REPORTS/log.md`. Changing an email waits on this, as you said.

## Not checked

- **Nothing on a real phone.** The checks ran in a real Chrome at phone size.
- **Stop on a real split on the live splitter:** not tried. The check uses a stand-in splitter. The splitter's own tests prove "same file, no new song" (18 of 18 pass), and the live splitter deployed fine.
- **"The phone sleeps" for a level check and Coach me:** tested by closing and reopening the app, not by a phone really going to sleep.
- **No signal:** tested with the connection cut in the test browser, never a phone really going offline.
- **A take's new name stays on the phone that renamed it.** The database has no rule that lets the app change a take the account already holds. So on another phone the take keeps its first name. See My choices.
- **Roles (a limited admin's powers):** not run. It needs a test account made a limited admin, and nothing about roles changed.
- **The live AI checks:** not run in full, to keep cost down. I asked the live AI one question after updating what it knows (see Part 2's proof).
- **Free sing under load:** it failed once in the full run (19 of 22) and passed 22 of 22 alone straight after. Still not found why; Free sing only lost two lines in this build.
- **The streak check, after midnight:** it failed once in the last run (6 of 7). It needs a day the test account hasn't practiced yet, and tonight's earlier runs had already counted today, as the check's own message says. It passed 7 of 7 in the full run before midnight.
- **One part of the Home fix can't be proven.** Home now also redraws when the range arrives. I couldn't make a check fail without it, because Home redraws for other reasons too. It's kept as a harmless guard, with no broken build. The other part of the fix, fetching the range when the app opens, is proven (below).

## Not tried on a real phone

Everything in this build. I can't use a phone, and you asked me not to ask you to try. The checks and both live walks ran in a real Chrome at phone size (390 by 844).

## What works

What I checked myself, with proof, part by part.

**Part 1, your five yeses** (live at commit ad27f62)

1. **Takes and pairs with no owner.** A take or Speak it pair made signed out, or before 11 Dec and never sent, is hidden while anyone is signed in. It's never sent to an account, and it shows again when signed out. Old Speak it pairs were moved into the new store with no owner. Proof: `ownerless-hidden` passes, in Learn a song's checks (18 of 18).
2. **Name and username in Profile.** Saved to the account, to what coaches see, and kept after a reload. A bad username is refused on the spot. If the account doesn't answer, the screen says so and keeps what was typed. Proof: `change-names` passes. Tapping Save twice saved twice when I first tested it, which was a real bug, now fixed: two quick taps save once. The test account's name was put back afterwards.
3. **Stop on a split.** Stop shows while a song splits. Two quick taps are one stop. The song is kept and says "Split stopped." With no signal, the splitter is told when the app next opens. A stopped split never restarts by itself, and "Split now" finishes it. Proof: `split-stop` passes, plus the splitter's own new test that a stopped split splits again with no new song (18 of 18).
4. **Level check and Coach me pick up where they were.** Close the app partway through a level check, and Home offers "Carry on your {level} check". It opens at the same step, with the takes already sung kept. Coach me reopens at the same step; a session from another day isn't carried on. Proof: `check-resume` and `coach-resume` pass, in the way-out checks (8 of 8).
5. **Rename a take.** From its menu in Library and in each song's takes, the same way as a song. Kept after a reload. Escape leaves it as it was, and an empty name puts the first one back. Proof: `take-rename` passes.

- **Broken builds:** all 37 in the song list and way-out checks were caught, plus 2 more I repointed in Your takes and Free sing. A unit check now flags any broken build whose code no longer exists.
- **Every suite after Part 1:** passed, including song list 18, way out 8, Your takes 17, takes 21, account 16 and billing 22.
- **Clean-up:** one real take that an early test run uploaded was deleted through the app's own Library delete. Read back: 0 rows, 0 files.

**Part 2, the line check** (live at commit e461383)

- **Every line decided:** 2,131 in all, written to `web/docs/lines.md` with the screen, the line, the decision, where it went and why.
  - Lines from the app's words file, every lesson's and area's line, and the exercise text.
  - A helper judged the first pass against your rule. I then read and decided every move, cut and design call, and changed 16 of its calls.
- **Cuts and moves only.** No line that stays was reworded. The 30 that moved are under Help's "Good to know", grouped by the screen they came from, in their own words. That section stays closed until tapped. "Songs stay on the phone that added them." is there now, under Learn a song.
- **What the AI knows:** the moved lines were added. Proof: I asked the live AI "If I get a new phone, will my songs from Learn a song be on it?" It answered: "Songs stay on the phone that added them, so a new phone won't have them unless you add the song files again." Status 200, from the AI deployed at this commit.
- **Kept a way to do each job:** where a cut line was the only explanation of a number (the vibrato "Typical" ranges, the ratings "out of 5"), it stays and is marked for screen design.
- **Checks updated:** each check that looked for a removed line now checks it's gone. Where it moved, the check also confirms it's in Help. New checks:
  - `help-know`: every moved line is in Help, closed until tapped.
  - `lesson-lines`: only Ear lessons show their line, and an area's page shows none.
  - I fixed one check of my own: it searched the whole lesson for Registers' line, and the lesson's first sentence happens to start with the same words.
- **One real fault of mine, caught by the full run:** the set-up checks couldn't load the new "Good to know" list. Fixed, and set-up then passed 28 of 28.
- **Broken builds:** all 11 caught. They cover the songs line missing from Help, the songs line back on the list, "Good to know" open before it's tapped, every lesson showing its line again, and an eased day not marked. They also cover the 5 I repointed: vibrato last time, wins first, lyrics, the empty folder and the gear while singing.

**Part 3, the live walk** (live at commit 2a46e95)

- **Walked twice** on the live site at phone size: signed out as a brand-new person, then signed in as the test account previewing Plan B. Each walk covered:
  - welcome, sign-up (no account made), Home, Coach me start (time, then feel, then step 1, then Stop)
  - Train, then the daily warm-up: a step started, then skipped while running, which moved to the next step
  - an exercise, a lesson, the song list, Free sing, Library, Profile and Help
- **Each screen was checked for being blank, being wider than the phone, page errors, and any of the 105 lines that come off still showing.**
- **Song list on two test songs** (put on the test browser only, never split):
  - renamed, and the name held after a reload
  - moved down, and the order held after a reload
  - removed: gone at once, "Song removed. Undo" shown, and Undo brought it back
- **Found and fixed:** on a new phone, the account's range only came down at the moment of signing in. Open the app already signed in, and it never asked. So Home said "Finish setting up" and hid Coach me for an account that had finished. Now the app asks whenever it opens signed in.
  - Proof: the new check `home-range-later` passes. Home first says "Finish setting up" with no range on the phone; when the range arrives, Home shows Coach me.
  - The broken build that removes the fetch is caught.
  - The tracking (7 of 7), set-up (28), Day 1 (11), browser (15), way-out (8), levels (18), billing (22) and Train (95) checks all pass with the fix.
- **Second walk, after the fix went live:** nothing broken, blank or too wide, and no cut line showing anywhere. The only flag is a new person's Home, which is just "Coach me". That's the bare first screen you already have on Build 11's list, a design call, not a break.
- **Not a bug, but worth saying:** my first walk showed "Singer level: Expert 4" to a new person. That came from my own test browser, which fills in the top level so older checks can open everything. With it switched off, the live app shows "Beginner 1", as it should.

## What was measured

- **Counts from `web/docs/lines.md`:** stays 1,999 · moves 30 · goes 75 · design 6 · not shown 21 (in the words file, but no screen shows them) · 2,131 in all.
  - The 75 that go: 55 lesson second lines (every lesson but Ear's), 6 area-page lines, and 14 others.
- **Counts from `web/docs/actions.md`:** 19 things, 98 actions.
  - 43 there, 19 built in Build 13, 7 built in Build 14 (the five yeses, take rename's two places, and the range on a new phone)
  - 12 still missing, 9 not wanted, 8 with no action to take
- **Full check run after the line cuts:** all 719 unit tests pass; type and style checks pass (one old style warning, unchanged). Of 34 browser suites, 32 passed in the run and the other two passed alone straight after:
  - Billing 22, song list 18, way out 8, wording 6, levels 18, tracking 6, AI 30, reminders 6, fix a line 15, programs 20, weeks 17, months 14, Day 1 11, Learn 23, browser 15, Android 28, Library 7, note map 14, song 20, takes 21, volume 13, account 16, Practice a part 9, part sound 6, streak 7, old coach 4, Train 95, Practise a line 29, Your takes 17, security 11, loudness 16, scoring accuracy 22.
  - Set-up and Free sing, alone: 28 and 22.
- **Scoring is as accurate as the Build 8 audit:** the accuracy lab passed 22 of 22 on real voices after the cuts.

## My choices

- A level check left partway is kept until it's finished, even across days.
- A Coach me session is kept for its day only; the next day plans a new one.
- A take's new name is kept on the phone only, because the database has no rule that lets the app change a take; adding one would be a database change.
- "No owner" means a take never sent to an account; a sent take's owner is read from where its recording went.
- Speak it pairs are now kept per account on a shared phone.
- Home's "Carry on your {level} check" button words are a draft.
- The "Good to know" heading on Help is a draft, and it stays closed until tapped.
- Lesson second lines stay only on Ear lessons, where they say what to do.
- I kept the Coach tab's "coaches are coming" line, the set-up reminders line, the headphones line on a song, and the AI's "From the app's AI" tags. Each changes what the singer does or knows on that screen.
- Six lines are marked for screen design, not cut: the vibrato's two "Typical" lines, "out of 5" on Months, the plan offer's only line, and the "Draft" marks on programs and exercises. You removed the lessons' draft tag; say if these two go too.
- The test account now keeps the username `rp_test` (it had none before Part 1's check set one).
- A stopped split is free to split again only for the same file, this month or last.
- I kept Home's second fix (redrawing when the range arrives) as a guard, though no check can prove it yet.
- The uneven gaps between lines in Help's "Good to know" are left for screen design.

## Your taps

1. Nothing is waiting on you to carry on.
2. When you want money in: "Stripe is in" (the steps are above).
3. When you want sign-up emails and email changes: the Resend steps in Build 13's report.
