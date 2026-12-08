# Report, 8 Dec 2026, commit eef6a1a

Big build 8, all ten parts.

## Short version

- **Song-split deploy (Part 1):** the GitHub deploy step is in. It waits on your Modal key (Your taps, 1). Nothing was spent.
- **Scoring accuracy (Part 2):**
  - Every scored exercise was checked at every difficulty, with two real singers' voices and known mistakes built in.
  - On clean takes the app judged notes almost perfectly: 1 right note in about 24,800 marked wrong, 9 wrong notes in about 19,900 marked right.
  - Four faults were found and fixed. The worst: a singer who was simply too quiet was scored 0% instead of being asked to sing again.
  - Tracking had eight faults, now fixed. The worst: a result finished with no signal never reached the account.
- **Singer levels (Part 3):** 16 levels, locks, level checks and a placement check are built. Everyone starts at Beginner 1, and nothing anyone already did is locked.
- **Coach me (Part 4):** on Today. Two taps, then the app picks each step and adapts after every take.
- **Parts 5 to 9:**
  - Records and a weekly challenge.
  - The places for a teacher's demo video and sung guide note.
  - A key suggestion in Practice a part.
  - Tone readings were measured: none is reliable, so nothing is shown.
  - Two harmony drafts for Ja Ronn.
- **Part 10:** the screens report is below. Nothing was changed.
- **Checks:** every check passes. Free sing failed twice, in two different ways, then passed all 22 alone; the cause isn't proven, and this build didn't change it. The old app's own long-standing failures are unchanged.
- **Live:** live. The live site's 31 files match the build, and the AI reads this build's lessons.

## What works

**Part 1, deploying the song splitter from GitHub**
- A push to the splitter's code, or the Run button in GitHub, deploys it, using a Modal key kept only in GitHub's secrets.
- Not run yet: it needs your key (Your taps, 1). When you reply "Modal key is in", I'll run it, prove a 6th split in a day is refused live, and report the cost.

**Part 2, scoring accuracy**
- The full method and results are in `web/docs/scoring-accuracy.md`.
- **Fixed:**
  1. **Too quiet to score.** A take heard on fewer than 4 in 10 of its notes is no longer scored 0%. It says "Too quiet to score. Sing closer or louder." and can be sung again. That covers every exercise scored on pitch, including Hold the note, Match the tone and Match the note at Beginner. A loud wrong note is still heard, so it still scores low.
  2. **The fix line said "late" to a singer who was on time but a little sharp.** It now times when the voice reaches the note apart from how in tune it is.
  3. **Match the tone could score the app's own tone,** when the mic heard it instead of the singer. That note is now not scored.
  4. **Five lesson questions:**
     - One asked about a key its lesson doesn't teach.
     - One had a second answer many teachers would call right.
     - Three explanations said more than their lesson.
- **Tracking, fixed:**
  - Results finished with no signal now reach the account when the phone is back online, with the time they were sung, and never twice.
  - Unsent results are no longer dropped by the phone's 200-result limit.
  - Bests count only your own results.
  - One range test is now one result (it was counted twice in the week).
  - The best hiss updates between tries.
  - The longest "ee" by day uses your phone's day.

**Part 3, singer levels (all drafts)**
- **The levels:** sixteen, Beginner 1 to Professional 4. They're kept apart from exercise difficulty and from the set-up experience answer. The names live in one file, so they can be renamed without a rebuild.
- **Locked items stay visible** with "Opens at {level}." Opened, they show that line and a "Take the check" button in place of Start.
- **Never locked:** the 14 warm-ups, Voice care, Free sing, Learn a song, Practice a part, and the range test.
- **Programs and Coach me** never include a locked item. A locked step is sung at an open difficulty, swapped for an open exercise from its own group, or left out.
- **Checks:**
  - A check is up to 3 takes (80% right each) and, where one fits, a lesson's check, all right.
  - A take the app wasn't sure of is simply sung again.
  - Passing gives the level and offers to keep the takes. Not passing costs nothing and names the part to work on.
- **Placement:** at set-up, anyone who answered "Some experience" or "Lots" is offered a placement check. Profile, then "Singer level", has every level's check, any time.
- **Existing singers and test accounts** start at Beginner 1. Every exercise difficulty and lesson they already have a result for stays open.
- **The ladder:** all 16 levels, with what each opens, its lessons, its skill and its check, are in `web/docs/levels.md`.

**Part 4, Coach me**
- **Starting:** the Coach me button on Today, then how much time (10, 20 or 30 minutes), then how the voice feels (good, okay, tired, sore).
- **A session:** a warm-up first, then today's program focus or your weakest exercises at your level. A short lesson and one line of a split song come in longer sessions.
- **During a session:**
  - After each take you see the exercise's own score and fix line, and "Back to Coach me".
  - The next step adapts: easier after a struggle, one step up after 85% or more, and the same step again if a take wasn't scored.
- **A sore throat:** gentle, quiet exercises only, at most 10 minutes, with "Gentle today. Stop if it hurts."
- **Questions:** typed between takes and answered by the AI (Haiku, the existing service and limits). The session works the same without it.
- **The end:** your best takes first, then the check-in and the streak. Close to the next level, it says so and offers the check.
- **The rules:** in `web/docs/coach.md`, as a table of what it sees and what it does next.

**Part 5:**
- **A quiet record line after a take:** "Your record here: 92%.", per exercise and difficulty, from scored takes only.
- **One weekly challenge** from your weakest area over the four weeks before, on Today and in the weekly wrap-up. Missing it says nothing.

**Part 6:**
- **Demo videos and guide notes:** Profile, then "Demos and guide notes", for you and content designers. Pick an exercise and paste a link to its demo video and to its sung guide note.
- **On the exercise:** "Demo" and "Hear the sung note" show only when one is there.
- Nothing was made or bought.

**Part 7:** in Practice a part of a song, "4 half steps down fits your range." with "Use it". It shows only when your range was measured and the song has been read to the end with enough singing.

**Part 9:** "Hold over a third" and "Hold over a fifth".
- You hold your note while the piano holds one under it.
- They're tagged Skills, Harmony, at Advanced 2, and marked "Draft, for Ja Ronn to review".

## What was measured

**Part 2, scoring accuracy:**

- **Measured:** every exercise scored on pitch, at every difficulty: 144 in all. That's 3,942 takes from two real singers.
- **The reading:** within 15 cents on 95% of notes, except Staccato and Bwoop at Advanced (18 and 20 cents). A new note's start was read within 31 ms on 95% of starts.
- **The groups (drafts):** 139 can judge a level, 5 are practice only, and none is untrusted.
- **Practice only:**
  - Staccato and Bwoop at Advanced.
  - Match the note at Intermediate, Sing the interval at Beginner, and Match the tone at Beginner. Music in the room lowered a right take there.
- **Level checks** use only the 139.
- The full table is in `web/docs/scoring-accuracy.md`.

**Part 8, tone readings, measured on two real singers:**
- **Loudness:** not possible. It depends on how far the phone is, which the app can't know: a quiet voice moved it by 20 dB.
- **Airiness:** shaky. Music in the room moved it by 1.6 dB, against 3.6 dB between the two singers.
- **Ring:** shaky. It varied 5.4 dB within one singer, more than the 4 dB between them.
- **So nothing is shown,** and no switch was added that would do nothing. The measuring tool stays in `web/tests/lab-tone.mjs` for a later try.

**Part 9, harmony and a speaker:**

- **Sung by the two real voices,** both drafts judge right from wrong at every difficulty.
- **The app's own piano fed back into the mic,** as a phone speaker would, up to 4 dB louder than the voice: a right take still scored 5 of 5. The piano's note is 4 or 7 half steps below yours, so it can't count as right.
- **So no no-score rule was needed.**
- **Not tried:** a wrong singer with the speaker on, and a real phone speaker in a room.

**Part 10, the screens, wordiest first** (at phone size, signed out). Count the words and the things to tap on each:

| Screen | Words | Things to tap | Over four choices | Lines over 8 words |
|---|---|---|---|---|
| Programs (pick one) | 174 | 5 | no | 9 |
| Month by month | 128 | 1 | no | 0 |
| A lesson (How a note starts) | 125 | 5 | no | 0 |
| Singer levels | 114 | 17 | no | 2 |
| An exercise (Mum) | 113 | 5 | no | 1 |
| Your set-up | 109 | 34 | yes: 6 goals | 0 |
| A Learn area (Your voice) | 98 | 11 | no | 2 |
| A Train group (Tone) | 83 | 14 | no | 2 |
| Match the note | 82 | 4 | no | 0 |
| Steady hiss | 69 | 4 | no | 0 |
| Learn | 50 | 6 | no | 0 |
| Every other screen | 33 or fewer | 10 or fewer | no | 0 |

Proposed cuts, wordiest first (none made):
1. **Programs:** each program's "By the end, you can…" goals (9 lines of 9 to 14 words). Show the name and one line; put the goals behind a tap. About 120 words fewer.
2. **Month by month:** show your three main numbers; put the rest behind "More". About 70 fewer.
3. **A lesson:** fine as reading. The "A coach might say" line could go. About 8 fewer.
4. **Singer levels:** show your level and the next one, with the rest behind "All levels". About 90 fewer, and 14 fewer things to tap.
5. **An exercise:** the "About" text is already folded; the one-line goal is 9 words: "An easy hum-and-open sound to get the voice started." could be "An easy hum to start the voice."
6. **Your set-up:** the goals question offers 6 choices, over the four-choices rule. Make it 4, or let people pick up to two from 4.
7. **A Learn area:** drop each lesson's second line; the title is enough. About 60 fewer.
8. **A Train group:** each row's tag line runs to 10 words ("Beginner · Levels Beginner to Advanced · Quiet · Scored on pitch"). Could be "Beginner to Advanced · Quiet". About 40 fewer.

## Found along the way

- **My checks sent made-up results to the test account.** Part 2 now sends results the phone hadn't sent. Four older checks put made-up results on the phone, so this morning's runs sent 37 of them to the test account, dated 5 Oct to 7 Dec. Nothing reached a real account. The checks now keep them on the phone. The 37 are listed in `REPORTS/2026-12-08-build/test-results-left.md` (Your taps, 3).
- **My mistakes, caught and put right:**
  - I overwrote an existing file (the one that measures a song's length) with new code, without checking it first. Caught by the type check. Restored from the saved version unchanged; the new code went into its own file.
  - My first accuracy lab let one note's check run on into the next note on Match the note at Beginner. That made it look as if wrong notes were marked right. I fixed the lab and sang it again: no wrong notes marked right.
  - My first truth margin was finer than the app's own reading step, which made borderline notes look like mistakes. It's now one reading step (0.05 s), stated in the doc.
  - My lab first sang the harmony drafts on the piano's lower note, not yours, so everything scored 0%. Caught because its own truth said 0% too. Fixed and sung again.
  - Two of my new checks first failed to catch their broken builds: a lesson the check opened was now locked, and one counted by id. Both fixed; all seven new broken builds are caught.
- **Older checks and locks:** levels lock most lessons and many exercises for a new singer, so the checks written before levels would have hit locks. The test browser now opens everything for them, as the app did before; the new levels check runs with locks on.
- **Music in the room, on Match the note (Intermediate) and Sing the interval (Beginner):** a correct take scored 33% to 67%. The too-noisy check can't run there: there's no quiet gap between notes to listen in. Not changed: those two are practice only, never in a level check.
- **Steady hiss** times any sound, so a fan could set a longer "best". It's practice only, never in a level check. Not changed.
- **Short notes at Advanced (Staccato, Bwoop):** the reading is within 18 to 20 cents, not 15. They judge right from wrong without a single mistake, but they're practice only by the standard.
- **Not changed, listed in the doc:** take dates, results saved while signed out, "Any octave" not kept with a result, the range per person, and a lesson's Done tick from the phone only.

## Not tried on a real phone

Nothing in this build was tried on a phone by me. Part by part:
- **Part 1:** the deploy itself (waits on your key).
- **Part 2:** a real phone's mic in a real room, a real high voice, and real room noise. The measuring was done in software, on two real recorded singers.
- **Part 3:** locks, a level check and placement on a phone.
- **Part 4:** a whole Coach me session sung on a phone.
- **Part 5:** the challenge over a real week.
- **Part 6:** a real demo video and guide note playing (none exists yet).
- **Part 7:** a key suggestion on a real split song.
- **Part 8:** a phone's own mic.
- **Part 9:** the harmony drafts sung, and a phone speaker in a room.
- **Part 10:** nothing to try (a report only).

## Your taps

1. **Put the song splitter's limit live: your Modal key** (unchanged from this morning's short report). On your phone's browser, not the GitHub app:
   1. Go to modal.com/settings/tokens and tap **New Token**. Keep the page open: the Token Secret shows only once.
   2. Go to github.com/rcaldwell91/repertoire-pro/settings/secrets/actions and tap **New repository secret**. Add the name `MODAL_TOKEN_ID` with the Token ID, then `MODAL_TOKEN_SECRET` with the Token Secret.
   3. Reply "Modal key is in". I'll deploy it, prove a 6th split in a day is refused live, and report the cost.
2. **My choices while you were away.** Reply "keep" to all, or name any to change:
   - Everyone starts at Beginner 1. Anything already done stays open.
   - A level check tests the level below it: up to 3 takes at 80% right each, plus one lesson check.
   - Placement: "Some experience" is offered Intermediate 1's check; "Lots", Advanced 1's.
   - Results saved while signed out stay on that phone. They aren't moved at sign-in, because on a shared phone they can't be tied to a person.
   - A demo or guide note is added as a link, with no upload yet.
   - Tone readings: nothing shown, and no switch added, because none passed.
   - The harmony drafts sit at Advanced 2.
3. **37 made-up results my checks left on the test account.** Reply "clear test results" and I'll remove them, after a dry run. Leaving them harms nothing.
4. **Try it:** Today, then **Coach me**, then 10 minutes, then Good. Sing two steps, then tap Stop.
