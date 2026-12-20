# Report, 20 Dec 2026, commit 2d64416

Build 21: Robert's answers on Build 20, his notes from showing the app, Ask Canta as a sheet, brighter colors, and the leftovers from Build 20. The prompt is copied word for word into `web/docs/screens.md` under "Build 21 (19 Dec)".

## 1. Did the whole prompt arrive?
Yes. I saw "END OF BUILD 21 PROMPT" at the end.

## 2. Screens checked
**1345 of 1345 screens checked.** Every row in `web/docs/screen-list.md` was opened and photographed at 390 by 844, into `web/docs/screens/all/`, and every screen test ran on it. That includes the new picture test, the test for anything under a pinned bar, the contrast test with the new colors, and the plain-browser-button test. After the last fixes, the whole list was checked again on the final build: **1345 pass, 0 fail.** 50 rows are new (1295 before), for states that had no picture. The measurements for every row are in `web/docs/screens/all/measured.json`.

## 3. NOT CHECKED BY ME
Every row was opened. What I didn't check, with who checks it and how:
- **Programs, the two "move up" checks (offer-ask, offer-auto).** They fail today because of a leftover on the test account, not the app. Yesterday's runs saved a check-in at 07:10 saying "sore throat". Since midnight that counts as "yesterday", so today's plan is eased, and an eased day offers no move-up by design. I read that check-in in the database. It can't be removed (no raw deletes). Who: me, on 21 Dec, when it's no longer "yesterday", by rerunning the programs suite.
- **The accuracy suite.** It needs the pitch lab (CREPE), which isn't on this machine. Who: me, when the lab is set up again.
- **Roles.** It needs an admin set-up, the same as Builds 16 to 20. Who: the planning chat gives the test account the admin role, then I run it.
- **Free sing stopped once** right after the effects check: its Sound panel didn't open within 5 seconds. It then passed 22 of 22 alone (1 stop in 7 runs). The cause isn't proven, and I lost that run's log by overwriting it. The test now writes down the time and what was on screen if it happens again. Who: me, from the next run's log.
- **Practice a line's hang (fixline)** didn't happen: 3 more full runs all passed (8 in a row now). Not proven. Who: me, from the time-stamped log if it comes back.
- **A real phone.** Every walk here was a test browser at 390 by 844. Who: Robert, on his phone (the taps are at the end).

## 4. Skipped, waiting on Robert
Nothing in this build waits on Robert. No database change was needed, and none was made beyond reading back the two scripts the planning chat applied.

## 5. What happened with Ask Canta
I measured it on the live Build 20 app at 390 by 844, signed in and signed out, before changing anything. The answers were made up in the test browser, so no real question was spent.
- **What covered the screen: a long answer.** The panel grew to 70% of the screen (from 186 down to 777). The typing box and Send scrolled out of sight inside it, and the page above wasn't dimmed.
- **The keyboard up:** the panel took half of what was left, and the tab bar stayed stuck between the panel and the keyboard.
- **Not the problem:** the button (147 by 48, in its own strip, covering nothing). Nor the empty panel: 24% of the screen signed out, 30% signed in, 30% mid-answer.

What it does now (checked live after midnight, signed in and signed out):
- **The sheet:** it opens from the bottom and never covers more than 60% of the screen. Signed out it covers 25%, empty 28%, mid-answer 28%, and a long answer exactly 60%, scrolling inside. The page above is dimmed.
- **Closing it:** tapping the dimmed page, the X, or dragging it down. Live, tapping the page closed it both times.
- **With the keyboard up:** the tab bar steps aside, the typing box and Send sit just above the keyboard, and the latest answer stays visible.
- **The button:** on screens with a button pinned at the bottom (exercises, session steps, routines, Free sing, the song player), it's a 48-wide round speech bubble that screen readers announce as "Ask Canta". Elsewhere it's the full button, with room left under the page so it never covers anything.

The checks fail when the sheet passes 60%, when the sheet stops moving up with the keyboard, when the full button is kept on a screen with a pinned bar, when the page has no dimmed layer, and when anything tappable sits under the button. All five broken builds were caught. Pictures, before and after side by side: `web/docs/screens/look/build21/canta/` (19 pictures).

## 6. The colors
Every contrast number that changed:

| What | Before | After |
|---|---|---|
| Main button gradient | #8b5cf6 → #6366f1 → #ec4899 under a 20% dark veil | #a855f7 → #6366f1 → #ec4899, full strength |
| White words on a main button, at the gradient's darkest point | 5.04 to 1 (pink end); 5.87 and 6.14 at the others | 3.53 to 1 (pink end); 3.96 (purple), 4.47 (indigo). The words are bold and 18.9 tall or more, so they count as large text, where the bar is 3 to 1. All pass |
| Small accent words #c4b5fd → #c084fc | 10.60 on the page, 9.80 on a card | 7.40 on the page, 6.63 on a card |
| Accent lines and fills #a78bfa → #a855f7 (need 3 to 1) | 7.19 on the page, 6.65 on a card | 4.94 on the page, 4.43 on a card |
| Cards #16151f → #1a1729 | secondary words 7.34, words 16.31 | secondary words 7.11, words 15.80 |
| Your pitch line #f0abfc → #f8b8fd | brightness 0.547, below a hit note's green (0.553) | 0.613, the brightest thing on the note map |

- No small text fell under 4.5 to 1, so I didn't lighten any single use. The contrast test ran on all 1345 rows with no low-contrast failures.
- Coaches stay blue and Canta stays purple, and they're still told apart.
- Every old color value is in one block in the colors file, so going back is one change.
- Before and after pictures, side by side, are in `web/docs/screens/look/build21/`. There are 6 screens: Home, Train, an exercise mid-sing, Learn a song, the profile, and Today's session step.

## 7. What I checked myself
**Part 0.** I read back both applied scripts myself:
- Robert's 5 exercises are numbered 0 to 4.
- Signed-in and signed-out people can't empty any public table: 0 such rights, read again today.
- Both scripts are marked "applied by Claude 19 Dec".
- Reordering Your exercises is on. Its check requires the new order to be written to the server, and the broken build where a move only changed the screen was caught.

**Part 1.**
- **A waiting take:** Save takes Start's place in the bottom row, and Hear it, Send to a coach and Try again are small links. Start comes back after Save or Throw away. Two broken builds were caught: Save in the quiet look, and Start kept while a take waits. Live: I sang a take on the test song, Save showed in the bottom row, and after Save, Start came back.
- **Note editing:** unchanged, as Robert asked.
- **The new check for anything under a pinned bar:** it scrolls every part of the page that scrolls and fails if anything tappable sits under the bar. It caught the edit screen's Save bar running over the page. Live, the edit screen scrolled to the bottom shows "Delete exercise" fully above the Save bar.

**Part 2.**
- **Drag back while paused:** live, a 160-pixel drag while singing moved nothing (0 seconds back). Paused, the same drag looked back 2 seconds. Resume snapped back to where it stopped (0 seconds back). The broken build where Resume carried on from the dragged spot was caught. The same works in Free sing and the song player (look-back suite, 5 of 5).
- **Your picture is top right on every screen except while singing.** Live, it showed on Learn a song, the song player, a lesson, Settings and the coach preview, and one tap opened the profile each time. It's hidden while an exercise or song plays, and back once paused. The new check fails any row that isn't mid-sing and has no picture. It ran on all 1345 rows, and the broken build with the picture only on the four tab screens was caught. Icons that sat top right (the add-a-student button, the gear) moved just left of the picture.

**Part 3.** Section 5.

**Part 4.** Section 6. The look suite passed 10 of 10 with the new color values.

**Part 5.**
- **5.1:** the plain-browser-button test ran on all 1345 rows. None found.
- **5.2:** the song player suite passed 20 of 20 after the split limit reset. Asked live, "Should I drink tea with honey before singing?" got an answer that makes no claim. It says it can only share what the lessons say, points to the water and everyday habits lesson, and suggests asking a coach or a doctor. The AI suite passed 30 of 30.
- **5.3, the two lock overlaps:**
  - On `sing-part-locked-in`, the lock chip no longer overlaps the door icon.
  - On `song-switch-locked-in`, the lock note sits beside the switch, not behind the note map. On the final check pass it was cut off again after a tap on Parts; fixed again, and both versions of the problem have a caught broken build.
  - The lock test now scrolls each lock into view, so a lock lower on the page is measured where a person would see it.
- **5.4, the odd rows:**
  - `start-note-out` was a wrong row. Goals in set-up are optional, so Next with nothing picked carries on to experience, and no note ever shows. It's replaced by `start-goals-none-out`, which shows that.
  - `library-empty-out` ended on the takes side because the Library remembers its side for the visit, and the row inherited the side from the row before it. A fresh visit opens on Songs, so each row now starts from a fresh visit.
  - "Fitted to 11 minutes" after 20 were picked was wrong: all of today's work takes 11 minutes, so nothing was fitted. It now reads "All of today's work: about 11 minutes." Its broken build was caught.
- **5.5:** I planted each missing state in a test build and photographed it. They're in the list as rows: a pitch that moves mid-note, server write failures, sound trouble ("Sound stopped"), billing, cancel plan (pausing, staying for a discount, canceled), plan ended, trial ended, a full take note, price lines, Team, Team AI, and the tour (replayed from Help, and its last step). All pass the screen tests. Two planted states needed fixes:
  - The full-takes note was drawn over the page header. It now sits in the page.
  - The plan-ended card was a second main button. It's now links, and its last-week line says the day once.
- **5.6, the one-off failures:** Practice a line, Today's session and Months passed all 3 time-stamped runs each. Free sing's one failing check measured the lag of the pitch readout with effects on against off. It turned out tighter than its own measure. With nothing changed (effects off both times), one opening's lag lands anywhere from 0.12 to 0.16 seconds, and it was 0.04 apart in 1 of 10 runs. With effects on it averages the same, 0.14 seconds over 11 runs. The check now allows two steps of its 0.02-second measure, and its broken build (readings held back when an effect is on) is still caught. The Free sing stop is in section 3.

**Part 6.**
- **Live walk, at 390 by 844, signed out and as the test singer.** Every screen in it passed the screen tests, with no page errors and nothing sent to the splitter. It covered:
  - Home, an exercise and Today's session in the new colors
  - pause, drag back and Resume
  - your picture on the five screens
  - a song take with Save in the bottom row
  - the edit screen scrolled to the bottom: the test singer was given a test exercise for this, deleted afterward, and 0 are left
  - Ask Canta opened, typed into, answered and closed by tapping the page
- **What Canta knows** now includes that Sign out signs out this phone only. Canta's new version is on the server, and it starts and answers.
- **The docs:** the actions list, the lines list, the reach check and the screen list are updated.
- **Picture-pass fixes, with broken builds caught:**
  - Practice a part's "Your takes" is a plain row instead of a card-shaped button above the main button.
  - The song player's Practice a line and Speak it are links instead of outlined buttons above Start.
  - The coach side's private note Save is a link instead of an outlined button beside Assign more.
  - The coach side's Send bar is pinned.
  - Sign out signs out this phone only. The old way signed the test singer out of every device, which the new check proved.
- **The two-main-buttons check now measures with the page scrolled to its end** when the main button is pinned. Before, it passed or failed depending on where the page sat.

## 8. The counts
- Commits since the Build 20 report: 24, plus this report.
- Screen-list rows: 1345 (50 new), all photographed and all passing on the final build.
- Broken builds: 1003 entries in all, 31 more than Build 20 (972). Every one I planted this build was caught.
- Unit tests: 825, all passing. Lint: 0 errors (6 before: 3 from Build 20, 3 new).
- Browser suites on the final build: 20 fully passing:
  - train 96, ai 30, songlines 30, part 23, freesing 22, song 20, mapsame 17, account 16, coachpreview 16, coachside 16, browser 15, mine 14, mine-edit 14, notemap 14, session 12, walkfix 12, look 10, streak 7, wording 6, lookback 5
  - programs passed 19 of 21 (section 3)
  - the other suites passed earlier in Build 21, on a build before the last screen fixes
- Database: 0 changes made by me. I read back 2 scripts and marked them applied.

## 9. My choices
- Sign out signs out this phone only, because signing out everywhere surprised the singer's other phones.
- The full-takes note sits in the page, not floating over the header.
- The plan-ended card's choices are links, so Home keeps one main button.
- The plan you're on shows a "Your plan" chip, not a button to buy it.
- A quick check's Next shows from the start of each question, greyed until you answer, so the page doesn't jump.
- Buttons in Ask Canta's sheet keep the typing box open, so the sheet doesn't jump while you type.
- The sound suites tap Try again first when a take is waiting, since Start is replaced by Save then.
- Your pitch line is #f8b8fd, the lightest of the pinks Robert allowed that measured brightest.
- Main button words are 18.9 tall and bold, so they meet the large-text rule.
- The old colors are kept in one block in the colors file.
- The Team confirm, the no-signal states and the performance wording were added as rows, each with a planted state.
- Free sing's Sound button is half the width, so it doesn't read as a second main button.
- Practice a part's "Your takes" is a plain row with an arrow.
- Practice a line and Speak it on the song player are links.
- The coach side's private note Save is a link.
- The coach side's Send bar is pinned.
- A song's lock note sits beside the Parts switch, in two lines if needed.
- The two-main-buttons check counts only the part of a button not hidden behind a pinned bar.
- That same check also measures with the page scrolled to its end when the main button is pinned.
- Free sing's effects check allows two steps of its 0.02-second measure, with the numbers that showed why.
- The coach preview test expects add-a-student just left of your picture, as Part 2 decided.

## What works
- Ask Canta opens as a sheet that never covers more than 60% of the screen, closes by tapping the page, and stays above the keyboard (live).
- While a take waits on the song player, Save is the one main button in the bottom row (live).
- A paused note map drags back to show what you sang, and Resume carries on from where it stopped (live).
- Your picture is top right on every screen except while singing, and opens your profile in one tap (live).
- Brighter colors everywhere, with every text and line passing its contrast rule.
- Nothing tappable sits under a pinned bar or under Ask Canta, at any scroll position, on any of the 1345 screens.
- Sign out signs out this phone only.

## What was measured
- Ask Canta with a long answer: 70% of the screen before, 60% now.
- Your pitch line's brightness: 0.547 before (below a hit note), 0.613 now (the brightest on the map).
- Main button words at their darkest point: 3.53 to 1, over the 3 to 1 needed for large words.
- Drag back, live: 0 seconds while singing, 2 seconds back while paused, 0 after Resume.
- Free sing's readout lag: 0.12 to 0.16 seconds per opening, the same 0.14 average with effects on or off.

## Not tried on a real phone
- Everything in this build. All of it was walked in a test browser at 390 by 844, not on a real phone.
- Above all: dragging the note map back with a finger, the Ask Canta sheet with a real keyboard, and the new colors in daylight.

## Your taps
1. Open the app, tap Train, pick an exercise, tap Start, then Pause: drag the note map to the right to see what you sang, then tap Resume.
2. Tap Ask Canta, ask a question, then tap the dimmed page above the sheet to close it.
3. Tap Sing, then Learn a song, open a song, sing a little and stop: Save is the big button at the bottom.
4. On any screen but a singing one, tap your picture top right: it opens your profile.
