# Rhythm report (Build 19, Part 6, 17 Dec)

A report only: nothing in our exercises was changed from it.

How it was measured: each warm-up and exercise was run on the built app at its first level, at phone size, with the mic silent, and the app's own sound output was recorded (16 seconds each: the count-in, the lead note, the first round or two). From the recording each note's start was found by where the sound's spectrum jumps; from the app, each sound it asked to play. Both were compared with what our data says (the notes built from the exercise). Tools: tests/lab-audio.mjs (records) and a comparison script kept outside the repo.

## What our piano plays against our data

- **Asked to play:** in all 50, the app asked for every note at exactly the time our data says (0.0 ms off), the right note, held for exactly its length. No note cut short, none held into the next where the data has them apart.
- **Heard:** each note's start, measured from the recording, is within 0 to 39 thousandths of a second of when it was asked. Within one exercise the spread is about 5 to 10 thousandths: the notes are even. The larger steady offsets (about 20 to 28 on Gee, Goo, Nay, the runs) are the same for every note of that exercise, which is how long the note-start reader takes to see a softer attack, not a late note.
- **The lead note** is asked for at exactly the length our data says (one beat on almost all; 2 beats on Octave leap; half a beat on Consonant pops) and is heard within 25 thousandths of a second of it, and the second round starts within 30 thousandths of where the data puts it.
- **Not heard by the reader:** Pitch bends (20 of 56 notes), Turns (3), La-ga (2), Wah (1). These are slides and fast repeats the note-start reader can't separate; the app asked for each at its time.
- **One difference, not in our data, so a finding (not fixed):** the count-in. Its beeps are timed by the phone's timers, not the sound clock, so they wander by up to 9 thousandths of a second (for example 618 then 633 at a 625 beat), and the first piano note (the lead) comes **40 to 55 thousandths of a second later than one beat after the last beep**, on every exercise. That is a beat that is about a twentieth of a second long before the lead note, which may be part of "the lead feels off". The count-in is in the sound set-up, which Robert said not to touch, so this waits for his yes.

## Every exercise, ours

Times in seconds unless marked ms (thousandths). "Heard" is the median and largest gap between when a note was asked and when the recording shows it starting.

| Exercise | Tempo | Notes compared | Heard, median / largest (ms) | Not heard | Cut short | Overlap | Count-in beats (ms) | Last beep to lead (ms) | Lead (beats) | Lead heard (s) | Gap before round 2 (beats) | Round 2 starts, data / heard (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Octave-and-a-half arpeggio | 96 | 21 | 0.4 / 7.4 | 0 | 0 | 0 | 630, 621 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 8.125 / 8.121 |
| Note bends | 100 | 56 | 6.4 / 10.7 | 20 | 0 | 0 | 601, 601 | 660 (beat 600) | 0.3 | None | 1.0 | 2.04 / 2.038 |
| Blah | 110 | 24 | 2.0 / 6.5 | 0 | 0 | 0 | 551, 549 | 590 (beat 545) | 1.0 | 0.557 | 1.0 | 6 / 6.002 |
| Tongue-out bright "a" | 88 | 19 | 21.0 / 26.3 | 0 | 0 | 0 | 682, 688 | 732 (beat 682) | 1.0 | 0.685 | 1.0 | 7.5 / 7.5 |
| Buzzing | 88 | 19 | 1.0 / 7.3 | 0 | 0 | 0 | 691, 679 | 732 (beat 682) | 1.0 | 0.685 | 1.0 | 7.5 / 7.494 |
| Bwoop | 96 | 20 | 0.4 / 9.0 | 0 | 0 | 0 | 621, 630 | 671 (beat 625) | 1.0 | 0.627 | 1.0 | 6.875 / 6.867 |
| Cheek puffs | 88 | 18 | 1.8 / 8.5 | 0 | 0 | 0 | 682, 679 | 729 (beat 682) | 1.0 | 0.685 | 1.0 | 4.773 / 4.766 |
| Chew and hum | 110 | 24 | 3.5 / 7.9 | 0 | 0 | 0 | 551, 540 | 599 (beat 545) | 1.0 | 0.551 | 1.0 | 6 / 5.997 |
| Chromatic run | 130 | 30 | 18.6 / 25.4 | 0 | 0 | 0 | 461, 470 | 509 (beat 462) | 1.0 | 0.476 | 1.0 | 7.846 / 7.843 |
| Descending five-tone | 96 | 19 | 15.8 / 25.5 | 0 | 0 | 0 | 630, 621 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 4.375 / 4.371 |
| Gee | 96 | 20 | 24.5 / 29.4 | 0 | 0 | 0 | 630, 621 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 6.875 / 6.873 |
| Goo | 96 | 19 | 23.6 / 29.4 | 0 | 0 | 0 | 621, 630 | 668 (beat 625) | 1.0 | 0.627 | 1.0 | 4.375 / 4.371 |
| Guh | 96 | 20 | 0.4 / 4.2 | 0 | 0 | 0 | 630, 621 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 5.625 / 5.625 |
| Harmony: thirds | 60 | 4 | -2.6 / 7.1 | 0 | 0 | 0 | 998, 1001 | 1048 (beat 1000) | 1.0 | 1.004 | 2.0 | 9 / 9.004 |
| Harmony: fifths | 60 | 4 | -9.5 / 22.5 | 0 | 0 | 0 | 1001, 998 | 1054 (beat 1000) | 1.0 | 0.975 | 2.0 | 9 / 8.98 |
| Humming | 88 | 19 | 13.1 / 21.0 | 0 | 0 | 0 | 682, 679 | 729 (beat 682) | 1.0 | 0.685 | 1.0 | 7.5 / 7.488 |
| Slack-jaw La-Ga | 132 | 27 | 2.8 / 10.0 | 2 | 0 | 0 | 450, 459 | 500 (beat 455) | 1.0 | 0.459 | 1.0 | 3.182 / 3.181 |
| Lips and tongue | 100 | 21 | 4.1 / 9.2 | 0 | 0 | 0 | 601, 598 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 6.6 / 6.594 |
| Lip trills | 100 | 21 | 1.3 / 9.1 | 0 | 0 | 0 | 601, 598 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 6.6 / 6.594 |
| Loo | 104 | 22 | -16.5 / 26.3 | 0 | 0 | 0 | 580, 572 | 628 (beat 577) | 1.0 | 0.58 | 1.0 | 6.346 / 6.333 |
| Mee | 96 | 20 | 1.3 / 8.4 | 0 | 0 | 0 | 621, 630 | 671 (beat 625) | 1.0 | 0.633 | 1.0 | 6.875 / 6.873 |
| Messa di voce | 60 | 2 | 18.9 / 21.0 | 0 | 0 | 0 | 998, 1001 | 1051 (beat 1000) | 1.0 | 1.004 | 2.0 | 13 / None |
| Five-note minor run | 100 | 21 | 25.6 / 33.7 | 0 | 0 | 0 | 601, 601 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 6.6 / 6.594 |
| Mum | 96 | 20 | 4.2 / 10.1 | 0 | 0 | 0 | 621, 630 | 680 (beat 625) | 1.0 | 0.633 | 1.0 | 6.875 / 6.879 |
| Bratty Nay | 120 | 26 | 28.2 / 33.4 | 0 | 0 | 0 | 502, 499 | 549 (beat 500) | 1.0 | 0.511 | 1.0 | 5.5 / 5.497 |
| Nine-tone scale | 104 | 23 | 15.5 / 19.5 | 0 | 0 | 0 | 572, 578 | 630 (beat 577) | 1.0 | 0.58 | 1.0 | 10.961 / 10.96 |
| Noo | 96 | 20 | 2.3 / 38.4 | 0 | 0 | 0 | 618, 633 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 6.875 / 6.867 |
| Octave leaps | 80 | 8 | 1.1 / 6.3 | 0 | 0 | 0 | 749, 752 | 799 (beat 750) | 2.0 | 1.503 | 1.0 | 6.75 / 6.751 |
| Octave repeat | 90 | 20 | 23.6 / 27.1 | 0 | 0 | 0 | 670, 670 | 709 (beat 667) | 1.0 | 0.673 | 1.0 | 8 / 7.999 |
| Pentatonic run | 100 | 21 | 3.2 / 9.1 | 0 | 0 | 0 | 601, 598 | 651 (beat 600) | 1.0 | 0.61 | 1.0 | 6.6 / 6.594 |
| Peter Piper | 100 | 21 | 24.6 / 29.0 | 0 | 0 | 0 | 601, 598 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 5.4 / 5.399 |
| Consonant pops | 80 | 30 | 5.2 / 9.2 | 0 | 0 | 0 | 752, 749 | 802 (beat 750) | 0.5 | 0.383 | 1.0 | 4.125 / 4.127 |
| Red leather | 100 | 21 | 1.8 / 31.0 | 0 | 0 | 0 | 601, 610 | 651 (beat 600) | 1.0 | 0.61 | 1.0 | 5.4 / 5.399 |
| Five-note run | 100 | 21 | 25.4 / 29.5 | 0 | 0 | 0 | 601, 601 | 648 (beat 600) | 1.0 | 0.604 | 1.0 | 6.6 / 6.594 |
| Staccato | 96 | 19 | 2.3 / 8.1 | 0 | 0 | 0 | 618, 633 | 668 (beat 625) | 1.0 | 0.633 | 1.0 | 4.375 / 4.377 |
| Straw phonation | 110 | 23 | 4.3 / 7.7 | 0 | 0 | 0 | 540, 549 | 590 (beat 545) | 1.0 | 0.551 | 1.0 | 3.818 / 3.814 |
| Sustained note | 60 | 4 | 7.5 / 17.6 | 0 | 0 | 0 | 998, 1001 | 1051 (beat 1000) | 1.0 | 1.004 | 2.0 | 11 / 10.971 |
| Tension check | 110 | 23 | -5.4 / 16.6 | 0 | 0 | 0 | 549, 551 | 590 (beat 545) | 1.0 | 0.551 | 1.0 | 3.818 / 3.802 |
| Three-note run | 100 | 21 | 2.0 / 7.1 | 0 | 0 | 0 | 601, 601 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 4.8 / 4.795 |
| Three-note steps | 88 | 18 | 25.0 / 28.4 | 0 | 0 | 0 | 679, 679 | 732 (beat 682) | 1.0 | 0.691 | 1.0 | 4.773 / 4.772 |
| Tongue-out with a crescendo | 60 | 4 | 21.2 / 22.6 | 0 | 0 | 0 | 998, 1001 | 1051 (beat 1000) | 1.0 | 0.998 | 2.0 | 11 / 10.995 |
| Tongue-forward hum | 88 | 19 | 4.2 / 8.9 | 0 | 0 | 0 | 682, 679 | 729 (beat 682) | 1.0 | 0.691 | 1.0 | 7.5 / 7.5 |
| Tongue-out singing | 88 | 18 | 25.5 / 31.5 | 0 | 0 | 0 | 691, 679 | 732 (beat 682) | 1.0 | 0.685 | 1.0 | 4.773 / 4.766 |
| Tip of the tongue | 96 | 20 | 2.3 / 8.1 | 0 | 0 | 0 | 618, 633 | 680 (beat 625) | 1.0 | 0.627 | 1.0 | 6.875 / 6.867 |
| Tongue trill | 96 | 20 | 2.3 / 8.1 | 0 | 0 | 0 | 630, 633 | 668 (beat 625) | 1.0 | 0.633 | 1.0 | 6.875 / 6.873 |
| Three-note turns | 130 | 29 | 10.1 / 53.4 | 3 | 0 | 0 | 470, 459 | 511 (beat 462) | 1.0 | 0.47 | 1.0 | 6.462 / 6.444 |
| Unique New York | 100 | 21 | 26.2 / 32.4 | 0 | 0 | 0 | 601, 610 | 651 (beat 600) | 1.0 | 0.61 | 1.0 | 6 / 6.002 |
| Vibrato | 100 | 23 | 6.3 / 10.7 | 0 | 0 | 0 | 601, 601 | 651 (beat 600) | 1.0 | 0.604 | 1.0 | 10.8 / 10.797 |
| Five vowels | 80 | 16 | 23.2 / 30.2 | 0 | 0 | 0 | 758, 752 | 799 (beat 750) | 1.0 | 0.76 | 1.0 | 5.25 / 5.248 |
| Wah | 80 | 15 | -18.0 / 39.0 | 1 | 0 | 0 | 749, 752 | 799 (beat 750) | 1.0 | 0.749 | 1.0 | 3.75 / 3.738 |

## Ours beside hers, where there is a match

Hers is read from the workout video Robert added (Part 5): round lengths from laying every round on top of each other, the beat from the round length and a beat tracker.

| | Ours | Hers |
|---|---|---|
| **Lip trills** vs her lip trill run | 100 a minute; round 6.6 s; a lead note of 1 beat, then 1 beat quiet before the next lead; notes 1 beat | 158 a minute; round 6.07 s (13 rounds, spread 0.013 s); no lead note sung (the backing track changes key); 3 beats quiet before each round; notes on eighths, the first 5 held 1.5 beats |
| **Mum** vs her "me may ma mo mu" | 96 a minute; round 6.9 s; lead 1 beat; 1 beat quiet; every note 1 beat | 126 a minute; round 7.62 s (11 rounds, spread 0.007 s); about half a beat quiet; mostly eighths; the last "mu" held about 2 beats |
| **5-note run** vs her "me me ma-ma mo run" | 100 a minute; round 6.6 s; lead 1 beat; 1 beat quiet; every note 1 beat | 146 a minute; round 6.57 s (22 rounds, spread 0.025 s); eighths; the last "mo" held about 2 beats |
| **Vowels** vs her warm-down leaps | 80 a minute; lead 1 beat; 1 beat quiet | about 110 a minute; one beat a note; sung once, no steady climb |

What the side by side shows (findings, matters of taste, unchanged): her rounds are about the same length in seconds as ours, but at a tempo half again as fast, so she fits twice as many notes in a round; she plays no lead note, and leaves more quiet before a round (3 beats on the warm-up); her round starts are steady to within 7 to 25 thousandths of a second, as ours are.


## Build 20: the count-in fixed (Robert, 18 Dec)

What was wrong, from the code: the count-in's beeps were each started when a phone timer fired, so they wandered, and
the exercise was then started "a moment from now" (50 thousandths) after the last timer. On top of that, every piano
note's file begins with 11 to 18 thousandths of near-silence, so the lead is heard a little after it starts.

The fix (only the count-in changed): every beep and the first step are placed on the sound clock up front; the timers
only move the 3, 2, 1 on screen. Each piano file's own quiet start is measured as it loads (the first sample at a tenth
of its loudest), and the beeps are placed later by that much, so the last beep and the lead are heard one beat apart.

Measured from what is heard (tests/countin.test.mjs: the app's own output recorded in a real Chrome; each sound timed
where it first reaches a tenth of its own loudest). "Lead off" is how far the lead is heard from one beat after the
last beep.

| Step | Beat (ms) | Lead off, before (ms) | Lead off, after (ms) |
|---|---|---|---|
| train-mum | 625 | +76.5 | -0.9 |
| train-nay | 500 | +76.7 | -3.8 |
| train-octleap | 750 | +73.4 | -0.9 |
| train-pops | 750 | +73.4 | -6.7 |
| train-turns | 461.5 | +68.6 | -0.8 |
| train-harm3 | 1000 | +73.1 | -6.7 |
| train-liptrill | 600 | +75.4 | -0.9 |
| routine-daily | 600 | +75.4 | -0.9 |
| session | 625 | +73.6 | -0.9 |

Build 19 said 40 to 55 late: that came from the times the app asked for. Heard, it was 69 to 77, because the piano files' quiet start adds about 20 more.
