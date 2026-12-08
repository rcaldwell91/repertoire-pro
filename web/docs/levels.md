# Singer levels (draft)

Big build 8, Part 3. Everything here is a draft for Robert to change.

## What a level is

- **A skill proven, not points.** You get a level by passing its check. There are no points, no badges and no XP.
- **Sixteen levels:** Beginner, Intermediate, Advanced and Professional, each 1 to 4. The names are placeholders. They live in one file, `web/public/levels.json` (served beside the app as `levels.json`), so they can be renamed without a rebuild.
- **Separate from the other two:** an exercise's own difficulty (Beginner, Intermediate, Advanced) and the experience answer at set-up. In the data, a level check is its own result (`levelcheck`, its level in `details.to`), never the result's `level` column, which is the exercise's difficulty. On screen, the level always shows as "Singer level: …".
- **Never says** a singer "sings well", and says nothing about being a professional.

## Where everyone starts, and what's never locked

- Everyone starts at **Beginner 1**. That level has no check.
- **Never locked:** all 14 warm-ups (every difficulty), every Voice care lesson, Free sing, Learn a song, Practice a part of a song, and the range test.
- **Existing singers and test accounts** are placed by the same rules: Beginner 1 until a check is passed. **Nothing is lost:** an exercise difficulty or a lesson they already have a saved result for stays open. Finished lessons stay finished.
- **A paid plan way in:** one setting (`PAID_PLAN_OPENS_ALL` in `core/levels.ts`), switched off.

## How the ladder is built

- **Robert's draft bands** set which exercises belong to Beginner, Intermediate, Advanced and Professional. The warm-ups and the range test are in none (never locked).
- **In each band:**
  - its first level opens the first half of the band's exercises, at each one's easiest difficulty;
  - its second level opens the second half;
  - its third level opens the band at Intermediate difficulty;
  - its fourth opens it at Advanced difficulty.
- **Lessons** are placed by what each needs the singer to know already. The order inside each Learn area is the order of difficulty. Each lesson sits beside the exercises it explains (for example "How a note starts" with Mum at Beginner 1, "Chest voice and head voice" with the Registers exercises at Intermediate 1).
- **A level's check proves what the level before it trains:**
  - up to 3 takes of the exercises that level opened, only those Part 2 judged accurate enough (`JUDGED`, from `docs/scoring-accuracy.md`), each needing 80% of notes right;
  - plus one of that level's lesson checks, all right, where one fits.
- **During a check:**
  - A take the app wasn't sure of (too noisy, too short, not scored) is never counted against the singer. It's simply sung again.
  - Not passing costs nothing, and the app names the part to work on.
  - Passing gives the level, and offers to keep the takes as proof.
- **Any check, any time:** from Profile, then "Singer level". At set-up, anyone who didn't answer Beginner is offered a placement check: Intermediate 1's check for "Some experience", Advanced 1's for "Lots".
- **Locks:**
  - A locked exercise, difficulty or lesson stays in its list, with "Opens at {level}." On its own screen, that line comes with a "Take the check" button.
  - **Programs and Coach me never include a locked item.** A locked step is sung at an open difficulty, or swapped for an open exercise from its own group, or left out. A singer is never blocked inside a program or a routine.

## The ladder

Written from the app's own data by `scripts/levels-doc.mjs`, and checked to match by `src/core/levels.test.ts`.

<!-- ladder -->

### 1. Beginner 1

- **Proves:** Where everyone starts.
- **Opens exercises:** Steady hiss (Beginner), Farinelli breath (Beginner), Breath pulses (Beginner), Sustained note (Beginner), Vocal Function Exercises (Beginner), Mum (Beginner), Gee (or Kee) (Beginner), Staccato (Beginner)
- **Opens lessons:** High or low; Note names; Half steps and whole steps; How your voice makes sound; Breath: what "support" really means; How a note starts; Your range versus where your voice is comfortable; Things you'll hear that aren't true; Why your recorded voice sounds strange; Why progress feels slow; Building the habit; A when-and-where plan; Nerves before singing in front of people; Being heard at home; How to practice so it sticks; How to learn a song; Working with a coach
- **Check:** none (where everyone starts)
- **Thin:** no (8 exercise difficulties, 17 lessons)

### 2. Beginner 2

- **Proves:** Steady breath and clean starts, at Beginner difficulty.
- **Opens exercises:** Loo (Beginner), Slack-jaw La-Ga (Beginner), Blah (Beginner), Red leather (Beginner), Unique New York (Beginner), Peter Piper (Beginner), Lips and tongue (Beginner), Consonant pops (Beginner), Tip of the tongue (Beginner), Match the note (Beginner), Hold the note (Beginner)
- **Opens lessons:** Echo a note; Sharp, flat or on; The major scale; Numbers 1 to 7
- **Check:** Sustained note at Beginner, 80% right; Mum at Beginner, 80% right; Gee (or Kee) at Beginner, 80% right; the "Note names" check, all right
- **Thin:** no (11 exercise difficulties, 4 lessons)

### 3. Beginner 3

- **Proves:** Landing notes and clear words, at Beginner difficulty.
- **Opens exercises:** Sustained note (Intermediate), Mum (Intermediate), Gee (or Kee) (Intermediate), Loo (Intermediate), Staccato (Intermediate), Slack-jaw La-Ga (Intermediate), Red leather (Intermediate), Unique New York (Intermediate), Peter Piper (Intermediate), Lips and tongue (Intermediate), Consonant pops (Intermediate), Tip of the tongue (Intermediate), Match the note (Intermediate), Hold the note (Intermediate)
- **Opens lessons:** What "this song is in C" means; Counting in and bars; Parts of a song; From exercise to song
- **Check:** Loo at Beginner, 80% right; Slack-jaw La-Ga at Beginner, 80% right; Red leather at Beginner, 80% right; the "The major scale" check, all right
- **Thin:** no (14 exercise difficulties, 4 lessons)

### 4. Beginner 4

- **Proves:** The Beginner exercises at Intermediate difficulty.
- **Opens exercises:** Sustained note (Advanced), Mum (Advanced), Gee (or Kee) (Advanced), Loo (Advanced), Staccato (Advanced), Slack-jaw La-Ga (Advanced), Red leather (Advanced), Unique New York (Advanced), Peter Piper (Advanced), Lips and tongue (Advanced), Consonant pops (Advanced), Tip of the tongue (Advanced), Match the note (Advanced)
- **Opens lessons:** "Sing the third"; Choosing a key that fits your voice; Picking a song that fits your voice
- **Check:** Sustained note at Intermediate, 80% right; Mum at Intermediate, 80% right; Gee (or Kee) at Intermediate, 80% right; the "What "this song is in C" means" check, all right
- **Thin:** no (13 exercise difficulties, 3 lessons)

### 5. Intermediate 1

- **Proves:** The Beginner exercises at Advanced difficulty.
- **Opens exercises:** Noo (Beginner), Wah (Beginner), Goo (Beginner), Guh (Beginner), Descending five-tone (Beginner), Three-note steps (Beginner)
- **Opens lessons:** Echo a short phrase; Moving a key; Chest voice and head voice; Why notes crack; Using a mic and hearing yourself
- **Check:** Sustained note at Advanced, 80% right; Mum at Advanced, 80% right; Gee (or Kee) at Advanced, 80% right; the ""Sing the third"" check, all right
- **Thin:** no (6 exercise difficulties, 5 lessons)

### 6. Intermediate 2

- **Proves:** Moving between chest and head voice, and three-note steps.
- **Opens exercises:** Mee (Beginner), Tongue-out singing (Beginner), Yawn-sigh (Beginner), Five vowels (Beginner), Sing the interval (Beginner), Match the tone (Beginner)
- **Opens lessons:** Jumps inside a key; 1-3-5-8; "This is in D minor"; "The and of 4"; Why vowels change on high notes; Tone
- **Check:** Noo at Beginner, 80% right; Wah at Beginner, 80% right; Goo at Beginner, 80% right; the "Moving a key" check, all right
- **Thin:** no (6 exercise difficulties, 6 lessons)

### 7. Intermediate 3

- **Proves:** Hearing jumps, matching a tone, and even vowels.
- **Opens exercises:** Mee (Intermediate), Noo (Intermediate), Wah (Intermediate), Tongue-out singing (Intermediate), Goo (Intermediate), Guh (Intermediate), Descending five-tone (Intermediate), Five vowels (Intermediate), Sing the interval (Intermediate), Three-note steps (Intermediate), Match the tone (Intermediate)
- **Opens lessons:** Major or minor; Relative minor; Intervals by number
- **Check:** Mee at Beginner, 80% right; Tongue-out singing at Beginner, 80% right; Five vowels at Beginner, 80% right; the ""This is in D minor"" check, all right
- **Thin:** no (11 exercise difficulties, 3 lessons)

### 8. Intermediate 4

- **Proves:** The Intermediate exercises at Intermediate difficulty.
- **Opens exercises:** Mee (Advanced), Noo (Advanced), Wah (Advanced), Tongue-out singing (Advanced), Goo (Advanced), Guh (Advanced), Descending five-tone (Advanced), Five vowels (Advanced), Sing the interval (Advanced), Three-note steps (Advanced), Match the tone (Advanced)
- **Opens lessons:** Spot the wrong note; The chords of a key, in numbers
- **Check:** Mee at Intermediate, 80% right; Noo at Intermediate, 80% right; Wah at Intermediate, 80% right; the "Relative minor" check, all right
- **Thin:** no (11 exercise difficulties, 2 lessons)

### 9. Advanced 1

- **Proves:** The Intermediate exercises at Advanced difficulty.
- **Opens exercises:** Three-note run (Beginner), Five-note run (Beginner), Three-note turns (Intermediate), Note bends (Advanced)
- **Opens lessons:** Home, away, and the pull back; Getting ready for a performance
- **Check:** Mee at Advanced, 80% right; Noo at Advanced, 80% right; Wah at Advanced, 80% right; the "The chords of a key, in numbers" check, all right
- **Thin:** no (4 exercise difficulties, 2 lessons)

### 10. Advanced 2

- **Proves:** Short runs and turns, cleanly.
- **Opens exercises:** Messa di voce (Beginner), Octave leaps (Beginner), Bwoop (Beginner), Octave repeat (Beginner), Hold over a third (Beginner), Hold over a fifth (Beginner)
- **Opens lessons:** Seventh chords; The 12-bar blues; Vibrato
- **Check:** Three-note run at Beginner, 80% right; Five-note run at Beginner, 80% right; Three-note turns at Intermediate, 80% right; the "Home, away, and the pull back" check, all right
- **Thin:** no (6 exercise difficulties, 3 lessons)

### 11. Advanced 3

- **Proves:** Leaps across the range, and a swell on one note.
- **Opens exercises:** Messa di voce (Intermediate), Three-note run (Intermediate), Five-note run (Intermediate), Octave leaps (Intermediate), Bwoop (Intermediate), Octave repeat (Intermediate), Hold over a third (Intermediate), Hold over a fifth (Intermediate)
- **Opens lessons:** Talking to a band; Singing harmony
- **Check:** Messa di voce at Beginner, 80% right; Octave leaps at Beginner, 80% right; Bwoop at Beginner, 80% right; the "Seventh chords" check, all right
- **Thin:** no (8 exercise difficulties, 2 lessons)

### 12. Advanced 4

- **Proves:** The Advanced exercises at Intermediate difficulty.
- **Opens exercises:** Messa di voce (Advanced), Three-note run (Advanced), Five-note run (Advanced), Three-note turns (Advanced), Octave leaps (Advanced), Bwoop (Advanced), Octave repeat (Advanced), Hold over a third (Advanced), Hold over a fifth (Advanced)
- **Opens lessons:** Following a click
- **Check:** Messa di voce at Intermediate, 80% right; Three-note run at Intermediate, 80% right; Five-note run at Intermediate, 80% right; the "Talking to a band" check, all right
- **Thin:** no (9 exercise difficulties, 1 lessons)

### 13. Professional 1

- **Proves:** The Advanced exercises at Advanced difficulty.
- **Opens exercises:** Nine-tone scale (Beginner), Five-note minor run (Beginner), Pentatonic run (Beginner), Chromatic run (Intermediate), Octave-and-a-half arpeggio (Beginner)
- **Opens lessons:** Modes (scale types); Pentatonic and blues scales
- **Check:** Messa di voce at Advanced, 80% right; Three-note run at Advanced, 80% right; Five-note run at Advanced, 80% right; the "Following a click" check, all right
- **Thin:** no (5 exercise difficulties, 2 lessons)

### 14. Professional 2

- **Proves:** Longer runs in other scales, and wide arpeggios.
- **Opens exercises:** Bratty Nay (Beginner), Tongue-out with a crescendo (Beginner), Tongue-out bright "a" (Beginner), Vibrato (Advanced)
- **Opens lessons:** The Nashville Number System
- **Check:** Nine-tone scale at Beginner, 80% right; Five-note minor run at Beginner, 80% right; Pentatonic run at Beginner, 80% right; the "Modes (scale types)" check, all right
- **Thin:** no (4 exercise difficulties, 1 lessons)

### 15. Professional 3

- **Proves:** Bright tone, twang and vibrato.
- **Opens exercises:** Bratty Nay (Intermediate), Tongue-out with a crescendo (Intermediate), Tongue-out bright "a" (Intermediate), Nine-tone scale (Intermediate), Five-note minor run (Intermediate), Pentatonic run (Intermediate), Octave-and-a-half arpeggio (Intermediate)
- **Opens lessons:** none
- **Check:** Bratty Nay at Beginner, 80% right; Tongue-out with a crescendo at Beginner, 80% right; Tongue-out bright "a" at Beginner, 80% right; the "The Nashville Number System" check, all right
- **Thin:** no (7 exercise difficulties, 0 lessons)

### 16. Professional 4

- **Proves:** The Professional exercises at Advanced difficulty.
- **Opens exercises:** Bratty Nay (Advanced), Tongue-out with a crescendo (Advanced), Tongue-out bright "a" (Advanced), Nine-tone scale (Advanced), Five-note minor run (Advanced), Pentatonic run (Advanced), Chromatic run (Advanced), Octave-and-a-half arpeggio (Advanced)
- **Opens lessons:** none
- **Check:** Bratty Nay at Intermediate, 80% right; Tongue-out with a crescendo at Intermediate, 80% right; Tongue-out bright "a" at Intermediate, 80% right
- **Thin:** no (8 exercise difficulties, 0 lessons)

<!-- /ladder -->
