/* The Learn tab's lessons (Robert, 3 Dec, Part C): all their words in one
   place, as data (RULEBOOK 2.3). Every lesson is a DRAFT for Robert and his
   singers to review.

   Where they come from (RULEBOOK 2.6 and 2.8):
   - the old app's 48 lessons (next.html 8175-8672) and its theory games
     (10554-10590) and ear drills (8969-8976): carried across, their words
     kept, each placed in its area. `from` names the old lesson numbers.
   - the research report, copied into web/docs/research-report-v10.md, and
     the body research, web/docs/research-body-before-voice.md. `from` names
     the part used.
   - Robert's own words in the 3 Dec brief (the doctor lesson and the nerves
     lesson say what he asked them to say).
   A lesson with no source in the repo says so in `needsSource`, and says
   only what is plain and safe; it never gives a number or a study.

   How a lesson works: a short read (about four new ideas, plain words, a
   worked example before any question), then a quick tap check, right or
   wrong, and where it fits a button to try a matching exercise. An ear
   lesson with an engine already in the app ends with that exercise, sung
   and scored by pitch. Never a score the app is not sure of: a tap is right
   or wrong, and that is all that is counted. */

import { copy } from './copy.ts';

export type AreaId = 'ear' | 'theory' | 'voice' | 'care' | 'mind' | 'practice';

/** the six areas, in Robert's order; their words are screen words, in core/copy */
const AREA_IDS: readonly AreaId[] = ['ear', 'theory', 'voice', 'care', 'mind', 'practice'];
export const AREAS: ReadonlyArray<{ readonly id: AreaId; readonly name: string; readonly line: string }> = AREA_IDS.map((id) => ({ id, ...copy.learn.areas[id] }));

/** a paragraph; **bold** marks a word to stand out */
export type Block =
  | { readonly k: 'p'; readonly t: string }
  /** the worked example, before any question */
  | { readonly k: 'example'; readonly t: readonly string[] }
  /** a line set apart: the thing to take away */
  | { readonly k: 'say'; readonly t: string };

export interface Question {
  readonly q: string;
  readonly options: readonly string[];
  readonly answer: number;
  /** shown once tapped, right or wrong */
  readonly why: string;
}

/** a tap check with sound: the app makes each question and plays it */
export type Listen = 'highlow' | 'sharpflat' | 'contour' | 'majorminor' | 'wrongnote' | 'steps';

/** the played checks' words: their answers, and what is said once one is
    tapped ({x} filled in by the question) */
export const LISTEN_WORDS = {
  options: {
    highlow: ['Higher', 'Lower'],
    sharpflat: ['Flat', 'On', 'Sharp'],
    contour: ['Up', 'Down', 'Up and back'],
    majorminor: ['Major', 'Minor'],
    wrongnote: ['2', '3', '4', '5', '6', '7'],
    steps: ['Half step', 'Whole step'],
  } as Record<Listen, readonly string[]>,
  higher: 'The second note was higher.',
  lower: 'The second note was lower.',
  on: 'It was on: the same note.',
  flat: 'It was flat: a little low.',
  sharp: 'It was sharp: a little high.',
  up: 'It went up.',
  down: 'It went down.',
  upBack: 'It went up and came back.',
  major: 'Major: the third was {third}, from {root}.',
  minor: 'Minor: the third was {third}, from {root}.',
  wrong: 'Note {n} was off: {played} instead of {right}.',
  half: 'A half step: the very next key, no gap.',
  whole: 'A whole step: one key skipped in between.',
};

export interface Lesson {
  readonly id: string;
  readonly area: AreaId;
  readonly title: string;
  /** one plain line under the title */
  readonly line: string;
  /** what a coach might say that this lesson explains */
  readonly coach?: string;
  readonly blocks: readonly Block[];
  /** the tap check, written */
  readonly check?: readonly Question[];
  /** the tap check, played */
  readonly listen?: Listen;
  /** the sung check: an exercise in the app scored by pitch */
  readonly sung?: 'match' | 'interval';
  /** a button to try a matching exercise */
  readonly tryEx?: readonly string[];
  /** false: explain only, nothing scored (Counting in and bars) */
  readonly scored: boolean;
  /** where its words came from */
  readonly from: readonly string[];
  /** what has no source in the repo; the lesson says only what is plain */
  readonly needsSource?: string;
}

const p = (t: string): Block => ({ k: 'p', t });
const ex = (...t: string[]): Block => ({ k: 'example', t });
const say = (t: string): Block => ({ k: 'say', t });
const q = (question: string, options: string[], answer: number, why: string): Question => ({ q: question, options, answer, why });

/* ================================ EAR ================================ */
const EAR: Lesson[] = [
  {
    id: 'highlow', area: 'ear', title: 'High or low', line: 'Two notes. Which was higher?',
    blocks: [
      p('A note has a **height**, called its pitch. Faster vibration, higher pitch. That is the whole idea.'),
      p('Before you can copy a note, you need to hear which way it moves: up, down, or not at all.'),
      ex('A note plays, then another.', 'If the second sounds "above" the first, it is **higher**.', 'If it sounds "below", it is **lower**.'),
      p('This one needs no voice. It is a good one for when you cannot make noise.'),
      say('Listen for the direction first. Naming notes comes later.'),
    ],
    listen: 'highlow', scored: true,
    from: ['old:1', 'old-drill:hilo', 'research:D (S2 high/low and contour)'],
  },
  {
    id: 'echo', area: 'ear', title: 'Echo a note', line: 'Hear one note, sing it back.',
    blocks: [
      p('The first ear skill that changes your singing is copying one note: hear it, then sing it back.'),
      p('Use a plain sound, like "bum" or "ooh", before any note names. Names can wait.'),
      p('Hearing and singing are different skills. In one study, people trained only to recognise notes got better at recognising, and their singing stayed where it started. So this one is sung.'),
      ex('A note plays.', 'Hum it quietly in your head.', 'Sing it on "ooh" and hold it.', 'The line on screen shows if you are on it, above or below.'),
      say('Sing it back. The app scores how close you land.'),
    ],
    sung: 'match', scored: true,
    from: ['research:D (S1 single-pitch matching)', 'research:finding 3', 'old-drill:intro (sing back, not tap)'],
  },
  {
    id: 'sharpflat', area: 'ear', title: 'Sharp, flat or on', line: 'Is the second note a little high, low or right?',
    coach: '"You\'re a bit flat there."',
    blocks: [
      p('**Sharp** means a little too high. **Flat** means a little too low. **On** means right on the note.'),
      p('These are small misses, smaller than the step to the next note. They are the misses a coach points out most.'),
      ex('A note plays, then the same note again.', 'The second one is either the same, a little higher, or a little lower.', 'Tap your guess first. Then the answer shows.'),
      p('Even trained listeners find this hard. A guess that is wrong is how the ear learns.'),
      p('Even trained singers misjudge **their own** tuning: in one study, most professional sopranos rated their own singing as more in tune than it was. So trust the **note map** for where a note landed, and a coach\'s ears for the rest.'),
      say('Tap your guess before you see the answer.'),
    ],
    listen: 'sharpflat', scored: true,
    from: ['research:E (pitch thresholds; experts misjudge tuning)', 'paper:Larrouy-Maestri, Wang, Vairo Nunes & Poeppel (2021), "Are you your own best judge? On the self-evaluation of singing", Journal of Voice (doi 10.1016/j.jvoice.2021.03.028)'],
  },
  {
    id: 'phrase', area: 'ear', title: 'Echo a short phrase', line: 'Hear a few notes, and their shape.',
    blocks: [
      p('A phrase is a few notes in a row. Before the exact notes, hear its **shape**: does it go up, down, or up and back?'),
      p('Copying a shape is the step between one note and a whole tune.'),
      ex('Three notes play: low, middle, high.', 'That shape is "up".', 'Three notes play: low, high, low.', 'That shape is "up and back".'),
      p('Then sing it back. Three-note steps in Train is this, sung and scored.'),
      say('Hear the shape first, then the notes.'),
    ],
    listen: 'contour', tryEx: ['threestep'], scored: true,
    from: ['research:D (S2 contour, S5 melodic patterns, echo sing-back)'],
  },
  {
    id: 'jumps', area: 'ear', title: 'Jumps inside a key', line: 'A 2nd, 3rd, 5th and octave, sung from a note.',
    coach: '"Go up a fifth."',
    blocks: [
      p('A jump from one note to another is an **interval**. You name it by counting letters including both ends: C up to E is C, D, E, so it is a **third**.'),
      p('Four jumps carry most tunes: a **2nd** (the next step), a **3rd**, a **5th**, and the **octave** (the same note, higher).'),
      ex('Start on C.', 'A 2nd up is D. A 3rd up is E.', 'A 5th up is G. An octave up is the next C.'),
      p('What helps most is hearing a jump inside a key, not on its own. Sing them from a given note.'),
      say('Sing the interval in Train plays a note and asks for the jump.'),
    ],
    sung: 'interval', scored: true,
    from: ['old:25', 'old:27', 'research:D (S7 intervals in context)'],
  },
  {
    id: 'onethreefive', area: 'ear', title: '1-3-5-8', line: 'Up the chord, and the octave.',
    blocks: [
      p('Number the notes of a scale from home: 1, 2, 3 and so on. **1, 3 and 5** are the notes of the home chord. **8** is 1 again, an octave up.'),
      p('Singing 1-3-5-8 is singing up the chord. It is the shape under a great many tunes and warm-ups.'),
      ex('In C: 1 is C, 3 is E, 5 is G, 8 is the C above.', 'Sing C, E, G, C. Then back down: G, E, C.'),
      p('1, 3 and 5 feel settled. That is why a tune can rest on any of them.'),
      say('Sing up the chord from a given note.'),
    ],
    sung: 'interval', scored: true,
    from: ['old:17', 'old:19', 'old:29', 'research:B (melodic shapes 1-3-5-8)'],
  },
  {
    id: 'majorminor', area: 'ear', title: 'Major or minor', line: 'Bright or dark: one note decides.',
    coach: '"Make it minor."',
    blocks: [
      p('Major and minor differ mainly in **one note: the 3rd**. Lower the 3rd by a half step and the whole thing changes character, brighter to darker, in one move.'),
      ex('C major starts C, D, **E**.', 'C minor starts C, D, **E♭**.', 'Sing them one after the other. That is the sound of "minor".'),
      p('Once you have heard the switch, you will not need it explained again.'),
      say('Listen for bright or dark.'),
    ],
    listen: 'majorminor', scored: true,
    from: ['old:20', 'old-game:third', 'research:C ("major vs minor is the third")'],
  },
  {
    id: 'wrongnote', area: 'ear', title: 'Spot the wrong note', line: 'A scale with one note off. Where?',
    blocks: [
      p('A scale you know has a sound you know. One note out of place sticks out, even before you can say why.'),
      p('The major scale is the one to know: 1 to 8, the pattern you hear in "do re mi".'),
      ex('The C major scale plays: C D E F G A B C.', 'Now it plays C D E **F♯** G A B C.', 'The 4 is off: it is a half step too high.'),
      p('Tap the number of the note that sounded wrong. The answer shows after.'),
      say('Count the notes as they play: 1, 2, 3...'),
    ],
    listen: 'wrongnote', scored: true,
    from: ['old:15', 'old-game:major', 'research:D (S4 scale degrees)'],
  },
];

/* ============================ MUSIC THEORY ============================ */
const THEORY: Lesson[] = [
  {
    id: 'notenames', area: 'theory', title: 'Note names', line: 'A to G, sharps and flats, and which C.',
    coach: '"That\'s an F sharp." · "Not that C, the one above."',
    blocks: [
      p('Notes are named with seven letters: **A B C D E F G**. After G it goes back to A. That is the entire naming system.'),
      p('Seven letters, but twelve half steps before things repeat. So five notes sit **between** the letters. **Sharp (♯)** means a half step up; **flat (♭)** means a half step down. The note between F and G is **F♯** or **G♭**: same sound, two names.'),
      p('Twelve half steps up from any note you land on the **same letter**, higher. That distance is an **octave**. A number says which one: **C4** is middle C, C5 the one above.'),
      ex('Your range is written the same way.', '**A2 to A4** means from the A in the second octave up to the A two octaves above it.'),
      say('A natural (♮) just cancels a sharp or flat: the plain letter.'),
    ],
    check: [
      q('What comes after G?', ['H', 'A', 'C'], 1, 'After G it goes back to A.'),
      q('The note between F and G is called...', ['F♯ or G♭', 'only F♯', 'F natural'], 0, 'Same sound, two names: F up one, or G down one.'),
      q('C5 is...', ['an octave below C4', 'the same as C4', 'an octave above C4'], 2, 'Higher number, higher octave.'),
    ],
    scored: true, from: ['old:1', 'old:2', 'old:4', 'old:5'],
  },
  {
    id: 'steps', area: 'theory', title: 'Half steps and whole steps', line: 'The smallest distance in music, and double it.',
    coach: '"Let\'s take it down a whole step."',
    blocks: [
      p('A **half step** is the smallest distance between two notes in western music. On a piano it is one key to the very next key, black or white. A **whole step** is two of those.'),
      p('Scales, keys, chords and moving a key are all built from half steps. Get this one solid and later lessons get easy.'),
      ex('From E up to F is a half step: no key in between.', 'From F up to G is a whole step: F♯ sits in between.'),
      say('"Take it down a whole step" means: move every note in the song down by two half steps. Nothing else changes.'),
    ],
    listen: 'steps', scored: true, from: ['old:3', 'old-game:steps'],
  },
  {
    id: 'major', area: 'theory', title: 'The major scale', line: 'Whole, whole, half, whole, whole, whole, half.',
    coach: '"It\'s a C major scale."',
    blocks: [
      p('A **scale** is a set of notes in order, built by a fixed recipe of half and whole steps. The recipe is the scale; the note you start on decides where it lands.'),
      p('The major recipe, in steps: **W W H W W W H**.'),
      ex('Start on C and follow it: C, whole step, D, whole, E, **half**, F, whole, G, whole, A, whole, B, **half**, C.', 'You get **C D E F G A B C**, all white keys.', 'Start on G with the same recipe and you need one black key, F♯, to make the steps come out right.'),
      say('Same recipe, any starting note, same flavour.'),
    ],
    check: [
      q('The major recipe is...', ['W W H W W W H', 'W H W W H W W', 'H W W W H W W'], 0, 'Whole, whole, half, whole, whole, whole, half.'),
      q('In C major, which note comes after E?', ['F♯', 'F', 'G'], 1, 'E to F is the half step in the recipe.'),
      q('G major needs which black key?', ['B♭', 'C♯', 'F♯'], 2, 'F♯ makes the last step a half step into G.'),
    ],
    scored: true, from: ['old:14', 'old:15', 'old-game:major'],
  },
  {
    id: 'degrees', area: 'theory', title: 'Numbers 1 to 7', line: 'Numbering the notes so you can talk about them.',
    coach: '"You\'re on the 5." · "Sing the 3."',
    blocks: [
      p('Number the notes of the scale from home: **1 2 3 4 5 6 7**, then 1 again an octave up. In C major, C is 1, D is 2, E is 3, and so on.'),
      p('This is how working musicians talk, because the numbers stay true in any key. The 5 of C major is G; the 5 of G major is D; but it is **the 5** in both, and it sounds like the 5 in both.'),
      ex('In D major the notes are D E F♯ G A B C♯.', 'Count from home: D is 1, E is 2, F♯ is 3, G is 4, **A is 5**.'),
      p('Not all seven feel the same. **1, 3 and 5** feel settled. **7** pulls hard up to 1, which is why it is called the **leading tone**.'),
      say('Learn the numbers, and you get every key at once.'),
    ],
    check: [
      q('In C major, what is the 5?', ['F', 'G', 'A'], 1, 'C 1, D 2, E 3, F 4, G 5.'),
      q('In G major (G A B C D E F♯), what is the 3?', ['B', 'C', 'A'], 0, 'G 1, A 2, B 3.'),
      q('Which note pulls hardest toward home?', ['the 4', 'the 7', 'the 5'], 1, 'The 7, the leading tone, leans up into 1.'),
    ],
    scored: true, from: ['old:17', 'old:19', 'old-game:degree', 'old-drill:degree'],
  },
  {
    id: 'key', area: 'theory', title: 'What "this song is in C" means', line: 'A home note, plus a scale.',
    coach: '"This is in G."',
    blocks: [
      p('Sing a scale up and stop on the seventh note. It feels unfinished, like a sentence without a full stop. Go one more and the tension goes. That resting note is the **tonic**, or "home".'),
      p('A **key** is two things together: which note is home, and which recipe is used. "C major" means home is C and the pattern is major. That is all.'),
      ex('"This song is in C" tells you the seven notes on the table: C D E F G A B.', 'And that C is home: the tune keeps leaning back to it.', 'A note outside those seven, like F♯, will usually sound out of place.'),
      say('Key = home note + scale.'),
    ],
    check: [
      q('"This song is in C" tells you...', ['the first note you sing', 'which note is home, and which notes belong', 'how fast it goes'], 1, 'A key is a home note and a scale.'),
      q('Is F♯ in C major?', ['Yes', 'No'], 1, 'C major is C D E F G A B: all white keys.'),
      q('Is F♯ in G major?', ['Yes', 'No'], 0, 'G major is G A B C D E F♯.'),
    ],
    scored: true, from: ['old:16', 'old:18', 'old-game:inkey'],
  },
  {
    id: 'bars', area: 'theory', title: 'Counting in and bars', line: 'Where beat 1 is, and what "1, 2, 3, 4" tells you.',
    coach: '"Eight bars of intro, then you\'re in." · "I\'ll count you in."',
    blocks: [
      p('The **beat** is the steady pulse under the music, the thing you nod to without being told. A singer\'s most common problem in a lesson is not pitch. It is not knowing where beat 1 is.'),
      p('Beats group up, almost always into fours. One group is a **bar**. You count **1 2 3 4, 1 2 3 4**, and beat 1 feels like the strong one. **4/4** at the start means four beats in a bar.'),
      ex('"Eight bars of intro" means: count 1-2-3-4 eight times through, then sing.'),
      p('A **count-in** tells you three things at once: **when** to start, **how fast**, and **where the beats fall**. That is why it is said at the song\'s real speed. Two bars is the safer default live.'),
      say('Count out loud first, then under your breath, then in your head.'),
    ],
    scored: false, from: ['old:7', 'old:8', 'old:9', 'old:12'],
  },
  {
    id: 'form', area: 'theory', title: 'Parts of a song', line: 'Verse, chorus, bridge, and the rest.',
    coach: '"Take it from the pre-chorus."',
    blocks: [
      p('**Verse**: the story, new words each time. **Chorus**: the same words and the big hook, back every time.'),
      p('**Bridge**: happens once, usually two thirds in, deliberately different. **Pre-chorus**: the short ramp that lifts you into the chorus.'),
      ex('Verse, pre-chorus, chorus. Verse, pre-chorus, chorus. Bridge. Chorus.', '"Take it from the pre-chorus" means start at the ramp just before a chorus.'),
      p('Also: **intro**, **outro**, **hook** (the bit people remember), **vamp** (a short loop that repeats until someone comes in), **tag** (a repeated ending).'),
    ],
    check: [
      q('Which part has the same words every time?', ['the verse', 'the chorus', 'the bridge'], 1, 'The chorus comes back with the same words and the hook.'),
      q('The short ramp into the chorus is the...', ['pre-chorus', 'outro', 'tag'], 0, 'The pre-chorus lifts you into the chorus.'),
      q('Which part usually happens only once?', ['the chorus', 'the verse', 'the bridge'], 2, 'The bridge comes once, usually two thirds in.'),
    ],
    scored: true, from: ['old:36'],
  },
  {
    id: 'third', area: 'theory', title: '"Sing the third"', line: 'Three things your coach might mean, and how to tell.',
    coach: '"Sing the third."',
    blocks: [
      p('A chord\'s usual three notes: start on any note, skip one, take the next, skip one, take the next. From C that gives **C, E and G**: the **root**, the **third** and the **fifth**.'),
      p('"Sing the third" means three different things, which is why it confuses people:'),
      ex('**(a) The third of the chord.** Clue: they are at the piano playing a chord.', '**(b) Note 3 of the key.** Clue: they are talking about the key or the scale.', '**(c) A harmony line a third above the tune.** Sing the tune, but a third higher, all the way through. Clue: they are teaching you a backing part. In practice this is the most common one.'),
      say('If you are not sure, ask: "third of the chord, or a third above the tune?" It is the right question.'),
    ],
    check: [
      q('The third of a C chord (C E G) is...', ['C', 'E', 'G'], 1, 'Root C, third E, fifth G.'),
      q('Your coach is teaching a backing part and says "sing the third". Most likely they mean...', ['note 3 of the key', 'a harmony line a third above the tune', 'the root'], 1, 'A backing part is usually a line a third above.'),
      q('The third of A minor (A C E) is...', ['C', 'C♯', 'E'], 0, 'A minor\'s third is C. C♯ would make it A major.'),
    ],
    scored: true, from: ['old:29', 'old:30', 'old-game:third'],
  },
  {
    id: 'choosekey', area: 'theory', title: 'Choosing a key that fits your voice', line: 'Five steps.',
    coach: '"What key do you want it in?"',
    blocks: [
      p('A song does not ask you for one note. It asks you to live somewhere for three minutes. So judge it by where **most** of it sits, not by its highest note.'),
      ex('**1.** Find where most of the tune sits, not the highest note.', '**2.** Check the highest note that is held or repeated. One passing high note is survivable; a chorus that lives up there is not.', '**3.** Check whether the busiest part lands right where your voice changes gear. If it does, move it half a step either way.', '**4.** Check the low notes still sound. If they vanish, raise it.', '**5.** Move in half steps and try again.'),
      say('The trap: if the song lifts a key for the last chorus, test that chorus, not the first one.'),
      p('Practice a part lets you move the key one half step a tap, and hear it.'),
    ],
    check: [
      q('Judge whether a song fits by...', ['its highest note', 'where most of it sits', 'its first note'], 1, 'Where most of it sits matters more than one high note.'),
      q('The song lifts a key for the last chorus. Test...', ['the first chorus', 'the last chorus', 'the verse'], 1, 'The last chorus is higher, and comes when you are most tired.'),
    ],
    scored: true, from: ['old:39', 'research:C (choosing a key, 5 steps)'],
  },
  {
    id: 'movekey', area: 'theory', title: 'Moving a key', line: 'Every note moved by the same distance.',
    coach: '"Take it up a half step."',
    blocks: [
      p('**Moving a key** (transposing) means shifting every note in a song by the same distance. All the relationships survive; only the height changes. That is why a song still sounds like itself in a new key.'),
      ex('A song in C, moved up a whole step, is in D.', 'Every C becomes a D, every E an F♯, every G an A.'),
      p('In Practice a part, each tap of Key up or Key down is one half step, up to six either way.'),
      say('Do not confuse it with a key change inside a song, the last-chorus lift. That one raises the difficulty when you are least fresh.'),
    ],
    check: [
      q('A song in C moved up a whole step is in...', ['C♯', 'D', 'E'], 1, 'A whole step is two half steps: C to D.'),
      q('Moving a key changes...', ['the tune\'s shape', 'only how high it sits', 'the words'], 1, 'Every note moves the same distance, so the shape stays.'),
    ],
    scored: true, from: ['old:41', 'old:46'],
  },
  /* more, carried from the old app's lessons */
  {
    id: 'dminor', area: 'theory', title: '"This is in D minor"', line: 'The minor recipe, and what it tells you to do.',
    coach: '"This is in D minor."',
    blocks: [
      p('Natural minor, in steps: **W H W W H W W**. Compared with major, three notes are lowered: the **3rd, 6th and 7th**. The 3rd does most of the work.'),
      p('Your coach is not describing the song. They are telling you **which seven notes are on the table**, and **which one is home**.'),
      ex('D minor is: D E F G A B♭ C. Home is D.', '**B♭, not B.** That is the one black note in the set, and the commonest wrong note in the key.', '**"The 5" means A.** D 1, E 2, F 3, G 4, A 5.', '**F is what makes it sad.** Raise it to F♯ and the same notes become D major.'),
      say('Sing the tune, stop anywhere, and hum until a note feels landed. That note is D.'),
    ],
    check: [
      q('Which note is in D minor?', ['B', 'B♭', 'F♯'], 1, 'D minor is D E F G A B♭ C.'),
      q('In D minor, "the 5" is...', ['A', 'G', 'B♭'], 0, 'D 1, E 2, F 3, G 4, A 5.'),
    ],
    scored: true, from: ['old:21', 'old:22', 'old-game:minor'],
  },
  {
    id: 'andof', area: 'theory', title: '"The and of 4"', line: 'Splitting each beat in two.',
    coach: '"Come in on the and of 4." · "There\'s a pickup."',
    blocks: [
      p('Split each beat in half and count the halves: **1 and 2 and 3 and 4 and**. The "ands" are the offbeats.'),
      ex('"Come in on the and of 4" means: not on beat 4, and not on the 1 of the next bar, but on the half-beat in between.', 'Count "1 and 2 and 3 and 4 **and**" and start on that last word.'),
      p('Note lengths are counted in beats. A **quarter note** is 1 beat, the one you tap. An **eighth note** is half a beat, exactly the "and". Every note has a matching **rest**, a silence of the same length; for a singer, usually where you breathe.'),
      p('Plenty of tunes start before the bar does, leaning into beat 1. That is a **pickup**. "Happy birthday" is one.'),
    ],
    check: [
      q('"The and of 4" is...', ['on beat 4', 'half a beat after beat 4', 'the next beat 1'], 1, 'Count 4 "and": it is the half-beat after 4.'),
      q('An eighth note lasts...', ['half a beat', 'one beat', 'two beats'], 0, 'Half a beat: exactly the "and".'),
    ],
    scored: true, from: ['old:10', 'old:11', 'old:13'],
  },
  {
    id: 'relative', area: 'theory', title: 'Relative minor', line: 'Why D minor and F major look the same on paper.',
    coach: '"It\'s the relative minor."',
    blocks: [
      p('Every major key has a minor key that uses **exactly the same notes**, starting from a different home. Start on note 6 of a major scale and you get its **relative minor**.'),
      ex('F major: F G A B♭ C D E. Note 6 is D.', 'D minor: D E F G A B♭ C. The same seven notes.'),
      p('What tells them apart is **where the music rests**: F, or D. That is why you have to find home by ear.'),
      p('Two altered minors you will meet: **harmonic minor** raises the 7th to restore the pull home; **melodic minor** raises the 6th too, on the way up.'),
    ],
    check: [
      q('The relative minor starts on note...', ['3', '5', '6'], 2, 'Note 6 of the major scale.'),
      q('F major and D minor share...', ['the same notes', 'the same home note', 'nothing'], 0, 'Same notes, different home.'),
    ],
    scored: true, from: ['old:23', 'old:24'],
  },
  {
    id: 'intervals', area: 'theory', title: 'Intervals by number', line: 'Counted including both ends, and their sizes.',
    coach: '"That\'s a minor sixth."',
    blocks: [
      p('An **interval** is the distance between two notes, named by counting letters **including both ends**. That inclusive count is the number one beginner stumble.'),
      ex('C up to E: C (1), D (2), E (3). A **third**, even though you moved twice.'),
      p('2nds, 3rds, 6ths and 7ths come in two sizes: **major**, and **minor**, one half step smaller. 4ths, 5ths and octaves are **perfect**. A major third is 4 half steps; a minor third is 3.'),
      p('Hearing a note\'s **role in the key** (the 5, home) transfers better than naming a jump on its own. So treat intervals as words to add later, in a key.'),
    ],
    check: [
      q('C up to G is a...', ['4th', '5th', '6th'], 1, 'C D E F G: five letters, a fifth.'),
      q('A minor third is...', ['3 half steps', '4 half steps', '2 half steps'], 0, 'Minor is one half step smaller than the major third\'s 4.'),
    ],
    scored: true, from: ['old:25', 'old:26', 'old:27'],
  },
  {
    id: 'keychords', area: 'theory', title: 'The chords of a key, in numbers', line: 'I, ii, iii, IV, V, vi.',
    coach: '"It\'s a IV chord there." · "That\'s the V."',
    blocks: [
      p('A **chord** is notes sounding together. Singers hardly ever sing chords: you sing one note while the band plays the chord under you.'),
      p('Build a chord on each note of a major scale, using only notes from that scale, and you get seven chords that belong together. In C: C, Dm, Em, F, G, Am, Bdim.'),
      p('Number them: capitals for major, small for minor: **I ii iii IV V vi vii°**. The numbers work in every key.'),
      ex('"It\'s a IV chord there" means the chord built on note 4.', 'In C, that is F. In G, it is C.'),
    ],
    check: [
      q('In C, the IV chord is...', ['F', 'G', 'Am'], 0, 'Note 4 of C major is F.'),
      q('In C, the V chord is...', ['E', 'G', 'D'], 1, 'Note 5 of C major is G.'),
    ],
    scored: true, from: ['old:28', 'old:31', 'old:32'],
  },
  {
    id: 'function', area: 'theory', title: 'Home, away, and the pull back', line: 'Tonic, subdominant, dominant, and endings.',
    coach: '"That\'s the V, it wants to resolve."',
    blocks: [
      p('Three jobs, and nearly all harmony is these three taking turns. **Tonic (I)**: home, rest. **Subdominant (IV)**: away, movement, no hurry. **Dominant (V)**: tension that wants to go back to I.'),
      p('A **cadence** is the chord move at the end of a phrase: musical punctuation.'),
      ex('**V to I**: a full stop.', '**IV to I**: the softer "amen" ending.', '**Ending on V**: a comma, more to come.', '**V to vi**: sets up the full stop and swerves.'),
      say('You are never building a chord. You are hearing whether the ground under you rests, wanders, or pulls.'),
    ],
    check: [
      q('Which chord wants to go home?', ['I', 'V', 'IV'], 1, 'The dominant, V, pulls back to I.'),
      q('A phrase ending on V sounds like...', ['a full stop', 'a comma', 'nothing'], 1, 'Ending on V leaves it open: more to come.'),
    ],
    scored: true, from: ['old:33', 'old:34'],
  },
  {
    id: 'sevenths', area: 'theory', title: 'Seventh chords', line: 'A fourth note, and what maj7, m7 and 7 mean.',
    coach: '"Make it a dominant seven."',
    blocks: [
      p('Add one more third on top of a three-note chord and you get a **seventh chord**: richer, and usually wanting to move.'),
      ex('**maj7**: dreamy, floaty.', '**m7**: soft, mellow.', '**7** (dominant): the bluesy, unresolved one. It is the V chord\'s natural form, and it pulls hard.'),
    ],
    check: [
      q('Which seventh chord is the bluesy one that pulls?', ['maj7', 'm7', '7'], 2, 'The plain 7, the dominant seven.'),
    ],
    scored: true, from: ['old:35'],
  },
  {
    id: 'blues', area: 'theory', title: 'The 12-bar blues', line: 'The form you may be asked to sing without a chart.',
    blocks: [
      p('Twelve bars, three chords, and everyone in the room already knows it:'),
      ex('**I I I I · IV IV I I · V IV I I**'),
      p('That is why a blues jam needs no rehearsal: the form is the agreement. Learn it in numbers, not letters, and it works in every key.'),
    ],
    check: [
      q('How many bars in a 12-bar blues?', ['8', '12', '16'], 1, 'Twelve, with three chords: I, IV and V.'),
    ],
    scored: true, from: ['old:37'],
  },
  {
    id: 'band', area: 'theory', title: 'Talking to a band', line: 'Key, speed, feel, and counting them in.',
    blocks: [
      p('Give three things and you will be understood: **the key**, **the speed**, and **the feel**.'),
      ex('"It\'s in B♭, medium shuffle, starts on the 5."'),
      p('Then count it in at the real speed. Two bars.'),
      p('If you can also say "it\'s a I, vi, IV, V", you have told a band the whole song in a few syllables.'),
    ],
    check: [
      q('The three things to tell a band are...', ['key, speed, feel', 'title, singer, length', 'verse, chorus, bridge'], 0, 'Key, speed and feel.'),
    ],
    scored: true, from: ['old:42'],
  },
  {
    id: 'harmony', area: 'theory', title: 'Singing harmony', line: 'Thirds above and sixths below.',
    coach: '"Take the third above."',
    blocks: [
      p('The most common harmony line is a **third above** the tune: sing the tune, but two notes of the scale higher, using only notes from the key.'),
      p('A **sixth below** is the same notes an octave down, and often sits better for a lower voice.'),
      ex('In C, the tune goes C, D, E.', 'A third above it goes E, F, G: two notes of the scale higher, each time.'),
      p('The hard part is not the jump. It is holding your line while someone sings a different one right next to you. That takes practice.'),
      say('Hearing where home is comes first.'),
    ],
    check: [
      q('The most common harmony line is...', ['a third above the tune', 'the same notes', 'a second below'], 0, 'A third above, inside the key.'),
    ],
    scored: true, from: ['old:43'],
  },
  {
    id: 'click', area: 'theory', title: 'Following a click', line: 'Counting the "and" instead of chasing.',
    blocks: [
      p('People chase a click because they listen for the next one and react. The fix is to **count the "and" in your head** between clicks, so you arrive with the beat rather than after it.'),
      ex('Click, "and", click, "and".', 'Say the "and" under your breath; the next click lands where you expected it.'),
      p('Practice at a slow speed, where the gaps are long enough to get lost in. If you can hold it slow, fast is easier.'),
    ],
    check: [
      q('To stay with a click...', ['wait for each click and react', 'count the "and" between clicks', 'sing louder'], 1, 'Counting between clicks gets you there with the beat.'),
    ],
    scored: true, from: ['old:44'],
  },
  {
    id: 'modes', area: 'theory', title: 'Modes (scale types)', line: 'Seven flavours of the same seven notes.',
    blocks: [
      p('Play the notes of a major scale but treat a different note as home, and you get a different flavour. Those are **modes**.'),
      ex('From note 2: **Dorian** (minor, but brighter).', 'From note 5: **Mixolydian** (major, but bluesier).', 'From note 6: **Aeolian**, which is natural minor.'),
      say('A naming clash: in Complete Vocal Technique, "modes" means vocal gears, nothing to do with scales. If your coach uses the word, check which one they mean.'),
    ],
    check: [
      q('A mode is...', ['the same notes with a different home', 'a louder voice', 'a new key signature'], 0, 'Same notes, different home note.'),
    ],
    scored: true, from: ['old:45', 'research:C (naming collision)'],
  },
  {
    id: 'pentatonic', area: 'theory', title: 'Pentatonic and blues scales', line: 'The five notes runs come from.',
    blocks: [
      p('The **major pentatonic** drops the 4th and 7th, leaving five notes with no strong pull. That is why nothing you sing on it sounds wrong.'),
      ex('C major is C D E F G A B.', 'Drop the 4 (F) and the 7 (B): C D E G A. That is C major pentatonic.'),
      p('The **minor pentatonic** is its relative minor. Add one lowered 5th and you have the **blues scale**.'),
      p('Most of the runs you might want to copy live in these.'),
    ],
    check: [
      q('The major pentatonic leaves out notes...', ['1 and 5', '4 and 7', '2 and 6'], 1, 'It drops the 4th and the 7th.'),
    ],
    scored: true, from: ['old:47'],
  },
  {
    id: 'nashville', area: 'theory', title: 'The Nashville Number System', line: 'A chart that does not care what key you are in.',
    blocks: [
      p('Write the chords as **numbers** instead of letters: **1 4 5**, minor as **6-**, diminished **7°**. Because nothing is tied to a key, changing key changes nothing on the page.'),
      p('That is the whole reason it exists. When a singer changes key, a letter chart has to be rewritten; a number chart does not.'),
      ex('In C, the chords C, F, G are written 1, 4, 5.', 'Move the song to D: the chords are D, G, A, and the chart still says 1, 4, 5.'),
      p('You already have what you need to read one: numbers 1 to 7, chords, and major or minor.'),
    ],
    check: [
      q('Changing key on a number chart means...', ['rewriting every chord', 'changing nothing on the page', 'adding sharps'], 1, 'The numbers stay the same in every key.'),
    ],
    scored: true, from: ['old:48'],
  },
];


/* ============================= YOUR VOICE ============================= */
const VOICE: Lesson[] = [
  {
    id: 'howsound', area: 'voice', title: 'How your voice makes sound', line: 'Breath, the vocal folds, and the shape above them.',
    blocks: [
      p('Three parts work together. **Breath** from below. The **vocal folds** in your voice box, which vibrate as the air passes. And the **shape of your throat and mouth** above them, which colours the sound.'),
      p('The folds decide the note: faster vibration, higher pitch. The shape above changes the colour without changing the note. That is why "ah" and "ee" can sit on the same note and sound different.'),
      ex('Hum a note, then open it to "ah" without changing the note.', 'The note stayed; the colour changed. That change happened above the folds.'),
      p('Your tongue is joined to the bone that carries the voice box. A tight tongue root can pull on your voice. That is why some exercises stick the tongue out.'),
      say('We can measure the note. The colour is yours, and your coach\'s, to judge.'),
    ],
    check: [
      q('What decides the note you sing?', ['the shape of your mouth', 'how fast your vocal folds vibrate', 'how loud you are'], 1, 'Faster vibration, higher pitch.'),
      q('Changing "ah" to "ee" on one note changes...', ['the note', 'the colour', 'nothing'], 1, 'The shape above the folds changes the colour, not the note.'),
    ],
    tryEx: ['mum'], scored: true,
    from: ['research:A (dimensions 1, 3, 4)', 'research:B (tongue-out: tongue, hyoid, larynx)', 'research:finding 7', 'page:NIDCD, "Taking Care of Your Voice" (nidcd.nih.gov/health/taking-care-your-voice)', 'page:NIH News in Health, "Keep Your Voice Sound" (April 2017)'],
  },
  {
    id: 'registers', area: 'voice', title: 'Chest voice and head voice', line: 'Your voice has gears.',
    coach: '"Sing it in your mix." · "You flipped."',
    blocks: [
      p('Your voice has gears. Low and heavy is usually called **chest**; high and light, **head**. The crossing point is the **passaggio**: the place where things crack, flip, or suddenly need more effort.'),
      p('Find yours by singing a slow siren and noticing where it wants to change. That is a better answer than any table.'),
      ex('Slide slowly on "ng" from a low note to a high one.', 'Somewhere in the middle it may get lighter, wobble or flip.', 'That spot is near your change.'),
      p('On **"mix"**: coaches teach it as a gear you find; voice scientists say there are only two ways the folds work, and no third one in between. Both are useful. Mix is a real coordination to learn, a useful teaching idea, not a third gear.'),
      say('Where your gears change is personal. Any chart is a place to start looking, not a fact.'),
    ],
    check: [
      q('The place your voice changes gear is called...', ['the passaggio', 'the tonic', 'the bridge'], 0, 'The passaggio: where it cracks, flips or needs more effort.'),
      q('"Mix", as voice science sees it, is...', ['a third gear', 'a coordination you learn', 'a kind of microphone'], 1, 'Two mechanisms, no third; mix is a useful way of teaching the join.'),
    ],
    tryEx: ['siren'], scored: true, from: ['old:40', 'research:A (disagreement 1: does mix exist)'],
  },
  {
    id: 'cracks', area: 'voice', title: 'Why notes crack', line: 'What happens at the change, and what helps.',
    blocks: [
      p('A crack is usually the voice changing gear suddenly, at or near the passaggio, instead of smoothly.'),
      p('It is common, and it is not a sign you cannot sing. Most voices crack while they learn the join.'),
      p('What helps, in the research: gentle work across the change, quietly first. Sirens on "ng", lip trills and straw singing let you cross it with less effort. Starting high and light and coming down also helps the lighter gear.'),
      ex('Siren slowly on "ng" from low to high.', 'Notice where it wants to flip. Go back and cross that spot more quietly.'),
      say('Quiet before loud. Down before up.'),
    ],
    check: [
      q('A crack is usually...', ['the voice changing gear suddenly', 'a sign you cannot sing', 'a broken vocal fold'], 0, 'A sudden change of gear, often near the passaggio.'),
      q('A good first way to work on it is...', ['singing it louder', 'quiet sirens across the change', 'avoiding high notes forever'], 1, 'Quiet, gentle work across the change first.'),
    ],
    tryEx: ['siren', 'liptrill'], scored: true,
    from: ['old:40', 'research:B (registration, SOVT, descending work)', 'research:B (warm-up order)',
      'paper:Švec, Schutte & Miller (1999), "On pitch jumps between chest and falsetto registers in voice", J Acoust Soc Am 106(3):1523-31', 'paper:Titze (2014), "Bi-stable vocal fold adduction: a mechanism of modal-falsetto register shifts and mixed registration", J Acoust Soc Am 135(4):2091-2101',
      'paper:Echternach et al. (2017), "Laryngeal evidence for the first and second passaggio in professionally trained sopranos", PLOS ONE 12(5):e0175865'],
  },
  {
    id: 'support', area: 'voice', title: 'Breath: what "support" really means', line: 'Letting air out slowly and steadily.',
    coach: '"Support it more."',
    blocks: [
      p('In plain words, breath work is **letting air out slowly and steadily**, so the note does not wobble or run out.'),
      p('The muscle under your lungs does its main work as you breathe in. As you sing, the air is let out by other muscles, around your belly and ribs. So "support" is about a steady, controlled out-breath.'),
      p('Methods disagree on how much breath work matters. Some put it first; others think it follows from everything else. Your coach\'s view is the one to follow.'),
      ex('Breathe in low, so your belly and lower ribs move, not your shoulders.', 'Let it out on a long, even "sss". Time it.', 'An even hiss is a steady out-breath.'),
      say('We can time a note. We cannot see your breathing, so we never say why it ran out.'),
    ],
    check: [
      q('"Support" mostly means...', ['taking a huge breath', 'a steady, controlled out-breath', 'tightening your throat'], 1, 'Letting air out slowly and steadily.'),
      q('Do all methods agree breath work comes first?', ['Yes', 'No'], 1, 'They genuinely disagree. Follow your coach.'),
    ],
    tryEx: ['hiss', 'farinelli'], scored: true,
    from: ['research:A (dimension 1; disagreement 2)', 'research:B (seven claims: the diaphragm is passive during exhalation)', 'research:E (honest wording: breath)'],
  },
  {
    id: 'onset', area: 'voice', title: 'How a note starts', line: 'Soft, balanced, or hard.',
    blocks: [
      p('How you start a note is called the **onset**. Every method agrees it matters.'),
      p('A **breathy** start lets air out before the note. A **hard** start slams the folds together. A **balanced** start lands the note cleanly, with neither.'),
      ex('Say "mum". The M is a hum: you cannot slam into it.', 'Now open it: "mum, mum". Each "u" starts gently from the hum.', 'That gentle start is the balanced onset to aim for.'),
      p('A recording cannot show which kind of start you made. Listen back, or ask your coach.'),
    ],
    check: [
      q('Which sound makes a hard start almost impossible?', ['"mum"', '"kah"', '"ah" after a cough'], 0, 'The M is a hum; you cannot slam into it.'),
      q('Can the app tell from a recording what kind of start you made?', ['Yes', 'No'], 1, 'It needs equipment a phone does not have. Your ear and your coach can.'),
    ],
    tryEx: ['mum'], scored: true,
    from: ['research:A (dimension 2: onset)', 'research:B (mum: soft onset)', 'research:E (red: onset type)'],
  },
  {
    id: 'vowels', area: 'voice', title: 'Why vowels change on high notes', line: 'Bending the vowel to keep the note easy.',
    blocks: [
      p('Every method agrees: vowels need **bending** on high notes. This is called vowel modification.'),
      p('As you go higher, keeping a vowel exactly as you speak it can make the note harder. Letting it shift a little, often a bit more open, keeps it easier.'),
      ex('Sing "ee" up a scale.', 'Near the top, let it drift a little toward "ih".', 'If the note gets easier, that bend is helping.'),
      p('Which way to bend depends on the vowel and the voice. This is a good one to work on with a coach.'),
      p('Most of this research is on classical singers and higher voices.'),
    ],
    check: [
      q('On high notes, vowels often need...', ['to stay exactly as spoken', 'to bend a little', 'to be dropped'], 1, 'A little bend keeps the note easier.'),
    ],
    tryEx: ['mee'], scored: true,
    from: ['research:A (dimension 5: vowels and vowel modification)', 'research:B (vowel modification through the passaggio)',
      'paper:Sundberg (1975), "Formant technique in a professional female singer", Acustica 32:89-96', 'paper:Sundberg & Skoog (1997), "Dependence of jaw opening on pitch and vowel in singers", J Voice 11(3):301-6', 'paper:Joliveau, Smith & Wolfe (2004), "Tuning of vocal tract resonance by sopranos", Nature 427:116'],
  },
  {
    id: 'tone', area: 'voice', title: 'Tone', line: 'The colour of your voice.',
    blocks: [
      p('**Tone** is the colour of your voice: bright, warm, thin, full. You change it with the shape above the folds, without changing the note.'),
      p('A bright "nay", like a bratty child, makes the voice ring and sound louder to a listener with no extra effort. That ring is called **twang**.'),
      ex('Twang is not the same as nasal. Test it: pinch your nose while you sing.', 'If the sound changes a lot, you were nasal.', 'If it hardly changes, the ring is twang.'),
      say('No machine can say a tone "sounds good". Listeners themselves disagree. So the app never judges your tone; that part is yours.'),
    ],
    check: [
      q('Pinch your nose and the sound changes a lot. It was...', ['twang', 'nasal', 'vibrato'], 1, 'A big change when you pinch means the sound went through the nose.'),
      q('Can the app tell you your tone sounds good?', ['Yes', 'No'], 1, 'Nothing measured can say that. You and your coach judge it.'),
    ],
    tryEx: ['nay'], scored: true,
    from: ['research:A (dimension 4)', 'research:B (nay: twang; twang is not nasal)', 'research:finding 7', 'research:E (red: sounds good)'],
  },
  {
    id: 'vibrato', area: 'voice', title: 'Vibrato', line: 'The gentle wobble, and where it comes from.',
    blocks: [
      p('**Vibrato** is a gentle, regular wobble in the note. It tends to appear when the voice is balanced and free, rather than being drilled in.'),
      p('Typical vibrato, in the research, is about 4.5 to 6.5 wobbles a second, and about half a step to just over a whole step wide. Those are typical ranges, not targets.'),
      p('Three fakes to avoid: shaking the jaw, pulsing the belly, and moving the voice box up and down.'),
      ex('Hold a long note softly, then let it grow and shrink in volume (soft, loud, soft) on one pitch.', 'Sustained notes like this are the honest vibrato exercise.'),
    ],
    check: [
      q('Vibrato mostly appears when...', ['the voice is balanced and free', 'you shake your jaw', 'you sing very loud'], 0, 'It tends to appear when the voice is balanced.'),
      q('Which of these is a fake?', ['a long soft note', 'shaking the jaw', 'soft, loud, soft'], 1, 'Jaw shaking imitates vibrato without the real thing.'),
    ],
    tryEx: ['messa', 'vibrato'], scored: true,
    from: ['research:B (vibrato: indirect, typical 4.5-6.5 Hz, 50-120 cents, three fakes)', 'research:B (messa di voce)'],
  },
  {
    id: 'range', area: 'voice', title: 'Your range versus where your voice is comfortable', line: 'Why hitting the note is not the same as living up there.',
    coach: '"It sits too high for you."',
    blocks: [
      p('Your **range** is every note you can produce, bottom to top. Test it in Train, and the app ladders every exercise through it instead of guessing.'),
      p('Where your voice is **comfortable** and works well for a long stretch is called its **tessitura**. They are not the same, and the difference matters more than anything else here.'),
      ex('A song does not ask you for one note. It asks you to live somewhere for three minutes.', 'You can have the range for a song and still find it hard, because most of it sits near your top.'),
      say('"I can hit that note" is the wrong test. Judge a song by where most of it sits.'),
    ],
    check: [
      q('Your range is...', ['every note you can produce', 'where you are comfortable', 'your favourite note'], 0, 'Range is everything, bottom to top.'),
      q('Tessitura is...', ['your highest note', 'where your voice is comfortable for a long stretch', 'a kind of scale'], 1, 'Where it works well for a long stretch.'),
    ],
    tryEx: ['rangecheck'], scored: true, from: ['old:6', 'old:38', 'research:C (range vs tessitura)'],
  },
  {
    id: 'myths', area: 'voice', title: 'Things you\'ll hear that aren\'t true', line: 'Seven popular claims, and what is known.',
    blocks: [
      p('Singing is full of advice that sounds right and is not. Here are seven you may hear, and what the research says instead.'),
      ex(
        'You may hear "sing from the diaphragm". **Not true as said:** that muscle mainly works as you breathe in, and you cannot control it gradually as you sing.',
        'You may hear "place the sound in the mask". **Not true as said:** sound cannot be aimed at a spot. Noticing sensations can help; aiming sound makes tension.',
        'You may hear "lip trills create negative pressure". **Not true:** it is the other way round; they raise the pressure above the folds, which makes notes easier.',
        'You may hear "warming up heats your cords". **Not shown:** the temperature has never been measured to change.',
        'You may hear "humming increases blood flow to the cords". **Not shown.** Humming is a gentle, low-effort way to start.',
        'You may hear "vibrato is muscle fatigue". **Not true:** it is a regular, timed wobble from the nervous system.',
        'You may hear "warm-ups objectively improve singing". **Not shown:** singers feel better after them; listeners could not tell. They are still sensible.',
      ),
      say('When advice sounds certain, ask: how do we know?'),
    ],
    check: [
      q('Lip trills...', ['raise the pressure above the folds', 'create negative pressure', 'heat your cords'], 0, 'They raise it, which makes notes easier to start.'),
      q('After warm-ups, research found...', ['listeners could clearly hear the difference', 'singers felt better; listeners could not tell', 'nothing at all'], 1, 'Felt better, not heard better. Still worth doing.'),
    ],
    scored: true, from: ['research:B (seven popular claims our app must not repeat)', 'research:A (disagreement 4: placement)'],
  },
];

/* ============================= VOICE CARE ============================= */
const CARE: Lesson[] = [
  {
    id: 'warmup', area: 'care', title: 'Why warm up', line: 'Body first, then gentle sounds, then the rest.',
    blocks: [
      p('A warm-up gets your body and voice moving before you ask much of them. Singers reliably feel better after one. Listeners in one study could not tell the difference, so it is sensible and near zero risk, not magic.'),
      p('The order every source agrees on: **body before voice**, breath before tone, gentle closed sounds (hums, lip trills, straw) before open ones, middle before extremes, quiet before loud, and the big jumps last.'),
      ex('Shoulders and jaw loosened.', 'A few slow hisses.', 'Lip trills or hums, in the middle of your range.', 'Then wider, then louder.'),
      p('Stretches: hold them briefly and keep moving. Never let stretching be the whole warm-up. And never press or massage the front of your throat.'),
      say('A short warm-up you actually do beats a long one you skip.'),
    ],
    check: [
      q('Which comes first in a warm-up?', ['big jumps', 'the body', 'loud singing'], 1, 'Body before voice.'),
      q('Gentle closed sounds like hums come...', ['before open ones', 'after loud singing', 'never'], 0, 'Closed before open, quiet before loud.'),
    ],
    tryEx: ['posture', 'liptrill'], scored: true,
    from: ['research:B (warm-up order; seven claims: warm-ups)', 'body-research:1 (never massage the throat)', 'body-research:2 (short holds, inside a warm-up)', 'body-research:4 (body first)'],
  },
  {
    id: 'rest', area: 'care', title: 'Rest and recovery', line: 'Rest days, and a quiet high note as your check.',
    blocks: [
      p('Voices recover from use. After a heavy, long session, the research found recovery takes hours to days. A short, gentle session is nowhere near that load.'),
      p('A common practice pattern is **5 to 6 days a week, with one rest day**. A rest day is part of the plan, not a missed day.'),
      ex('One practical check, from a voice scientist: in the morning, sing a quiet high note.', 'If it is still hard, you have not recovered. Keep today light.'),
      p('Short silences help on long days too: some singers rest the voice for about 10 minutes in every hour of use.'),
    ],
    check: [
      q('A rest day is...', ['a missed day', 'part of the plan', 'only for beginners'], 1, 'Rest is part of practice.'),
      q('A quiet high note feels hard in the morning. That suggests...', ['you have not fully recovered', 'you should sing louder', 'nothing'], 0, 'Keep today light.'),
    ],
    scored: true, from: ['research:A (practice frequency and rest; Titze barometer; 10/50 rule)'],
  },
  {
    id: 'howmuch', area: 'care', title: 'How much is too much', line: 'Short, gentle and often is the safe pattern.',
    blocks: [
      p('No safe daily limit for the voice has ever been established. Anyone quoting a hard limit is guessing.'),
      p('What the research does say: short sessions, weighted toward gentle closed sounds (hums, trills, straw), are safe even more than once a day. What is not safe: several long, full-voice sessions with no rest day, or lots of loud, high singing over and over.'),
      ex('Fine: 15 minutes of trills and scales, morning and evening.', 'Not fine: three long, loud sessions a day, every day, no rest.'),
      say('If it starts to feel effortful or sore, that is the end of today.'),
    ],
    check: [
      q('Has a safe daily limit for singing been established?', ['Yes', 'No'], 1, 'No one has established one.'),
      q('Which is the safer pattern?', ['short, gentle sessions', 'long, loud sessions with no rest day'], 0, 'Short and gentle, with a rest day.'),
    ],
    scored: true, from: ['research:A (practice frequency and rest: verdict)'],
  },
  {
    id: 'stop', area: 'care', title: 'Signs to stop for today', line: 'When to stop, and what it does not mean.',
    blocks: [
      p('Stop for today if singing hurts, if your voice is getting rough or weaker as you go, or if your throat feels tight and does not settle.'),
      p('Stopping is not failing. Coming back tomorrow, rested, is how voices improve.'),
      ex('Halfway through a session your voice feels rough and getting weaker.', 'Stop for today. Tomorrow, try a quiet high note first.'),
      p('This is information, not a diagnosis. The app cannot tell from a recording whether anything is wrong, and never will say so.'),
      say('If your throat feels tight and it does not settle, that is a voice therapist\'s job, not an app\'s.'),
    ],
    check: [
      q('Singing starts to hurt. You should...', ['push through it', 'stop for today', 'sing louder'], 1, 'Pain means stop for today.'),
      q('Can the app tell from a recording if something is wrong with your voice?', ['Yes', 'No'], 1, 'It cannot, and it never says so.'),
    ],
    scored: true,
    from: ['body-research:1 (tight throat: a voice therapist\'s job)', 'research:E (red: anything health-adjacent)',
      'paper:Solomon (2008), "Vocal fatigue and its relation to vocal hyperfunction", Int J Speech Lang Pathol 10(4):254-66', 'paper:Nanjundeswaran, Jacobson, Gartner-Schmidt & Verdolini Abbott (2015), "Vocal Fatigue Index (VFI): development and validation", J Voice 29(4):433-40', 'page:NIDCD, "Hoarseness" (nidcd.nih.gov/health/hoarseness)'],
  },
  {
    id: 'doctor', area: 'care', title: 'When to see a doctor', line: 'Signs worth having checked.',
    blocks: [
      p('See a doctor if you have any of these:'),
      ex('Hoarseness for **more than three weeks**, especially if you have not had a cold or the flu.', '**Pain** when speaking or swallowing.',
        '**Trouble swallowing**.', '**Trouble breathing**.', '**Coughing up blood**.', 'A **lump in your neck**.', '**Losing your voice** completely for more than a few days.'),
      p('That advice is from the US National Institute on Deafness and Other Communication Disorders.'),
      p('This is information, not a diagnosis, and the app cannot check your voice for you. A doctor, or a speech therapist who works with voices, can.'),
    ],
    check: [
      q('Hoarseness for how long is worth a doctor\'s visit?', ['two days', 'more than three weeks', 'never'], 1, 'More than three weeks.'),
      q('Pain when swallowing is...', ['worth seeing a doctor about', 'normal for singers', 'a sign to sing more'], 0, 'Pain when speaking or swallowing is a reason to see a doctor.'),
      q('Coughing up blood, or a lump in your neck, is...', ['worth seeing a doctor about', 'normal after singing'], 0, 'Both are reasons to see a doctor.'),
    ],
    scored: true, from: ['brief:Robert 3 Dec (US NIDCD)', 'brief:Robert 6 Dec (the NIDCD list in full)', 'page:NIDCD, "Hoarseness" (nidcd.nih.gov/health/hoarseness)'],
  },
  {
    id: 'habits', area: 'care', title: 'Water and everyday habits', line: 'Plain, everyday care.',
    blocks: [
      p('Drinking water through the day is a sensible everyday habit.'),
      p('How you use your speaking voice matters too: long stretches of shouting or talking over noise tire the same folds you sing with.'),
      ex('A loud party the night before, talking over music for hours.', 'Next day: keep singing light, or rest.'),
      p('Rest your voice when it is tired, the same as you would rest any part of you.'),
      say('If something worries you about your voice, ask a doctor rather than an app.'),
    ],
    check: [
      q('Long stretches of shouting over noise...', ['tire the same folds you sing with', 'have no effect on singing'], 0, 'Speaking and singing use the same folds.'),
    ],
    scored: true, from: ['page:NIDCD, "Taking Care of Your Voice" (nidcd.nih.gov/health/taking-care-your-voice)', 'page:NIH News in Health, "Keep Your Voice Sound" (April 2017)'],
  },
  {
    id: 'cold', area: 'care', title: 'Singing with a cold', line: 'Go gently, or not at all.',
    blocks: [
      p('With a cold, keep any singing light and short, or rest instead.'),
      ex('A stuffy nose, voice fine: a few minutes of gentle humming is plenty.', 'A sore throat or a rough voice: rest today.'),
      p('If it hurts, or your voice is rough or gone, stop. A day or two off does no harm.'),
      p('If hoarseness lasts more than three weeks after the cold, see a doctor.'),
    ],
    check: [
      q('With a cold, a good choice is...', ['a long, loud session', 'light and short, or rest'], 1, 'Go gently, or rest.'),
    ],
    scored: true, from: ['brief:Robert 3 Dec (US NIDCD: three weeks)', 'page:British Voice Association, "Coping with Colds"', 'page:Berklee Today, "Winter Health Tips for Vocalists" (Spring 2001)', 'page:NIDCD, "Hoarseness" (nidcd.nih.gov/health/hoarseness)'],
  },
  {
    id: 'cooldown', area: 'care', title: 'Cooling down', line: 'A few gentle minutes at the end.',
    blocks: [
      p('A cool-down is a few gentle minutes after singing: soft straw singing, hums, or a slow slide down.'),
      p('Do it within about five minutes of finishing, for two or three minutes.'),
      p('Honestly: singers reliably say it helps; measurements so far have not shown a difference. It is gentle and costs little, so it is included.'),
      ex('Two minutes of quiet straw singing.', 'A hum sliding slowly down.', 'Done.'),
    ],
    check: [
      q('The evidence for cool-downs is...', ['strong and measured', 'mostly what singers report feeling'], 1, 'Singers say it helps; measurements have not shown it yet.'),
    ],
    tryEx: ['straw', 'hum'], scored: true, from: ['research:B (cool-down)'],
  },
];

/* ============================== THE MIND ============================== */
const MIND: Lesson[] = [
  {
    id: 'recorded', area: 'mind', title: 'Why your recorded voice sounds strange', line: 'You hear yourself from the inside.',
    blocks: [
      p('Almost everyone dislikes their recorded voice at first. It is one of the most common reactions there is.'),
      p('When you sing, you hear yourself partly through your own head. A recording only has the sound that comes out, so it sounds different from what you are used to.'),
      ex('Record one line in Free sing.', 'Listen back, and notice what sounds different.'),
      p('The recording is closer to what other people hear.'),
      say('Strange is not the same as bad.'),
    ],
    check: [
      q('A recording of your voice sounds...', ['exactly as you hear yourself', 'different, because you usually hear yourself through your head too'], 1, 'You are used to hearing yourself from the inside.'),
    ],
    tryEx: ['free'], scored: true,
    from: ['paper:Kimura & Yotsumoto (2018), "Auditory traits of own voice", PLOS ONE 13(6):e0199443', 'paper:Orepic, Kannape, Faivre & Blanke (2023), "Bone conduction facilitates self-other voice discrimination", Royal Society Open Science 10(2):221561'],
  },
  {
    id: 'slow', area: 'mind', title: 'Why progress feels slow', line: 'Habits take longer than a month, and that is normal.',
    blocks: [
      p('In one study, a new habit took a median of **66 days** to form, and a single missed day made almost no difference to the long-term picture.'),
      p('Spaced review, coming back to something after a break, **feels** harder. That feeling is normal; it is not getting worse.'),
      p('What predicts improvement is not minutes. In a study of piano students, what mattered was catching mistakes and fixing them straight away.'),
      ex('Week 1: a scale feels hard.', 'Week 3: the same scale feels hard again after a break.', 'That is spaced review doing its work, not you slipping back.'),
      say('Count practice days, not minutes. One missed day changes almost nothing.'),
    ],
    check: [
      q('One missed day...', ['ruins your progress', 'makes almost no difference'], 1, 'It made almost no difference in the long run.'),
      q('Coming back to something after a break feels harder. That means...', ['you are getting worse', 'nothing bad: it often feels that way'], 1, 'Spaced review feels harder; that is normal.'),
    ],
    scored: true, from: ['research:F (adherence: 66 days, missed day)', 'research:C (spaced review feels harder)', 'research:finding 5'],
  },
  {
    id: 'habit', area: 'mind', title: 'Building the habit', line: 'Days, not minutes; rest days count.',
    blocks: [
      p('Count **practice days in a week**, not minutes. A minute target makes practice feel like a chore, and in one study did not predict improvement.'),
      p('Keep sessions short enough that you actually do them. Fifteen minutes is plenty to start.'),
      p('A rest day is part of the plan. Your streak here counts a rest day and does not end for one missed day.'),
      ex('Mon, Tue, Wed: practice. Thu: rest. Fri, Sat: practice.', 'That is a good week.'),
    ],
    check: [
      q('What is better to count?', ['minutes', 'practice days'], 1, 'Days, not minutes.'),
    ],
    tryEx: ['routine:daily'], scored: true, from: ['research:finding 5', 'research:F (adherence; canonical session)'],
  },
  {
    id: 'plan', area: 'mind', title: 'A when-and-where plan', line: 'Decide the day, the time and the place.',
    blocks: [
      p('The cheapest strong lever for sticking with practice is a **plan that says when and where**, not just a goal.'),
      p('In one study, people who wrote down the day, time and place for exercise stuck with it far more often than those who did not.'),
      ex('Not: "I will practice more."', 'Instead: "I will do 15 minutes at 8pm, in the spare room, with the door shut."'),
      say('Write yours down: the day, the time, the place.'),
    ],
    check: [
      q('Which plan works better?', ['"I will practice more."', '"15 minutes at 8pm in the spare room."'], 1, 'A plan with when and where.'),
    ],
    scored: true, from: ['research:F (adherence: implementation intentions)'],
  },
  {
    id: 'nerves', area: 'mind', title: 'Nerves before singing in front of people', line: 'Normal, common, and something to practice.',
    blocks: [
      p('Nerves before singing for people are **normal and very common**. They do not mean you cannot do it.'),
      p('A step-by-step ladder helps: sing alone, then with someone at home, then record yourself and send it to a coach, then sing to one person. Each step gets easier with repeats.'),
      ex('This week: sing with someone home.', 'Next week: send one recording to your coach.', 'Later: sing one song to one person.'),
      p('Many performers shake out their arms and body before they sing. It has little research behind it, but it is easy and does no harm.'),
      say('If your anxiety is severe, or stops you living as you want, please see a professional.'),
    ],
    check: [
      q('Nerves before singing for people are...', ['rare', 'normal and very common'], 1, 'They are normal and common.'),
      q('If anxiety is severe, the best step is...', ['to see a professional', 'to ignore it'], 0, 'Please see a professional.'),
    ],
    scored: true, from: ['brief:Robert 3 Dec (normal and common; see a professional)', 'research:F (graded exposure ladder)', 'body-research:3 (shake it out, offered as practice)'],
  },
  {
    id: 'heard', area: 'mind', title: 'Being heard at home', line: 'Quiet exercises still count.',
    blocks: [
      p('For many people, the worry is not the noise. It is "they will know I am singing". That is a real barrier, and a common one.'),
      p('Quiet work is real work: humming, lip trills, straw singing and breath exercises build the voice. Many courses start with exactly these.'),
      p('Singing at speaking volume is enough to work on notes, breath, vowels and phrasing.'),
      ex('Quiet session: a few hisses, lip trills, straw singing, hums.', 'Train has a Quiet routine made of these.'),
    ],
    check: [
      q('Is a quiet session real practice?', ['Yes', 'No'], 0, 'Hums, trills and straw singing are the backbone of many courses.'),
    ],
    tryEx: ['routine:quiet'], scored: true, from: ['research:F (the embarrassment barrier)'],
  },
];

/* ======================= PRACTICING AND PERFORMING ======================= */
const PRACTICE: Lesson[] = [
  {
    id: 'stick', area: 'practice', title: 'How to practice so it sticks', line: 'One target, mistakes fixed, then a song.',
    blocks: [
      p('In a study of piano students, neither practice time nor the number of correct repeats predicted how well they played the next day. What did: **catching a mistake, finding exactly where it was, and fixing it straight away.**'),
      p('Pick **one** thing to work on in a session. Then use it in a song, the same day.'),
      p('Short bursts with rests between work well for simple skills like a lip trill or a scale.'),
      ex('Today\'s one thing: a gentle start on each note.', 'Five minutes of Mum.', 'Then sing your song\'s first line, starting each note the same way.'),
    ],
    check: [
      q('What predicted next-day improvement in that study?', ['total minutes', 'catching and fixing mistakes straight away'], 1, 'Error handling, not minutes.'),
      q('How many things to work on in one session?', ['one', 'as many as possible'], 0, 'One target, then a song.'),
    ],
    scored: true, from: ['research:finding 5 (Duke, Simmons & Cash)', 'research:F (one technical target per session, then a song)'],
  },
  {
    id: 'learnsong', area: 'practice', title: 'How to learn a song', line: 'In pieces, then joined up.',
    blocks: [
      p('Learn a song in pieces. Pick one line, get it right, then add the next.'),
      p('Find the places where it goes wrong and work on exactly those, rather than singing it top to bottom again and again.'),
      ex('Practice a line: pick one line, sing it with the voice, then over the music, then alone.', 'Practice a part: loop a hard bit, slower, or in your key.'),
    ],
    check: [
      q('A good way to learn a song is...', ['top to bottom, over and over', 'in pieces, fixing the hard bits'], 1, 'Pieces first, the hard bits on their own.'),
    ],
    tryEx: ['song:line', 'song:part'], scored: true,
    from: ['research:finding 5 (locate and fix errors)', 'paper:Duke, Simmons & Cash (2009), "It\'s not how much; it\'s how", J Res Music Educ 56(4):310-21'],
  },
  {
    id: 'pick', area: 'practice', title: 'Picking a song that fits your voice', line: 'Where most of it sits.',
    blocks: [
      p('A song fits when **most** of it sits where your voice is comfortable, not when you can just reach its top note.'),
      ex('Look at the chorus: is it held near the top of your range?', 'If so, it may be tiring even if you can hit the note.', 'Try it a half step or a whole step lower.'),
      p('Moving the key is normal. Professionals do it all the time.'),
      say('Judge a song by where most of it sits.'),
    ],
    check: [
      q('A song fits your voice when...', ['you can reach its top note', 'most of it sits where you are comfortable'], 1, 'Where most of it sits.'),
    ],
    tryEx: ['rangecheck'], scored: true, from: ['old:38', 'old:39', 'research:C (range vs tessitura; choosing a key)'],
  },
  {
    id: 'tosong', area: 'practice', title: 'From exercise to song', line: 'Use it the same day.',
    blocks: [
      p('Coaches work on one skill, then put it straight into a song, the same session. Courses often leave the song until week four. Follow the coaches.'),
      p('An exercise is a small, safe place to learn one thing. The song is where it has to live.'),
      ex('Exercise: a bright "nay" up a scale.', 'Song: sing the chorus with that same brightness.', 'Listen back: did it carry over?'),
    ],
    check: [
      q('When should you put an exercise into a song?', ['the same session', 'after a month'], 0, 'The same session.'),
    ],
    scored: true, from: ['research:F (one technical target, then song application the same session)'],
  },
  {
    id: 'perform', area: 'practice', title: 'Getting ready for a performance', line: 'Warm up, run it, and plan the start.',
    blocks: [
      p('Warm up shortly before, in the usual order: body, breath, gentle sounds, then wider and louder.'),
      p('Practice singing for someone before the day: record yourself, then sing to one person. It makes the real thing less new.'),
      p('Know your start: the key, the speed, and how you will be counted in.'),
      ex('The day before: one full run, recorded.', 'On the day: a short warm-up, then rest your voice until you sing.'),
    ],
    check: [
      q('Before the day, it helps to...', ['sing for someone first', 'not sing at all'], 0, 'Singing for someone makes the real thing less new.'),
    ],
    tryEx: ['routine:daily'], scored: true,
    from: ['research:B (warm-up order and timing)', 'research:F (graded exposure)', 'old:42 (key, speed, feel)',
      'paper:Williamon, Aufegger & Eiholzer (2014), "Simulating and stimulating performance", Frontiers in Psychology 5:25'],
  },
  {
    id: 'mic', area: 'practice', title: 'Using a mic and hearing yourself', line: 'Hearing your own voice while you sing.',
    blocks: [
      p('Hearing yourself while you sing can help. In this app, Hear yourself plays your voice back in your headphones.'),
      p('A delay hurts: when your own voice comes back late, singing gets harder.'),
      p('Wired headphones work best. Wireless ones add a delay, so your own voice arrives late.'),
      ex('Plug in wired headphones.', 'In Free sing, turn on Hear yourself and sing one note.', 'You should hear it at the same moment you sing it.'),
      p('On stage, the same idea is called a monitor: a speaker or earpiece that lets you hear yourself.'),
    ],
    check: [
      q('For hearing yourself in this app, which work best?', ['wired headphones', 'wireless headphones'], 0, 'Wireless ones add a delay.'),
    ],
    tryEx: ['free'], scored: true,
    from: ['paper:Bottalico, Graetzer & Hunter (2017), "Effect of training and level of external auditory feedback on the singing voice: pitch inaccuracy", J Voice 31(1):122.e9-16', 'paper:Jones & Keough (2008), "Auditory-motor mapping for pitch control in singers and nonsingers", Exp Brain Res 190(3):279-87', 'paper:Pfordresher & Mantell (2012), "Effects of altered auditory feedback across effector systems", Acta Psychologica 139:166-77'],
  },
  {
    id: 'coach', area: 'practice', title: 'Working with a coach', line: 'What they hear that an app can\'t.',
    blocks: [
      p('The app measures the **sound**: which note, how far off, how long you held it. It cannot judge the **singing**.'),
      p('A coach can hear things a phone cannot: how you start a note, whether you are tense, how your breath is working, which gear you are in, and whether it sounds good.'),
      ex('The app: "held for 6.2 seconds, on the note most of the time".', 'Your coach: "your jaw tightens on the way up".', 'Both are useful, and different.'),
      p('Your own ears are not the whole picture either. Even trained singers misjudge their own tuning, so the note map shows where each note landed, and a coach hears the rest.'),
      p('Send your coach a recording, and say what you worked on. Sending a recording to a person is a big step; it gets easier.'),
      say('We measure the sound, not the singing. That part is yours, and your coach\'s.'),
    ],
    check: [
      q('Which of these can a coach hear that the app can\'t?', ['which note you sang', 'whether you are tense'], 1, 'The app measures notes; tension needs a person.'),
    ],
    scored: true, from: ['research:finding 7', 'research:E (red: never claim)', 'research:F (the embarrassment barrier: first coach submission)', 'paper:Larrouy-Maestri, Wang, Vairo Nunes & Poeppel (2021), "Are you your own best judge? On the self-evaluation of singing", Journal of Voice (doi 10.1016/j.jvoice.2021.03.028)'],
  },
];

/** every lesson, area by area, in order */
export const LESSONS: readonly Lesson[] = [...EAR, ...THEORY, ...VOICE, ...CARE, ...MIND, ...PRACTICE];

export function lessonsIn(area: AreaId): Lesson[] {
  return LESSONS.filter((l) => l.area === area);
}

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

/** the result kept for a lesson's check: saved like an exercise result */
export const lessonResultId = (id: string) => 'lesson-' + id;

/** the old app's games and drills not carried, and why (RULEBOOK 2.6: the
    old code is the checklist; every item is carried or named here) */
export const NOT_CARRIED: Readonly<Record<string, string>> = {
  'old-game:interval': 'naming a jump on its own: the research says hear jumps in a key and sing them; Jumps inside a key does that',
  'old-game:playnote': 'needs an on-screen keyboard, which the new app does not have yet',
  'old-game:playint': 'needs an on-screen keyboard, which the new app does not have yet',
  'old-drill:tonic': 'a home-note lesson is not in this build (Robert, 3 Dec)',
  'old-drill:singdeg': 'sings a note found from home: waits with the home-note lesson',
};

/** the seven claims the research report says the app must not make
    (research-report-v10.md, part B), as words to look for */
export const NEVER_CLAIM: readonly RegExp[] = [
  /from the diaphragm/i, /in the mask/i, /negative pressure/i, /heats? (up )?your (vocal )?(cords|folds)/i,
  /blood flow/i, /muscle fatigue/i, /objectively improve/i,
];
/** promises the app must not make (Robert, 3 Dec) */
export const NEVER_PROMISE: readonly RegExp[] = [/perfect pitch/i, /(will|guaranteed? to) (make you )?sing better/i, /guarantee/i, /\bcures?\b/i];
