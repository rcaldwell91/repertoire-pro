# Report, 4 Dec 2026, commit c791e46

Big build 4: Parts 1 to 4, each its own save and checks.

## Short version

- **Part 1, small fixes: done.**
  - The programs clean-up is in the database, after two dry runs. The programs check is back on the long-lived test accounts and cleans up after itself.
  - Lesson sources stay stored with each lesson and never show on screen. They were already hidden; a new check now confirms it on all 63 lessons. The review pages (REPORTS/2026-12-03-learn) still list every source.
  - "Judging yourself" is no longer its own lesson. Its point and its paper are now in "Sharp, flat or on" and "Working with a coach". No account had results for it, and no program used it.
- **Part 2, the weekly wrap-up: built.** After each week, a card on Train offers it: Open it, or Not now. Inside:
  - wins first;
  - how they showed up, with missed days called rest days;
  - their own 1 to 5 rating of the week;
  - an easier next week after a hard one;
  - a range retest about once a month.
- **Part 3, month by month: built.** One page, reached from the wrap-up and from Your progress. It shows only what has enough data, like with like; otherwise it says "Not enough yet."
- **Part 4, Day 1 versus now: built.** On day 1, the Today card asks for a first take. At week 1, day 30 and day 66 it asks for a new one, then plays both, one after the other, with both scores.
- **Two database changes are held** (each asked for your yes and got no answer):
  1. the table that keeps the weekly rating on the account; until then the rating stays on the singer's phone, and the page says so;
  2. removing 63 old test results left on the test singer on 3 Dec.
- **Four bugs found and fixed:**
  - With "By itself", a move up sometimes happened without saying so (Build 3's code).
  - The wrap-up could take a rating before it knew about the program. Then nothing eased, and for a moment it showed the wrong week.
  - Month by month and the wrap-up dropped 0% scores, which raised averages.
  - Day 1 versus now played nothing when a take had just gone up to the account.
- **Checks:** every check of the new app passes on the final build, including 40 new ones (15 for the wrap-up, 13 for month by month, 11 for Day 1 versus now, and the sources check) (the table is at the end). The old app's recorded-voice checks still fail on this machine, as in Builds 2 and 3.
- **Broken builds made today:** all 27 made today were caught: Part 1 has 1, Part 2 has 11, Part 3 has 8, Part 4 has 7. The 18 older Learn and programs ones were rerun after Part 1 and all caught. One wrap-up broken build couldn't work as first written, so I rewrote it. One month-by-month broken build got past its check at first, which led to the 0% bug fix.
- **Live:** merged to main and checked: the live site's 29 files match this build, 0 differ (21:19 UTC, 4 Dec).

## What works

- **Part 1:**
  - the programs clean-up;
  - no lesson shows its sources;
  - the folded lesson.
- **Part 2:**
  - the wrap-up card on Train, optional;
  - wins first;
  - days practiced against the plan, the rest called rest days;
  - the 1 to 5 rating, kept on the phone for now;
  - an easier week ("By itself" does it, "Ask me first" asks);
  - the monthly range retest offer;
  - weeks counted from sign-up when there's no program.
- **Part 3:**
  - month by month for pitch, range, breath, days a week, ear and theory, song accuracy, and comfort and confidence;
  - a month shows only with enough behind it.
- **Part 4:**
  - the first-take ask;
  - the checkpoint compare on Today and on Your progress;
  - both takes heard, one after the other.

## What was measured

- **Programs clean-up dry runs:**
  1. As it stood, it removed nothing, because the leftovers were 9 hours old and it only reaches back 6.
  2. With a fresh test run and check-in added, it removed exactly those 2, refused rows over 6 hours old, and refused a non-test account.

  Then it went in and was read back. The 5 old program runs and 1 check-in were removed once by hand, after a dry run predicting 5 and 1 down to 0 and 0, which matched.
- **Sources:** all 63 lessons keep their sources; none shows on screen.
- **Wrap-up:** in the check, a best of 85% against 60% before, at Beginner. The higher Intermediate score wasn't compared. "You practiced on 3 of 7 days. The other 4 were rest days."
- **The easier week:** offered only for a low rating together with low scores (at least 3 scores, averaging under 60%). It wasn't offered for:
  - a good rating with good scores;
  - a low rating with good scores;
  - a good rating with low scores.
- **Month by month:**
  - Match the note at Beginner showed 60% then 75%; Intermediate was listed on its own.
  - A month with only 2 sessions showed no number.
  - Signed out, with nothing kept, all 7 measures said "Not enough yet" and showed no value.
- **Day 1 versus now:** "Day 1: 62% right notes" and "Now: 78% right notes". Both recordings (2.25 s and 3.5 s) played, one after the other, each over its piano notes. Opening the exercise from the card kept no take until Save take was tapped.

## Not tried on a real phone

Nothing from today has been tried on a real phone:
- the wrap-up card and page;
- the 1 to 5 taps (five buttons in a row at 360 wide; set to at least 44 px each, not measured on a phone);
- month by month;
- keeping a first take, and hearing both takes, one after the other, through headphones.

## Your taps

1. Open the app, tap **Train**. If a week has passed since you started a program (or since you signed up), there's a card: **Your week … wrap-up**. Tap **Open it**.
2. Read **Your wins**, then **How you showed up**. Tap a number for each of the two questions, then **Save**.
3. Tap **Month by month** at the bottom.
4. Back on Train: **Programs**, start one, then on the Today card tap **Sing Match the note**, sing, and tap **Save take**. A week later, the card asks for another take, then lets you hear both.

---

## Part 1. Small fixes

**What works now**
- **Programs clean-up: applied.** Checks can now remove the program runs, check-ins (and, once its table is in, weekly ratings) that they save on the three test accounts, from the last 6 hours, and nothing else. The programs check is back on the long-lived test singer, coach and outsider. It passes 20 of 20 and leaves nothing behind. All 9 of its broken builds were caught again on those accounts.
- **Sources: kept, hidden.** The app never showed them; the new check visits every lesson to make sure. A broken build that shows them is caught. The review pages keep each lesson's Source line, with a note that it isn't shown in the app.
- **"Judging yourself": folded in.**
  - "Sharp, flat or on" now says: "Even trained singers misjudge **their own** tuning: in one study, most professional sopranos rated their own singing as more in tune than it was. So trust the note map for where a note landed, and a coach's ears for the rest."
  - "Working with a coach" now says: "Your own ears are not the whole picture either. Even trained singers misjudge their own tuning, so the note map shows where each note landed, and a coach hears the rest."
  - Both list the paper (Larrouy-Maestri et al. 2021, Journal of Voice) in their hidden sources.
  - 63 lessons now.

**Not seen from here:** a Judging yourself result kept only on someone's phone and never sent would still be there. No account has one.

## Part 2. The weekly wrap-up

**What works now:** see "What works". Choices I made (keep or drop):
- **When:** the card shows on Train once 7 days have passed since the program's first day, or since sign-up with no program. Signed out with no program, the weeks count from the first day the phone kept anything. Only the week just finished is offered; Not now puts it off until the next week ends.
- **Wins:**
  - **A new best:** better than every earlier score at the same exercise and level.
  - **Up from last week:** this week's average beat last week's, with at least 2 sessions in each.
  - Scored by pitch (%), or by seconds for Steady hiss and Long soft notes.
- **Planned days:** a program plans every day it runs, so a full program week is 7. With no program it says "of 7 days" and leaves out the plan line.
- **A hard week:** comfort or confidence at 2 or less, and the week's scores averaging under 60% over at least 3 sessions. Then the next program week is easier: the focus is a level lower, with no big leaps or belting. "By itself" does it and says "Next week will be easier."; "Ask me first" asks, with 2 choices. On the Today card that week: "An easier week, after last week."
- **The range retest:** offered when the last range test is 28 or more days old (or there's none), at most once every 28 days. It opens the range check; the test itself is unchanged.
- **Every number is in one setting** (the tuning file) to adjust.

**Decisions needed**
1. **The 1 to 5 rating is 5 choices.** Your program rules say never more than 4 choices at once, and this brief says 1 to 5. I followed the brief. Say if you want 1 to 4, or words.
2. **Your yes for the held weekly ratings table.** Until it's in, a rating lives only on that phone.

**Held: the weekly ratings table** (web/scripts/db/2026-12-04-weekly-ratings.sql). The dry run asked for your yes and no answer came. The table is private to each singer: no coach, and nobody signed out, can read it. Read the file to see the rest.

## Part 3. Month by month

**What works now:** see "What works". Choices I made (keep or drop):
- **Months are calendar months**, the last 6.
- **An average needs 3 sessions in that month** (the same setting): pitch, ear and theory, and song accuracy. A range test or a timed hold is one sure number, so one is enough.
- **Pitch** is one list per exercise and level.
- **Range** is the last range test of each month. Range tests didn't keep a history before today, so each range test now also saves its notes as a "Range check" result. It shows from now on.
- **Breath** is the longest Steady hiss or Long soft notes hold of each month, per exercise.
- **Days a week** counts only months with a full week to count (from sign-up).
- **Ear and theory** is the Learn checks in those two areas only.
- **Comfort and confidence** average the weekly ratings.

## Part 4. Day 1 versus now

**What works now:** see "What works". Choices I made (keep or drop):
- **The day-1 exercise** is each program's first goal scored by pitch: Match the note in Pitch and top range, Mum in Foundations.
- **The ask shows in the first week** until a first take of it is kept. A take is kept only when the singer taps Save take.
- **At each checkpoint day** (7, 30 and 66), the card asks for a new take of the same exercise, then shows both scores and plays both. Your progress shows the same at each checkpoint reached.
- **What I reused from Library:** the way Library plays an exercise take over its own piano notes, the stored take and its score, and playing two recordings one after the other (as for Speak it, then sing it). **What I didn't reuse:** the song page's "Next to your Before", because it lines a take up against a song inside Learn a song, which this build doesn't touch.

## Draft words

All new words are drafts.

**Wrap-up:** "Your week {n} wrap-up" · "Your week in one place, if you like." · "Open it" · "Not now" · "Week {n}" · "Your wins" · "A new best: 85%" · "Your best before: 60%" · "Up from last week: 75% on average" · "No new bests this week." · "Beat an earlier score, same level." · "How you showed up" · "You practiced on 3 of 7 days." · "The other 4 were rest days." · "Exercises done: 4. Lessons done: 1." · "Whole plan done: 1 of 7 days." · "How did this week feel?" · "How comfortable did your voice feel?" · "How confident do you feel?" · "1 is not at all, 5 is very." · "A note, if you like" · "Tap one of each to save." · "Saved to your account." / "Kept on this phone." · "A hard week. Make next week easier?" · "Easier next week" · "Keep the plan" · "Next week will be easier." · "The plan stays as it is." · "About a month on. Retest your range?" · "Retest my range" · "Month by month" · "Nothing yet. Check back after your first week." · "An easier week, after last week."

**Month by month:** "Month by month" · "Month against month. Same exercise, same level." · "Pitch accuracy" / "Share of notes hit." · "Range" / "Lowest and highest note, from your range tests." · "Breath" / "Your longest, each month." · "Days practiced" / "Days a week, on average." · "Ear and theory" / "Your Learn check scores." · "Song accuracy" / "From Practice a line." · "Comfort and confidence" / "Your own weekly ratings, out of 5." · "Not enough yet." · "Shows after 3 sessions at one level." · "This shows after a range test." · "This shows after a timed hold." · "This shows after a full week." · "This shows after you rate a week." · "One month so far. Change shows next month." · "Nov 2026: 75%" · "C3 to G4" · "2.5 days a week" · "Comfort 2.5, confidence 3.5" · "Account not reached: this phone only."

**Day 1 versus now:** "Day 1: keep a take of Match the note." · "Sing it, then tap Save take." · "Sing Match the note" · "✓ Your first take is kept." · "Day 1 versus now" · "Sing Match the note again, and keep it." · "Day 1: 62% right notes" · "Now: 78% right notes" · "Hear both, one after the other" · "Stop" · "A take couldn't be loaded. Try again."

**Lessons:** the two new paragraphs are under Part 1.

## Held, waiting for your yes

1. **The weekly ratings table:** Part 2.
2. **Removing 63 old test results** on the test singer, from 3 Dec, 21:01 to 21:54 UTC. They're too old for the 6-hour clean-up.
   - What they are:
     - Tension check 7, Posture 4, Range check 4;
     - Straw 3, Chew and hum 3, Cheek puffs 3;
     - Practice a line 7;
     - Mum (Intermediate) 11;
     - Sing the interval 2;
     - Match the note 5 (at three levels);
     - Match the tone 2;
     - Farinelli 2, Breath pulses 2, Vibrato 3;
     - Hold the note, Long soft notes, Siren, Neck release and Resting note, 1 each.
   - Which run left them: *not proven*. The exercise names look like the exercises check's and Practice a line's, from Build 2's final run.
   - Until they go, the month-by-month check compares only the months it set up (October and November), and checks "Not enough yet" signed out.

## Other bugs noticed (not fixed)

1. **The old app's recorded-voice checks fail on this machine** (singer 3, placement 7, mic flow 3), the same as in Builds 2 and 3. The old app is frozen and unchanged. The likely cause is this machine's newer browser; *not proven*.
2. **A check left 63 results on the test singer on 3 Dec** (held, above). Which one is *not proven*.
3. **The Delete my account screen doesn't name programs, check-ins or (once in) weekly ratings**, though they go with the account. This was listed in Build 3, and its words still wait for your yes.
4. **The weekly wrap-up card shows every week for every signed-in singer**, including those who never practice. That's what the brief asks ("from sign-up if no program"), but you may want it only after a week with some practice.
5. **The checks folder isn't linted**, and one old lint note remains in the exercise screen. Both are old.

## Mistakes (logged)

- **Mine: a crashed Learn check.** My new sources check reused a name already in that file, so the first run stopped before any check ran. Renamed; it now passes. Rule: run the file's syntax check before a long run (now done each time).
- **Mine: a sources check that first flagged ordinary words.** Short source names like "major" also appear in lesson text. I narrowed it to real source text, and the broken build that shows sources is caught.
- **Mine: lesson text with stray backslashes** in the new paper lines (a lint error). Fixed before saving.
- **Mine: the first database dry run failed** (it read accounts under the wrong role). The second, written properly, is the one that asked for your yes.
- **Mine: a broken build that couldn't work** ("wins not first" changed a style, not the order). Rewritten to really swap the cards; caught.
- **Mine: 0% scores dropped** in my own month and week sums. Found because a broken build got past its check. Fixed, with a unit test that fails without the fix.
- **Mine: the wrap-up took a rating before it knew the program**, and **Day 1 versus now lost its takes' addresses on a reload.** Both found by their own checks; both fixed and rechecked.
- **Mine: a process search that matched itself.** I thought a broken build was running when it wasn't, and held a save for nothing. No harm done.
- **Mine: a broken-build count of 37 in my draft report.** The right count is 27 made today, plus 18 older ones rerun. Caught while writing it.

## All checks

| Check | Result |
|---|---|
| Quick checks (types, lint, 518 unit checks) | Pass (1 old lint note) |
| Programs | 20 of 20 (now on the long-lived test accounts) |
| Weekly wrap-up (new) | 15 of 15 |
| Month by month (new) | 13 of 13 |
| Day 1 versus now (new) | 11 of 11 |
| Learn tab | 22 of 22 (1 new: sources never shown) |
| Main browser | 15 of 15 |
| Android | 28 of 28 |
| Library | 7 of 7 |
| Note map | 14 of 14 |
| Learn a song | 19 of 19 |
| Takes | 21 of 21 |
| Volume | 13 of 13 |
| Free sing | 22 of 22 |
| Sign-up and set-up | 20 of 20 |
| Account, downloads, Team | 11 of 11 |
| Practice a part | 9 of 9 |
| Practice a part on a real voice | 6 of 6 |
| Streak and drafts | 7 of 7 |
| Old app's coach screens | 4 of 4 |
| Exercises | 95 of 95 |
| Practice a line | 29 of 29 |
| Your takes | 17 of 17 |
| Security | 11 of 11 |
| Loudness | 16 of 16 |
| Old app | File check, tour, taps and map pass; Learn a song, scoring and reading pass. Singer 3 failed, placement 7 failed, mic flow 3 failed: the same as Builds 2 and 3 (Other bugs 1) |
| Broken builds | 27 made today, all caught (one only after the 0% fix); the 18 older Learn and programs ones rerun and caught |
| Test data left | 0 throwaway accounts, 0 program runs or check-ins, 0 test results or takes from today, 0 Before choices; the 63 old results from 3 Dec (held); you hold the only role |
| Live site | 29 files, 0 differ from this build (21:19 UTC) |
