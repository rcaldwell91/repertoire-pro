# Report, 4 Dec 2026, commit 817e7b0

Big build 3: Parts 1, 2 and 3. Part 4 was not built, as asked.

## Short version

- **Part 1, small fixes: done.**
  - Finishing a Learn lesson's check counts as a practice day. A check proves it: the streak went from 1 day to 2.
  - Finishing the whole of a day's program plan also counts.
  - "Judging yourself" now says what the paper found, cites it, and no longer says "needs source".
  - Test messages now have their own clean-up, for test accounts only.
- **Part 2, the program rules: done.** Your rules are copied word for word into the app's folder (web/docs/programs.md). The app checks every program against them, and a check fails if a program breaks any rule.
- **Part 3, programs in the app: built, no AI.**
  - Two programs, both marked "Draft for review": **Pitch and top range** (30 days) and **Foundations** (60 days).
  - Pick one from set-up or from Train. You must choose "By itself" or "Ask me first"; nothing is chosen for you.
  - The Today card shows the day's plan in order, ticks each part off, and shows "Day 3 of 30".
  - Each goal is tested on the first and last day. Progress shows the start, week 1, day 30 (and day 66 in a longer program), and now, at the same level only.
  - An optional check-in comes after the day's plan. A sore throat or a bad day makes tomorrow easier.
- **One database change is held.** A clean-up for the programs checks asked for your yes and got no answer. It is written and kept in the app's folder, not applied. Everything else went in.
- **I could not find your 3 Dec test program.** I looked in the app's folder and in Google Drive. I built Pitch and top range from the description in your message instead. Every choice I made is listed under Part 3.
- **Mistakes of mine, all caught and fixed:**
  - the Part 2 save went in with a small code error;
  - a check that could pass by luck of the clock;
  - I didn't rerun the exercises check after Part 3, so it still expected the Train page without the Programs button.
- **Checks:** every check of the new app passes on the final build, including 20 new programs checks (the table is at the end). Two older checks failed in the final run and pass now: the exercises check (it didn't know about the new Programs button) and Your takes (a test setting left over from an earlier run). Free sing stalled once in the full run and passed when rerun on its own. The old app's recorded-voice checks still fail on this machine, as in Build 2.
- **Broken builds:** all 10 made today were caught. One got past its check at first, and I fixed the check.
- **Live:** merged to main and checked: the live site's 29 files match this build, 0 differ (10:45 UTC, 4 Dec).

## What works

- **Part 1:**
  - a Learn lesson's check counts towards the streak;
  - "Judging yourself" matches its paper;
  - checks clear their own test messages.
- **Part 2:** every rule is in one document, and the app checks each program against it.
- **Part 3:**
  - choosing a program, with "By itself" or "Ask me first";
  - the Today card, with its day counter and ticks;
  - goal tests on the first and last day;
  - progress at the same level only;
  - the daily check-in, saved to your account;
  - an easier day after "Sore" or "Bad";
  - moving up offered (or done, with "By itself") after high scores on 3 sessions over 2 days;
  - ending a program, with a question first;
  - at the end of a 30-day program, an offer to start the next one.

## What was measured

- **Streak:** a test account's streak went from 1 day to 2 after finishing one Learn lesson's check, with nothing else saved that day.
- **The day is saved once.** The first version saved a finished day three times; the check found it, and now it's saved once.
- **Program timing:** every day of both programs is 13 to 17 minutes by the times set on each part. Each day is body and breath, warm-up, focus, song and cool-down, in that order. The full list, block by block, is in REPORTS/2026-12-04-programs.md.
- **Privacy:** the test singer's own coach can't read the singer's program or check-ins, and can't add a check-in for them. Nor can it read another account's. Signed out, nothing can be read.
- **Phone width:** the program pages fit at 360 pixels wide with nothing cut off.

## Not tried on a real phone

Nothing from today has been tried on a real phone:
- picking a program and starting it;
- the Today card's Start button, which runs the day's parts one after another;
- the check-in;
- the progress page.

## Your taps

1. Open the app and tap **Train**, then **Programs**.
2. Read both programs. Tap **Choose this one** on Pitch and top range.
3. Tap **By itself** or **Ask me first**, then **Start this program**.
4. Back on Train, the Today card shows **Day 1 of 30**. Tap **Start** to begin the day.
5. When every part is ticked, the check-in appears: tap one of each, then **Save**.
6. Tap **Your progress** on the card to see the goals.
7. Read the programs block by block in REPORTS/2026-12-04-programs.md. It's easier there than on the phone.

---

## Part 1. Small fixes

**What works now**
- **Lessons count as practice.** The streak already counted every saved result, and a lesson's check is saved as one, so it already counted. Now a check proves it, and a broken build that leaves lessons out gets caught.
- **The day's plan counts as practice.** When every part of the day's plan is done, the day is saved once as a result, whatever the plan held. "One session keeps the day" is unchanged.
- **"Judging yourself"** now says:
  - in one study, trained sopranos judged how in tune recordings of themselves and others were, and most rated their own singing as more in tune than it was;
  - the singers who sang most in tune were also better at judging themselves.

  Its two check questions ask exactly that. The citation is in its sources: Larrouy-Maestri, Wang, Vairo Nunes & Poeppel (2021), "Are you your own best judge? On the self-evaluation of singing", Journal of Voice. "Needs source" is gone. 11 other lessons still have no source.
- **Test messages:** checks now remove their own test messages. This only works between two test accounts, and only for messages from the last 6 hours. The database change went in and was read back.

**What was measured**
- The streak, 1 day to 2, as above.
- The message clean-up refuses anyone signed out, refuses anything older than 6 hours, and removes the check's own message.

**Not proven**
- I checked the paper against its summary and the publisher's news posts only; the full paper is behind a paywall. The Max Planck Institute's own record lists the print issue as 2023, volume 37, issue 4. The lesson gives 2021, the year it appeared online.

## Part 2. The program rules

**What works now**
- Your Part 2 is in web/docs/programs.md, word for word, along with your description of Pitch and top range.
- Every rule the app can check is a check on each program: goals, length, blocks, lighter blocks, steady steps up, the day's order and minutes, warm-up order, no big leaps or belting early, at most 4 choices, no minutes rewarded.
- The numbers you may want to tune are kept in one setting:
  - move up after 90% or more at the same level, on 3 sessions over 2 separate days;
  - after 3 "good" check-ins in a row, 2 sessions on 1 day is enough;
  - a day of 13 to 17 minutes;
  - a lighter block at least every 4 blocks;
  - a lesson on the 2nd and 5th day of each week.

**Choices I made (keep or drop)**
- **90% for "high scores".** From the research report's mark for moving up.
- **13 to 17 minutes for "about 15".** Each part may be up to 1.5 minutes off its time.
- **"ONE focus" allows up to 2 exercises for that one focus** (for example, a pitch slide and Match the note).
- **"Use it in a song" doesn't exist in the app.** The song part opens **Practice a line** or **Practice a part** instead, as your message allowed.

## Part 3. Programs in the app

**What works now:** see "What works" above.

**Choices I made for Pitch and top range (keep or drop)**
- "Lip-trill slides" is **Lip trills** at Beginner.
- "Mum five-note" is **Mum**, in the warm-up every day.
- "Falling 5-4-3-2-1 on noo" is **Descending five-tone**.
- The "1-3-5-8 arpeggio" (week 2) is **Lip trills** at Intermediate plus **Sing the interval** at Intermediate.
- "Top range" (week 3) is **Lip trills** at Advanced and **Bratty Nay**, kept light, with **Sirens** in that week's warm-up.
- "Held-note drill" (week 4) is **Hold the note**.
- The song is **Practice a line** (its steps go from "mum" to the words), and **Practice a part** for the longer section in week 4.
- **Body and breath** is Posture check and Steady hiss (your rules ask for 2 minutes of it).
- **Cool-down** is Humming. Straw work would need the singer to have a straw.
- **The weeks fall roughly on blocks:** week 2's additions start on day 7, week 3's on day 13, and week 4's on day 22. Days 18 to 21 are the lighter block.
- **Moving up is offered from day 15**, matching "week 3 offers moving up".
- **Theory, twice a week:** Note names; Half steps and whole steps; The major scale; Numbers 1 to 7; Jumps inside a key; What "this song is in C" means. Then three more: 1-3-5-8; Your range versus where your voice is comfortable; Choosing a key that fits your voice.
- **Goals:** more notes hit in Match the note at Beginner; a higher top note in the range check; 1-3-5-8 in tune in Sing the interval at Intermediate.

**Choices I made for Foundations (keep or drop)**
- 12 blocks of 5 days. Blocks 4, 8 and 12 are lighter.
- **In order:**
  - breath (Sustain);
  - clean starts (Wah and Mum);
  - your gears (Descending five-tone, Noo and Mee, with Sirens in the warm-up);
  - pitch (Match the note and the three-note run);
  - words (Vowels, Red leather, Peter Piper);
  - pitch and words together.
- **Goals:** a longer steady hiss; more of Mum landed; more notes hit in Match the note; the notes kept while saying Red leather.
- 17 lessons, about twice a week.

**Other choices (keep or drop)**
- The check-in is **two questions of three answers on one screen** (6 buttons). Your rule says at most 4 choices at once; I read the check-in as two choices of 3. Say if you want two screens.
- **A part ticks off from any result for that exercise today**, even one sung outside the plan.
- **The finished day shows in the coach's results** as "practice", like other results.
- **A program started signed out stays on that phone.** It doesn't move to the account on sign-in.
- **The plan's level for Sing the interval** is used only inside the plan; the singer's own choice stays for when they open it alone.
- **"By itself" moves you up and says so**, with no question. "Ask me first" offers 2 choices: "Move up" or "Keep at it".
- **When a goal isn't met at a checkpoint**, the next block brings that exercise back as a second focus.
- **After "Sore" or "Bad"**, the next day's focus drops one level, and no big leaps or belting are planned.

**Decisions needed**
1. Send me your 3 Dec test program if it exists somewhere I can't see, and I'll match it.
2. The check-in on one screen or two (above).
3. Your yes for the held programs clean-up (below).

**Held: the programs clean-up**
- It lets the checks remove the programs and check-ins they save on the three long-lived test accounts. It is for test accounts only, like the other clean-ups.
- It asked for your yes and got no answer, so it is written but not applied (web/scripts/db/2026-12-04-test-programs-cleanup.sql).
- Meanwhile, the programs checks run on a throwaway account that is deleted at the end, so nothing builds up.
- 5 ended programs and 1 check-in from my first runs stay on the test singer until it goes in.

## Draft words

All new words are drafts.

**Picking a program:** "Pick a program" · "A plan for each day, or your way." · "Draft for review" · "Its goals:" · "Choose this one" / "Chosen" · "Browse exercises yourself" · "No plan: pick what you like." · "When the plan should change:" · "By itself: Moves you up when ready, and says so." · "Ask me first: It offers to move you up." · "Pick one to start." · "A plan, not a coach." · "Start this program" · "Started. Saved to your account."

**Goals:**
- Pitch and top range: "Hit more notes, reach a little higher, and hear 1-3-5-8."
  - "By the end, you can hit more notes in Match the note, at the same level."
  - "By the end, you can sing a higher top note in the range check."
  - "By the end, you can sing 1-3-5-8 back in tune in Sing the interval."
- Foundations: "Breath, clean starts, your gears, pitch and words: one at a time."
  - "By the end, you can hold a steady hiss for longer."
  - "By the end, you can land more of the notes in Mum, at the same level."
  - "By the end, you can hit more notes in Match the note, at the same level."
  - "By the end, you can keep the notes while saying the words in Red leather."

**Today card:** "Day 3 of 30" · "Focus: Pitch" · "Today includes your goal tests." · "Easier today, after yesterday." · "Start" · "Start the cool-down" · "Your hardest line: Practice a line" · "A longer section: Practice a part" · "I've done this" · "Lesson: Note names" · "✓ Done" · "Done for today." · "Later, if you like: a quiet set." · "Pitch: move up to Intermediate, or keep going?" · "Move up" / "Keep at it" · "Program finished." · "Next: Foundations?"

**Check-in:** "How was today?" · "Today felt: Good / Okay / Bad" · "Your throat: Fine / A bit tired / Sore" · "A note, if you like" · "Save" · "Not today" · "Tap one of each to save." · "Rest it today. Tomorrow will be easier."

**Progress:** "Your progress" · "At the same level, start against now." · "At the start" · "Week 1" · "Day 30" · "Now" · "Not measured yet" · "End this program" · "End it? Your results stay." · "End it" / "Keep going"

## Part 4. Not built

As asked: no AI-built plans, no AI assistant, no AI help answers, no weekly wrap-up or monthly measure screens, no reminders, no rewards.

## Other bugs noticed (not fixed)

1. **The Delete my account screen doesn't list programs and check-ins.** They are deleted with the account. The programs check proves it on its throwaway account, which is deleted at the end with its program and check-ins. But the list of what goes doesn't name them. It's a one-line words change; I left it for your yes, since that screen's words were settled in Build 1.
2. **The old app's recorded-voice checks fail on this machine.** This is the same as in Build 2. The old app is frozen and unchanged since 22 Oct. The likely cause is this machine's newer browser; *not proven*.
3. **The readout delay check moves from run to run** (from Build 2): it passed again today.
4. **Free sing's check stalled once in the full run, then passed 22 of 22 on its own.** In the full run it stopped at the Sound panel: the panel hadn't opened 5 seconds after the tap. The same stop happened once in Build 2. Free sing hasn't changed in this build. The cause is *not proven*. The check also doesn't say "the panel didn't open"; it stops with a vague error, so it should say so plainly.
5. **The checks folder isn't linted**, and one old lint note remains in the exercise screen. Both are old.

## Mistakes (logged)

- **Mine: the Part 2 save went in with a small code error** in its own check file. The command that saved it didn't stop when the type check failed. I fixed it in the next save. Rule: stop the chain on the first failure.
- **Mine: a check that could pass by luck of the clock.** The progress check's test scores were timed from the clock, so which score was newest depended on when it ran, and a broken build ("progress compares across levels") passed. The test scores are now seconds apart in a fixed order, and the broken build is caught.
- **Mine: the exercises check wasn't rerun after Part 3.** Part 3 put a Programs button on the Train page, and that check expects only the Today card and the categories there, so it failed in the final run. The check now expects the button. It's the same slip as in Build 2: I reran only the new checks after a part, not every older check that looks at a changed page.
- **Found by a check, not me: the finished day was saved three times.** Fixed before saving the part.
- **A check that left something behind (older, found today).** The Your takes check failed because a run on 4 Dec at 02:10 UTC stopped partway, after choosing a different take as a test song's "Before" on the test account. The check never cleared that choice, so the next run started with the wrong Before. The checks' take clean-up now clears the test singer's Before choices too, for that test account only and through its own sign-in.

## All checks

| Check | Result |
|---|---|
| Quick checks (types, lint, 504 unit checks) | Pass (1 old lint note) |
| Programs (new) | 20 of 20 |
| Learn tab | 21 of 21 |
| Main browser | 15 of 15 |
| Android | 28 of 28 |
| Library | 7 of 7 |
| Note map | 14 of 14 |
| Learn a song | 19 of 19 |
| Takes | 21 of 21 (rerun after the clean-up fix) |
| Volume | 13 of 13 |
| Free sing | 22 of 22 when rerun on its own; it stalled at 4 of 22 in the full run (Other bugs 4) |
| Sign-up and set-up | 20 of 20 |
| Account, downloads, Team | 11 of 11 |
| Practice a part | 9 of 9 |
| Practice a part on a real voice | 6 of 6 |
| Streak and drafts | 7 of 7 (1 new: a lesson day) |
| Old app's coach screens | 4 of 4 |
| Exercises | 94 of 95 in the full run; the 1 (the Train page) passes after the fix, 4 of 4 rerun |
| Practice a line | 29 of 29 (rerun after the clean-up fix: 29 of 29) |
| Your takes | 17 of 17 after the clean-up fix (6 of 17 before) |
| Security | 11 of 11 (1 new: test messages cleared) |
| Loudness | 16 of 16 |
| Old app | File check, tour, taps, map pass; Learn a song, scoring and reading pass. Singer 3 failed, placement 7 failed, mic flow 3 failed: the same as Build 2 (Other bugs 2) |
| Broken builds made today | 10 of 10 caught (one only after its check was fixed) |
| Test data left | 0 throwaway accounts, 0 test messages, 0 test Before choices; 5 ended programs and 1 check-in on the test singer (held clean-up); you hold the only role |
| Live site | 29 files, 0 differ from this build (10:45 UTC) |
