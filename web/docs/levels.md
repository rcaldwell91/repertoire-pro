# Singer levels (draft)

Big build 8, Part 3. Everything here is a draft for Robert to change.

## What a level is

- **XP opens the test; the test gives the level** (Robert, 13 Dec, Build 15). XP fills a bar: a warm-up 10; an exercise 20, plus 10 at 80% or better; a lesson 30, plus 10 for passing its quick check; finishing all of Today's session 50; each item once a day; times the item's own level (Beginner ×1, Intermediate ×1.5, Advanced ×2, Expert ×2.5); a harder setting adds 50%. The bar needs 500 at Beginner levels, 1,500 at Intermediate, 3,000 at Advanced, 5,000 at Expert. A full bar turns the level card into "Take your Level-up test". Pass: up one level, bar back to 0. Miss: the bar stays full, no XP lost, try again tomorrow. Every number lives in one file, `web/public/xp.json` (served beside the app as `xp.json`), so it can be tuned without a rebuild. The rules are in `src/core/xp.ts`. No badges.
- **Sixteen levels**, shown as "Level N · Name" (the plain line on a tap). Levels 1 to 4 are Beginner, 5 to 8 Intermediate, 9 to 12 Advanced, 13 to 16 Expert. The names live in one file, `web/public/levels.json` (served beside the app as `levels.json`), so they can be renamed without a rebuild.
- **Separate from the other two:** an exercise's own difficulty (Beginner, Intermediate, Advanced) and the experience answer at set-up. In the data, a level check is its own result (`levelcheck`, its level in `details.to`), never the result's `level` column, which is the exercise's difficulty. On screen, the level always shows as "Singer level: …".
- **Never says** a singer "sings well", and says nothing about being a professional.

## Where everyone starts, and what's never locked

- Everyone starts at **Beginner 1**. That level has no check.
- **Never locked:** the range check; the daily warm-up (and Today's plan and cool-down: every step in them plays for everyone, even steps from higher levels); every Voice care lesson; Free sing; Learn a song; Practice a part of a song. Warm-ups now have levels like the rest.
- **Nothing is locked at all while `LOCKS_ON` is off** (`core/settings.ts`; Robert, 8 Dec). Then each item just shows its level as a plain label, e.g. "Beginner 2". The rest of this page is what happens with it on.
- **Existing singers and test accounts** are placed by the same rules: Beginner 1 until a check is passed. **Nothing is lost:** an exercise difficulty or a lesson they already have a saved result for stays open. Finished lessons stay finished.
- **A paid plan way in:** one setting (`PAID_PLAN_OPENS_ALL` in `core/levels.ts`), switched off.

## How the ladder is built (Robert, 8 Dec)

- **Every level has one clear skill,** in the order a voice develops, and something new. The skills are in the ladder below.
- **Each exercise opens at its level, at its easiest difficulty.** Its next difficulty opens 2 levels later, its third 4 levels later, capped at level 16. Lip trills are the one exception: its octave level opens at Intermediate 3 and its octave-and-a-half level at Advanced 3.
- **Sessions** ("More sessions" on Train) open at their level too: Quiet 2, Cool-down 3, Intermediate 7, Advanced 11. The daily warm-up is never locked.
- **Lessons** sit at the level whose skill they teach. No lesson opens before one it builds on (`LESSON_NEEDS` in `core/levels.ts`, checked by `levels.test.ts`). None needed moving.
- **A level's check proves the skill of the level before it:**
  - up to 3 takes of the exercises that level opened, only those the accuracy audit judged accurate enough (`JUDGED`, from `docs/scoring-accuracy.md`), each needing 80% of notes right;
  - plus one of that level's lesson checks, all right, where one fits.
- **During a check:**
  - A take the app wasn't sure of (too noisy, too short, not scored) is never counted against the singer. It's simply sung again.
  - Not passing costs nothing, and the app names the part to work on.
  - Passing gives the level, and offers to keep the takes as proof.
- **Any check, any time:** from Profile, then "Singer level". At set-up, anyone who didn't answer Beginner is offered a placement check: Intermediate 1's check for "Some experience", Advanced 1's for "Lots".
- **The free tier** (a mark only, nothing locked by it; Robert, 8 Dec): Beginner 1 and 2, Intermediate 1 and 2, and what is never locked. A free singer can't practice Beginner 3 and 4, so Intermediate 1 has a second check for them: takes of Beginner 1 and 2 exercises at Intermediate difficulty, 90% right (`FREE_CHECK_PASS` in `core/settings.ts`; 90 is a guess until measured). The streak and the singer's level stay free.
- **Locks (only with `LOCKS_ON` on):**
  - A locked exercise, difficulty, session or lesson stays in its list, with "Opens at {level}." On its own screen, that line comes with a "Take the check" button.
  - **Programs and Coach me never include a locked item.** A locked step is sung at an open difficulty, or swapped for an open exercise from its own group, or left out. A singer is never blocked inside a program or a session.

## The ladder

Written from the app's own data by `scripts/levels-doc.mjs`, and checked to match by `src/core/levels.test.ts`.

<!-- ladder -->

### Level 1 · Breath support (Beginner 1)

- **Skill:** Steady air, loose body.
- **Proves:** Where everyone starts. No check.
- **Opens exercises:** Posture check (Beginner), Neck and shoulder release (Beginner), Lip trills (Beginner), Sirens (Beginner), Steady hiss (Beginner), Farinelli breath (Beginner), Breath pulses (Beginner), Sustained note (Beginner), Hold the note (Beginner)
- **Opens sessions:** none
- **Opens lessons:** How your voice makes sound; Breath: what "support" really means; Building the habit; A when-and-where plan; Being heard at home; How to practice so it sticks
- **New here:** 5 exercises, 4 warm-ups, 0 sessions, 6 lessons. In all, 9 exercise difficulties open.
- **Free tier:** yes
- **Check:** none (where everyone starts)
- **Thin:** no

### Level 2 · Onset (Beginner 2)

- **Skill:** Start a note cleanly and land on it.
- **Proves:** Steady air, loose body.
- **Opens exercises:** Tension check (Beginner), Humming (Beginner), Mum (Beginner), Gee (Beginner), Match the note (Beginner), Three-note steps (Beginner)
- **Opens sessions:** Quiet session
- **Opens lessons:** High or low; Echo a note; Note names; Half steps and whole steps; How a note starts
- **New here:** 4 exercises, 2 warm-ups, 1 sessions, 5 lessons. In all, 6 exercise difficulties open.
- **Free tier:** yes
- **Check:** Sustained note at Beginner, 80% right; Hold the note at Beginner, 80% right; Lip trills at Beginner, 80% right; the "How your voice makes sound" check, all right
- **Thin:** no

### Level 3 · Pitch accuracy (Beginner 3)

- **Skill:** Move between notes in tune.
- **Proves:** Start a note cleanly and land on it.
- **Opens exercises:** Buzzing (Beginner), Raspberry slide (Beginner), Sustained note (Intermediate), Loo (Beginner), Slack-jaw La-Ga (Beginner), Blah (Beginner), Tip of the tongue (Beginner), Hold the note (Intermediate)
- **Opens sessions:** Cool-down
- **Opens lessons:** Sharp, flat or on; The major scale; Numbers 1 to 7; Your range versus where your voice is comfortable
- **New here:** 4 exercises, 2 warm-ups, 1 sessions, 4 lessons. In all, 8 exercise difficulties open.
- **Free tier:** no
- **Check:** Mum at Beginner, 80% right; Gee at Beginner, 80% right; Match the note at Beginner, 80% right; the "Note names" check, all right
- **Thin:** no

### Level 4 · Diction (Beginner 4)

- **Skill:** Clear words on the notes.
- **Proves:** Move between notes in tune.
- **Opens exercises:** Resting note (Beginner), Chew and hum (Beginner), Humming (Intermediate), Mum (Intermediate), Gee (Intermediate), Red leather (Beginner), Unique New York (Beginner), Peter Piper (Beginner), Lips and tongue (Beginner), Consonant pops (Beginner), Match the note (Intermediate), Three-note steps (Intermediate)
- **Opens sessions:** none
- **Opens lessons:** Counting in and bars; Parts of a song; How to learn a song; From exercise to song; Working with a coach
- **New here:** 5 exercises, 2 warm-ups, 0 sessions, 5 lessons. In all, 12 exercise difficulties open.
- **Free tier:** no
- **Check:** Loo at Beginner, 80% right; Slack-jaw La-Ga at Beginner, 80% right; Tip of the tongue at Beginner, 80% right; the "The major scale" check, all right
- **Thin:** no

### Level 5 · Mixed voice (Intermediate 1)

- **Skill:** Chest to head without a crack.
- **Proves:** Clear words on the notes.
- **Opens exercises:** Buzzing (Intermediate), Straw phonation (Beginner), Sustained note (Advanced), Noo (Beginner), Wah (Beginner), Goo (Beginner), Loo (Intermediate), Slack-jaw La-Ga (Intermediate), Descending five-tone (Beginner), Tip of the tongue (Intermediate)
- **Opens sessions:** none
- **Opens lessons:** Echo a short phrase; What "this song is in C" means; Chest voice and head voice; Why notes crack; Why your recorded voice sounds strange
- **New here:** 4 exercises, 1 warm-ups, 0 sessions, 5 lessons. In all, 10 exercise difficulties open.
- **Free tier:** yes
- **Check:** Red leather at Beginner, 80% right; Unique New York at Beginner, 80% right; Peter Piper at Beginner, 80% right; the "Parts of a song" check, all right
- **Free tier's other check:** Lip trills at Intermediate, 90% right; Sustained note at Intermediate, 90% right; Hold the note at Intermediate, 90% right
- **Thin:** no

### Level 6 · Ear training (Intermediate 2)

- **Skill:** Hear it, then sing it.
- **Proves:** Chest to head without a crack.
- **Opens exercises:** Tongue trill (Beginner), Humming (Advanced), Mum (Advanced), Mee (Beginner), Gee (Advanced), Tongue-out singing (Beginner), Red leather (Intermediate), Unique New York (Intermediate), Peter Piper (Intermediate), Lips and tongue (Intermediate), Consonant pops (Intermediate), Match the note (Advanced), Sing the interval (Beginner), Three-note steps (Advanced), Lose the wobble (Beginner)
- **Opens sessions:** none
- **Opens lessons:** Jumps inside a key; 1-3-5-8; "Sing the third"; Intervals by number; Why progress feels slow
- **New here:** 4 exercises, 1 warm-ups, 0 sessions, 5 lessons. In all, 15 exercise difficulties open.
- **Free tier:** yes
- **Check:** Noo at Beginner, 80% right; Wah at Beginner, 80% right; Descending five-tone at Beginner, 80% right; the "What "this song is in C" means" check, all right
- **Thin:** no

### Level 7 · Resonance (Intermediate 3)

- **Skill:** Open sound, even vowels.
- **Proves:** Hear it, then sing it.
- **Opens exercises:** Lip trills (Intermediate), Buzzing (Advanced), Straw phonation (Intermediate), Cheek puffs (Beginner), Noo (Intermediate), Wah (Intermediate), Yawn-sigh (Beginner), Goo (Intermediate), Guh (Beginner), Loo (Advanced), Slack-jaw La-Ga (Advanced), Descending five-tone (Intermediate), Five vowels (Beginner), Tip of the tongue (Advanced)
- **Opens sessions:** Intermediate warm-up
- **Opens lessons:** Major or minor; "This is in D minor"; Why vowels change on high notes; Tone
- **New here:** 3 exercises, 1 warm-ups, 1 sessions, 4 lessons. In all, 14 exercise difficulties open.
- **Free tier:** no
- **Check:** Mee at Beginner, 80% right; Tongue-out singing at Beginner, 80% right; Tongue trill at Beginner, 80% right; the ""Sing the third"" check, all right
- **Thin:** no

### Level 8 · Staccato and stamina (Intermediate 4)

- **Skill:** Short notes, and lasting longer.
- **Proves:** Open sound, even vowels.
- **Opens exercises:** Tongue trill (Intermediate), Tongue-forward hum (Beginner), Vocal Function Exercises (Beginner), Mee (Intermediate), Tongue-out singing (Intermediate), Staccato (Beginner), Red leather (Advanced), Unique New York (Advanced), Peter Piper (Advanced), Lips and tongue (Advanced), Consonant pops (Advanced), Sing the interval (Intermediate), Lose the wobble (Intermediate)
- **Opens sessions:** none
- **Opens lessons:** Choosing a key that fits your voice; Moving a key; "The and of 4"; Picking a song that fits your voice; Using a mic and hearing yourself
- **New here:** 2 exercises, 1 warm-ups, 0 sessions, 5 lessons. In all, 13 exercise difficulties open.
- **Free tier:** no
- **Check:** Guh at Beginner, 80% right; Five vowels at Beginner, 80% right; Cheek puffs at Beginner, 80% right; the ""This is in D minor"" check, all right
- **Thin:** yes (2 or fewer new exercises)

### Level 9 · Runs (Advanced 1)

- **Skill:** Short runs, clean.
- **Proves:** Short notes, and lasting longer.
- **Opens exercises:** Straw phonation (Advanced), Cheek puffs (Intermediate), Noo (Advanced), Wah (Advanced), Goo (Advanced), Guh (Intermediate), Three-note run (Beginner), Five-note run (Beginner), Three-note turns (Intermediate), Descending five-tone (Advanced), Five vowels (Intermediate)
- **Opens sessions:** none
- **Opens lessons:** Relative minor; The chords of a key, in numbers; Pentatonic and blues scales
- **New here:** 3 exercises, 0 warm-ups, 0 sessions, 3 lessons. In all, 11 exercise difficulties open.
- **Free tier:** no
- **Check:** Staccato at Beginner, 80% right; Tongue-forward hum at Beginner, 80% right; Tongue trill at Intermediate, 80% right; the "Choosing a key that fits your voice" check, all right
- **Thin:** no

### Level 10 · Upper range (Advanced 2)

- **Skill:** Up to the top without pushing.
- **Proves:** Short runs, clean.
- **Opens exercises:** Tongue trill (Advanced), Tongue-forward hum (Intermediate), Mee (Advanced), Bratty Nay (Beginner), Tongue-out singing (Advanced), Staccato (Intermediate), Bwoop (Beginner), Octave repeat (Beginner), Sing the interval (Advanced), Lose the wobble (Advanced)
- **Opens sessions:** none
- **Opens lessons:** Spot the wrong note; Home, away, and the pull back; Things you'll hear that aren't true
- **New here:** 3 exercises, 0 warm-ups, 0 sessions, 3 lessons. In all, 10 exercise difficulties open.
- **Free tier:** no
- **Check:** Three-note run at Beginner, 80% right; Five-note run at Beginner, 80% right; Three-note turns at Intermediate, 80% right; the "Relative minor" check, all right
- **Thin:** no

### Level 11 · Dynamics (Advanced 3)

- **Skill:** Loud and soft on one note.
- **Proves:** Up to the top without pushing.
- **Opens exercises:** Lip trills (Advanced), Cheek puffs (Advanced), Messa di voce (Beginner), Tongue-out with a crescendo (Beginner), Guh (Advanced), Three-note run (Intermediate), Five-note run (Intermediate), Three-note turns (Advanced), Five vowels (Advanced)
- **Opens sessions:** Advanced warm-up
- **Opens lessons:** Seventh chords; Nerves before singing in front of people; Getting ready for a performance
- **New here:** 2 exercises, 0 warm-ups, 1 sessions, 3 lessons. In all, 9 exercise difficulties open.
- **Free tier:** no
- **Check:** Bratty Nay at Beginner, 80% right; Bwoop at Beginner, 80% right; Octave repeat at Beginner, 80% right; the "Home, away, and the pull back" check, all right
- **Thin:** yes (2 or fewer new exercises)

### Level 12 · Leaps (Advanced 4)

- **Skill:** Wide jumps between notes.
- **Proves:** Loud and soft on one note.
- **Opens exercises:** Tongue-forward hum (Advanced), Bratty Nay (Intermediate), Staccato (Advanced), Octave leaps (Beginner), Bwoop (Intermediate), Octave repeat (Intermediate), Octave-and-a-half arpeggio (Beginner)
- **Opens sessions:** none
- **Opens lessons:** The 12-bar blues; Following a click
- **New here:** 2 exercises, 0 warm-ups, 0 sessions, 2 lessons. In all, 7 exercise difficulties open.
- **Free tier:** no
- **Check:** Messa di voce at Beginner, 80% right; Tongue-out with a crescendo at Beginner, 80% right; Lip trills at Advanced, 80% right; the "Seventh chords" check, all right
- **Thin:** yes (2 or fewer new exercises)

### Level 13 · Advanced runs (Expert 1)

- **Skill:** Longer runs in other scales.
- **Proves:** Wide jumps between notes.
- **Opens exercises:** Messa di voce (Intermediate), Tongue-out with a crescendo (Intermediate), Nine-tone scale (Beginner), Three-note run (Advanced), Five-note run (Advanced), Five-note minor run (Beginner), Pentatonic run (Beginner)
- **Opens sessions:** none
- **Opens lessons:** Talking to a band; Modes (scale types)
- **New here:** 3 exercises, 0 warm-ups, 0 sessions, 2 lessons. In all, 7 exercise difficulties open.
- **Free tier:** no
- **Check:** Octave leaps at Beginner, 80% right; Octave-and-a-half arpeggio at Beginner, 80% right; Tongue-forward hum at Advanced, 80% right; the "The 12-bar blues" check, all right
- **Thin:** no

### Level 14 · Harmony (Expert 2)

- **Skill:** Hold your own part.
- **Proves:** Longer runs in other scales.
- **Opens exercises:** Bratty Nay (Advanced), Octave leaps (Intermediate), Bwoop (Advanced), Octave repeat (Advanced), Octave-and-a-half arpeggio (Intermediate), Harmony: thirds (Beginner), Harmony: fifths (Beginner)
- **Opens sessions:** none
- **Opens lessons:** Singing harmony
- **New here:** 2 exercises, 0 warm-ups, 0 sessions, 1 lessons. In all, 7 exercise difficulties open.
- **Free tier:** no
- **Check:** Five-note minor run at Beginner, 80% right; Pentatonic run at Beginner, 80% right; Nine-tone scale at Beginner, 80% right; the "Talking to a band" check, all right
- **Thin:** yes (2 or fewer new exercises)

### Level 15 · Agility (Expert 3)

- **Skill:** Bright, quick, exact.
- **Proves:** Hold your own part.
- **Opens exercises:** Messa di voce (Advanced), Tongue-out with a crescendo (Advanced), Tongue-out bright "a" (Beginner), Nine-tone scale (Intermediate), Five-note minor run (Intermediate), Pentatonic run (Intermediate), Chromatic run (Intermediate), Note bends (Advanced)
- **Opens sessions:** none
- **Opens lessons:** The Nashville Number System
- **New here:** 3 exercises, 0 warm-ups, 0 sessions, 1 lessons. In all, 8 exercise difficulties open.
- **Free tier:** no
- **Check:** Harmony: thirds at Beginner, 80% right; Harmony: fifths at Beginner, 80% right; Bratty Nay at Advanced, 80% right; the "Singing harmony" check, all right
- **Thin:** no

### Level 16 · Vibrato (Expert 4)

- **Skill:** A natural, even vibrato.
- **Proves:** Bright, quick, exact.
- **Opens exercises:** Tongue-out bright "a" (Intermediate), Tongue-out bright "a" (Advanced), Vibrato (Advanced), Nine-tone scale (Advanced), Five-note minor run (Advanced), Pentatonic run (Advanced), Chromatic run (Advanced), Octave leaps (Advanced), Octave-and-a-half arpeggio (Advanced), Harmony: thirds (Intermediate), Harmony: thirds (Advanced), Harmony: fifths (Intermediate), Harmony: fifths (Advanced)
- **Opens sessions:** none
- **Opens lessons:** Vibrato
- **New here:** 1 exercises, 0 warm-ups, 0 sessions, 1 lessons. In all, 13 exercise difficulties open.
- **Free tier:** no
- **Check:** Chromatic run at Intermediate, 80% right; Tongue-out bright "a" at Beginner, 80% right; Messa di voce at Advanced, 80% right; the "The Nashville Number System" check, all right
- **Thin:** yes (2 or fewer new exercises)

<!-- /ladder -->
