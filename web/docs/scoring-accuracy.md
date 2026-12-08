# Scoring accuracy audit (Big build 8, Part 2)

Robert's standard: "anything a singer is scored, tracked or leveled on must be accurate in fine detail." This audit comes before levels, because singers will be judged and will progress on these scores. Every threshold below is a **draft**.

## Method

**The voices.** Two real singers' separated vocals (All of Me, and Ride), kept outside the repo. A steady sung note from each is moved onto every note an exercise asks for, at its time, by the same voice tool the browser checks use (`tests/voice.mjs`). It is never a test tone.

**The errors built in, for every exercise the app scores on pitch, at each of its difficulties:**

| Case | What the voice does |
|---|---|
| right | every note sung on time (0.09 s after the piano, as Robert's saved takes arrive) |
| flat-in / sharp-in | 0.2 of a half step inside the band, flat or sharp |
| flat-out / sharp-out | 0.2 of a half step past the band, flat or sharp |
| half step | a half step flat throughout |
| late / early | arriving 0.3 s after the piano, or 0.1 s before it |
| wrong note | every third note a whole step off |
| missed note | every third note not sung |
| drift | on notes of 1.5 s and longer, sliding 0.6 of a half step flat by the end |

**Reading and scoring.** Each take is read by the app's own live pitch reader, with the octave model the app downloads. It is scored by the app's own rules, exactly as the exercise screen calls them:
- `bubbleScore` for exercises sung over the piano;
- the note-by-note rules for Hold the note, Match the tone, and Match the note at Beginner;
- the fix line;
- the too-noisy check.

Takes are the first three rounds (or parts). Exercises that sing the same shape of notes at the same speed and band are sung once.

**The truth.** It's the same take before any noise or loudness change, read by the test's own pitch reader (a different method from the app's) every 20 ms, and judged by the rule the app states: on the note, within the level's band, for half the note's time. A note close to that line is "borderline" and left out of the right and wrong counts. Close means within 0.1 of a half step of the band, or within one of the app's own readings (0.05 s) of the time needed.

**Room conditions.** These were sung on one key exercise for each way of scoring: Mum, Five-note run, Chromatic run, Sustained note, Sing the interval, Match the note, Hold the note, Match the tone. The conditions:
- made-up room noise (pink noise and a hum, not a recording);
- real music in the room;
- a quiet voice (20 dB down);
- a very quiet voice (30 dB down);
- a low voice (the singers moved down to E2);
- a high voice (moved up to G4).

Speaker leak needs the app's own piano, so it was measured in the browser (`tests/lab-speaker.mjs`, Build 7, and Part 9 below).

**Repeatability.** The same take is read again with the mic starting 13 and 31 ms later, because the mic never lines up the same way twice.

**Tools:**
- `tests/lab-accuracy.mjs` (the lab);
- `scripts/accuracy-report.mjs` (the tables and the standard);
- `tests/accuracy.test.mjs` (the key cases as a standing check).

## The standard (drafts) and the three groups

- **Accurate enough to judge a level on:**
  - On the clean takes, both singers, every difficulty: the reading within 15 cents of the truth on 95% of notes.
  - Under 2% of notes judged wrongly either way.
  - Every right take 90% or more, and every take past the band or a half step off 10% or less.
  - The same score when the mic starts a little later.
  - In every room condition (its own, or that of the key exercise scored the same way): a right take 85% or more, a half step off 15% or less, or the take not scored and the singer told why.

  **Why:** a level check must never fail a singer who sang right, nor pass one who sang wrong. 15 cents is under half the narrowest band (Advanced, 35 cents), so a reading error can't move a note across it.
- **Practice only:** judges right from wrong correctly, but its reading is less exact than 15 cents, or a room condition fails it.
- **Not trusted:** judges right from wrong wrongly on clean takes.

<!-- results -->
## Results

All 49 exercises the app scores on pitch were measured, at each of their difficulties: 144 in all, and 3,942 takes.

**Clean takes, both singers:**
- **Reading, in cents:** the median error is 5 cents or less on every exercise. 95% of notes are within 15 cents, except Staccato and Bwoop at Advanced (18 and 20 cents).
- **Reading, in timing:** the app's first reading of a new note comes a median 11 ms after the truth's. 95% of starts are within 31 ms, on every exercise.
- **Notes judged wrongly:** 1 right note in 24,821 was marked wrong. 9 wrong notes in 19,874 were marked right.
- **Takes:** every right take scored 96% or more. Every take past the band, or a half step off, scored 0%.
- **Repeatability:** every take scored the same with the mic starting 13 or 31 ms later.
- **The fix line:** right on 2,782 of 2,792 takes.
  - The other 10 said "late" to a singer who was on time but a little sharp. That was measured before fix 2 below.
  - After the fix, it was measured again on the key exercises: right every time.

**Room conditions (the key exercises):**
- **Music in the room:** a right take on Match the note (Intermediate) and Sing the interval (Beginner) scored 33% to 67%. The too-noisy check can't run there: those two have no quiet gap between notes to listen in. Not changed, so both are practice only.
- **A very quiet voice (30 dB down):** every take on every key exercise was either scored as at full voice or not scored, with "Too quiet to score". Before fix 1 below, a right take scored 0%.
- **Everything else:** a right take scored 85% or more, a half step off 15% or less, or the take was not scored and the singer was told why.

**The groups (drafts):** judge 139, practice 5, not trusted 0. The practice five: Staccato and Bwoop at Advanced (reading 18 and 20 cents), Match the note at Intermediate and Sing the interval at Beginner (music in the room), and Match the tone at Beginner (music in the room: one right take scored 67%).

| Exercise | Beginner | Intermediate | Advanced |
|---|---|---|---|
| Lip trills | judge | judge | judge |
| Buzzing | judge | judge | judge |
| Tongue trill | judge | judge | judge |
| Straw phonation | judge | judge | judge |
| Cheek puffs | judge | judge | judge |
| Humming: M, N, NG | judge | judge | judge |
| Tongue-forward hum | judge | judge | judge |
| Messa di voce | judge | judge | judge |
| Sustained note | judge | judge | judge |
| Mum | judge | judge | judge |
| Mee | judge | judge | judge |
| Noo | judge | judge | judge |
| Gee (or Kee) | judge | judge | judge |
| Bratty Nay | judge | judge | judge |
| Wah | judge | judge | judge |
| Tongue-out singing | judge | judge | judge |
| Tongue-out with a crescendo | judge | judge | judge |
| Tongue-out bright "a" | judge | judge | judge |
| Goo | judge | judge | judge |
| Guh | judge | judge | judge |
| Loo | judge | judge | judge |
| Staccato | judge | judge | **practice** |
| Slack-jaw La-Ga | judge | judge | judge |
| Nine-tone scale | judge | judge | judge |
| Three-note run | judge | judge | judge |
| Five-note run | judge | judge | judge |
| Five-note minor run | judge | judge | judge |
| Pentatonic run | judge | judge | judge |
| Chromatic run | - | judge | judge |
| Three-note turns | - | judge | judge |
| Octave leaps | judge | judge | judge |
| Descending five-tone | judge | judge | judge |
| Bwoop | judge | judge | **practice** |
| Octave repeat | judge | judge | judge |
| Octave-and-a-half arpeggio | judge | judge | judge |
| Five vowels | judge | judge | judge |
| Red leather | judge | judge | judge |
| Unique New York | judge | judge | judge |
| Peter Piper | judge | judge | judge |
| Lips and tongue | judge | judge | judge |
| Consonant pops | judge | judge | judge |
| Tip of the tongue | judge | judge | judge |
| Match the note | judge | **practice** | judge |
| Sing the interval | **practice** | judge | judge |
| Hold the note | judge | judge | - |
| Three-note steps | judge | judge | judge |
| Match the tone | **practice** | judge | judge |
| Hold over a third | judge | judge | judge |
| Hold over a fifth | judge | judge | judge |

**Fixed, before and after:**
1. **Too quiet to score.**
   - **Before:** a right take 30 dB down was heard on only 19% of its notes' time, every reading on the note, and scored 0%. On Hold the note and Match the tone at every difficulty, and Match the note at Beginner, every such take scored 0%.
   - **After:** not scored, with "Too quiet to score. Sing closer or louder." A loud wrong note is still heard, so it still scores low.
   - **Checks:** `src/core/noisy.test.ts`, and the very quiet voice in `tests/accuracy.test.mjs`.
2. **The fix line said "late" to a singer on time but a little sharp.**
   - **Before:** 11 exercises at Beginner said "late" to one singer singing 0.45 of a half step sharp.
   - **After:** it times when the voice reaches the note apart from how in tune it is. Right on Five-note run and the other key exercises every time.
   - **Check:** `src/core/fixline.test.ts`, shown to fail on the old rule.
3. **Match the tone scored the app's own tone.** Found in the code: the app already noticed the mic was hearing its tone, and said so, but still scored that note. It's now not scored. Not proven with a real speaker in a room.
<!-- /results -->

## Lesson checks

All 92 written questions were read against their own lesson's current text.
- **No problem:** 87. No answer index is out of range, and no option is repeated.
- **Fixed:**
  - "Is F♯ in G major?" asked about a key the lesson doesn't teach. It now asks "In C major, which note is home?"
  - The register question offered "the bridge" as a wrong answer, though many teachers use that word. It's now "the vibrato".
  - Three "why" lines claimed more than their lesson says. They now say only what it says.
  - The onset lesson said a recording can't show a start, then said to listen back. It now says the app can't tell, so listen back or ask your coach.
- **How results are saved:** a check's result is saved when its last question is answered. Retaking adds a new result and never replaces one. Offline, it's kept on the phone and, since this build, sent when the phone is back online (see Tracking).
- **Kept as is:** the played checks (the app plays and marks the answer) are made by the app from the sound itself. They are checked by `learn-games.test.ts`.

## Tracking

Personal bests, streak days, weekly and monthly measures, lesson results and level results were traced to where they're counted.

**Fixed (each with a standing check):**
1. **A result saved with no signal never reached the account.** Nothing ever sent it again. Now each result carries its own id from the phone and is sent when the phone is back online or signs in, with the time it was sung. The account never takes the same id twice, so a result whose answer was lost on the way is never saved twice.
   - Checks: `tests/tracking.test.mjs` (unsent-sent, lost-answer); `src/data/results.test.ts`.
2. **The same result could be counted twice.** That happened when the account had it but the phone thought it unsent. The week, the month and bests now count the account's copy only.
3. **A result not yet on the account could be dropped** by the phone's 200-result limit. Unsent results are now kept past the limit.
4. **Bests read other people's results kept on a shared phone.** They now read only the singer's own, as the streak and weeks already did.
5. **A range test saved two results,** and the week counted both. It now saves one. Check: `tests/train.test.mjs` range-check.
6. **The best hiss didn't update between tries on one visit.** It stayed at the best from when the screen opened, so a second, shorter try could be called "a new best". It now updates.
7. **The longest "ee" by day used the server's date,** not the phone's. It now uses the phone's own day.
8. **Match the tone scored a note even when the app could tell the mic was hearing its own tone,** not the singer. That note is now not scored.

**Found, not changed (listed for later):**
- **Takes:** a take's date is the day it reached the account. A take sent to a coach later, or synced after being offline, can add a practice day that's wrong.
- **Steady hiss:** it counts any sound above a set level. A fan or traffic could set a longer "best".
  - That number feeds the goal, a weekly win and the monthly breath figure.
  - No noise check exists for it, so it's practice only, never in a level check.
- **Results saved while signed out** are not moved to the account at sign-in. They can't be tied to a person on a shared phone. (A choice: they stay on the phone.)
- **"Any octave"** isn't saved with a result, so an easier-scored take is compared with strict ones.
- **The range kept on the phone isn't per person,** and the account's copy can drift from it.
- **Results from before 22 Nov with no difficulty** are treated as Beginner in program goals and the AI's weekly signals.
- **A lesson's "Done" tick** reads the phone only, so a new phone shows lessons as not done until they are retaken. Levels read both, so nothing is locked.

## Not tried on a real phone

- **Everything here** was measured in software: the app's own reader and rules, on real recorded voices moved onto notes.
- **Not tried:**
  - a real phone's mic in a real room;
  - a real high voice (the high-voice condition moves two male singers up, not a real soprano);
  - real room noise (the noise is made-up);
  - a real phone speaker leaking into its own mic, for the harmony drafts.
