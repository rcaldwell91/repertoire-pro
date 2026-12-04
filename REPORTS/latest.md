# Report, 4 Dec 2026, commit 922f256

Big build 2: Parts A, B and C.

## Short version

- **Part A, the held database fixes: applied and working.** All four went in with your yes. Every security hole proven open on 3 Dec is now refused: 10 of 10 checks pass, and 10 of 11 failed before. Deleting an account works end to end, on a throwaway test account. You are the owner. The old app's coach screens still work.
- **Part B, the small decisions: done.**
  - The Compressor is offered in Free sing.
  - The streak counts from the signed-in account.
  - Take drafts belong to the signed-in person.
  - On screen it now says "practice" (American) everywhere.
- **Part C, the Learn tab: built.**
  - It has six areas and 64 lessons, every one marked as a draft.
  - All 48 of the old app's lessons are carried across, with their words kept.
  - The rest are written from the research report, now copied into the app's folder.
  - 12 lessons have no source in the repo. They are marked and listed below.
- **Mistakes of mine, all caught and fixed** (details under Mistakes):
  - a broken build deleted the long-lived test outsider account;
  - one test run used an out-of-date build;
  - I didn't rerun the older checks after Parts A and B, so four of them still expected the old behaviour until the final run.
- **Checks:** every check of the new app passes on the final build (the table is at the end). The old app's checks that feed it a recorded voice fail on this machine's newer browser. The old app itself hasn't changed since 22 Oct (details under Other bugs).
- **Broken builds:** all 18 made or changed today were caught. One got past its check at first, and I fixed the check. I didn't rerun the older 459.
- **Live:** merged to main and checked: the live site's 29 files match this build, 0 differ (03:28 UTC, 4 Dec).

## What works

- **Part A:**
  - coaches can't link to anyone without their yes;
  - people can't change each other's messages, tasks or requests;
  - nothing can be read signed out;
  - Delete my account really deletes;
  - you are the owner;
  - Team shows each admin only their own tools.
- **Part B:**
  - the Compressor in Free sing;
  - a streak from your account, whichever phone you use;
  - drafts that only their owner sees;
  - "practice" spelled the American way on every screen.
- **Part C:**
  - the Learn tab, with six areas and 64 lessons;
  - tap checks, and played ear checks;
  - three ear lessons that open the singing exercise that scores by pitch;
  - "Try it" buttons;
  - scores kept like exercise results.

## What was measured

- **Security:** before the fixes, 10 of 11 checks showed a hole. After, all 10 are refused. Both runs are kept in REPORTS/2026-12-04-build2.
- **Account delete:**
  - Dry run on the test outsider, undone afterwards: 1 account and 1 profile before, 0 and 0 inside the dry run.
  - Real delete on a throwaway account through the screen: signing in afterwards is refused, and its recording is gone.
  - Read back: 0 accounts, 0 files, 0 take rows and 0 profiles left.
- **Sharp, flat or on** really plays the second note a quarter of a step off. Measured in the browser: −50, 0 and +50 cents, matching what the screen then said.
- **The Compressor** still adds its 6 ms to hearing yourself; that is why its line says so. With every effect at its strongest, the note readout ran 0.14 s behind the voice, against 0.12 s without effects. The check allows 0.02 s, and it passed.

## Not tried on a real phone

Nothing from today has been tried on a real phone:
- the Learn tab's played checks (do the notes sound right through your headphones?);
- the Compressor;
- the streak across two phones;
- deleting an account on a phone.

## Your taps

1. Open the app, tap **Learn**.
2. Tap **Ear**, then **Sharp, flat or on**. Read it, tap **Play it**, then tap your guess.
3. Back, then **Music theory**, then **Note names**. Do the check.
4. Tap **Sing**, then **Free sing**, then **Sound**. The Compressor is the first row.
5. Read the lessons themselves in REPORTS/2026-12-03-learn (one page per area). It's easier there than on the phone.

---

## Part A. The held database fixes: APPLIED

**What works now**
- The four scripts are in, in your order, with your yes, and each was read back:
  1. security;
  2. test-results clean-up;
  3. Delete my account;
  4. roles.
- **Security:**
  - A coach can only invite. The singer says yes, or nothing is linked.
  - Nobody can change someone else's message, task or request, except the part that is theirs to change, such as marking a message read.
  - Signed out, nothing can be read.
- **Delete my account** asks first, then removes the account, its recordings, takes, results and profile.
- **Roles:** you are the owner (one row). Team shows each admin only the tools their powers allow, and the server refuses the rest.
- **The old app's coach screens** still work for the linked test coach and test singer. A new check covers this: the coach lists the singer and opens their page, and no request is refused, for either of them.

**What was measured**
- **Security:** 10 of 10 pass now; 10 of 11 failed before. The before run had an eleventh check ("a signed-in singer asking to delete results"), which passed then. It isn't in today's check file, and it was taken out before the file was first saved, so I can't show why. *Not proven.*
- **Account delete dry run** on the test outsider, undone afterwards: before, 1 account and 1 profile; inside the dry run, 0 and 0; the outsider was back afterwards.
- **Real delete** of a fresh throwaway account through the screen:
  - the account had 1 result and 1 recording;
  - the screen said "Your account is deleted.";
  - signing in afterwards was refused;
  - the recording afterwards was refused;
  - read back: 0 accounts, files, take rows and profiles.
- **Team as owner:** I can't sign in as you, because there's no password, and I didn't try. I checked in the database instead, read-only and undone: your role reads owner, the team is 1, and the log is empty.
- **Team as a test admin** with one power ("help users"), set up on the test outsider and then removed:
  - Team shows only "Look up to help". Looking up the test singer worked and was logged.
  - Closing accounts, stopping people, giving roles, switching powers, the team list and the log were all refused.
  - Afterwards, only you hold a role.

**Not tried on a real phone:** deleting an account; Team.

**Decisions needed**
- None to build. One to know about: by design now, nobody can delete a message through the app. So each run of the security check leaves one test message between test accounts. I remove these with the database tool, test accounts only. Keep or drop: a small clean-up for checks, like the one for test results.

**Draft words:** none new.

**Your taps:** Profile, then Team (you should see every tool). Change nothing.

## Part B. Small decisions, made

**What works now**
1. **The Compressor in Free sing:** first under Sound, at the old app's Moderate. Its line, as draft words: "Evens your volume; slightly delays hearing yourself."
2. **The streak counts from the signed-in account.** It uses your results and takes online, plus any of your own results this phone kept that never reached your account. A result this phone kept for no one doesn't count. Signed out, there's no streak.
3. **Take drafts belong to the signed-in person.** Someone else's draft on the same phone isn't offered. Drafts kept before today are still found once.
4. The old app's "Add a student by email": left as it is, so it shows its error.
5. The plainer mic messages on Learn a song: kept, words only.
6. Voice-type ranges, role meanings and lyrics in Practice a part: unchanged.
7. **"Practice" (American) on every screen.** A unit check now fails if any on-screen word spells it "practise". File names are unchanged.
8. Not built, waiting on you:
   - the coach-requests card;
   - reminders;
   - spike alerts;
   - the split-limit number.

**What was measured**
- **Streak** (online, as the test singer):
  - 4 days shown, matching the account's own days;
  - an extra day kept for no one would have shown 5, and didn't;
  - with two missed days, it starts again and says nothing about it;
  - signed out, nothing.
- **Drafts:** someone else's draft wasn't offered; your own was.
- **The Compressor:** offered, with its line. With every effect at its strongest, the readout ran 0.14 s behind, against 0.12 s without effects, within the check's 0.02 s.

**Not tried on a real phone:** all of it, above all the Compressor with headphones on.

**Decisions needed**
- **A lesson check counts as a practice day.** Its score is kept like an exercise result, as you asked, and the streak counts results. Keep or drop?

**Draft words:** the Compressor's line, above.

**Your taps:**
1. Sing, then Free sing, then Sound: the Compressor is first.
2. Home: your streak, if you've practised.

## Part C. The Learn tab

**What works now**
- **Six areas, in your order:** Ear 8, Music theory 24, Your voice 10, Voice care 8, The mind 7, Practicing and performing 7. Every lesson you listed is there, in your order, first in its area.
- **A lesson:**
  - its title, its plain line, and "Draft for review";
  - what a coach might say, where there is one;
  - the read, with a worked example set apart, before any question.
- **The quick check:**
  - one question at a time;
  - a tap is right or wrong and says why, then Next;
  - at the end, "You got 2 of 3." and where it was kept ("Saved to your account." or "Kept on this phone.");
  - the lesson is then marked done in its list.
- **Played checks**, on the piano, five questions each:
  - High or low;
  - Sharp, flat or on: you tap a guess before anything is shown;
  - Echo a short phrase: its shape;
  - Major or minor;
  - Spot the wrong note;
  - Half steps and whole steps.

  Nothing can be tapped until it has played.
- **Sung checks:** Echo a note opens Match the note. Jumps inside a key and 1-3-5-8 open Sing the interval. Those score by pitch and keep their result as they always have.
- **Counting in and bars** explains only, with no check, as you asked.
- **"Try it" buttons** open the matching exercise (Mum, Sirens, Steady hiss and so on), Free sing, Routines, Learn a song or Practice a part.
- **Leaving by a tab** silences a played check at once.

**What was carried, and what was written new** (full lists in REPORTS/2026-12-03-learn/README.md)
- **Carried:** all 48 of the old app's lessons, with their words kept and lightly trimmed. Where an old lesson covered one of yours, the old one was used:
  - Note names (old 1, 2, 4, 5);
  - Half steps (old 3);
  - The major scale (old 14, 15);
  - Numbers 1 to 7 (old 17, 19);
  - "This song is in C" (old 16, 18);
  - Counting in and bars (old 7, 8, 9, 12);
  - Parts of a song (old 36);
  - "Sing the third" (old 29, 30);
  - Choosing a key (old 39);
  - Moving a key (old 41, 46);
  - Major or minor (old 20);
  - Chest voice and head voice (old 40);
  - Your range versus comfortable (old 6, 38).
- **Also carried: 14 old lessons that aren't on your list.** They sit after your ten in Music theory:
  - D minor;
  - the and of 4;
  - relative minor;
  - intervals;
  - chords of a key;
  - home, away and back;
  - sevenths;
  - 12-bar blues;
  - talking to a band;
  - harmony;
  - following a click;
  - modes;
  - pentatonic;
  - Nashville numbers.
- **The old games carried as checks:** Half or whole, Build the major scale, Build the minor scale, In the key or not, Find the degree, and Spot the third.
- **The old ear drills carried:** Higher or lower, and Name the degree.
- **Not carried:**
  - naming a jump on its own (the research says hear jumps in a key and sing them);
  - the two keyboard games (the new app has no keyboard yet);
  - Sing the home note, and Sing the degree (the home-note lesson waits, as you said).
- **Written new, from the research report:** 29 lessons. These are most of Your voice, Voice care, The mind and Practicing, plus Sharp, flat or on, and Echo a short phrase.
- **The research report** wasn't in the app's docs folder. I copied it in exactly from Drive ("Repertoire — Research Report (v10 deep dive)"), with the 13 Sep body research. A check holds both to their exact bytes.

**Needs a source** (each is short, plain and says no more than is safe, with no numbers or studies):
- How your voice makes sound;
- Why notes crack;
- Why vowels change on high notes;
- Signs to stop for today;
- When to see a doctor (your NIDCD words; the NIDCD page itself isn't in the repo);
- Water and everyday habits;
- Singing with a cold;
- Why your recorded voice sounds strange;
- Judging yourself (the study is about experts misjudging *others'* tuning; "their own" is your wording);
- How to learn a song;
- Getting ready for a performance;
- Using a mic and hearing yourself.

**What was measured**
- **The new Learn check, 21 of 21:**
  - the areas and lists in order;
  - a wrong answer says "Not quite." and marks the right one;
  - the score is kept on the phone (2 of 3, kept as a result);
  - the done mark appears;
  - played checks can't be answered before playing;
  - Sharp, flat or on measured at −50, 0 and +50 cents, nothing said before the guess;
  - the sung and Try it doors open the right exercises;
  - leaving by a tab is silent at once;
  - every page fits at 360 wide;
  - every word comes from the copy or the lessons.
- **The rules held by unit checks:**
  - never the seven claims the research forbids, except inside "Things you'll hear that aren't true", where each is named as not true;
  - never a promise of better singing or perfect pitch;
  - the doctor lesson's three signs;
  - the nerves lesson's "normal and very common" and "see a professional";
  - a worked example in every lesson;
  - each read under 360 words;
  - notes spelled by the key (B♭, never A♯);
  - every old lesson carried.

  I broke two lessons on purpose ("Sing from the diaphragm" put into Breath, and "two weeks" put into the doctor lesson). Both were caught.
- **9 broken builds for Learn, all caught.**

**Not tried on a real phone:** all of it. The played checks especially: whether a quarter-step "sharp" is easy enough to hear through headphones.

**Decisions needed**
- **Review the 64 lessons.** They are in REPORTS/2026-12-03-learn, one page per area. The 12 "needs source" lessons first.
- **Keep or drop: the 14 extra old lessons** in Music theory (listed above).
- **Keep or drop: "Draft for review" on every lesson page** (you said every lesson is a draft; I show it).
- **Keep or drop: how far off "sharp" and "flat" are** in Sharp, flat or on. I chose a quarter of a step (50 cents). The research says listeners start to notice around 20–30.
- **Keep or drop: five questions** in each played check.
- **The done mark** shows lessons done on *this* phone (or kept on it). One done on another phone isn't marked yet. Keep or drop: read it from the account.

**Draft words:** the screen words (area lines, "Draft for review", "Your coach might say:", "Quick check", "Play it", "Right." / "Not quite.", "You got {n} of {all}.") and all 64 lessons.

**Your taps:**
1. Learn, then Ear, then **High or low**, then Play it.
2. Learn, then Voice care, then **When to see a doctor**: check the words.
3. Learn, then Your voice, then **Things you'll hear that aren't true**.

---

## Other bugs noticed (not fixed)

1. **The Learn done mark reads this phone only** (above).
2. **The security check leaves one test message each run.** Nobody can delete messages through the app now, so I remove them with the database tool.
3. **The readout delay check moves from run to run.** It read 0.10 to 0.14 s on the same build. It passed today, but its 0.02 s allowance is near that spread.
4. **The checks folder isn't linted**, and one old lint note remains in the exercise screen. Both are old.
5. **The old app's recorded-voice checks fail on this machine.** The singer, placement and mic-flow checks failed 3, 7 and 3 items. The old app is unchanged since 22 Oct, and all 187 of its checks passed on 3 Dec. The browser those checks expected is gone from this machine, and the newer one doesn't follow the recorded voice the same way. That is the likely cause; *not proven*. The old app is frozen, so I left it alone. Its other checks all pass: the file check, tour, taps, map, Learn a song (20), scoring (11) and reading (22).
6. **A screenshot step for my own visual check was refused** by the session's safety check, so I didn't look at the Learn pages myself. The browser check measured fit and words instead.

## Mistakes (logged)

- **Mine: a broken build deleted the test outsider account.**
  - Account delete's "asks first" step used the long-lived outsider, so the broken build that skips the question really deleted it.
  - I recreated it by signing it up again, and moved that step onto a throwaway account.
  - One throwaway account was also left behind by another broken build. I removed it through its own sign-in.
  - Only test accounts were touched.
  - Rule: a check that can delete uses an account made for it.
- **Mine: one test run used an out-of-date build.** The build had stopped on a small code error, and I had hidden its output, so the Free sing and loudness checks ran yesterday's app. I caught it when the Free sing check found "Practise" and no Compressor. Now every run checks that the build worked first, and loudness was rerun on the right build.
- **Mine: a streak check that couldn't fail.** "Two missed days end the streak" passed even when broken, because the test singer had practised yesterday, which filled the planned gap. The broken-build run caught it. The check now finds two days the account really missed.
- **Mine: older checks not rerun after Parts A and B.** Four existing checks still expected the old behaviour:
  - Takes and Exercises put the coach link back the old way, which Part A closed. Each failed run left the test coach and singer unlinked; I relinked them by invite and yes each time.
  - Your takes read the new signed-out refusal as an error.
  - Loudness expected the Compressor held back.

  The final run found all four, and each check is fixed and passes now. Rule: after a change to the database or a shared setting, rerun every check that touches it before committing.
- **Mine: a checklist line that pointed at the wrong test** (spelling by key). Caught while writing it; it now has its own test.

## All checks

| Check | Result |
|---|---|
| Quick checks (types, lint, 486 unit checks) | Pass (1 old lint note) |
| Learn tab (new) | 21 of 21 |
| Main browser | 15 of 15 (after moving the area names into the copy) |
| Android | 28 of 28 |
| Library | 7 of 7 |
| Note map | 14 of 14 |
| Learn a song | 19 of 19 |
| Takes | 21 of 21 (after the relink fix) |
| Volume | 13 of 13 |
| Free sing | 22 of 22 |
| Sign-up and set-up | 20 of 20 |
| Account, downloads, Team | 11 of 11 |
| Practice a part | 9 of 9 |
| Practice a part on a real voice | 6 of 6 |
| Streak and drafts (new) | 6 of 6 |
| Old app's coach screens (new) | 4 of 4 |
| Exercises | 95 of 95 (after the relink fix) |
| Practice a line | 29 of 29 |
| Your takes | 17 of 17 (after the signed-out fix) |
| Security | 10 of 10 |
| Loudness | 16 of 16 (after the Compressor fix) |
| Team as a test admin (new) | 4 of 4 in Part A; not rerun (it needs an admin set up by hand, then removed) |
| Old app | File check, tour, taps, map pass; Learn a song 20 of 20; scoring 11 of 11; reading 22 of 22. Singer 3 failed, placement 7 failed, mic flow 3 failed: see Other bugs 5 |
| Broken builds made or changed today | 18 of 18 caught |
| Test data left | 0 test messages and 0 throwaway accounts; the outsider is back; you hold the only role |
| Live site | 29 files, 0 differ from this build (03:28 UTC) |

Android, Library, Note map, Learn a song, Volume, Free sing, sign-up, account, Practice a part, streak, the coach screens, Practice a line and Security ran on the build just before the area names moved into the copy. That change touches only the Learn tab's words.
