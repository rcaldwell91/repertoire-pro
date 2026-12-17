# Repertoire — Rebuild brief for Code (updated 4 Oct)

This is the single source for the rebuild. Copy it into the repo as web/RULEBOOK.md and keep it there. When the rulebook and a prompt disagree, follow the later instruction and say so in the report; never stop to ask (Robert, 11 Dec, below).

## 1. Decisions (settled)

- **Rebuild from scratch, carrying the knowledge.** The current app (base.html + 240 build-time patches + 40 add-ons) stays live and untouched at next.html until the new one covers everything.
- **Web first, upgradeable later.**
  - React + TypeScript + Vite.
  - Later it will be wrapped as a phone app with Capacitor, and only the sound engine is swapped for a native one. So screens must never touch browser audio directly.
- **Where it lives:**
  - Source in web/ in this repo.
  - Built output committed to app/ on main, so GitHub Pages serves it at rcaldwell91.github.io/repertoire-pro/app/.
  - Nothing outside web/ and app/ changes.
- **Four tabs** (Robert, 13 Dec, Build 15: this replaces "Seven tabs, all kept: Home, Train, Sing, Coach, Learn, Library, Profile"): Home, Train, Learn, Sing. The Coach tab is gone and coaches never get a tab. Library and the profile left the bar: Library is reached from Sing and the profile; the profile from your picture (or initials) in the top corner of every tab screen. The full screen design is in web/docs/screens.md.
  - Every tab has an icon. Library's icon is a record (disc).
  - Every tab shows its icon with its name underneath (Robert, 21 Nov: people didn't know what they were pressing; this replaces 30 Sep's "the label shows on the active tab only"). The active tab's icon sits in the gradient pill and its name is bold. All the names fit whole at 360 wide, at 13 px.
  - The app gets a browser-tab icon (favicon) and a home-screen icon.
- **Learn** holds theory, ear work and how the voice works (phonation, resonance, registers, posture). **Train** holds singing exercises.
- **Separator:** live on Modal since 4 Oct (services/separator/).
  - Kim Mel-Band RoFormer weights (MIT, SHA-256 87201f4d…559e), run through ZFTurbo's MIT code pinned at v1.0.22, with Kim's settings (overlap 2).
  - Only signed-in users can use it, and nothing is kept on the server.
  - Output is 320 kbps at the song's own level, so voice + music add back up to the song.
  - Runs on an A10 (decided 4 Oct: about twice as fast as the L4, and cheaper).
  - $10 spend limit on Robert's Modal account.
- **Supabase project** **ovafsbloyrlwrolqtcat** is kept, with all its data and security rules. Only the publishable key goes in the repo.
- **Design:** follow section 1b exactly. Robert approved it in screen mockups (drafts 3–4, 3 Oct).
- **No raw database deletes, in any work** (Robert, 6 Dec). Test clean-up goes through the app's own delete or the test clean-up feature (clear_my_test_results, clear_my_test_programs, clear_my_test_messages). Anything those can't reach is marked removed and hidden, not wiped, or listed in the report for later. Robert does not approve deletes one by one.

- **Never stop to wait for Robert** (Robert, 11 Dec, Build 13). If a tool or step needs his approval, his account or an answer, skip that step, finish everything else, and list it in the report with the fewest steps to unblock it. Never end on a question to him. (Build 12 stopped at a database test that needed a tap. That must not happen again.)

- **The 11 screen tests, on every screen, from now on** (Robert, 14 Dec, Build 16; word for word in web/docs/screens.md under "Round 2 (14 Dec)"):
  1. Design each screen around what this person needs at this exact moment. Every screen traces to a moment in a real person's day.
  2. The line test (Build 14): a line stays only if it changes what this person does next, here, now.
  3. One main action: one big button; everything else quieter.
  4. Show it only when it matters.
  5. One message at a time: only the strongest notice shows, as one line. Never stacked boxes.
  6. Who could actually know this? No choice the person can't answer at that moment; use a sensible default.
  7. The price test: anything that costs money shows its plan and price on the choice itself. Locks read like "Plan B · $19.99/mo", not just a lock icon. Prices: Plan A $9.99, Plan B $19.99, Plan C $29.99 a month.
  8. The keyboard test: every box a person types into stays visible above the phone keyboard at 390 wide.
  9. The least-experienced person: someone who has never seen the app knows at once what's going on and what to do.
  10. Speed: a screen loads only its own data; no blank screen while loading (show what the phone already knows, or a clear loading state); anything waiting on the server has a time limit, then "Not sent" with Try again.
  11. Typing with AI: one box and one Send. A quiet "Write it for me" under it where Canta can help. Canta's draft appears in that same box with one line, "Written by Canta. Read it, then send.", and Undo.
- **"Every screen" means every row of the full screen list** (Robert, 15 Dec, Build 18, Part 3). web/docs/screen-list.md has a row for every screen and every state a person can see, written from web/tests/screen-list.mjs. A new address, screen file or state gets its row in the same change. tests/screen-all.mjs photographs every row at 390 by 844 into web/docs/screens/all/ and runs the stricter button count on it: anything tappable 36 or taller with a fill, an outline or a gradient counts; a screen fails with more than one main-looking button, anything tappable under Ask Canta at any scroll position, or its main button below the first screen. src/core/screenlist.test.ts fails when a row has no picture or an address or screen file has no row.
- **Real coaches are blue** (Robert, 14 Dec, Build 16; this replaces Build 15's gold). Canta stays purple. Both colors live in one place.

## 1b. Design decisions (Robert, approved 3 Oct)

- **The look (Robert, 15 Dec, Build 17) replaces this section's colors and where the gradient goes.** Word for word in web/docs/screens.md under "Look (15 Dec)". In short: every color in one file (src/ui/colors.css); near-black background #0c0b14, calm gray cards #16151f with no colored edges; soft purple accents #c4b5fd and #a78bfa; the gradient only on the one main button, the XP bar's fill, the active tab's icon, the ring round your picture, and a switch's chosen side as an outline only; none on Train, Sing and Learn; your pitch line light pink #f0abfc; coaches blue, Canta purple, red solid with white words; text at least 4.5 to 1. Dark is the look until someone picks another in Look. The font, the tab bar's layout and one color per meaning stay. Checked by tests/look.test.mjs and src/core/colors.test.ts.

- **Font:** Quicksand everywhere. Body text no lighter than 500.
- **Themes:** dark and light, with a switch.
  - Dark: background #0c0b16, cards #16152b.
  - Light: warm cream #f7f2ea, cards #fffdf9.
- **Brand gradient** (#8b5cf6 → #6366f1 → #ec4899) only on the main Start buttons and the active tab.
- **Your voice line** has its own gradient:
  - dark mode: #22e0ff → #b07cff → #ff4fa3
  - light mode: #0891b2 → #7c3aed → #db2777
- **Accent purple:**
  - dark mode: bright lavender #b07cff
  - light mode: #7c3aed
- **One colour means one thing:**
  - Warm-up: orange
  - Breath: teal
  - Tone: pink
  - Agility/pitch: blue
  - Articulation: yellow (Robert, 25 Oct; dark #fde047, light #a16207)
  - Your songs: purple
  - Green: only a note you hit
  - In Learn: Theory blue, Your voice pink, Ear teal
- **Tab bar:** 4 rounded-stroke icons (13 Dec; 7 before), each with its name underneath (Robert, 21 Nov). The active tab's icon is in a gradient pill, its name bold.
- **One note map everywhere** (Robert, Build 19, 16 Dec): every note map (an exercise, a session or routine step, Free sing, Learn a song, a part, a line) starts at the same place, is the same height and the same zoom as the exercise's, at every phone size; the song player's Start sits in the bottom row where an exercise's Pause is. tests/mapsame.test.mjs measures it at 390 by 844 and 360 by 740.
- **Exercise screens keep the tab bar** (Robert, 13 Nov: "the bottom menu is always there, on every screen", so a singer can get anywhere in one tap; leaving by it stops the sound and the mic at once, and keeps the rounds sung as Close does. This replaces "Exercise screens hide the tab bar".) The preview page has the name, tags, a note preview that plays only on tap, a one-line goal, a one-line how, and a big Start. (Robert, 3 Nov, replacing the goal and how: on the page, the title, the plain line, You'll need, How to do it as numbered steps, and Start; behind "More about this", in this order, You're doing it right when, Watch out for, Why it helps; the care points move to the end of Watch out for, so nothing is lost.) The singing screen has smaller bubbles, a white ring on the current note, and the gradient voice line. While singing, every singing screen gets Pause (stops sound and mic; Resume carries on from the start of the current repeat with the count-in; nothing scored is lost), Restart (the exercise from the first repeat, score cleared), and the gear (the sound sheet: Hear yourself on/off and its volume, Any octave, Count-in sound). Pausing to open the gear and resuming must work. Close stays. The controls are built once, shared by every singing screen, with their placement in ONE layout place that can be moved without touching the exercises; the layout is provisional until the path map sets it. The note map is smaller to make room; the progress dots stay. (Robert, 28 Oct: this replaces "✕ as the only control".)
- **Learn a song is ONE screen.**
  - The note map shows the singer's line (thick, soft) and your line (thin, gradient) on top. No bubbles, because they never matched the words.
  - Bubbles on long held notes only, to measure sustain, may be tested later. They ship only if they measure accurately.
  - Play bar, back 10 s, Start, repeat this part.
  - Under the note map, ONE sound card holds the Voice slider, the Music slider, and a "Hear yourself" switch with your level, so everything is in one place.
  - Robert's learning path (5 Oct):
    1. Sing with the singer's voice up and the music down, to learn the notes.
    2. Turn the voice down and sing over the music, karaoke style.
    3. Save the take, or send it to a coach.
  - The singer's line is ALWAYS shown, whatever the Voice slider says, because it's read from the separated voice file, not from what's playing.
- **Intervals are two features:**
  - Train → "Sing the interval": sing the jump.
  - Learn → Ear → "Hear the interval": two notes play; pick step, third, fifth or octave.

## 1c. Coaching model (Robert, 3 Oct): many coaches per singer, coaches by specialty

- **A singer can have several coaches at once,** each for what they do best, and a coach has many students. Never assume one coach per singer anywhere: not in screens, data, scoring or messages.
  - Checked 3 Oct: the database already allows this. The coach–student link is unique per coach+student pair, not per student.
  - What the old app's code and security rules assume still needs checking when Coach is rebuilt.
- **Coaches are listed by specialty, not as all-rounders.**
  - Examples: high notes, low notes, runs and riffs, breathing, performance and presentation, plus "all-round" for those who are.
  - Coach onboarding steers each coach to name what they're best at.
  - Find a coach has specialty filters.
- **Why:** specialised help for every need, and competition in a marketplace that brings vocal coaching prices down and lets coaches take on more students at lower prices.
- **When:** this shapes the Coach tab, coach onboarding and the marketplace. Design and build it in those steps, not now. Money options are still open.

## 1d. Test accounts

- Use ONE permanent test account for all live tests, rp-test@example.com, created once and reused. Never create throwaway accounts.
  - Deleting accounts needs an approval Robert can't reliably give from his phone.
- One permanent test COACH account, rp-coach@example.com, created once, linked as coach to rp-test@example.com, and reused for every test of sending to a coach.
- Never create any other accounts.
- Never touch Robert's (lyonxdewitt@gmail.com) or Briar's (briarmlocke@gmail.com) accounts. The one exception Robert has given (20 Nov): his takes saved after the 14 Nov build may be read, read only, and nothing else on his account.

## 2. Architecture rules

```
web/src/
  core/      pure TypeScript: music maths, timeline, scoring, exercises & lessons as data, copy (all user-facing text)
  audio/     AudioEngine interface; conductor/ (the only owner of sound); engine-web/; engine-fake/ (tests); pitch/
  data/      Supabase access only
  ui/        design system: tokens, icons, components
  screens/   thin; no logic that belongs in core
```

1. **The conductor owns all sound and the mic.**
   - It's a state machine: idle → armed → counting-in → running → finished | stopped.
   - Anything that plays or listens needs a start token created by a user tap.
   - One source at a time.
   - Leaving the screen, switching tab, the back button, hiding the app, or a call or interruption means silence and the mic closed.
   - Nothing resumes by itself.
   - Finished releases everything.
   - A lint rule bans screens/ and ui/ from importing engine-\* or touching AudioContext or getUserMedia.
2. **One clock.** Every event is stamped in the audio engine's time. Input and output latency are kept separately, and each line is corrected at its own source.
3. **Content is data** (exercises, routines, lessons, games), validated by a schema.
4. **All user-facing text comes from** **core/copy****.** A copy-lint test:
   - bans the words "acapella" and "a cappella", and jargon such as "stem", "separator", "latency" and "f0" in user-facing text
   - caps instruction lines at 8 words
5. **No fix without a failing test first.** Every test runs against the built app.
6. **For any part the old app already has, read the old app's version of it in next.html and the comments around it first. Write down every rule that code enforces and every failure it guards against. The new version must have a test for each one before it's built. The old code is the checklist, never the source.** The lists live in CHECKLIST.md, each rule with the test that guards it; a unit test checks every named test exists.
7. **Every merge to main gets a report for Robert, in plain words.** It is written to REPORTS/latest.md (overwritten) and appended to REPORTS/log.md with the date and the commit. REPORTS lives at the top of the repo, never inside app/. Every report says what works, what was measured, what wasn't tried on a real phone, and the exact taps for Robert. A unit test checks each part is there and that the latest report is in the log. Robert always sings with wired headphones (20 Nov): never ask what he listens through, and never ask him to test without them, except for Match the tone's headphone check.
8. **Knowledge is carried between builds by copying the source doc into web/docs, never by summarising it. A later entry that withdraws an earlier one wins.** A unit test holds each copied doc to its exact bytes.

## 3. Product must-haves

- Every screen has ONE stated goal. Everything on it must bring the person closer to that goal. Tier one is on the screen. Tier two is behind one tap (a card that opens, or a settings sheet). Tier three is off the page. Before adding anything, ask: who needs this here, and why? (Robert, 24 Oct.) Each screen's goal is the one-line comment at the top of its file; a unit test checks every screen file has one.
- Nothing plays, times or listens until the person taps Start. Ending means ending.
- Nothing plays after the person leaves a screen or hides the app.
- One message per situation. App text says what to do in a few words.
- Every screen is reachable by tapping and has a way back.
- Nobody waits behind background work. Slow steps show real progress, never an invented time estimate.
- Every screen still works when the mic is refused, with "Carry on without it".
- Anything the user adds is saved straight away.
- Text that changes length never moves what's under a finger.
- One colour means one thing.
- Contrast is at least 3:1, and every button has its colour set.
- The app never finds, scrapes or downloads lyrics or audio. Singers bring their own files.
- Recordings and model weights are never committed. Tests read recordings from an environment-variable path.

## 4. Lessons ledger (from the old app's history; each was a real bug)

### Mic

- Ask for the mic once, raw: echo cancellation, noise suppression and auto gain off (exact), lowest latency. No automatic ladder and no remembered mode: other modes only by a hand tap ("Try another mode" in the Sound check), and only that hand choice is remembered. (The old "walk a ladder of constraint sets and remember what worked" was the old app's v8.1 rule, withdrawn in v9.4: asking for processed sound flipped Samsung into call mode, sent sound out the wrong route and stalled the clock.)
- A mic chosen by hand ("Use the phone's own mic") is picked by device id and used on the first request, so the capture device never switches when a headset is plugged in. Its id is written down before it is opened and cleared after; a device that took the phone down is never chosen again by itself.
- Always offer "Carry on without it". The mic dialog never covers the tabs.
- Timed exercises: start the clock at the first sound and stop after 1 s of silence.
- Warn when headphones can't be confirmed.
- The monitor only sounds on singing screens.
- One mic, one recorder.

### Pitch

- Lift the pen across big jumps, and centre the view on a median, not the newest sample.
- Use one shared drawing function.
- **One map everywhere** (Robert, 22 Nov: "so singers learn where their voice sits"; this replaces "Pin the view; don't recentre" for Learn a song). Learn a song's map has Train's spacing, 30 px a half step, and never zooms. It slides up and down with the song's notes a moment before they come, so the next phrase is already in view when it starts, and it never moves so that a note about to be sung is off screen. The view stays put while the next 2 seconds of notes fit, half a half step clear of its edges where there's room, and moves only when they don't. Each move goes to the place that stays right the longest, gliding over up to 0.6 s while everything in view stays in view. When the note just sung and the next ones can't share the view, it moves at once the moment that note ends. It only changes the view: the song's line, the singer's line, the bubbles and the scoring stay as they are. Checked on real songs (tests/lab-songmap.mjs).
- One pitch core for files and mic.
- Loudness gate: use Otsu on the file's own loudness, not a guessed threshold. Bridge gaps of 0.15 s or less, and don't loosen the gate.
- Keep median-of-five (unsmoothed was measured worse).
- Know which part of the window the estimator reads, and version stored traces.
- Octave is exact by default, with an "Any octave" switch.

### Files

- Never start without a map.
- Read in a worker, progressively, 8 s ahead.
- The opened song jumps the queue.

### Bubbles

- One shape check for maps versus takes.
- Cut at 1 semitone and 0.15 s.
- A hit is half the note within a semitone; the score and the fill use the same rule.
- **Each level has its own band that counts, and the bubble is drawn as exactly that band** (Robert, 21 Nov: "what the singer sees is what's scored"). Half the band either side of the note: Beginner 0.65 of a half step, Intermediate 0.5 (today's), Advanced 0.35. Hold the note and Match the tone (70% of the hold): Beginner 0.5, Intermediate 0.35 (today's), Advanced 0.35, as nothing narrower passes real held notes. From 296 notes held by two real singers (tests/bands.mjs): no note sung a half step off counts at Beginner, and 97% of real notes still count at Advanced. Learn a song's takes keep half a half step.
- **Every scored exercise has levels** (Robert, 21 Nov), one setting in the gear, remembered per exercise; a routine step keeps the level the routine gives it. One that had a single level gets three: Beginner a notch slower, Intermediate its own speed, Advanced a notch faster (a notch is a fifth of the speed), each with its band; a held note keeps its length. One with levels already keeps them, its band on top. Unscored exercises stay as they are. Every level shipped passes a real-voice check at its band (tests/lab-levels.mjs over the piano, tests/lab-parts.mjs for Match the note, Hold the note and Match the tone): sung right 85% or more, and at Beginner sung a half step off 15% or less; a level that can't pass isn't shipped. Each result says the level it was sung at, and "last time" compares within that level only (the results table has no level column, so online the level rides in the label, "Mum · Advanced").
- Round time steps before comparing (a float bug once lost 63 of 488 notes).
- Bubbles start where the voice starts.

### Timing

- Correct each line at its own source.
- Use real elapsed time, never a per-frame constant.
- One ordered entry point with an explicit "ready", never a guessed delay.
- Placement gate ±30 ms.

### Sound

- One playback engine and one sound owner.
- Record stops only its own playback.
- Ignore a repeat press mid-note.
- Measure the sample file that ships.
- **Every sound change is measured from the app's own output** (Robert, 23 Nov: "neither you nor I can hear"). tests/lab-audio.mjs records exactly what the app sends to the speaker; scripts/waveform.py reads when each piano note starts, how long its key is held, how it fades and the gap to the next, and draws it. Before and after pictures go in the report.
- **Every note of a round is the same length**, the top and the last included, on every exercise but the holds (Sustained note, Messa di voce, Tongue-out with a crescendo, Hold the note, Match the tone, Vocal Function Exercises). The rest between rounds stays. (Robert, 23 Nov; his course measured an even 0.41 s.)
- **The lead note is exactly one note of its round at the level picked**: the round's first note, as long as it, the round straight after. Shorter at Advanced. (Robert, 23 Nov)
- **A short note on the piano is a key pressed and let go**, never cut: the key is held until the next note, then the sound dies away as a released key does (40 dB in 0.18 s). The note sung stays short and its bubble stays short. (Robert, 23 Nov)
- The way out is the old app's v9.8 loudness stage, as it was: in at 0.9, a compressor lifts the body of the sound (-12 dB, knee 6, ratio 3), 1.4 raises it all, a limiter holds the peaks (-3 dB, ratio 20). Then a ceiling, run at four times the rate, so no peak reaches -1 dB, between the samples too. Songs come out 3 to 6 dB louder than their own files. (Robert, 23 Oct; this withdraws "below 0.9 the way out changes nothing" of 22 Oct.)
- Every song is brought up to a proper level once, the first time it plays: its loudest moment (voice and music together) lifted to -1 dBFS, the same gain on voice and music so they still add up to the song. Up, never down: a song already at full volume plays as it is and the limiter holds its peaks (measured 22 Oct: the test song's parts together peak at +0.4 dB, and turning it down made it 2.4 dB quieter). The level is kept with the song and never measured again. Sliders at 100 play at that level. (Robert, 22 Oct)
- Hear yourself has its own slider in the sound card, under the switch: 0 to 100, remembered, 70 at first. At 100 it is six times the raw mic (about +15.6 dB), which is quiet with no auto gain: Robert, 23 Oct, asked for three, then for enough to stay about 3 dB over the music once songs were made louder, and six measured so. It is rounded off by the ceiling so it can't clip, and joins the way out after the compressors, so only the ceiling's 2.7 ms delay is added. Whether the switch is on is remembered between visits, as the old app did. (Robert, 22 and 23 Oct)

Android (learned the hard way in the old app; the first phone test of this app failed on every one):

1. Never suspend the context ourselves. Silence comes from stopping the sounds and closing the mic, never from suspending.
2. Race every audio promise (resume, close, getUserMedia, decode) against a timeout. On Android they can hang forever.
3. On Start: await resume, then play one silent 1-sample buffer (Chrome on Android may not open the output until something plays), then confirm the clock (currentTime) moves within 1.5 s. Judge by the clock, never by the context's state.
4. Open the mic first, then create or wake the engine, so it is born on the right audio route (headsets change the route when the mic opens).
5. A clock that says "running" but doesn't move is a stall. Recovery happens only on a tap: close the old context, wait for the close, make a new one, re-attach the mic, and carry on from where it froze.
6. Never take heavy audio action on its own: no automatic mic retries, no automatic rebuilds. A tap, or nothing.
7. Never report success on sound the clock hasn't proved.
8. If sound can't start, say so on screen in plain words, with the steps in order: reload the app; unplug headphones and reload; close Chrome fully; restart the phone. Never sit in Pause silently.
9. If another app holds the mic (the track is muted or ends), say so plainly.
10. Test against silence, not a tone.
11. Ask for the mic once, raw. Never walk a ladder of mic modes automatically; the ladder is what thrashed Robert's phone in September.
12. A rebuild awaits the old sound's close, waits 800 ms, makes the new one, plays one silent sample and proves it by the clock. A sound made before the mic opened is made anew, on that tap, once the mic opens. If the new sound won't start, it is closed in turn and one more is made after 600 ms, on the same tap: never a third, never by itself (the old app's second try; Robert, 22 Oct).
13. Hear yourself takes whenever it is switched on, even during the 3-2-1 or while the mic opens. It is wired again on every rebuilt sound, and when the phone gives the mic back (the old app re-wired the mic on unmute).

### Screens

- One screen registry.
- One source of truth for the vocal range, recording where it came from ("Not measured yet").
- Unique ids.
- A missing target must say so, never fail silently.
- Lists follow their data source.
- Check after every rework that no feature was lost.
- Pages, not pop-up sheets.
- Fix a screen rather than explain it.
- The back button walks the app's own screens.

### Wording

- Plain words, written to the singer.
- One name per feature.
- No claims the app doesn't do.
- Cut sentences that don't change what the singer does next.
- Check the built page.

### Tests

- Test on a real voice, never a tone.
- A hidden canvas doesn't draw, so assert the screen is showing.
- An unmeasured claim is not a pass.
- Reset any state a previous check left behind.
- A swallowed failure followed by a confident message fails the build.
- Prove a new test fails on the broken case before trusting it.

### Build

- Check the built page before adding a global.
- Delete dead code.
- Keep unmeasured work on a branch.

### Cloud

- Coach writes require the coach–student link and the coach role.
- Pairing codes: 6 characters, no O/0 or I/1.
- Private bucket with 1 h signed URLs.
- find_coaches returns public fields only.
- Scorecards show only numbers the app measured.
- Paid features are decided on the server, never by display name or local storage.

### Settled product decisions

- Repertoire's own colours; students opt in to their coach's colours.
- Everyone signs up as a singer; teaching is switched on later.
- Free Sing and the Pitch Tracker are separate. (1 Dec: Robert's brief builds "Free sing (the pitch tracker)" as one door; which of the two stands is Robert's decision, asked in the 1 Dec report.)
- Onboarding questions come after sign-up.
- The reference note is a real piano (16 measured Steinway samples, CC0).
- The Pitch Tracker lives on the Sing tab; its line is thin and exact. Exercises use a flowing gradient line with syllable bubbles. (1 Dec: Robert's brief gives Free sing the same note map and look as Learn a song and Train; flagged in the 1 Dec report.)
- Learn a song is one screen: hear the voice alone, sing along matching pitch, then sing over the music alone.
- Free Sing effects are named Compressor/EQ/Echo/Reverb, with a plain line behind the (i).
- Rejected after measuring: unsmoothed pitch, and the per-syllable cutter.

## 5. Baselines the new engine must meet or beat

- **Test tracks:** voice-only All of Me and Ride, supplied by Robert (professional singers, not Robert).
  - Ride's voice-only track is NOT the same audio as the full song (correlation 0.35), so don't use it to score separation.
- **Live pitch** (bake-off, 5 Oct; voice-only All of Me / Ride):
  - The old method, as measured today: follows the voice 97.0% / 94.0% of the loud time.
  - This app (the old method, median centred): follows the voice 97.1% / 94.2%; right note 84.2% / 89.0%; the line within ±10 ms; live reaction about 125 ms.
  - The old 93.2% / 96.5% were measured another way and are superseded.
  - singing lands inside a note 87.3% / 91.9% of the time
  - placement within ±30 ms
- **Separator:** judge quality on the level-matched score.
  - All of Me: 14.13 dB on the live server (14.12 on the CPU test), with one half-second of music left in at 1:58.75.
  - Speed from cold on the A10: first 30 s ready in 18–27 s, whole song in 40–69 s, about 2–3¢ a song.
