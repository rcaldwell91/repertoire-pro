# The six elements (Robert, 16 Dec)

Warm-ups and exercises are built from six ELEMENTS. These words are used inside the app's workings and in its docs.

1. **Pattern**: the order of notes in one round, as scale numbers, e.g. 1 2 3 4 5 5 6 5 6 5 6 5 4 3 2 1. A jump inside a round (1 up to 8 and back) is part of the pattern.
2. **Sound / syllable / words**: what is sung on it, e.g. a lip trill, a hum, "me may ma mo mu", or a line of words.
3. **Key**: the note it starts on.
4. **Climb**: how the key moves between rounds, e.g. up a half step each round, up then back down, any size, and how far it goes.
5. **Rhythm**: which notes are long or short, the holds (e.g. the last "mu" held for 2 counts), the lead note before each round, and the gap before the round starts.
6. **Tempo**: how fast.

One specific combination of the six is an **ARRANGEMENT**. A warm-up or an exercise is one or more arrangements (a warm-up might have two, a tough exercise six).

A **rep** is one note sung; a **set** is one round.

A **warm-up** gets the voice ready: gentle, in the easy range, nothing pushed. An **exercise** builds a skill and asks for more.

## The data shape of an arrangement

`src/core/arrangement.ts` (`Arrangement`, and `buildArrangement`, which makes the notes from the six elements alone). Exact enough to rebuild the piano and the bubbles, note by note:

| Element | Field | What it holds |
|---|---|---|
| 1. Pattern | `pattern.steps` | each note of one round, in half steps from the round's key (0 is the key; 12 an octave up). `pattern.scale` is the same as scale numbers, for people (1 2 3 4 5 4 3 2 1) |
| 2. Sound | `sound.syls`, `sound.by`, `sound.choices` | the syllables, used in turn a note at a time (`note`: "la ga la ga") or a round at a time (`round`: "mmm", then "nnn", then "ng"); other sounds it can be sung on |
| 3. Key | `key.from`, `key.above` | the first round's key: `above` half steps over the bottom of the singer's range (`bottom`), the middle of the range (`middle`), or keys spread evenly through the range (`spread`, for held notes) |
| 4. Climb | `climb.step`, `climb.below`, `climb.back`, `climb.most`, `climb.flip`, `climb.count` | half steps a round; how far: up to the top of the range less `below`; `back`: then back down to where it began; `most`: at most this many rounds, evenly picked; `flip`: every other round upside down; `count`: how many spread keys |
| 5. Rhythm | `rhythm.beats`, `rhythm.lead`, `rhythm.gap`, `rhythm.short`, `rhythm.shortNeed` | each note's length in beats (a hold is a long one); the lead note before each round (the round's first note played alone), in beats; the quiet gap before each round's lead (none before the first), in beats; a short note's sung length at most, in seconds, and how much of it must be heard |
| 6. Tempo | `tempo` | beats a minute |
| (harmony) | `below` | the piano plays this many half steps under the singer's note |

Two things are the same for every arrangement, so they aren't elements: each sung note is checked 0.14 seconds after the piano plays it (the voice's own delay, `SING_LAG`), and a round's first note carries its key's name on the bubble.

The Cool-down sings the same arrangements stepping down: from the middle of the range, down a half step a round, to one above the bottom.

## Every exercise in the app, as arrangements

`src/data/arrangements.json`, one row a line, made from the app's own exercise data by `scripts/arrangements.mjs` (127 arrangements from 50 exercises on 17 Dec). A row is one exercise at a level; levels that play the same notes share a row (`levels`), because they differ in how exact you must be, not in their elements.

`src/core/arrangement.test.ts` rebuilds every row from its six elements and compares it with what the app's own exercise sings and plays, note by note (pitch, start, length, syllable, lead notes, the short-note rule), over five ranges (low, high, narrow, wide, too narrow), at every level, and stepping down for the Cool-down. They all match.

### The ones that don't fit the shape, and why

They have no fixed notes from data, so there's no pattern to write down:

| Exercise | Why |
|---|---|
| Posture check, Neck and shoulder release, Breath pulses, Yawn-sigh | a how-to with a clock: no notes are played or sung to a pattern |
| Resting note, Raspberry slide, Sirens | a slide sung freely with your line shown: no set notes |
| Steady hiss | a hiss timed from the first sound: no notes |
| Farinelli breath | breath counts (in, pause, out): no notes |
| Vocal Function Exercises | a hiss, a hum and a slide, each timed: no set notes |
| Find your range | finds your range: you choose how far to go |
| Match the note, Sing the interval | the notes are picked at random each time |
| Hold the note | one note held as steady as you can: the note is yours to choose |
| Lose the wobble (Match the tone) | its notes come from its own list, in order or at random |
