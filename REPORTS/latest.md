# Report, 15 Dec 2026, commit 9687773

Build 16: round 2 of the screen design, plus the coach screens for the pitch on Friday 18 Dec. Robert's decisions are written word for word in `web/docs/screens.md` under "Round 2 (14 Dec)", and the eleven screen tests are in `web/RULEBOOK.md`.

## Short version

- **All nine parts are live.** Each went to main and live before the next. The live site's 30 app files match what was pushed. Billing and the locks are still off everywhere, in the app and on the server.
- **The coach side is ready to show on Friday**, as a working preview on sample data: your picture › Settings › Preview the coach side (only the owner and the test accounts see that row). Every screen says "Sample data", and nothing in it changes real data or reaches anyone. I walked it on the live site, including a full assign with days and a note on a take.
- **The live walk and the pictures found eleven real faults, all fixed and live**, each with a check and a broken build that the check catches. The biggest: the Practice a part screens had never been styled. The song strip showed as a plain list of words, each part's name ran into its times, and every row had a big Practice button. Details under What works, Part 9.
- **Two things wait on Robert:** the coach database change from Part 7 (Pause, Stop working together, and editing or deleting a message are a labelled preview until it's in) and the practice-date clean-up from Build 15.
- **Robert's own account** holds no range anywhere and no level, so "Not measured yet" and Level 1 are what it really holds (details below).
- **Two slips of mine, caught:**
  - The Part 7 database script said at its top that it was applied. It never was (checked live: the columns aren't there). The header is corrected.
  - I missed the unstyled parts screens twice: when I built Part 3, and when I first read this build's pictures. Those pictures had been taken with a song that wasn't split, so the parts screens only said "split it first". The live walk with a split song showed it.

## Skipped, waiting on Robert

1. **The coach database change (Part 7).** It adds Pause, Stop working together, and editing or deleting your own message to a coach. Its dry run (31 predicted results, test accounts only, always rolled back) waited for your yes in the database tool and no answer came, so nothing ran. Until it's in, those four are a labelled preview that changes nothing.
   - Fewest steps: send this while you're around, then tap Allow when the database asks:
     ```
     apply the coach database change
     ```
     I'll run the dry run, compare all 31 predictions, apply it, read it back, and switch the four from preview to real.
2. **The practice-date clean-up** (from Build 15, unchanged). One streak check can't start from an empty day until it's in.
   - Fewest steps: send `apply the practice-date clean-up`, then tap Allow.
3. **Stripe** and **sign-up emails**, unchanged. The steps are in Build 13's report in `REPORTS/log.md`.

## Missing, needs design

Worst first. Nothing is shown for any of these; none were invented.

1. **Multi-week programs from a coach** (Robert, 14 Dec: not in this build).
2. **Coach payments** (not in this build).
3. **Courses** (not in this build).
4. **Live sessions** with a coach (not in this build).
5. **Playlists on another phone.** They're kept on the phone that made them, like songs (Robert's Part 5 decision); listed only because a singer with two phones won't see them on the second.
6. **Changing email** (needs the email sender).
7. **A week re-rated with no signal** after it's already on the account: the newer rating stays on the phone (rare).
8. **The song menu's buttons wrap unevenly** at phone size (a look-stage call, from Build 15).

## Preview only, needs workflow

Built as working screens, marked, changing nothing real:

1. **The whole coach side** (Part 8): Your students, a student's Overview, Takes, Work and Stats, Assign (with days, a link, a note, and Build it with Canta), notes on a take, on the week and private notes, and Message. On sample data, tagged "Sample data"; sending or saving shows the result, then resets. It needs Robert's walk of the coach workflow end to end before it's real.
2. **Pause a coach** and **Stop working together** (Part 7): each with its own confirm; marked "Preview" until the coach database change is in.
3. **Editing or deleting your own message** to a coach (Part 7): marked "Preview" until the same change is in.
4. **A coach's note on a sent take, with Reply** (Part 7): the database has no place for coach notes on takes. It's shown only inside the coach-side preview ("What Maya sees"), not yet on a singer's real takes.

## Not checked

- **Nothing on a real phone** (see below).
- **The scoring-accuracy lab** didn't run: its real voice recordings were lost when this machine was replaced (Build 15). No scoring or sound code changed in Build 16.
- **The live AI checks in full** weren't run, to keep cost down. I asked live Canta two questions after updating what it knows (below).
- **"Send your best to your coach"** on a part's takes has no check of its own. It uses the existing send, which is checked elsewhere.
- **A real long press, a real drag and a real sideways swipe on a touch screen.** The checks use a held mouse button, and the keyboard for moving a part's edges.
- **Team as the owner** on the live walk (the test account isn't the owner).
- **Roles (a limited admin's powers):** not run; nothing about roles changed.
- **Billing failed once, then passed:** in one run straight after the color fix, 1 of its 22 checks failed, and I didn't keep which one. Run again straight after, all 22 passed. Nothing about billing changed in that fix.
- **The two database changes** above, until Robert's yes.

## Not tried on a real phone

Everything in this build. I can't use a phone, and you asked me not to ask you to try. The checks, the screen pictures and the live walk all ran in a real Chrome at phone size (390 by 844), and the live walk sang with a recorded voice.

## What works

What I checked myself, with proof, part by part.

**Part 1, fixes:** checked by the Home, profile, Sing and Library, Train, XP and programs suites, all passing.
- Home never blank: the right card at once with no range on the phone (`home`). The screen tests' "blank at 150 ms" passes on every screen, both ways.
- Name and streak on the profile (`profile`).
- Ready-made sessions gone, and their addresses land on Home (`home`, with a broken build).
- Recent shows the last played or practiced (`singlib:sing-recent`, with a broken build).
- Train rows without the difficulty line (`train:row-tags`).
- XP held with the paid data, then deleted after 30 days. Dry run on rp-test2 only, rolled back, matched every prediction. Applied, then read back: only the server's own key can run it, and no one is stopped. `xp` checks pass, with a broken build.
- In a program, Start asks time and voice, and Canta fits the day (`programs`, with a broken build).
- Robert's range: read only (below).

**Part 2, prices on locks:** `prices` 12 of 12 with locks previewed on. Every lock reads like "Plan B · $19.99/mo". With the locks off, none shows. The screen tests' "lock without a price" passes on every screen.

**Part 3, Practice a part by sections:** `part` now 23 of 23 (it was 20; three checks added in Part 9, below), `part-sound` 6 of 6. 11 broken builds were caught when it was built, and 5 more in Part 9. The measurement is below.

**Part 4, Prepare for a performance:** `perform` 10 of 10, `prices` (Plan C and its price on Plans A and B), and Home's and the programs' checks; 11 broken builds caught.

**Part 5, playlists:** `playlists` 8 of 8 and 9 of 9 signed in, `singlib` 31 of 31; 21 broken builds caught.

**Part 6, small items:** `small` 12 of 12 and 14 of 14 signed in. The database change (picture, hiding a plan Canta built, withdraw and close) was dry-run on the test accounts only and rolled back: all 13 predicted results matched. It was then applied and read back: the columns are there, and the functions are open to signed-in users and the server only. There were 0 pictures and 0 hidden plans when applied.

**Part 7, coaches, the student's side:** `coachside` 13 of 13, `profile` signed in 17 of 17. Blue everywhere was checked by color. The broken builds are caught. The database change was not applied (waiting on Robert), so Pause, Stop and editing or deleting a message are a preview.

**Part 8, the coach side:** `coachpreview` 16 of 16. Covered: who may open it; every screen tagged; nothing sent or changed; every switch; a full assign with days; a note on a take with Write it for me and Undo; and it fits at 390 and 360 wide. 10 broken builds caught. Canta knows it's a preview (deployed).

**Part 9, check it:**
- **The full browser run.** Every suite, one at a time, on this build's code; each that needs an account ran again signed in. The run hit its two-hour limit partway through Train, so Train and the suites after it ran again. Results (signed out / signed in):
  - **Passed in full:** account 6 / 16, Canta 30, Android 28, billing 22, coach-side preview 16, your coaches 13, first day 11, fix a line 14 / 15, Home 11 / 13, Learn 26, levels 21, Library 7, loudness 16, Your progress 14, note map 14 / 14, the old app's coach 4, a part's sound 6, Practice a part 20 (23 after Part 9), Prepare for a performance 10, playlists 8 / 9, prices 12, profile 11 / 17, programs 21, reminders 6, security 11, set-up 28, Sing and Library 31, small items 12 / 14, song 20 / 20, song lines 29 / 29 (30 of 30 after Part 9 added a check), song list 20, takes 21 / 21, tracking 7, Train 90, volume 13, ways out 8, past weeks 17, wording 6, XP 12 / 16, Your takes 18, the browser suite 15.
  - **Failed in the full run, passed alone straight after:** Free sing's `free-steady` (signed out) and `free-fx-readout` (signed in), the timing checks that have been noisy under load since Build 8. Also Train's `lib-fx-any` (playing a kept take with effects from Library, signed in): the take hadn't started within 5 seconds while the account was busy. No sound, mic or playback code changed in this build.
  - **Fails honestly:** the streak check `streak-lesson-day`, until the practice-date clean-up is applied (waiting on Robert). The other 6 streak checks pass.
  - **The walk of every action:** every walk passes signed in. The one failure is the deliberate list of the 3 actions no check proves yet. Signed out, the 27 that need an account say so, as built.
  - **Not run:** the scoring-accuracy lab (recordings lost), the live AI suite (cost), and roles (needs a limited admin).
- **Eleven faults found and fixed in Part 9**, each live, each with a check and a broken build that the check catches:
  1. **Your picture fell out of the top corner of every tab screen** (from Part 7's blue dot). Found by the browser suite. Check: `browser:tabs`.
  2. **The Practice a part screens had never been styled** (Part 3). The song strip on Edit parts and on a part's screen came out as a plain list of words, each row's name ran into its times ("Verse 10:08 to 0:27"), and every row had a big Practice button. Found by the live walk. Now: the strip draws a box per part across the song; each row shows its name over its times; Practice is a quiet button. Checks: `part:parts-one-main`, `part:parts-names`.
  3. **On Edit parts, twelve parts in a 4½-minute song left every box too narrow for its name.** The strip now widens so every name fits and scrolls sideways, still a box for every part. A box too narrow for its name (a part's own screen) shows no name rather than a cut-off word. Check: `part:parts-names` (12 of 12 names in full; page 390 wide).
  4. **Edit parts said "Split this song in Learn a song first."** for the ten seconds a split song's line takes to read, when opened straight from a link or a reload. It now shows the reading progress. Found by the screen tests. Check: `part:edit-first`.
  5. **Home had two big buttons on the day a week is ready** (Start, and the wrap-up's Open it). Found by the screen tests on a Monday. Open it is quiet now. Check: `weeks:wrapup-card`.
  6. **The coach side's day buttons were 43 wide**, under the 44 minimum. Found by the live walk. Check: `coachpreview:cp-assign`.
  7. **Red words on the gradient** on Cancel my plan and Stop working together were hard to read. A main red button is now solid red with white words (contrast 5.7 to 1). Found by reading the pictures. Check: `coachside:coach-stop`.
  8. **The coach side's picked days and "Every day" used the main button's gradient**, so the review looked like a screen of main buttons (test 3). They're a plain fill now.
  9. **Speak it, then sing it had three big buttons** (Speak it, Sing it, Hear both) once a split song's line was read (test 3). Only the step the singer is on is big now: Speak it, then Sing it, then Hear both. Found by the last picture retake. Check: `songlines:speak-one-main`.
  10. **Edit parts' sideways strip poked 6 points past the left edge of the screen.** Found by the last picture retake. It sits inside the screen now. Check: `part:parts-names` (the strip from 16 to 374 on a 390 screen).
  11. **Edit parts had no title while it was still reading the song** (only "Parts" to go back and the reading line) (test 9). It shows "Edit parts" and the song's name. Check: `part:edit-first`.
- **And nine more from reading the pictures** (before the live walk): listed under Screen tests below.
- **A fault in the picture tool, not the app:** it waited forever on a part's screen, because it opened the parts list and the part at addresses that differed only after the #, so the browser never reloaded. Fixed in the tool.
- **What Canta knows**, regenerated and deployed. Asked live, as the test singer:
  - "How do I practice one part of a song?": "Open the song in Library or Sing, then choose Practice a part. Pick the part, like the Chorus, and tap Sing the part. Use Play on repeat to loop it, and slow it down or change the key behind the ... menu…" (Play it on repeat is a real button there.)
  - "Who are coaches here, and what color are they?": "Coaches are real people who teach singers. In the app, coaches always show in blue, while Canta's plans are purple. You can add a coach with their six-character code or their email…" (codes are six characters.)
- **The live walk** at phone size (390 by 844), on the live site:
  - **Signed out, as a new person (30 screens):** the welcome, the sign-up screen (no account made), the first Home, Find your range sung through with a recorded voice, the three set-up questions, the six-step tour, the normal Home, Today's session's first question, Change today's session, Prepare for a performance, Train, the daily warm-up with Skip (step 1 to step 2), Learn, Sing, Practice a part with no songs, Library, adding a song signed out, the profile, Your coaches and Help.
  - **Signed in as the test account, previewing Plan B then Plan C (62 screens):** Practice a part with a split song (12 parts found; Parts, Edit parts, a part with its strip, note map, three sliders and "Sing the Verse 1", sung and stopped), Change today's session, Prepare for a performance (date 12 days out, a song added to the set), playlists of each kind, Takes, the profile, the picture menu, Programs, Your progress, Past weeks, Settings, Help, How XP works, Your coaches, a coach's page, the Pause and Stop confirms, and Add a coach.
  - **The coach-side preview from Settings (21 screens):** Your students, Add a student, Maya's Overview (with This week's work opened), Takes, a take with a note written by Canta and saved, Work, Stats with all three charts, and a full assign: a warm-up, an exercise, a lesson and a song part picked, Review, days set to Monday, Wednesday and Friday, a note, and Send: "Sent to Maya. Sample data. Nothing was sent."
  - Nothing was blank or wider than the phone. Three steps stopped on my walk script's own selectors and were run again from a clean page; all passed.

**Unit tests:** 794 of 794 pass. Type check and lint clean (one old lint warning, unchanged).

## The section-finding measurement (Part 3)

How close the app gets when it suggests a song's parts by itself:

- **A test song built from real singing** with known sections (A B A B C B, 3 minutes): it found 6 parts and named them Verse 1, Chorus, Verse 2, Chorus, Bridge, Final chorus, which is the right shape. Of the 12 section edges, 6 were within 2 seconds of the truth, 7 within 5 seconds, and all 12 within 8 seconds. The verse-to-chorus edges land about 6 seconds early, because the end of the verse repeats in the bridge.
- **A real split song** (4 minutes 27): 12 parts, with 3 choruses found. Its true sections aren't known, so it can't be scored.
- **Speed:** under 0.12 seconds once the song's line is read (reading the line took 9 to 14 seconds in the test browser).
- **A first try, using pauses only, was useless** (1 part for each song): real singing barely pauses between sections. It was replaced by finding repeats.
- Whatever it suggests, the singer can rename, drag, remove (with Undo) and add parts.

## Robert's range check (Part 1, item 6)

Read only; nothing was changed. The account for username lyonxdewitt (made 10 Sep 2026):

- **Range:** empty on the account. The old app wrote the range to the same place, so it was never saved there either. A range measured only on a phone (the old app also kept it on the phone) never reached the account.
- **Level:** no Level-up tests, no XP, no level set by a coach. Placement is empty.
- **Results:** 27, from 17 Sep to 10 Dec (Mum 5, Pops 3, Sustained note 3, and 1 or 2 of twelve others). None is a range check, and none carries a range.
- **Also:** 4 takes; 0 check-ins and 0 wrap-ups. The name saved at sign-up is "lyonxdewitt" itself, which is why the profile shows it as the name.
- So "Not measured yet" and Level 1 are what the account really holds. Finding your range once, signed in, fixes the range on every phone.

## Screen tests (all 11, every screen)

Pictures at 390 by 844: `web/docs/screens/before/` (taken at the start of this build, commit d67e245, 54 screens each way) and `web/docs/screens/after/` (71 screens each way, taken after every fix in this report), each in `in/` (signed in as the test account, previewing Plan B with locks shown) and `out/` (signed out), with `measured.json` beside them. The song used for the pictures is split, so the parts screens show what a singer works with.

**How each test was run.** Tests 5, 7, 8 and 10 and the "too wide" part of 1 are measured by a tool (`tests/screen-tests.mjs`) on every screen: more than one big button, more than one notice, a lock without a price, a typing box covered when the keyboard is up, a blank screen 150 ms after opening, and page errors. Tests 1, 2, 3, 4, 6, 9 and 11 are judgment calls: I read every picture, and every picture from the live walk, as someone who has never seen the app.

**Measured, after the fixes:** all 71 screens pass every measured test, both ways. In the full retake 69 passed and 2 failed both ways: Speak it, then sing it (three big buttons) and Edit parts (its strip past the screen's edge). Both were fixed (items 9 and 10 above) and retaken on their own, and both pass. Before:
- Signed in, Home had two big buttons (test 3), and again on a Monday from the wrap-up (fixed, item 5 above).
- Signed out, the Account screen's password box was covered by the tab bar when typing (test 8).
- On the new screens: the song screen, and the coach side's student, Work, Stats and Assign screens, had two big-looking buttons, because a switch's chosen side looked like a main button (test 3). The coach side's message box was covered by Ask Canta when typing (test 8).

**Found by reading the pictures**, all fixed:
1. Change today's session: "Prepare for a performance" broke over three lines beside its price (test 9). Its plan and price now sit on their own line under the name.
2. Train: the daily warm-up row ran its two lines together ("Daily warm-upAbout 10 min") (test 9). The lines stack now, on every row like it.
3. An exercise's Your takes page was blank with no takes (test 10). It says "No takes yet."
4. A locked lesson or exercise (locks on) showed only "Level 6 · Ear training" (test 9). It now has a lock and one line: "Earn XP, then pass the Level-up test." (draft)
5. Practice a part with no split song said "Split a song in Learn a song first." with no way there (tests 3 and 9). It has a Learn a song button now.
6. Two screens were both titled "Your progress" (test 9). The program's page is "Program progress".
7. The Account screen's Sign out had no space before the name boxes (test 3). It has.
8. Prepare for a performance, locked, showed the price twice (test 5). It shows it once.
9. British spellings a singer can read (test 9, and the American-spelling rule): "colour" in two lessons and an exercise, "flavour", "recognise", "favourite", "Cancelled" and "Colours". All American now.

Plus items 2, 3, 7 and 8 of Part 9's eight faults above.

**What changed app-wide for this:**
- A switch's chosen side is a quiet outline, not a filled button, so a screen has one main button (test 3).
- The tab bar and Ask Canta hide while a box is being typed in, so nothing covers it (test 8).
- A main red button is solid red with white words.

**Not changed, on purpose:**
- Settings › Canta shows neither choice picked until one is (the program's start asks it); that is the decided flow.
- The Learn a song player itself (not to be touched).
- The sound check's "echo cancelling off" (British spelling) is in the sound and mic set-up, which is not to be touched.

## What was measured

- **Every line (`web/docs/lines.md`):** 2,518 lines in all: stays 2,350 · goes 95 · moves 30 · not shown 39 · for screen design 4. This build added 263 lines (all stay; 117 are the coach-side preview), took 5 off ("Sessions", "More sessions", Train's two difficulty tags, and the "You" label on your own messages) and reworded 6 (American spelling, a playlist's empty line, and "Program progress").
- **Every action (`web/docs/actions.md`):** 26 things, 177 actions. Built this build: 37 working and 14 as a labelled preview. Still missing: 4 (changing email, playlists on another phone, a week re-rated offline, and a coach's multi-week programs, courses, payments and live sessions). 10 are not wanted, each with whose decision. The walk-every-action check holds the list both ways: 153 entries, 79 walked by taps from Home, the rest proved by a named check; 3 are proved by nothing yet and are listed under Not checked.
- **Screens tested:** 71 each way (signed in and signed out), with before pictures of 54 each way; plus 92 screens on the live walk.
- **Broken builds on record:** 92 added in this build, every one caught. (Build 15's report said 721; counted the same way as now, every entry in the list, it was 787 at Build 15's end and is 879 now.) Part 9 added 11: an empty takes page, the picture out of its corner, Edit parts saying "split it first", the wrap-up's second big button, day buttons under 44, a big Practice on every part, the strip too narrow for the names, red words on the gradient, the strip's scroller past the screen edge, every Speak it step big, and Edit parts with no title while reading.
- **Unit tests:** 751 → 794.

## My choices

- Pause, Stop working together, and editing or deleting a message are a labelled "Preview" until the database change is in (Part 7 rule).
- Stop working together removes only the link; takes already sent stay with the coach.
- A coach's code connects at once; an email asks the coach first.
- A card on Home stays for the visit after its last tick, then goes.
- A tick made while another is sending goes up in the same go.
- "Write it for me" is offered only where a coach types (the coach side); a singer's own message box doesn't have it yet.
- The coach-side sample earnings are made-up placeholders, as are all six students.
- The sample takes play a made-up tone through the app's own player, not a real voice.
- Who sees the coach-side preview is decided on the phone (owner role or a test account's email): it is sample data only, and nothing real is behind it.
- The coach side's range and level lines read "Range: E3 to E5, was F3 to C5".
- A switch's chosen side is a quiet outline everywhere, so each screen has one main button (test 3).
- The tab bar and Ask Canta hide while you type (test 8).
- The screen tests treat the page as focused, as a phone does, so test 8 measures what a phone shows.
- A locked lesson or exercise says "Earn XP, then pass the Level-up test." (draft words).
- The program's page is titled "Program progress", so it never shares "Your progress" with the months page.
- Prepare for a performance, locked, shows its plan and price once, in the line, not also in a chip.
- Hidden takes are kept on the phone for each account (like playlists), never deleted.
- Delete on a plan Canta built hides it on the account; nothing is deleted.
- XP is held and deleted with the rest of the paid data, as you asked; level checks up to Intermediate 1 stay (Build 12's rule).
- On Edit parts, the strip widens to fit every part's name and scrolls sideways, rather than shrinking the names.
- A part's box too narrow for its name shows no name (its name is in its row and its heading), never a cut-off word.
- Practice on each part's row is a quiet button, so the Parts list has no main button of its own.
- The wrap-up card's Open it is a quiet button, so Home's one main button stays Start.
- A main red button (Cancel my plan, Stop working together, delete a message) is solid red with white words.
- On Speak it, then sing it, the big button moves to the step the singer is on (Speak it, then Sing it, then Hear both); the others stay as quiet buttons.
- Edit parts shows its title and the song's name while it reads the song, the same as once it has.

## Your taps

1. **When you're around:** "apply the coach database change", then tap Allow when the database asks. That turns Pause, Stop working together, and editing or deleting a message from preview into the real thing.
2. **Also when you're around:** "apply the practice-date clean-up", then tap Allow.
3. **For Friday:** the coach side is at your picture › Settings › Preview the coach side. Nothing else is needed from you.
4. When you want money in: "Stripe is in" (steps in Build 13's report). When you want sign-up emails: the Resend steps in the same report.
