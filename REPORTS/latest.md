# Report, 8 Dec 2026, commit 5f162b6

Big build 9.

## Short version

- **Part 1, Expert:** done. The top band is Expert, everywhere.
- **Part 2:** done. "More routines" is now "More programs". The Coach tab says "Coaches are coming."
- **Part 3:** all eight screen cuts are in. Word counts are below, before and after.
- **Part 4, the 37 test results:** **not done.** The database tool asked for a yes and got no answer, so I stopped. Nothing changed. See Your taps, 2.
- **Checks:** every check passes except one in Free sing (`free-steady`). That check also fails, on some runs, on Build 8's app on this machine (it passed at a 0.12 s lag and failed at 0.16 s). It isn't this build. The cause isn't proven. The old app's files are untouched; its checks weren't rerun.
- **Live:** live. The live site's 31 files match the build. The AI service now reads this build's lessons and the four goals.
- **Modal key:** not in yet. When you reply "Modal key is in", I run Build 8's Part 1.

## What works

**Part 1, the top band**
- The bands are Beginner, Intermediate, Advanced, Expert (Expert 1 to 4).
- Changed: the names file, `web/docs/levels.md`, the screens, the checks.
- The AI's knowledge never carried band names, so it needed no change. (One lesson line says "Professionals do it all the time" about singers in general. Left as it is.)

**Part 2**
- Train's "More routines" is now "More programs". So is the Learn link that opens the same page.
- One lesson line said "a Quiet routine". It now says "a Quiet session", which is that session's real name.
- The Coach tab keeps its title and adds: "Coaches are coming." (draft)

**Part 3, the eight cuts**
1. **Programs:** each shows its name and one line. "Its goals" opens them.
2. **Month by month:** shows pitch accuracy, range and days practiced. "More" opens breath, ear and theory, song accuracy, and comfort and confidence. (I chose the three.)
3. **A lesson:** the "Your coach might say" line is gone. (The Onset lesson has none, so its count didn't move. 24 of 63 lessons had one.)
4. **Singer levels:** your level and the next one. "All levels" opens the rest.
5. **Exercise goal lines:** 32 shortened, listed below. Every goal line is now 8 words or fewer.
6. **Set-up goals:** nine goals became four (below).
7. **A Learn area:** lesson titles only.
8. **A Train group:** a row says its level span, then Quiet. Example: "Beginner to Advanced · Quiet".

**The four goals** (pick all that apply; all draft words)
1. Sing higher without it hurting. *(was: higher notes; whistle notes)*
2. Sing loud, or growl, without hurting. *(was: loud without shouting; screams and growls)*
3. Stay in tune, steady, with enough air. *(was: stop going flat; hold a note without wobbling; not run out of air)*
4. Sing runs, riffs and vibrato. *(was: runs and riffs; vibrato)*

- **Nothing is lost.** Anyone who picked the old ones sees the matching new ones ticked. Their saved picks are untouched until they change them.
- **The AI** reads an old pick as its new goal, said once.
- **Programs and Coach me** never read the set-up goals, so nothing changed for them. Only the AI's plan reads them.

**Exercise goal lines changed (32)**

| Exercise | Was | Now |
|---|---|---|
| Lip trills | Lips flutter while you add your voice. | Add your voice to a lip flutter. |
| Straw phonation | Sing through a straw so high notes take less effort. | A straw makes high notes easier. |
| Sirens | A continuous slide from low to high. | A smooth slide, low to high. |
| Mum | An easy hum-and-open sound to get the voice started. | An easy hum to start the voice. |
| Loo | A smooth scale where only the tongue moves. | A smooth scale; only your tongue moves. |
| Bratty Nay | A bright, bratty sound that makes your voice ring. | A bright, bratty sound that rings. |
| Tongue-out singing | Sing with your tongue out so its root can\'t pull on your voice. | Tongue out, so its root can't pull. |
| Tongue-out with a crescendo | Tongue out, growing from quiet to full. | Tongue out, quiet growing to full. |
| Sustained note | One soft note, held steady to the end. | One soft note, held steady. |
| Nine-tone scale | Up nine notes and back, in one breath. | Nine notes up and back, one breath. |
| Buzzing | A steady buzz that keeps the air even. | A steady buzz, the air even. |
| Guh | A warm sound up high and back down. | A warm sound, high and back. |
| Find your resting note | Hum, slide down, and see where your voice comes to rest. | Hum, slide down, find where your voice rests. |
| Three-note run | Three notes down, three notes up. The smallest run there is. | Three notes down, three up. The smallest run. |
| Vibrato | Two notes taking turns, faster and faster, until they become a wobble. | Two notes trading faster, until they wobble. |
| Note bends | One note with a quick flick to the note next door. | One note, a quick flick to its neighbor. |
| Bwoop | Short, light "bwoop"s that bounce up toward your top. | Short, light "bwoop"s bouncing toward your top. |
| Pentatonic run | A run that skips, like a folk tune. | A skipping run, like a folk tune. |
| Octave-and-a-half arpeggio | Up an octave and a half, and back. | An octave and a half, up and back. |
| Match the note | A note plays. Sing it back and hold. | A note plays. Sing it and hold. |
| Hold over a third | Hold your note while the piano holds another. | Hold your note; the piano holds another. |
| Hold over a fifth | Hold your note while the piano holds another. | Hold your note; the piano holds another. |
| Hold the note | Land on a note and stay exactly on it. | Land on the note and stay. |
| Five vowels | Every vowel clear on the same easy note. | Every vowel clear on one easy note. |
| Lips and tongue | Lips and tongue working while the tone flows. | Lips and tongue work; the tone flows. |
| Posture check | Find an easy, neutral stance before you sing. | Find an easy, neutral stance. |
| "Ah" tension check | An easy check to find where you tense up, before you train. | Find where you tense up, before training. |
| Chew and hum | Loosen your jaw by humming while you chew. | Loosen your jaw: hum as you chew. |
| Tongue-forward hum | Hum with your tongue tucked forward, out of the way. | Hum with the tongue tucked forward. |
| Neck and shoulder release | Loosen your neck and shoulders before you sing. | Loosen your neck and shoulders. |
| Match the tone | Hear the wobble against a plain tone, and make it disappear. | Match a plain tone until the wobble disappears. |
| Tongue-out bright "a" | Find the bright, cutting part of your voice with your tongue held out. | Find your bright, cutting tone, tongue out. |

**Part 4:** see Your taps, 2. The script is ready: `web/scripts/db/2026-12-08-results-removed.sql`.

## What was measured

**Words and things to tap, before and after** (phone size, signed out)

| Screen | Words | Things to tap | Lines over 8 words |
|---|---|---|---|
| Programs | 174 to 72 | 5 to 7 | 9 to 2 |
| Month by month | 128 to 62 | 1 to 2 | 0 |
| Singer levels | 129 to 16 | 17 to 3 | 2 to 0 |
| A Train group (Tone) | 149 to 66 | 14 | 11 to 0 |
| A Learn area (Your voice) | 78 to 52 | 11 | 2 to 0 |
| An exercise (Mum) | 113 to 111 | 5 | 1 to 0 |
| Your set-up | 109 to 98 | 34 to 29 | 0 |
| A lesson (Onset) | 125 | 5 | 0 |

- The lesson row didn't move because that lesson has no coach line.
- **The Programs taps went up** (two "Its goals" buttons). The words fell by 102.

**Checks added, each shown to fail on its broken build** (all caught): the Expert name; no "routine" anywhere; the Coach line; goals behind a tap; More on months; no coach line and titles only in Learn; levels next only; four goals and old picks; the shorter row tags.

## Found along the way

- **My mistake, Build 8 report:** I said the set-up goals question "offers 6 choices". Wrong. The goals question had **nine** choices. The group of six was the **voice type** question (Bass to Soprano). I merged the nine goals into four, which is what you meant. The voice type group still has six. See Your taps, 3.
- **My mistake, this build:** I added a command that would have thrown away my own unsaved edits. The safety check blocked it. Nothing was lost.
- **Two stale check lines** in the Train suite still expected the old row tags. Updated.
- **Row tags changed more than the example:** the own-difficulty tag (22 Nov) and "Scored on pitch" are gone from the list rows. You said yes to "Beginner to Advanced · Quiet". Say if you want either back.
- **"More programs" may confuse:** it opens the list of warm-ups and sessions. Programs (the multi-week plans) is a separate link. Say if you want it named differently.

## Not tried on a real phone

Nothing in this build was tried on a phone by me.
- **Part 1:** the Expert name on a phone.
- **Part 2:** the Coach tab line.
- **Part 3:** the folds (goals, More, All levels) by thumb; the four goals; old picks on a phone that has them.
- **Part 4:** not done.

## Your taps

1. **Modal key:** nothing new. When it's in, reply "Modal key is in".
2. **The 37 test results (Part 4).** I did not clear them.
   - **What happened:** the old clean-up reaches only the last six hours, so it can't reach them. The RULEBOOK says to mark them removed and hidden. That needs one small database change (one new column, and the read rule hides marked results). The database tool asked for your yes before the dry run, and nobody answered.
   - **What I need:** reply "mark the 37 removed". I'll do the dry run first (it must say 37), then apply, then read back.
   - **Harm in waiting:** none. They sit on the test account only.
3. **Voice type has six choices** (Bass, Baritone, Tenor, Alto, Mezzo-soprano, Soprano). The four-choices rule says four. I left it: these are standard voice names, and merging them loses the range hint. Say "make it four" for Low, Middle, High and Not sure, or "leave it".
4. **My choices, reply "keep" or name any:**
   - Month by month shows pitch, range and days first.
   - Train row tags drop the own difficulty and "what it measures".
   - "Quiet session" in the lesson, not "Quiet program".
   - The four goals' words.
