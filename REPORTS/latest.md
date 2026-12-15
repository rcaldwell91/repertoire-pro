# Report, 15 Dec 2026, commit 3fe14eb

Build 17: the look stage, plus two coach fixes. Robert's decisions are written word for word in `web/docs/screens.md` under "Look (15 Dec)".

## Short version

- **The new look is live across the whole app.** All of Robert's colors are in one file: the near-black background, gray cards with no colored edges, soft purple accents and the light text. The purple-to-pink gradient is only in his five places: the one main button, the XP bar, the active tab, the ring round your picture, and the outline of a switch's chosen side. The hubs (Train, Sing, Learn) have no gradient button. Your pitch line is light pink. Coaches stay blue and Canta stays purple.
- **The coach side is blue now.** Badges, Add a student, Check in, quiet buttons and the switch outline use the coach blue. Canta's parts ("Canta's read", "Build it with Canta", "Write it for me") stay purple.
- **Stop working together follows Robert's rule.** The confirm reads "They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime."
  - The database side is folded into the coach database change that's waiting on Robert. When it's in, a coach who is stopped loses everything of the singer's: sent takes, progress, assignments and messages. The singer keeps all of it.
  - It was dry-run on the test accounts and rolled back: 25 of 25 results matched what I predicted. It is not applied, so the stop is still a labelled preview that changes nothing. Canta says so when asked.
- **The pictures found more faults; all are fixed and live**, each with a check and a broken build that the check catches:
  - The song player's round Start had hard-to-read words.
  - Half of each of a part's drag handles was cut off.
  - Ten boxes to type in or pick from were the browser's plain gray box, some under 44 points tall.
  - The reach check was over its limit from Build 16: "Send your best to your coach" had nothing proving it. It has its own check now.
- **The full run of every suite** passed everything a build of this kind can affect. The 14 suites that need real recorded voices and songs couldn't be fully checked: this machine doesn't have those recordings (details under Not checked).
- **Two slips of mine, caught:**
  - The look's broken-build list missed the Part 1 commit, because it sat in the same block as a Part 2 line. It went to main with Part 2, minutes later.
  - I first ran two older broken builds without the stand-in song, so they looked missed. Run with it, both were caught.

## Skipped, waiting on Robert

1. **The coach database change** (Build 16's Part 7, now with the stop rule from this build). It brings in Pause, Stop working together (the coach loses access, the singer keeps everything), and editing or deleting your own message to a coach. Its dry run passed again in this build (25 of 25), always rolled back.
   - Fewest steps: send this while you're around, then tap Allow when the database asks:
     ```
     apply the coach database change
     ```
     I'll run the dry run again, compare every prediction, apply it, read it back, and switch the four from preview to real.
2. **The practice-date clean-up** (from Build 15, unchanged). One streak check can't start from an empty day until it's in.
   - Fewest steps: send `apply the practice-date clean-up`, then tap Allow.
3. **Stripe** and **sign-up emails**, unchanged. The steps are in Build 13's report in `REPORTS/log.md`.

## Not checked

Each is listed with who can check it and how.

- **Nothing on a real phone.** Every check, picture and the live walk ran in a real Chrome at phone size (390 by 844). Who: Robert's phone.
- **Suites that need real recordings.** This machine doesn't have the real voice recordings or a real split song: they were lost when the machine was replaced, and recordings are never sourced. So I made a stand-in "song" of plain tones in a verse-chorus pattern. It has no real audio. With the stand-in:
  - **Couldn't start:** account, browser, accuracy, loudness and song (they need a recorded voice or two real songs).
  - **Ran, and failed only the checks that need real singing:** notemap (12 of 14), part-sound (2 of 6: pitch and length are right; the "readings near the notes" comparison is against a real voice), part (20 of 23: the tones give one part, and three checks need two or more), streak (4 of 7), songlines (stops at its first step: the tones give one line), volume (5 of 13: its record was made from the real song, which the app raises by its own loudest moment), freesing (20 of 22), wayout (7 of 8: an exercise hidden and brought back needs a voice to have sung something; with none, going back to the start is right), and train (95 of 96: the test sets the range from the voice in the song file, and the tones sit higher).
  - **Checked against Build 16:** freesing, wayout and train fail the same way on Build 16's app, so this build didn't cause them. No sound, scoring or exercise code changed in this build.
  - Who: Code, in a session that has the real recordings (Robert's own song, split by the app), by rerunning these suites.
- **The live AI suite.** It ran: 37 calls, about $0.03. Three answers were marked as failures and I read each one. All three are correct answers the grader marks too strictly (the price question, the microphone question, "delete my account"), the same three as in Build 13. Two plans were refused by the daily cap, which is the cap working.
- **Roles** (a limited admin) didn't run: it needs an admin set-up and nothing about roles changed.
- **The pictures** use the stand-in song, so the parts screens show one part and the note maps show tones.
- **On the live site the locks are off** (billing and locks stay off). So the Plan B and Plan C previews on the live walk show no locks. The signed-in pictures were taken on a build with the locks on, as in Build 16.
- **`web/docs/lines.md`:** I read its opening and every row this build touched, not all 2,500 rows.
- **The sound-trouble card's red edge** was left alone: it's part of the sound set-up, which isn't to be touched.
- **The coach database change and the practice-date clean-up**, until Robert's yes.

## What I checked myself

**Part 1, the look**
- **One colors file:** `web/src/ui/colors.css` holds every color. A code check fails if any color is written anywhere else (it caught a planted one). It also checks that the file holds Robert's values and that the phone's top bar color matches the background.
- **The look suite** (`web/tests/look.test.mjs`) passes all 11 of its checks:
  - Robert's colors are on screen: background rgb(12, 11, 20), cards rgb(22, 21, 31) with no gradient, text rgb(244, 242, 251), secondary text rgb(166, 162, 189). The app opens dark.
  - On 43 screens the gradient appears only on the main button, the ring, a switch's outline, the active tab and the XP bar, and never on a hub.
  - The ring round your picture is on all 8 tab screens.
  - All 10 chosen sides of a switch are an outline only.
  - No card or row has a colored edge.
  - Every box to type in or pick from is the app's own box, 44 or taller.
  - Text contrast is 4.5 to 1 or more (icons and switches 3 to 1) on 85 screens, dark and light.
  - Your pitch line is rgb(240, 171, 252) on both note maps.
  - The coach side is blue and Canta's parts are purple.
  - No page errors.
- **Broken builds:** 15 for the look, all caught:
  - a switch's chosen side filled (with the gradient, or with purple)
  - the coach side purple
  - Canta's parts blue
  - a gradient on the Train hub
  - colored edges back on Train
  - the picture without its ring
  - the old pitch line
  - secondary text too faint (dark, and light)
  - the old background
  - white words on the bare gradient
  - the player's Start on the bare gradient
  - two plain gray boxes (one on Duo or family, one on Demos)
- **Fixed by the look suite's first run:** with a full XP bar, Home had two main buttons, and Train and Learn had a gradient button. Level-up test is a quiet button now.
- **Live:** the site serves `#0c0b14` as the phone's top bar color. Its background measured rgb(12, 11, 20) on the walk.

**Part 2, the two coach fixes**
- **Coach blue:** on the live site every coach-side screen uses the coach blue as its accent (#4da3ff): Your students, Maya, Takes, Work, Stats, Assign and Message. The `look-coach-blue` check measures the badge, Add a student, Check in, the quiet buttons and the switch outline. The main button keeps the main style, and Canta's parts stay purple. Both broken builds (coach side purple, Canta's parts blue) are caught.
- **The stop confirm:** the live walk read exactly "They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime." Tapping Stop working together showed "Stopped. Preview. Nothing was changed." and made no server call. The `coach-stop` check asserts the exact words, and the broken build that puts back "Your takes, messages and assignments stay." is caught.
- **The database side** (`web/scripts/db/2026-12-14-coach-student.sql`, not applied):
  - A small record of who stopped working with whom. Stopping removes only the link; nothing of the singer's is deleted.
  - Every rule that let the coach read sent takes, results, assignments and messages now also says "not if this singer stopped working with you".
  - Reconnecting gives access back.
- **Its dry run** (`web/scripts/db/2026-12-14-coach-student.dryrun.sql`, test accounts only, rolled back): all 25 predicted results matched.
  - Before the stop, the coach reads 1 sent take, 53 results, 1 assignment and 2 messages.
  - A stranger trying to stop is refused.
  - After the stop, the coach reads 0, 0, 0 and 0. Its edits and deletes change nothing, and editing its old message is refused.
  - The singer still reads 1, 53, 1 and 2.
  - After reconnecting, the coach reads 1, 53, 1 and 2 again.
  - Other accounts changed: 0.
  - Read back afterwards: nothing was left behind.
- **Canta:** its knowledge was updated and the "ai" server function redeployed (version 26). Asked live "If I stop working with my coach, can they still see my takes?", it answered: "No. If you stop working together, that coach stops seeing everything of yours: the takes you sent, your progress, their notes to you and your messages. You keep all of it, and you can reconnect anytime. Note that Pause and Stop working together are still a preview for now and change nothing yet."

**Part 3, check it**
- **Unit tests:** 801 of 801. Type check clean. Lint: the one old warning, unchanged.
- **Every browser suite**, one at a time:
  - **Passed in full:** ai, android, billing, coachpreview, coachside (now 15, with two new checks), dayone, fixline, home, learn, levels, library, look, months, oldcoach, perform, playlists, profile, programs, reminders, security, setup, singlib, small, songlist, takes, tracking, weeks, wording, xp and yourtakes.
  - **Passed on their own after failing in the batch:** reach (82 of 82, after the fix below) and prices (12 of 12; in the batch a Library song row loaded slowly).
  - The rest are under Not checked.
- **The reach check** had failed since Build 16: three actions had nothing proving them, and the limit is two. The coach-side suite now checks "Send your best to your coach":
  - It sets up a part with an 85% take and a newer 60% take, plus a coach, then taps Send your best.
  - The send screen opens on the 85% take with the coach to pick.
  - Two broken builds are caught: one sends the newest take, one never offers the button.
  - Only the two "on another phone" actions remain unproved.
- **Broken builds on record:** 879 → 898 (19 new). Each new one, and each older one I pointed at the new colors file, was run and caught. Older ones that need real recordings can't be run here.
- **The live walk** at phone size (390 by 844), on the live site, tapped like a person. No screen was blank or wider than the phone, and there were no page errors.
  - **Signed out, as a new person:** the welcome, Try it first, Home, Train and its Exercises side, Breath, Mum, Learn, Sing, Learn a song and the profile.
  - **Signed in as the test account:** signed in through Account. Plan B previewed from the Plan screen ("Showing Plan B on this phone."), then Home, Train, Learn, Sing, Practice a part and Change today's session. Then the same with Plan C, and the preview turned off again.
  - **Coaches:** Your coaches, Test Coach, the stop confirm and Stop (preview, nothing sent).
  - **The coach-side preview:** Your students, Maya's Overview, Takes, Work, Stats, Assign and Message, all in coach blue.
  - The new boxes, checked live: the week's note is 70 tall and the Duo or family code box is 48 tall, both in the app's box style.
  - Signed out again at the end.

## Screen tests (all 11, every screen)

Pictures at 390 by 844 are in `web/docs/screens/look/out/` (signed out, 71 screens) and `web/docs/screens/look/in/` (signed in as the test singer, previewing Plan B with the locks on, 71 screens). Each folder has a `measured.json` with what the tool measured on every screen.

**Measured on every screen, both ways:**
- too wide (test 1)
- blank at 150 ms (test 10)
- more than one main button (test 3)
- more than one notice (test 5)
- a lock without a plan and price (test 7)
- a box covered while typing (test 8)
- "Write it for me" under a box that goes to a person (test 11)
- for the look: text under 4.5 to 1, the gradient outside its five places, a colored edge, a switch's chosen side filled, a gradient button on a hub, and a box that isn't the app's own

**After the fixes:** all 71 screens pass every measured test, both ways.

**What the first set of pictures failed, now fixed:**
1. **The song player's round Start:** white words on the bare gradient, 3.5 to 1 (test 1, contrast). It now uses the main button's gradient, which passes. Only its color changed.
2. **A part's screen:** the end handle reached past the phone when the part ends at the song's end, and half of each handle was cut off by its box. The handles now sit whole inside the box, 44 wide, with their bar showing.
3. **Boxes to type in or pick from:**
   - The Duo or family code box, and Demos' picker and two links, were small plain gray boxes, under 44 tall.
   - The week's note box was plain too.
   - Searching the code found five more: a program day's note, Coach me's question, and the three pickers for sharing in a duo or family.
   - All ten use the app's box now, and a code check fails if any box lacks it.

**Read by me in the pictures** (tests 1, 2, 4, 6 and 9 are judged by eye): every screen read against all 11, signed in and signed out.
- One main button per screen.
- The hubs' cards are the choices.
- Switches are outlines.
- The coach side is blue with Canta purple.
- The stop confirm has Robert's words.
- Red is solid with white words.
- The font is unchanged.

**Not changed, on purpose:**
- **Library lights no tab in the bottom bar.** It has been "a page under no tab" since Build 15: it opens from Sing and from your picture, and a check holds that.
- **On the song and part screens, the note map fills the first screen,** so Play is below it. That is the Learn a song player's layout, which isn't to be touched.
- **The active tab** shows the gradient as a small pill behind its icon, as before. I read "the active tab's icon" as that pill.

## What was measured

- **Colors:** 1 file holds every color. 0 colors are written anywhere else in the app's code.
- **Screens tested:** 71 each way in the pictures, 43 swept by the look suite (85 with the light look), and 42 on the live walk.
- **Broken builds on record:** 898.
- **Unit tests:** 799 → 801.
- **Cost:** the live AI suite and the one Canta question came to about $0.03.

## My choices

- Dark is the default look for a new person (Robert chose dark); the light look is kept, retuned so its text passes 4.5 to 1.
- A main button's gradient is darkened by a 20% veil so its white words pass 4.5 to 1 (Robert's gradient alone gives 4.2 on purple and 3.5 on pink).
- "Switch" means the segmented switches (Warm-ups | Exercises and the like); on/off toggles keep their plain fill.
- The category icons on Train keep their colors (one color means one thing); only the cards' colored edges went.
- Coach cards and messages have a neutral edge; the blue is on the coach's initials, Start and tick boxes.
- Level-up test is a quiet button, so Home keeps one main button and the hubs have none.
- When a singer stops working with a coach, the coach also loses the messages and assignments between them, as well as takes and progress; reconnecting brings them back.
- Stopping keeps a record of the stop instead of deleting anything, so nothing of the singer's is lost and no raw delete is needed.
- The white ring on the note being sung was kept.
- The coach-side blue was built with the look (Part 1), because it lives in the same color rules; the stop rule went separately (Part 2).
- "Send your best to your coach" got its check in the coach-side suite, which already has a coach to send to.
- The suites that need real recordings were run with a stand-in of plain tones, never with sourced audio; their failures are listed, not hidden.
