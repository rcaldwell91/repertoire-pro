# Every line on every screen (the line check)

Robert, 11 Dec (standing): "A line stays on a screen only if it changes what the singer does next on that screen. Anything else comes off the screen. If it's still worth knowing, it moves to Help or settings."

First made in Build 14, Part 2, from every line in `web/src/core/copy.ts` (all the app's words), each lesson's and area's line, and the exercise text, with the screens that show each one. Each line was decided against the rule: a first pass by a helper with the rule and the screens' code, then Claude's own read of every cut, move and design call.

**Build 15 (Robert, 13 Dec, the screen design):** "New lines in this build follow it too. Labels carry no extra words." This list now matches the new screens:
- **126 new lines** (Home, the start and the tour, Train's switch and groups, Learn's cards, Sing and Library, playlists, the profile, Your coaches, XP). Each is a label, a button, a status or a problem with its next step, or Robert's own words from the mockups; its reason says which, and ends "(Build 15)". The voice-type guide is in Help only, as Robert asked.
- **34 lines reworded** by Robert's names (Canta, Today's session, Level-up test, the eight exercise names, Your progress); each row says what it was.
- **15 lines came off** (rows marked goes with a Build 15 reason): the Draft tags, the Coach tab's line, Sing's second lines and "Coming soon", "Your takes", "Plan (test)", "Opens at", and the three tabs that left the bar.
- **18 lines are no longer shown anywhere** (rows marked not shown with a Build 15 reason): the old welcome, Home's "Finish setting up" card, "More sessions" and the old levels page. Their words are still in the words file, unused.
- Screens are named as they are now (Train › Month by month is Profile › Your progress, and so on).

**Build 16 (Robert, 14 Dec, round 2 of the screen design):** the eleven screen tests in the rulebook, and the line test with them.
- **263 new lines**, all staying: the coach-side preview (117, its screens as Robert listed them), Practice a part by sections, Prepare for a performance, playlists of every kind, the student's coach screens, prices on every lock, and the small items. Each row ends "(Build 16)".
- **5 lines came off**: "Sessions" and "More sessions" (the ready-made sessions went), Train's two difficulty tags, and the "You" label on your own messages.
- **6 lines reworded**: American spelling (Canceled twice, Colors, color in one exercise's "why"), a playlist's empty line, and "Program progress" so two screens never share the title "Your progress".

**Build 17 (Robert, 15 Dec, the look):** no line added or taken off. One reworded, in Robert's own words: the Stop working together confirm now reads "They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime." (it said the takes stay with the coach).

**Build 20 (Robert, 18 Dec):** 70 new lines, all staying: the screen for changing one of Your exercises (each a label, a button, or a status with its next step; rows end "Build 20"). Two reworded: "Over 15 minutes. Pick a shorter song." and "Over 40 MB. Pick a smaller file." (the split length went from 10 to 15 minutes). No line came off; "Edit the list", "Pause", "Stop working together", "Not now", "Delete my account" and "Do Match the note now" stay, now as small text links. 19 Dec: three more, so one reads right: "One half step down (up) fits your range." and "The whole set: [song]" (they read "1 half steps" and "1 songs").

**Counts** (recounted from the table on 19 Dec; the line before had not kept up): stays 2432 · goes 98 · moves 30 · not shown 39 · design 4 · 2603 in all

The moves, cuts and design calls come first; then every line that stays, by screen.

| Screen | Line | Decision | To | Reason | Key |
|---|---|---|---|---|---|
| Home (streak card) | Missed a day? That counts as rest. | moves | Help | fact: a missed day counts as rest | streak.rest |
| Learn | Scored by pitch, kept with your exercises. | moves | Help | background: how sing-it parts are scored and kept | learn.singLine |
| Learn a song (song list) | Songs stay on the phone that added them. | moves | Help | fact: songs don't move between phones (owner's example) | songs.onPhone |
| Learn a song › Speak it, then sing it | Kept on this phone. | moves | Help | fact: these takes stay on this phone | speak.kept |
| Settings › Sound check | It won't be chosen again by itself. | moves | Help | how the app avoids that mic | soundCheck.crashedNot |
| Sing › Free sing | Your take is kept as you sang it. | moves | Help | background: takes are kept without effects | free.effectsDry |
| Sing › Free sing | Takes keep up to 10 minutes. | moves | Help | limit: takes keep up to 10 minutes | free.long |
| Sing › Practice a part | Lyrics typed by you. | moves | Help | fact: lyrics are only ones you type | part.lyricsYours |
| Profile › Your progress | Your longest, each month. | moves | Help | what the breath number is | month.breathLine |
| Profile › Your progress | Days a week, on average. | moves | Help | what days practiced shows | month.daysLine |
| Profile › Your progress | Your Learn check scores. | moves | Help | where ear/theory scores come from | month.learnLine |
| Profile › Your progress | Month against month. Same exercise, same level. | moves | Help | how months are compared | month.line |
| Profile › Your progress | Share of notes hit. | moves | Help | what pitch accuracy means | month.pitchLine |
| Profile › Your progress | Lowest and highest note, from your range tests. | moves | Help | where range numbers come from | month.rangeLine |
| Profile › Your progress | From Practice a line. | moves | Help | where song accuracy comes from | month.songLine |
| Home › Sessions | Each step waits for your Start. | moves | Help | how sessions run | train.routinesLine |
| Profile › Programs | Canta builds one from your profile. | moves | Help | background: how the AI builds a plan; Build 15: was "The app's AI builds one from your profile." (Robert's names, 13 Dec) | ai.makeLine |
| Profile › Programs | A plan, not a coach. | moves | Help | background: a program is a plan, not a coach | program.notCoach |
| Profile › Programs › Your progress | At the same level, start against now. | moves | Help | how progress is compared | program.likeWithLike |
| Train › category | Moving quickly and cleanly between notes. | moves | Help | what this category works on; heading says the rest | catLines.agility |
| Train › category | Letting air out slowly and steadily. | moves | Help | what this category works on; heading says the rest | catLines.breath |
| Train › category | Hearing a note and landing on it. | moves | Help | what this category works on; heading says the rest | catLines.pitch |
| Train › category | More usable notes, top and bottom. | moves | Help | what this category works on; heading says the rest | catLines.range |
| Train › category | How your voice sounds, and where it changes. | moves | Help | what this category works on; heading says the rest | catLines.tone |
| Train › category | Gentle ways to start making sound. | moves | Help | what this category works on; heading says the rest | catLines.warmup |
| Train › category | Clear words while singing. | moves | Help | what this category works on; heading says the rest | catLines.words |
| Train › exercise | 100 cents is a half step. | moves | Help | explains cents | train.centsAre |
| Train › exercise | Typical, not a target. | moves | Help | background: typical is not a target | train.notTarget |
| Home › today's program card | Easier today, after yesterday. | moves | Help | how the plan eases after a sore day | program.eased |
| Home › today's program card | An easier week, after last week. | moves | Help | how the plan eases after a hard week | program.easedWeek |
| Hello (first screen) | Exercises, songs and lessons, at your level. | goes |  | nothing lost: the app shows its exercises, songs and lessons | hello.line2 |
| Learn | What singers learn, a few minutes each. | goes |  | tagline under the heading | learn.line |
| Learn a song › Speak it, then sing it | Spoken first, then sung. | goes |  | repeats the button 'Hear both, back to back' | speak.hearing |
| Learn › area (care) | Looking after it. | goes |  | nothing lost: repeats the line on the button just tapped | area.care.line (page) |
| Learn › area (ear) | Hearing notes before you sing them. | goes |  | nothing lost: repeats the line on the button just tapped | area.ear.line (page) |
| Learn › area (mind) | Habits, nerves and hearing yourself. | goes |  | nothing lost: repeats the line on the button just tapped | area.mind.line (page) |
| Learn › area (practice) | Making it stick, and singing for people. | goes |  | nothing lost: repeats the line on the button just tapped | area.practice.line (page) |
| Learn › area (theory) | What your coach means. | goes |  | nothing lost: repeats the line on the button just tapped | area.theory.line (page) |
| Learn › area (voice) | How it works, and why. | goes |  | nothing lost: repeats the line on the button just tapped | area.voice.line (page) |
| Learn › lesson (andof) | Splitting each beat in two. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.andof.line |
| Learn › lesson (band) | Key, speed, feel, and counting them in. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.band.line |
| Learn › lesson (bars) | Where beat 1 is, and what "1, 2, 3, 4" tells you. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.bars.line |
| Learn › lesson (blues) | The form you may be asked to sing without a chart. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.blues.line |
| Learn › lesson (choosekey) | Five steps. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.choosekey.line |
| Learn › lesson (click) | Counting the "and" instead of chasing. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.click.line |
| Learn › lesson (coach) | What they hear that an app can't. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.coach.line |
| Learn › lesson (cold) | When to sing, and when to rest. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.cold.line |
| Learn › lesson (cooldown) | A few gentle minutes at the end. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.cooldown.line |
| Learn › lesson (cracks) | What happens at the change, and what helps. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.cracks.line |
| Learn › lesson (degrees) | Numbering the notes so you can talk about them. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.degrees.line |
| Learn › lesson (dminor) | The minor recipe, and what it tells you to do. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.dminor.line |
| Learn › lesson (doctor) | Signs worth having checked. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.doctor.line |
| Learn › lesson (form) | Verse, chorus, bridge, and the rest. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.form.line |
| Learn › lesson (function) | Tonic, subdominant, dominant, and endings. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.function.line |
| Learn › lesson (habit) | Days, not minutes; rest days count. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.habit.line |
| Learn › lesson (habits) | Plain, everyday care. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.habits.line |
| Learn › lesson (harmony) | Thirds above and sixths below. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.harmony.line |
| Learn › lesson (heard) | Quiet exercises still count. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.heard.line |
| Learn › lesson (howmuch) | Short, gentle and often is the safe pattern. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.howmuch.line |
| Learn › lesson (howsound) | Breath, the vocal folds, and the shape above them. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.howsound.line |
| Learn › lesson (intervals) | Counted including both ends, and their sizes. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.intervals.line |
| Learn › lesson (key) | A home note, plus a scale. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.key.line |
| Learn › lesson (keychords) | I, ii, iii, IV, V, vi. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.keychords.line |
| Learn › lesson (learnsong) | In pieces, then joined up. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.learnsong.line |
| Learn › lesson (major) | Whole, whole, half, whole, whole, whole, half. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.major.line |
| Learn › lesson (mic) | Hearing your own voice while you sing. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.mic.line |
| Learn › lesson (modes) | Seven flavours of the same seven notes. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.modes.line |
| Learn › lesson (movekey) | Every note moved by the same distance. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.movekey.line |
| Learn › lesson (myths) | Seven popular claims, and what is known. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.myths.line |
| Learn › lesson (nashville) | A chart that does not care what key you are in. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.nashville.line |
| Learn › lesson (nerves) | Normal, common, and something to practice. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.nerves.line |
| Learn › lesson (notenames) | A to G, sharps and flats, and which C. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.notenames.line |
| Learn › lesson (onset) | Soft, balanced, or hard. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.onset.line |
| Learn › lesson (pentatonic) | The five notes runs come from. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.pentatonic.line |
| Learn › lesson (perform) | Warm up, run it, and plan the start. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.perform.line |
| Learn › lesson (pick) | Where most of it sits. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.pick.line |
| Learn › lesson (plan) | Decide the day, the time and the place. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.plan.line |
| Learn › lesson (range) | Why hitting the note is not the same as living up there. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.range.line |
| Learn › lesson (recorded) | You hear yourself from the inside. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.recorded.line |
| Learn › lesson (registers) | Your voice has gears. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.registers.line |
| Learn › lesson (relative) | Why D minor and F major look the same on paper. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.relative.line |
| Learn › lesson (rest) | Rest days, and a quiet high note as your check. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.rest.line |
| Learn › lesson (sevenths) | A fourth note, and what maj7, m7 and 7 mean. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.sevenths.line |
| Learn › lesson (slow) | Habits take longer than a month, and that is normal. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.slow.line |
| Learn › lesson (steps) | The smallest distance in music, and double it. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.steps.line |
| Learn › lesson (stick) | One target, mistakes fixed, then a song. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.stick.line |
| Learn › lesson (stop) | When to stop, and what it does not mean. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.stop.line |
| Learn › lesson (support) | Letting air out slowly and steadily. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.support.line |
| Learn › lesson (third) | Three things your coach might mean, and how to tell. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.third.line |
| Learn › lesson (tone) | The colour of your voice. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.tone.line |
| Learn › lesson (tosong) | Use it the same day. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.tosong.line |
| Learn › lesson (vibrato) | The gentle wobble, and where it comes from. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.vibrato.line |
| Learn › lesson (vowels) | Reshaping the vowel to fit the note. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.vowels.line |
| Learn › lesson (warmup) | Body first, then gentle sounds, then the rest. | goes |  | nothing lost: sums up the topic the lesson then teaches (kept for the AI) | lesson.warmup.line |
| Library | Takes you keep will show here. | goes |  | adds nothing to the empty line above | library.emptyHow |
| Library | Everything you have kept, by kind. | goes |  | repeats the door label | library.takesLine |
| Profile › Help | The app's AI answers first. | goes |  | every answer is already marked "From the app's AI" | ai.helpWho |
| Sing › Free sing | Sing anything. See if you're on the note. | goes |  | same job as 'Sing to see your note' on this screen | free.goal |
| Train › Programs / Profile › Your set-up | A plan for each day, or your way. | goes |  | tagline; the choices below say it | program.pickLine |
| Train › exercise | Last time from your account. | goes |  | where the old number is stored; not needed | train.wobbleFromAccount |
| Train › exercise | Last time kept on this phone. | goes |  | where the old number is stored; not needed | train.wobbleKept |
| Train › today's program card | Today includes your goal tests. | goes |  | doesn't change what to tap; list is the same | program.tests |
| Train › week wrap-up | Your week in one place, if you like. | goes |  | filler under the heading | week.readyLine |
| Train › week wrap-up | The other {n} were rest days. | goes |  | restates the line above | week.rest |
| Train › week wrap-up | The other one was a rest day. | goes |  | restates the line above | week.restOne |
| Train › Programs | Draft for review | goes |  | Build 15, Part 1: Robert removed the Draft tags from programs | program.draft |
| Train › exercise | Draft, for {who} to review | goes |  | Build 15, Part 1: Robert removed the Draft tags from exercises | train.exDraft |
| Coach tab | Coaches are coming. | goes |  | Build 15: the Coach tab is removed, and this line with it | coachTab.soon |
| Library | Your takes | goes |  | Build 15: labels carry no extra words; Library's switch says Takes | library.takes |
| Profile | Plan (test) | goes |  | Build 15: the profile row says Plan and billing | billing.go |
| Profile › Singer levels / Profile | Singer level: {name} | goes |  | Build 15: the profile's level card says Level N · Name | singer.yours |
| Sing | Loop one part, slower or in your key. | goes |  | Build 15: Sing's four buttons carry no second line; the name says it | part.door |
| Sing | Sing anything. See if you're on it. | goes |  | Build 15: Sing's four buttons carry no second line; the name says it | sing.freeSingLine |
| Sing | Karaoke | goes |  | Build 15: Sing has four buttons; nothing "coming soon" is shown | sing.karaoke |
| Sing | Hear the voice, then sing it. | goes |  | Build 15: Sing's four buttons carry no second line; the name says it | sing.learnSongLine |
| Sing | Coming soon | goes |  | Build 15: Sing has four buttons; nothing "coming soon" is shown | sing.soon |
| Tab bar / back buttons | Coach | goes |  | Build 15: four tabs only; coaches never get a tab | tabs.coach |
| Tab bar / back buttons | Library | goes |  | Build 15: Library left the bar; it opens from Sing and the profile | tabs.library |
| Tab bar / back buttons | Profile | goes |  | Build 15: the profile opens from your picture | tabs.profile |
| Train › exercise / Learn +2 more | Opens at {name}. | goes |  | Build 15: an item's level is a plain "Level N" label | singer.opens |
| Profile › Your progress | Your own weekly ratings, out of 5. | design |  | "out of 5" is needed to read the ratings | month.feelLine |
| Train › exercise | Typical: about 4.5 to 6.5 a second. | design |  | needed to read the vibrato speed | train.typicalSpeed |
| Train › exercise | Typical: about 50 to 120 cents. | design |  | needed to read the vibrato width | train.typicalWidth |
| locked-feature note / plan offer | Want more? See what each plan gives. | design |  | the only line on the plan offer; the button alone may not say why | billing.offerLine |
| Home / Train / Profile (Find my level) | Find my level | not shown |  | no screen shows it (left in the words file) | singer.place |
| Learn a song › Practice a line / Learn a song (song screen) +2 more | Sing this step again | not shown |  | no screen shows it (left in the words file) | line.again |
| Train › Programs / Profile › Your set-up +2 more | Program ended. | not shown |  | no screen shows it (left in the words file) | program.ended |
| Train › exercise | Care | not shown |  | no screen shows it (left in the words file) | train.care |
| Train › exercise | Exercises | not shown |  | no screen shows it (left in the words file) | train.categories |
| Train › exercise | Check your range | not shown |  | no screen shows it (left in the words file) | train.checkRange |
| Train › exercise | Daily warm-up | not shown |  | no screen shows it (left in the words file) | train.daily |
| Train › exercise | Goal | not shown |  | no screen shows it (left in the words file) | train.goal |
| Train › exercise | Hear the notes | not shown |  | no screen shows it (left in the words file) | train.hear |
| Train › exercise | How | not shown |  | no screen shows it (left in the words file) | train.how |
| Train › exercise | Longest "ee": {s} s | not shown |  | no screen shows it (left in the words file) | train.longestEe |
| Train › exercise | Measured {date} | not shown |  | no screen shows it (left in the words file) | train.measuredOn |
| Train › exercise | {n} min | not shown |  | no screen shows it (left in the words file) | train.mins |
| Train › exercise | Not heard | not shown |  | no screen shows it (left in the words file) | train.noneHeard |
| Train › exercise | Pick an exercise. | not shown |  | no screen shows it (left in the words file) | train.pickOne |
| Train › exercise | Your range | not shown |  | no screen shows it (left in the words file) | train.range |
| Train › exercise | {n} exercises | not shown |  | no screen shows it (left in the words file) | train.steps |
| Train › exercise | Quiet | not shown |  | no screen shows it (left in the words file) | train.tagQuiet |
| Train › exercise | Watch for | not shown |  | no screen shows it (left in the words file) | train.watchFor |
| Train › exercise | Why | not shown |  | no screen shows it (left in the words file) | train.why |
| singing screens (aria) | Singing controls | not shown |  | no screen shows it (left in the words file) | song.controls |
| Home | Coach me | not shown |  | Build 15: Home's button says Start | coachMe.go |
| Home | Answer them | not shown |  | Build 15: the questions follow the range in one flow | setup.askGo |
| Home | Not now | not shown |  | Build 15: the questions follow the range in one flow | setup.askLater |
| Home | Your goals and practice times. Skip any. | not shown |  | Build 15: the questions follow the range in one flow | setup.askLine |
| Home | A few questions | not shown |  | Build 15: the questions follow the range in one flow; a start left partway is under Pick up where you left off | setup.askTitle |
| Home | Finish setting up | not shown |  | Build 15: a start left partway is under Pick up where you left off | setup.finish |
| Home | Carry on your {name} check | not shown |  | Build 15: Home's Pick up where you left off says Level-up test | singer.carryOn |
| Learn | {n} lessons | not shown |  | Build 15: a topic card says "x of y done" | learn.lessons |
| Profile › Singer levels | All levels | not shown |  | Build 15: How XP works lists every level | singer.allLevels |
| Profile › Singer levels | Singer levels | not shown |  | Build 15: the levels page is How XP works | singer.title |
| Train / Train › More sessions | More sessions | not shown |  | Build 15: "More sessions" is removed; Sessions are under Change today's session | train.routines |
| Train › week wrap-up | Your week {n} wrap-up | not shown |  | Build 15: Home's card says "Your week is ready" | week.ready |
| Welcome | A short check to find your level. | not shown |  | Build 15: the start offers the test by its level's name | singer.placeLine |
| Welcome | You're set. Try your first exercise. | not shown |  | Build 15: the start ends on the tour, then Home | welcome.doneLine |
| Welcome | Find my range | not shown |  | Build 15: Home's first card has Start | welcome.findRange |
| Welcome | Go to Train | not shown |  | Build 15: the start ends on the tour, then Home | welcome.firstExercise |
| Welcome | First, find your range. About a minute. | not shown |  | Build 15: Home's first card says "2 minutes. Then you start singing." | welcome.rangeLine |
| Welcome | Welcome | not shown |  | Build 15: the welcome's steps are the start, after Find your range on Home | welcome.title |
| Ask Canta | Canceled. Nothing changed. | stays |  | result of the tap; reworded in Build 16 (was "Cancelled. Nothing changed.") | ai.cancelled |
| Ask Canta | Today's check-in is already saved. | stays |  | tells what to do or what happened | ai.checkinSaved |
| Ask Canta | Close | stays |  | button, label or value | ai.close |
| Ask Canta | Done. | stays |  | result of the tap | ai.done |
| Ask Canta | Send | stays |  | button, label or value | ai.go |
| Ask Canta | That exercise doesn't have that level. | stays |  | tells what to do or what happened | ai.noLevel |
| Ask Canta | No thanks | stays |  | button, label or value | ai.noThanks |
| Ask Canta | Couldn't find that in the app. | stays |  | error / why it failed, with fix | ai.notFound |
| Ask Canta | Ask Canta | stays |  | button, label or value; Build 15: was "Ask the app" (Robert's names, 13 Dec) | ai.open |
| Ask Canta | Open it | stays |  | button, label or value | ai.openIt |
| Ask Canta | Type, or use your keyboard's mic. | stays |  | how to type or speak | ai.say |
| Ask Canta | Tap Start when you're ready. | stays |  | tells what to do or what happened | ai.tapStart |
| Ask Canta | Ask Canta | stays |  | button, label or value; Build 15: was "Ask the app" (Robert's names, 13 Dec) | ai.title |
| Ask Canta | Turn off Any octave for {ex}. | stays |  | shows data the singer reads | ai.will.any_off |
| Ask Canta | Turn on Any octave for {ex}. | stays |  | shows data the singer reads | ai.will.any_on |
| Ask Canta | Add to today's check-in note: {text} | stays |  | shows data the singer reads | ai.will.checkin_note |
| Ask Canta | key {v} half steps | stays |  | shows data the singer reads | ai.will.key |
| Ask Canta | loop {from} to {to} | stays |  | shows data the singer reads | ai.will.loop |
| Ask Canta | Set {ex} to {level}. | stays |  | shows data the singer reads | ai.will.set_level |
| Ask Canta | Open {song} in Practice a part: {what}. | stays |  | shows data the singer reads | ai.will.set_part |
| Ask Canta | Change the look to {theme}. | stays |  | shows data the singer reads | ai.will.set_theme |
| Ask Canta | speed {v}% | stays |  | shows data the singer reads | ai.will.speed |
| browser tab title | Repertoire | stays |  | app name (tab title) | app.name |
| Hello (first screen) | Short daily singing practice. | stays |  | the one line on the welcome saying what the app is | hello.line1 |
| Hello (first screen) | Make an account | stays |  | button, label or value | hello.make |
| Hello (first screen) | Repertoire | stays |  | button, label or value | hello.title |
| Hello (first screen) | Try it first | stays |  | button, label or value | hello.try |
| Help / Ask Canta / plan from Canta | That didn't go through. Try again. | stays |  | error / why it failed, with fix | ai.errors.bad_request |
| Help / Ask Canta / plan from Canta | Too many at once. Wait a minute. | stays |  | tells what to do or what happened | ai.errors.burst |
| Help / Ask Canta / plan from Canta | That's today's limit for Canta. Back tomorrow. | stays |  | error / why it failed, with fix; Build 15: was "That's today's AI limit. Back tomorrow." (Robert's names, 13 Dec) | ai.errors.daily |
| Help / Ask Canta / plan from Canta | Canta didn't answer. Try again. | stays |  | error / why it failed, with fix; Build 15: was "The AI didn't answer. Try again." (Robert's names, 13 Dec) | ai.errors.failed |
| Help / Ask Canta / plan from Canta | Confirm your email to use this. | stays |  | tells what to do or what happened | ai.errors.not_confirmed |
| Help / Ask Canta / plan from Canta | Canta isn't set up yet. | stays |  | error / why it failed, with fix; Build 15: was "The AI isn't set up yet." (Robert's names, 13 Dec) | ai.errors.not_ready |
| Help / Ask Canta / plan from Canta | Canta is off for now. | stays |  | tells what to do or what happened; Build 15: was "The AI is off for now." (Robert's names, 13 Dec) | ai.errors.off |
| Help / Ask Canta / plan from Canta | Can't reach the server. Try again soon. | stays |  | error / why it failed, with fix | ai.errors.offline |
| Help / Ask Canta / plan from Canta | That's today's plans. Back tomorrow. | stays |  | tells what to do or what happened | ai.errors.plans |
| Help / Ask Canta / plan from Canta | Sign in to use this. | stays |  | error / why it failed, with fix | ai.errors.signed_out |
| Home | Today's session | stays |  | heading: names the list under it (Build 15) | home.session |
| Home | Built by Canta | stays |  | Robert, 13 Dec: says who built today's session (Canta or a program), which is what Change today's session changes (Build 15) | home.byCanta |
| Home | Start | stays |  | button: says what the tap does (Build 15) | home.start |
| Home | Change today's session | stays |  | button: says what the tap does (Build 15) | home.change |
| Home | Pick up where you left off | stays |  | heading: names the list under it (Build 15) | home.pickUp |
| Home | Level-up test | stays |  | label: names what it opens (Build 15) | home.pickTest |
| Home | Set-up | stays |  | label: names what it opens (Build 15) | home.pickSetup |
| Home | Your week is ready | stays |  | Robert's words, 13 Dec: says the wrap-up can be opened (Build 15) | home.weekReady |
| Home (coach card) | From your coach | stays |  | Robert's words, 13 Dec: says the card is from a real coach (Build 15) | home.fromCoach |
| Home (new person) | Find your range | stays |  | Robert's words, 13 Dec: the one thing to do first (Build 15) | home.rangeTitle |
| Home (new person) | 2 minutes. Then you start singing. | stays |  | Robert's words, 13 Dec: how long it takes, so they start (Build 15) | home.rangeLine |
| Home (new person) | Start | stays |  | button: says what the tap does (Build 15) | home.rangeGo |
| Home (streak card) | {n} days of practice | stays |  | streak count | streak.many |
| Home (streak card) | 1 day of practice | stays |  | streak count | streak.one |
| Home (weekly challenge) | Done this week. | stays |  | tells what to do or what happened | challenge.done |
| Home (weekly challenge) | {k} of {n} days. | stays |  | shows data the singer reads | challenge.got |
| Home (weekly challenge) | This week: {name}, {d}, on {n} days. | stays |  | shows data the singer reads | challenge.line |
| Home › Change today's session | Let Canta pick | stays |  | button: says what the tap does (Build 15) | home.cantaPick |
| Home › Change today's session | Use {name} today | stays |  | button: says what the tap does (Build 15) | home.useProgram |
| Home › Change today's session | Programs | stays |  | label: names what it opens (Build 15) | home.programs |
| Home › Change today's session | Sessions | goes |  | the ready-made sessions came off (Robert, 14 Dec) (Build 16) | home.sessions |
| Home › today's program card | The free plan has the first {n} days. | stays |  | shows data the singer reads | billing.limitProgram |
| Home › today's program card | Bad | stays |  | button, label or value | checkin.bad |
| Home › today's program card | Today felt | stays |  | button, label or value | checkin.felt |
| Home › today's program card | Fine | stays |  | button, label or value | checkin.fine |
| Home › today's program card | Good | stays |  | button, label or value | checkin.good |
| Home › today's program card | A note, if you like | stays |  | button, label or value | checkin.note |
| Home › today's program card | Okay | stays |  | button, label or value | checkin.okay |
| Home › today's program card | Tap one of each to save. | stays |  | tells what to do or what happened | checkin.pickBoth |
| Home › today's program card | Save | stays |  | button, label or value | checkin.save |
| Home › today's program card | Saved to your account. | stays |  | result of the tap | checkin.savedOnline |
| Home › today's program card | Kept on this phone. | stays |  | result of the tap | checkin.savedPhone |
| Home › today's program card | Not today | stays |  | button, label or value | checkin.skip |
| Home › today's program card | Sore | stays |  | button, label or value | checkin.sore |
| Home › today's program card | Rest it today. Tomorrow will be easier. | stays |  | instruction: rest | checkin.sore2 |
| Home › today's program card | Your throat | stays |  | button, label or value | checkin.throat |
| Home › today's program card | A bit tired | stays |  | button, label or value | checkin.tired |
| Home › today's program card | How was today? | stays |  | question or prompt to act on | checkin.title |
| Home › today's program card | Done for today. | stays |  | result of the tap | program.dayDone |
| Home › today's program card | ✓ Done | stays |  | button, label or value | program.done |
| Home › today's program card | Later, if you like: a quiet set. | stays |  | offer with button | program.extras |
| Home › today's program card | Quiet session | stays |  | button, label or value | program.extrasGo |
| Home › today's program card | Focus: {focus} | stays |  | names today's plan | program.focus |
| Home › today's program card | I've done this | stays |  | button, label or value | program.handDone |
| Home › today's program card | Lesson: {name} | stays |  | shows data the singer reads | program.lesson |
| Home › today's program card | Open the lesson | stays |  | button, label or value | program.lessonGo |
| Home › today's program card | Keep at it | stays |  | button, label or value | program.moveKeep |
| Home › today's program card | {name}: move up to {level}, or keep going? | stays |  | question or prompt to act on | program.moveUp |
| Home › today's program card | Move up | stays |  | button, label or value | program.moveYes |
| Home › today's program card | {name} moved up to {level}. | stays |  | shows data the singer reads | program.moved |
| Home › today's program card | Next: {name}? | stays |  | question or prompt to act on | program.next |
| Home › today's program card | Start {name} | stays |  | shows data the singer reads | program.nextGo |
| Home › today's program card | Program finished. | stays |  | result of the tap | program.over |
| Home › today's program card | Start | stays |  | button, label or value | program.run |
| Home › today's program card | Start the cool-down | stays |  | button, label or value | program.runCool |
| Home › today's program card | Open it | stays |  | button, label or value | program.songGo |
| Home › today's program card | Your hardest line: Practice a line | stays |  | tells what to do or what happened | program.songLine |
| Home › today's program card | A longer section: Practice a part | stays |  | tells what to do or what happened | program.songPart |
| Home › today's program card | To do | stays |  | button, label or value | program.toDo |
| Home › Today's session | Free plan: one Today's session a week. | stays |  | tells what to do or what happened; Build 15: was "Free plan: one Coach me a week." (Robert's names, 13 Dec) | billing.limitCoach |
| Home › Today's session | Start another | stays |  | button, label or value | coachMe.another |
| Home › Today's session | A question? | stays |  | question or prompt to act on | coachMe.ask |
| Home › Today's session | Ask | stays |  | button, label or value | coachMe.askGo |
| Home › Today's session | Your best today: | stays |  | question or prompt to act on | coachMe.best |
| Home › Today's session | Done for today. | stays |  | result of the tap | coachMe.done |
| Home › Today's session | How does your voice feel? | stays |  | question or prompt to act on | coachMe.feel |
| Home › Today's session | Good | stays |  | button, label or value | coachMe.feels.good |
| Home › Today's session | Okay | stays |  | button, label or value | coachMe.feels.okay |
| Home › Today's session | Sore | stays |  | button, label or value | coachMe.feels.sore |
| Home › Today's session | Tired | stays |  | button, label or value | coachMe.feels.tired |
| Home › Today's session | Gentle today. Stop if it hurts. | stays |  | instruction | coachMe.gentle |
| Home › Today's session | {n} minutes | stays |  | shows data the singer reads | coachMe.mins |
| Home › Today's session | Next | stays |  | button, label or value | coachMe.next |
| Home › Today's session | No answer right now. Try again later. | stays |  | error / why it failed, with fix | coachMe.noAnswer |
| Home › Today's session | Step {n} of {all} | stays |  | shows data the singer reads | coachMe.of |
| Home › Today's session | One line of your song. | stays |  | tells what to do or what happened | coachMe.part |
| Home › Today's session | Practice a part | stays |  | button, label or value | coachMe.partGo |
| Home › Today's session | Skip this one | stays |  | button, label or value | coachMe.skip |
| Home › Today's session | Stop | stays |  | button, label or value | coachMe.stop |
| Home › Today's session | How much time today? | stays |  | question or prompt to act on | coachMe.time |
| Home › Today's session | Today's session | stays |  | button, label or value; Build 15: was "Coach me" (Robert's names, 13 Dec) | coachMe.title |
| Home › Today's session | {name}: {pct}% | stays |  | shows data the singer reads | coachMe.win |
| Home › Today's session / Profile › How XP works and Level-up tests | Not scored. Sing it again. | stays |  | error / why it failed, with fix | singer.notScored |
| Home › Today's session / Profile › How XP works and Level-up tests | Open the lesson | stays |  | button, label or value | singer.open |
| Home › Today's session / Profile › How XP works and Level-up tests | {name}, {d} | stays |  | shows data the singer reads | singer.step |
| Home › Today's session / Profile › How XP works and Level-up tests +1 more | Sing it | stays |  | button, label or value | singer.sing |
| Home › weekly wrap-up | Your best before: {v} | stays |  | shows data the singer reads | week.before |
| Home › weekly wrap-up | A new best: {v} | stays |  | shows data the singer reads | week.best |
| Home › weekly wrap-up | Up from last week: {v} on average | stays |  | shows data the singer reads | week.better |
| Home › weekly wrap-up | How comfortable did your voice feel? | stays |  | question or prompt to act on | week.comfort |
| Home › weekly wrap-up | How confident do you feel? | stays |  | question or prompt to act on | week.confidence |
| Home › weekly wrap-up | {from} to {to} | stays |  | shows data the singer reads | week.dates |
| Home › weekly wrap-up | You practiced on {n} of {of} days. | stays |  | shows data the singer reads | week.days |
| Home › weekly wrap-up | Exercises done: {n}. Lessons done: {m}. | stays |  | shows data the singer reads | week.done |
| Home › weekly wrap-up | Keep the plan | stays |  | button, label or value | week.easeNo |
| Home › weekly wrap-up | A hard week. Make next week easier? | stays |  | question or prompt to act on | week.easeQ |
| Home › weekly wrap-up | Easier next week | stays |  | button, label or value | week.easeYes |
| Home › weekly wrap-up | Next week will be easier. | stays |  | result of the tap | week.eased |
| Home › weekly wrap-up | {name}, {level} | stays |  | shows data the singer reads | week.exLevel |
| Home › weekly wrap-up | Your week | stays |  | button, label or value | week.heading |
| Home › weekly wrap-up | The plan stays as it is. | stays |  | result of the tap | week.kept |
| Home › weekly wrap-up | Last week: {v} on average | stays |  | shows data the singer reads | week.lastWeek |
| Home › weekly wrap-up | Not now | stays |  | button, label or value | week.later |
| Home › weekly wrap-up | No new bests this week. | stays |  | tells what to do or what happened | week.noWins |
| Home › weekly wrap-up | Beat an earlier score, same level. | stays |  | says how to get a win | week.noWinsHow |
| Home › weekly wrap-up | Nothing yet. Check back after your first week. | stays |  | empty state: when it fills | week.none |
| Home › weekly wrap-up | Not sent yet. Sent once you're online. | stays |  | tells what to do or what happened | week.notSent |
| Home › weekly wrap-up | A note, if you like | stays |  | button, label or value | week.note |
| Home › weekly wrap-up | Open it | stays |  | button, label or value | week.open |
| Home › weekly wrap-up | {v}% | stays |  | shows data the singer reads | week.pct |
| Home › weekly wrap-up | Tap one of each to save. | stays |  | tells what to do or what happened | week.pickBoth |
| Home › weekly wrap-up | Whole plan done: {n} of {of} days. | stays |  | shows data the singer reads | week.plan |
| Home › weekly wrap-up | About a month on. Retest your range? | stays |  | question or prompt to act on | week.range |
| Home › weekly wrap-up | Retest my range | stays |  | button, label or value | week.rangeGo |
| Home › weekly wrap-up | How did this week feel? | stays |  | question or prompt to act on | week.rate |
| Home › weekly wrap-up | Save | stays |  | button, label or value | week.save |
| Home › weekly wrap-up | Saved to your account. | stays |  | result of the tap | week.savedOnline |
| Home › weekly wrap-up | Kept on this phone. | stays |  | result of the tap | week.savedPhone |
| Home › weekly wrap-up | 1 is not at all, 5 is very. | stays |  | how to answer the rating | week.scale |
| Home › weekly wrap-up | {v} s | stays |  | shows data the singer reads | week.secs |
| Home › weekly wrap-up | How you showed up | stays |  | button, label or value | week.showed |
| Home › weekly wrap-up | Week {n} | stays |  | shows data the singer reads | week.title |
| Home › weekly wrap-up | Account not reached: this phone only. | stays |  | says what could not load | week.unreached |
| Home › weekly wrap-up | Your wins | stays |  | button, label or value | week.wins |
| Learn | Play it again | stays |  | button, label or value | learn.again |
| Learn | Quick check | stays |  | button, label or value | learn.check |
| Learn | ✓ Done | stays |  | button, label or value | learn.done |
| Learn | Play it | stays |  | button, label or value | learn.listen |
| Learn | Play it, then tap your answer. | stays |  | tells what to do or what happened | learn.listenFirst |
| Learn | That lesson is not here. | stays |  | says the lesson is missing | learn.missing |
| Learn | Next | stays |  | button, label or value | learn.next |
| Learn | Nothing to score here: just read. | stays |  | tells what to do: just read | learn.noCheck |
| Learn | Question {n} of {all} | stays |  | shows data the singer reads | learn.of |
| Learn | Try the check again | stays |  | button, label or value | learn.retry |
| Learn | Right. | stays |  | tells what to do or what happened | learn.right |
| Learn | Saved to your account. | stays |  | result of the tap | learn.savedOnline |
| Learn | Kept on this phone. | stays |  | result of the tap | learn.savedPhone |
| Learn | You got {n} of {all}. | stays |  | result of the tap | learn.score |
| Learn | Sing it | stays |  | button, label or value | learn.sing |
| Learn | Sing it: Sing the interval | stays |  | button, label or value | learn.singInterval |
| Learn | Sing it: Match the note | stays |  | button, label or value | learn.singMatch |
| Learn | Free sing | stays |  | button, label or value | learn.toFree |
| Learn | Learn a song | stays |  | button, label or value | learn.toLine |
| Learn | Practice a part | stays |  | button, label or value | learn.toPart |
| Learn | More sessions | goes |  | the ready-made sessions came off (Robert, 14 Dec) (Build 16) | learn.toRoutines |
| Learn | Try it | stays |  | button, label or value | learn.tryIt |
| Learn | Not quite. | stays |  | tells what to do or what happened | learn.wrong |
| Learn | {n} of {of} done | stays |  | Robert, 13 Dec: "x of y done" on each topic card (Build 15) | learn.doneOf |
| Learn (areas) | Looking after it. | stays |  | describes the choice (on Learn list) | learn.areas.care.line |
| Learn (areas) | Voice care | stays |  | button, label or value | learn.areas.care.name |
| Learn (areas) | Hearing notes before you sing them. | stays |  | describes the choice (on Learn list) | learn.areas.ear.line |
| Learn (areas) | Ear | stays |  | button, label or value | learn.areas.ear.name |
| Learn (areas) | Habits, nerves and hearing yourself. | stays |  | describes the choice (on Learn list) | learn.areas.mind.line |
| Learn (areas) | The mind | stays |  | button, label or value | learn.areas.mind.name |
| Learn (areas) | Making it stick, and singing for people. | stays |  | describes the choice (on Learn list) | learn.areas.practice.line |
| Learn (areas) | Practicing and performing | stays |  | button, label or value | learn.areas.practice.name |
| Learn (areas) | What your coach means. | stays |  | describes the choice (on Learn list) | learn.areas.theory.line |
| Learn (areas) | Music theory | stays |  | button, label or value | learn.areas.theory.name |
| Learn (areas) | How it works, and why. | stays |  | describes the choice (on Learn list) | learn.areas.voice.line |
| Learn (areas) | Your voice | stays |  | button, label or value | learn.areas.voice.name |
| Learn a song (song list) | Move off the list | stays |  | button, label or value | billing.moveOff |
| Learn a song (song list) | Off the list | stays |  | button, label or value | billing.offList |
| Learn a song (song list) | Put back | stays |  | button, label or value | billing.putBack |
| Learn a song (song list) | Room for {n} songs. Move one off first. | stays |  | error / why it failed, with fix | billing.songListFull |
| Learn a song (song list) | Add a song | stays |  | button, label or value | songs.add |
| Learn a song (song list) | Sing | stays |  | button, label or value | songs.back |
| Learn a song (song list) | Move down | stays |  | button, label or value | songs.down |
| Learn a song (song list) | Edit the list | stays |  | button, label or value | songs.edit |
| Learn a song (song list) | Done | stays |  | button, label or value | songs.editDone |
| Learn a song (song list) | Name | stays |  | button, label or value | songs.name |
| Learn a song (song list) | This phone won't keep songs here. | stays |  | error / why it failed, with fix | songs.noStorage |
| Learn a song (song list) | No songs yet. | stays |  | tells what to do or what happened | songs.none |
| Learn a song (song list) | Remove from this phone | stays |  | button, label or value | songs.remove |
| Learn a song (song list) | Song removed. | stays |  | result of the tap | songs.removed |
| Learn a song (song list) | Sign in | stays |  | button, label or value | songs.signIn |
| Learn a song (song list) | Sign in to add and split songs. | stays |  | error / why it failed, with fix | songs.signInFirst |
| Learn a song (song list) | Learn a song | stays |  | button, label or value | songs.title |
| Learn a song (song list) | Undo | stays |  | button, label or value | songs.undo |
| Learn a song (song list) | Move up | stays |  | button, label or value | songs.up |
| Learn a song (song screen) | Practice a line | stays |  | button, label or value | line.open |
| Learn a song (song screen) | Any octave | stays |  | button, label or value | song.anyOctave |
| Learn a song (song screen) | Learn a song | stays |  | button, label or value | song.back |
| Learn a song (song screen) | Back 10 seconds | stays |  | button, label or value | song.back10 |
| Learn a song (song screen) | The server is busy. Try again soon. | stays |  | error / why it failed, with fix | song.busy |
| Learn a song (song screen) | The split was lost. Split it again. | stays |  | error / why it failed, with fix | song.expired |
| Learn a song (song screen) | Splitting didn't work. Try again. | stays |  | error / why it failed, with fix | song.failed |
| Learn a song (song screen) | Finish splitting the song | stays |  | button, label or value | song.finish |
| Learn a song (song screen) | The first 30 seconds are ready to play. | stays |  | progress: can start now | song.first30 |
| Learn a song (song screen) | Wired headphones work best. | stays |  | changes what the singer does (plug in wired headphones) | song.headphones |
| Learn a song (song screen) | The mic didn't start. Reload the app. | stays |  | error / why it failed, with fix | song.micFailed |
| Learn a song (song screen) | Another app has the mic. Close it. | stays |  | tells what to do or what happened | song.micHeld |
| Learn a song (song screen) | This file isn't a song we can play. | stays |  | error / why it failed, with fix | song.notAudio |
| Learn a song (song screen) | Can't reach the server. Try again soon. | stays |  | error / why it failed, with fix | song.offline |
| Learn a song (song screen) | Pause | stays |  | button, label or value | song.pause |
| Learn a song (song screen) | Where you are in the song | stays |  | accessible label | song.position |
| Learn a song (song screen) | Repeat this part | stays |  | button, label or value | song.repeat |
| Learn a song (song screen) | Repeating {from}–{to} | stays |  | shows data the singer reads | song.repeating |
| Learn a song (song screen) | Saving the voice and music… | stays |  | progress of something running | song.saving |
| Learn a song (song screen) | Sending the song… {n}% | stays |  | progress of something running | song.sending |
| Learn a song (song screen) | Sign in to split this song. | stays |  | error / why it failed, with fix | song.signIn |
| Learn a song (song screen) | Sign in | stays |  | button, label or value | song.signInButton |
| Learn a song (song screen) | Split this song | stays |  | button, label or value | song.splitNow |
| Learn a song (song screen) | Splitting: ready to {at} of {of} | stays |  | shows data the singer reads | song.splitting |
| Learn a song (song screen) | Start | stays |  | button, label or value | song.start |
| Learn a song (song screen) | Starting… | stays |  | progress of something running | song.starting |
| Learn a song (song screen) | Stop | stays |  | button, label or value | song.stop |
| Learn a song (song screen) | Split stopped. | stays |  | result of the tap | song.stopped |
| Learn a song (song screen) | {at} / {of} | stays |  | shows data the singer reads | song.time |
| Learn a song (song screen) | Today's song splits are used. More tomorrow. | stays |  | tells what to do or what happened | song.today |
| Learn a song (song screen) | Over 40 MB. Pick a smaller file. | stays |  | error / why it failed, with fix | song.tooBig |
| Learn a song (song screen) | Over 15 minutes. Pick a shorter song. | stays |  | error / why it failed, with fix | song.tooLong |
| Learn a song (song screen) | Try again | stays |  | button, label or value | song.tryAgain |
| Learn a song (song screen) | Use headphones. | stays |  | tells what to do | song.useHeadphones |
| Learn a song (song screen) | Waiting for a free server… | stays |  | progress of something running | song.waiting |
| Learn a song (song screen) | How loud the microphone hears you | stays |  | accessible label | song.yourLevel |
| Learn a song (song screen) | First 30 seconds ready | stays |  | song status | songs.first30 |
| Learn a song (song screen) | Ready | stays |  | button, label or value | songs.ready |
| Learn a song (song screen) | Splitting… | stays |  | progress of something running | songs.splitting |
| Learn a song (song screen) | Speak it, then sing it | stays |  | button, label or value | speak.open |
| Learn a song (song screen) | Try again | stays |  | button, label or value | take.again |
| Learn a song (song screen) | Take removed. | stays |  | result of the tap | take.removed |
| Learn a song (song screen) | Save | stays |  | button, label or value | take.save |
| Learn a song (song screen) | Send to a coach | stays |  | button, label or value | take.send |
| Learn a song (song screen) | {length} · {pct}% right notes | stays |  | shows data the singer reads | take.summary |
| Learn a song (song screen) | {length} · too little sung to score | stays |  | shows data the singer reads | take.unscored |
| Learn a song (song screen) | Your take | stays |  | button, label or value | take.volume |
| Learn a song (song screen) | These two are from different parts. | stays |  | warns the comparison is off | takes.apart |
| Learn a song (song screen) | Dashed line: your Before. | stays |  | key to read the graph | takes.beforeKey |
| Learn a song (song screen) | Next to your Before | stays |  | button, label or value | takes.compareTitle |
| Learn a song (song screen) | Done | stays |  | button, label or value | takes.done |
| Learn a song (song screen) | Before | stays |  | button, label or value | takes.hearBefore |
| Learn a song (song screen) | This take | stays |  | button, label or value | takes.hearThis |
| Learn a song (song screen) | You hear: | stays |  | question or prompt to act on | takes.hearing |
| Learn a song (song screen) | Play | stays |  | button, label or value | takes.play |
| Learn a song (song screen) | Stop | stays |  | button, label or value | takes.stop |
| Learn a song (song screen) / Sound settings sheet | Count-in sound | stays |  | button, label or value | train.countSound |
| Learn a song (song screen) / sound-trouble box | Sound check | stays |  | button, label or value | song.soundCheck |
| Learn a song › Add a song | Learn a song | stays |  | button, label or value | addSong.back |
| Learn a song › Add a song | This phone wouldn't keep the song. | stays |  | error / why it failed, with fix | addSong.failed |
| Learn a song › Add a song | Song title | stays |  | button, label or value | addSong.name |
| Learn a song › Add a song | I own this copy | stays |  | button, label or value | addSong.own |
| Learn a song › Add a song | Save and split | stays |  | button, label or value | addSong.save |
| Learn a song › Add a song | Add a song | stays |  | button, label or value | addSong.title |
| Learn a song › Add a song / Learn a song › Practice a line +3 more | Pick a song first. | stays |  | error / why it failed, with fix | addSong.noFile |
| Learn a song › Practice a line | Back a step | stays |  | button, label or value | line.backStep |
| Learn a song › Practice a line | All three steps done. | stays |  | tells what to do or what happened | line.done |
| Learn a song › Practice a line | Next step | stays |  | button, label or value | line.nextStep |
| Learn a song › Practice a line | Find the notes | stays |  | button, label or value | line.notes |
| Learn a song › Practice a line | Sing it on a light "da". No words. | stays |  | tells what to do or what happened | line.notesHow |
| Learn a song › Practice a line | Pass {n} of 2 | stays |  | shows data the singer reads | line.pass |
| Learn a song › Practice a line | Pass {n}: not sung | stays |  | shows data the singer reads | line.passMissed |
| Learn a song › Practice a line | Pass {n}: {pct}% right notes | stays |  | shows data the singer reads | line.passScore |
| Learn a song › Practice a line | Pass {n}: too little sung to score | stays |  | shows data the singer reads | line.passUnscored |
| Learn a song › Practice a line | From the first step | stays |  | button, label or value | line.restart |
| Learn a song › Practice a line | Sing it twice | stays |  | button, label or value | line.sing |
| Learn a song › Practice a line | On an exercise sound | stays |  | button, label or value | line.sound |
| Learn a song › Practice a line | Pick a sound | stays |  | button, label or value | line.soundPick |
| Learn a song › Practice a line | Step {n} of 3 | stays |  | shows data the singer reads | line.step |
| Learn a song › Practice a line | Stop | stays |  | button, label or value | line.stop |
| Learn a song › Practice a line | With the words | stays |  | button, label or value | line.words |
| Learn a song › Practice a line | Keep the ease you had on {sound}. | stays |  | shows data the singer reads | line.wordsEase |
| Learn a song › Practice a line | Now sing the words. | stays |  | tells what to do or what happened | line.wordsHow |
| Learn a song › Practice a line / Learn a song (song screen) | Practice a line | stays |  | button, label or value | line.title |
| Learn a song › Practice a line / Learn a song (song screen) / Edit parts (Build 16) +1 more | Reading the singer's line… {at} of {of} | stays |  | progress of something running | song.reading |
| Learn a song › Practice a line / Learn a song (song screen) +1 more | Sound | stays |  | button, label or value | song.sound |
| Learn a song › Practice a line / Learn a song › Speak it, then sing it | Back to the song | stays |  | button, label or value | line.back |
| Learn a song › Practice a line / Learn a song › Speak it, then sing it | No singing found in this song. | stays |  | tells what to do or what happened | line.noSinging |
| Learn a song › Practice a line / Learn a song › Speak it, then sing it +1 more | Not split yet | stays |  | button, label or value | songs.needsSplit |
| Learn a song › Practice a line / Practice a line (line picker) | Add the next line | stays |  | button, label or value | line.longer |
| Learn a song › Practice a line / Practice a line (line picker) | Next line | stays |  | button, label or value | line.next |
| Learn a song › Practice a line / Sing › Practice a part +2 more | Music | stays |  | button, label or value | song.music |
| Learn a song › Practice a line / Sing › Practice a part +2 more | Voice | stays |  | button, label or value | song.voice |
| Learn a song › Speak it, then sing it | Hear both, back to back | stays |  | button, label or value | speak.hear |
| Learn a song › Speak it, then sing it | Not scored. Just listen for the difference. | stays |  | tells what to do | speak.listen |
| Learn a song › Speak it, then sing it | No microphone, so nothing was recorded. | stays |  | error / why it failed, with fix | speak.noMic |
| Learn a song › Speak it, then sing it | Sing it | stays |  | button, label or value | speak.sing |
| Learn a song › Speak it, then sing it | Sing it again | stays |  | button, label or value | speak.singAgain |
| Learn a song › Speak it, then sing it | Now sing them the way you spoke them. | stays |  | tells what to do or what happened | speak.singHow |
| Learn a song › Speak it, then sing it | Speak it | stays |  | button, label or value | speak.speak |
| Learn a song › Speak it, then sing it | Speak it again | stays |  | button, label or value | speak.speakAgain |
| Learn a song › Speak it, then sing it | Speak the words in time with the song. | stays |  | tells what to do or what happened | speak.speakHow |
| Learn a song › Speak it, then sing it | Spoken · {length} | stays |  | shows data the singer reads | speak.spoken |
| Learn a song › Speak it, then sing it | Stop | stays |  | button, label or value | speak.stop |
| Learn a song › Speak it, then sing it | Sung · {length} | stays |  | shows data the singer reads | speak.sung |
| Learn a song › Speak it, then sing it | Speak it, then sing it | stays |  | button, label or value | speak.title |
| Learn tab | Looking after it. | stays |  | under each area: helps pick which to open | area.care.line |
| Learn tab | Hearing notes before you sing them. | stays |  | under each area: helps pick which to open | area.ear.line |
| Learn tab | Habits, nerves and hearing yourself. | stays |  | under each area: helps pick which to open | area.mind.line |
| Learn tab | Making it stick, and singing for people. | stays |  | under each area: helps pick which to open | area.practice.line |
| Learn tab | What your coach means. | stays |  | under each area: helps pick which to open | area.theory.line |
| Learn tab | How it works, and why. | stays |  | under each area: helps pick which to open | area.voice.line |
| Learn › lesson (echo) | Hear one note, sing it back. | stays |  | the task: what this lesson has you do | lesson.echo.line |
| Learn › lesson (highlow) | Two notes. Which was higher? | stays |  | the task: what this lesson has you do | lesson.highlow.line |
| Learn › lesson (jumps) | A 2nd, 3rd, 5th and octave, sung from a note. | stays |  | the task: what this lesson has you do | lesson.jumps.line |
| Learn › lesson (majorminor) | Bright or dark: one note decides. | stays |  | the task: what this lesson has you do | lesson.majorminor.line |
| Learn › lesson (onethreefive) | Up the chord, and the octave. | stays |  | the task: what this lesson has you do | lesson.onethreefive.line |
| Learn › lesson (phrase) | Hear a few notes, and their shape. | stays |  | the task: what this lesson has you do | lesson.phrase.line |
| Learn › lesson (sharpflat) | Is the second note a little high, low or right? | stays |  | the task: what this lesson has you do | lesson.sharpflat.line |
| Learn › lesson (wrongnote) | A scale with one note off. Where? | stays |  | the task: what this lesson has you do | lesson.wrongnote.line |
| Level card | XP toward the next level | stays |  | names the bar for screen readers (Build 15) | xp.bar |
| Level card (Home, Train, Learn) | Take your Level-up test | stays |  | button: says what the tap does (Build 15) | xp.take |
| Level card (Home, Train, Learn) | Try the Level-up test again tomorrow. | stays |  | says when the test can be tried again (Build 15) | xp.tomorrow |
| Level card, free plan with locks on | Leveling comes with a plan. | stays |  | Robert, 13 Dec: one line that leveling comes with a plan (Build 15) | xp.locked |
| Level card, profile | Level {n} · {name} | stays |  | Robert, 13 Dec: "Level N · Name" (Build 15) | singer.label |
| Level card, rows | Level {n} | stays |  | Robert, 13 Dec: "Level N" (Build 15) | singer.short |
| level names (Train, Levels, Today's session) | Beginner | stays |  | button, label or value | levels.1 |
| level names (Train, Levels, Today's session) | Intermediate | stays |  | button, label or value | levels.2 |
| level names (Train, Levels, Today's session) | Advanced | stays |  | button, label or value | levels.3 |
| Level-up test page | Fill your XP bar to take this test. | stays |  | problem: says what to do next (Build 15) | xp.notYet |
| Library | Download | stays |  | button, label or value | download.button |
| Library | Couldn't download that take. Try again. | stays |  | error / why it failed, with fix | download.failed |
| Library | Nothing kept here yet. | stays |  | tells what to do or what happened | library.empty |
| Library | Deleted. | stays |  | result of the tap | library.gone |
| Library | Hear both, back to back | stays |  | button, label or value | library.hearBoth |
| Library | Hear with effects | stays |  | button, label or value | library.hearFx |
| Library | Free sing | stays |  | button, label or value | library.kinds.free |
| Library | Learn a song | stays |  | button, label or value | library.kinds.learn |
| Library | Speak it, then sing it | stays |  | button, label or value | library.kinds.speak |
| Library | Exercises | stays |  | button, label or value | library.kinds.train |
| Library | {n} kept | stays |  | shows data the singer reads | library.many |
| Library | Keep it | stays |  | button, label or value | library.no |
| Library | Nothing kept yet | stays |  | button, label or value | library.none |
| Library | On this phone only | stays |  | item state | library.onPhone |
| Library | 1 kept | stays |  | button, label or value | library.one |
| Library | Spoken {spoken} · Sung {sung} | stays |  | shows data the singer reads | library.speakParts |
| Library | {song} · {date} | stays |  | shows data the singer reads | library.speakRow |
| Library | Spoken {spoken} | stays |  | shows data the singer reads | library.spokenOnly |
| Library | Sung {sung} | stays |  | shows data the singer reads | library.sungOnly |
| Library | Delete this take? | stays |  | asks before a destructive step | library.sure |
| Library | Delete both recordings? | stays |  | question or prompt to act on | library.surePair |
| Library | Delete | stays |  | button, label or value | library.yes |
| Library | Library | stays |  | page title (Build 15) | pages.library |
| Library | Songs | stays |  | label: names what it opens (Build 15) | library.songs |
| Library | Takes | stays |  | label: names what it opens (Build 15) | library.takesTab |
| Library | Playlists | stays |  | label: names what it opens (Build 15) | library.playlists |
| Library | More | stays |  | names the More button for screen readers (Build 15) | library.more |
| Library | Add a song | stays |  | names the + button for screen readers (Build 15) | library.addSong |
| Library | New playlist | stays |  | names the + button for screen readers (Build 15) | library.addPlaylist |
| Library | Done | stays |  | button: says what the tap does (Build 15) | library.done |
| Library | Rename | stays |  | button: says what the tap does (Build 15) | library.rename |
| Library | Add to playlist | stays |  | button: says what the tap does (Build 15) | library.addTo |
| Library | Added to {name}. | stays |  | status: says what just happened (Build 15) | library.addedTo |
| Library | This phone wouldn't keep it. | stays |  | problem: says it was not saved (Build 15) | library.notKept |
| Library / Sing | Learn | stays |  | button: says what the tap does (Build 15) | library.learn |
| Library / Sing | Play | stays |  | names the play button for screen readers (Build 15) | library.play |
| Library / Sing | Stop | stays |  | names the stop button for screen readers (Build 15) | library.stop |
| Library › a playlist | Remove from playlist | stays |  | names the remove button for screen readers (Build 15) | library.removeFrom |
| Library › a playlist | Nothing on it yet. | stays |  | empty playlist: says how to fill it (Build 15); reworded in Build 16 (was "Add songs and takes from their menus.") | library.emptyPlaylist |
| Library › a playlist | That playlist is not here. | stays |  | problem: says what to do next (Build 15) | library.noPlaylist |
| Library › Playlists | New playlist | stays |  | heading: names the list under it (Build 15) | library.newPlaylist |
| Library › Playlists | Name | stays |  | names the box to fill in (Build 15) | library.playlistName |
| Library › Playlists | Add | stays |  | button: says what the tap does (Build 15) | library.add |
| Library › Playlists | Cancel | stays |  | button: says what the tap does (Build 15) | library.cancel |
| Library › Playlists | Delete playlist | stays |  | button: says what the tap does (Build 15) | library.deletePlaylist |
| Library › Playlists | Playlist deleted. | stays |  | status: with Undo beside it (Build 15) | library.playlistDeleted |
| Library › Playlists | No playlists yet. | stays |  | empty list: the + is the next step (Build 15) | library.noPlaylists |
| Library › rename take | Take name | stays |  | button, label or value | takes.name |
| Library › Takes | {name} · {date} · {length} | stays |  | shows data the singer reads | free.row |
| Library › Takes | Sing over | stays |  | button, label or value | free.singOver |
| Library › Takes | Before | stays |  | button, label or value | takes.before |
| Library › Takes | Next to your Before | stays |  | button, label or value | takes.compare |
| Library › Takes | Delete | stays |  | button, label or value | takes.delete |
| Library › Takes | Take deleted. | stays |  | result of the tap | takes.deleted |
| Library › Takes | Hear this take | stays |  | button, label or value | takes.hear |
| Library › Takes | Make this my Before | stays |  | button, label or value | takes.makeBefore |
| Library › Takes | More for this take | stays |  | button, label or value | takes.more |
| Library › Takes | Rename | stays |  | button, label or value | takes.rename |
| Library › Takes | {song} · {date}, {length}, {pct}% right notes | stays |  | shows data the singer reads | takes.rowSong |
| Library › Takes | {song} · {date} · {length} | stays |  | shows data the singer reads | takes.rowSongUnscored |
| Library › Takes | Send to a coach | stays |  | button, label or value | takes.send |
| Library › Takes | Undo | stays |  | button, label or value | takes.undo |
| Library › Takes | On this phone. Saves online when connected. | stays |  | save status of the take | takes.onPhone |
| Library › Takes | {date} · {length} · {pct}% right notes | stays |  | shows data the singer reads | takes.row |
| Library › Takes | {date} · {length} | stays |  | shows data the singer reads | takes.rowUnscored |
| Library › Takes | Saved | stays |  | result of the tap | takes.saved |
| Library › Takes | Sending to {names}… | stays |  | progress of something running | takes.sending |
| Library › Takes | Sent to {names} | stays |  | result of the tap | takes.sent |
| Library › Takes | On this phone. Sign in to save online. | stays |  | says to sign in to save | takes.signIn |
| Library › Takes | Saving online… {n}% | stays |  | progress of something running | takes.uploading |
| locked-feature note / plan offer | On {plan}. | stays |  | shows data the singer reads | billing.lockedOn |
| locked-feature note / plan offer | See plans | stays |  | button, label or value | billing.seePlans |
| plan-ended card | That did not download. Try again. | stays |  | error / why it failed, with fix | billing.downloadFailed |
| plan-ended card | Download my records | stays |  | button, label or value | billing.downloadRecords |
| plan-ended card | Download my takes | stays |  | button, label or value | billing.downloadTakes |
| plan-ended card | {n} takes saved. | stays |  | result of the tap | billing.downloadedTakes |
| plan-ended card | Saving {done} of {of} | stays |  | progress of something running | billing.downloading |
| plan-ended card | Your scores and takes are kept until {day}. | stays |  | shows data the singer reads | billing.endedKept |
| plan-ended card | Your plan has ended. | stays |  | tells what to do or what happened | billing.endedTitle |
| plan-ended card | Your scores and takes are deleted on {day}. | changed (Build 21: alone in the last week) |  | shows data the singer reads | billing.endedWarn |
| plan-ended card | Pick a plan | stays |  | button, label or value | billing.pickAgain |
| plan-ended card | Your half price ends {day}. | stays |  | shows data the singer reads | billing.saleEnds |
| plan-ended card | Stop | stays |  | button, label or value | billing.stopDownload |
| Practice a line (line picker) | Line {n} of {of} · {from}–{to} | stays |  | shows data the singer reads | line.pick |
| Practice a line (line picker) | Lines {n} to {m} of {of} · {from}–{to} | stays |  | shows data the singer reads | line.picks |
| Practice a line (line picker) | Previous line | stays |  | button, label or value | line.prev |
| Practice a line (line picker) | Back to one line | stays |  | button, label or value | line.shorter |
| Practice a line (line picker) | Pick a line on the song | stays |  | tells what to do or what happened | line.where |
| Profile | Duo or family (test) | stays |  | button, label or value | billing.groupGo |
| Profile | Demos and guide notes | stays |  | button, label or value | media.go |
| Profile | Account | stays |  | button, label or value | profile.account |
| Profile | What to fix, after a take: off | stays |  | tells what to do or what happened | profile.fixOff |
| Profile | What to fix, after a take: on | stays |  | tells what to do or what happened | profile.fixOn |
| Profile | Look | stays |  | button, label or value | profile.look |
| Profile | Your set-up | stays |  | button, label or value | profile.setup |
| Profile | Sound check | stays |  | button, label or value | profile.soundCheck |
| Profile | Team | stays |  | button, label or value | profile.team |
| Profile | Tips: off | stays |  | button, label or value | profile.tipsOff |
| Profile | Tips: on | stays |  | button, label or value | profile.tipsOn |
| Profile | Profile | stays |  | page title, read by screen readers (Build 15) | pages.profile |
| Profile | Your coaches | stays |  | label: names what it opens (Build 15) | profile.coaches |
| Profile | Your progress | stays |  | label: names what it opens (Build 15) | profile.progress |
| Profile | Plan and billing | stays |  | label: names what it opens (Build 15) | profile.plan |
| Profile | Settings | stays |  | label: names what it opens (Build 15) | profile.settings |
| Profile | Closest voice type | stays |  | Robert, 13 Dec: labels the voice type as the closest one, so it isn't read as a classification (Build 15) | profile.closestVoice |
| Profile | @{name} | stays |  | the singer's own username (Build 15) | profile.username |
| Profile | {have} / {need} XP | stays |  | Robert, 13 Dec: the XP numbers, on the profile only (Build 15) | xp.numbers |
| Profile | How XP works | stays |  | label: names what it opens (Build 15) | xp.how |
| Profile › Help | Your question | stays |  | button, label or value | ai.ask |
| Profile › Help | Ask about singing or the app. | stays |  | says what to ask | ai.helpLine |
| Profile › Help | Lessons that help: | stays |  | question or prompt to act on | ai.lessons |
| Profile › Help | Ask a person instead | stays |  | button, label or value | ai.person |
| Profile › Help | Sent. A person will reply here. | stays |  | result of the tap | ai.personSent |
| Profile › Help | Reply: | stays |  | question or prompt to act on | ai.reply |
| Profile › Help | Ask | stays |  | button, label or value | ai.send |
| Profile › Help | Waiting for a reply. | stays |  | tells what to do or what happened | ai.waiting |
| Profile › Help | Your questions to a person | stays |  | button, label or value | ai.yours |
| Profile › Help | Replay the tour | stays |  | button: says what the tap does (Build 15) | tour.replay |
| Profile › Help | Good to know | stays |  | heading: names the list under it (Build 15) | know.title |
| Profile › Help (Good to know) | Range alone is a guide. | stays |  | Robert, 13 Dec: a Help line; never on the profile itself (Build 15) | profile.voiceGuide |
| Profile › Help (Good to know) | A real classification also depends on two things. | stays |  | Robert, 13 Dec: a Help line (Build 15) | profile.voiceReal |
| Profile › Help (Good to know) | Where your voice sits comfortably. | stays |  | Robert, 13 Dec: a Help line (Build 15) | profile.voiceSits |
| Profile › Help (Good to know) | How your voice sounds. | stays |  | Robert, 13 Dec: a Help line (Build 15) | profile.voiceSounds |
| Profile › Help / Ask Canta | Rest today. See a doctor if it lasts. | stays |  | tells what to do or what happened | ai.care |
| Profile › Help / Ask Canta | A person will reply here. | stays |  | says where the reply comes | ai.personWill |
| Profile › Help / Ask Canta | Thinking… | stays |  | progress of something running | ai.wait |
| Profile › Help / Profile | Help | stays |  | button, label or value | profile.help |
| Profile › Help / Train › next week's plan from Canta +1 more | Canta, the app's AI | stays |  | product standard 35: the AI says it is AI; Build 15: was "From the app's AI" (Robert's names, 13 Dec) | ai.tag |
| Profile › How XP works | What earns XP | stays |  | heading: names the list under it (Build 15) | xp.earnTitle |
| Profile › How XP works | A warm-up | stays |  | Robert, 13 Dec: what each thing is worth (Build 15) | xp.warmup |
| Profile › How XP works | An exercise | stays |  | what each thing is worth (Build 15) | xp.exercise |
| Profile › How XP works | A take at {pct}% or better | stays |  | what each thing is worth (Build 15) | xp.exerciseBonus |
| Profile › How XP works | A lesson | stays |  | what each thing is worth (Build 15) | xp.lesson |
| Profile › How XP works | Passing its quick check | stays |  | what each thing is worth (Build 15) | xp.lessonBonus |
| Profile › How XP works | Finishing Today's session | stays |  | what each thing is worth (Build 15) | xp.session |
| Profile › How XP works | +{n} XP | stays |  | the number (Build 15) | xp.plus |
| Profile › How XP works | {n} XP | stays |  | the number (Build 15) | xp.worth |
| Profile › How XP works | Each one counts once a day. | stays |  | says a second go the same day earns nothing more (Build 15) | xp.once |
| Profile › How XP works | Harder things earn more | stays |  | heading: names the list under it (Build 15) | xp.timesTitle |
| Profile › How XP works | {band} levels | stays |  | which levels the number is for (Build 15) | xp.times |
| Profile › How XP works | ×{n} | stays |  | the number (Build 15) | xp.timesBy |
| Profile › How XP works | A harder setting | stays |  | what each thing is worth (Build 15) | xp.harder |
| Profile › How XP works | +{pct}% | stays |  | the number (Build 15) | xp.harderBy |
| Profile › How XP works | What each level needs | stays |  | heading: names the list under it (Build 15) | xp.needTitle |
| Profile › How XP works | A full bar opens the Level-up test. | stays |  | says what a full bar is for (Build 15) | xp.fullLine |
| Profile › How XP works | Pass: up a level. The bar starts again. | stays |  | says what a pass does (Build 15) | xp.passLine |
| Profile › How XP works | Miss: keep your XP. Try again tomorrow. | stays |  | says what a miss costs: nothing (Build 15) | xp.missLine |
| Profile › How XP works and Level-up tests | Sing it again | stays |  | button, label or value | singer.again |
| Profile › How XP works and Level-up tests | All right. | stays |  | tells what to do or what happened | singer.allRight |
| Profile › How XP works and Level-up tests | Each take needs {pct}% right. | stays |  | what the check needs | singer.each |
| Profile › How XP works and Level-up tests | {pct}% right. | stays |  | shows data the singer reads | singer.got |
| Profile › How XP works and Level-up tests | Keep these takes | stays |  | button, label or value | singer.keep |
| Profile › How XP works and Level-up tests | Takes kept in Library. | stays |  | tells what to do or what happened | singer.kept |
| Profile › How XP works and Level-up tests | Then its lesson check, all right. | stays |  | what the check needs | singer.lessonAll |
| Profile › How XP works and Level-up tests | No test needed. | stays |  | tells what to do or what happened; Build 15: was "No check needed." (Robert's names, 13 Dec) | singer.none |
| Profile › How XP works and Level-up tests | {n} of {all} right. | stays |  | shows data the singer reads | singer.notAll |
| Profile › How XP works and Level-up tests | Not this time. Work on {name}. | stays |  | result of the tap | singer.notYet |
| Profile › How XP works and Level-up tests | You're now {name}. | stays |  | result of the tap | singer.passed |
| Profile › How XP works and Level-up tests | Proves: {skill}. | stays |  | what the check needs | singer.proves |
| Profile › How XP works and Level-up tests | Yours | stays |  | button, label or value | singer.reached |
| Profile › How XP works and Level-up tests | Try again | stays |  | button, label or value | singer.tryAgain |
| Profile › Plan and billing | Profile | stays |  | button, label or value | billing.back |
| Profile › Plan and billing | Pause or cancel | stays |  | button, label or value | billing.cancelGo |
| Profile › Plan and billing | Ends {day}. Paid until then. | stays |  | shows data the singer reads | billing.ends |
| Profile › Plan and billing | You are on the free plan. | stays |  | tells what to do or what happened | billing.freeNow |
| Profile › Plan and billing | Card failed. {plan} stays until {day}. | stays |  | plan status with date | billing.grace |
| Profile › Plan and billing | Manage or cancel | stays |  | button, label or value | billing.manage |
| Profile › Plan and billing | {plan}, monthly, {price} | stays |  | shows data the singer reads | billing.month |
| Profile › Plan and billing | Sign in first. | stays |  | error / why it failed, with fix | billing.needSignIn |
| Profile › Plan and billing | No charge was made. | stays |  | tells what to do or what happened | billing.notPaid |
| Profile › Plan and billing | Not set up yet. | stays |  | tells what to do or what happened | billing.notReady |
| Profile › Plan and billing | No signal. Try again. | stays |  | error / why it failed, with fix | billing.offline |
| Profile › Plan and billing | You are on {plan}. | stays |  | shows data the singer reads | billing.onPlan |
| Profile › Plan and billing, the plan you're on | Your plan | new (Build 21) |  | marks the plan you're on, not offered again | billing.yours |
| Profile › Plan and billing | Thanks. Your plan updates in a moment. | stays |  | result of the tap | billing.paid |
| Profile › Plan and billing | Pick a plan | stays |  | button, label or value | billing.pick |
| Profile › Plan and billing | Free | stays |  | button, label or value | billing.previewFree |
| Profile › Plan and billing | Off | stays |  | button, label or value | billing.previewOff |
| Profile › Plan and billing | Showing {plan} on this phone. | stays |  | shows data the singer reads | billing.previewOn |
| Profile › Plan and billing | Renews {day}. | stays |  | shows data the singer reads | billing.renews |
| Profile › Plan and billing | Set up test prices | stays |  | button, label or value | billing.setup |
| Profile › Plan and billing | Test prices are ready. | stays |  | result of the tap | billing.setupDone |
| Profile › Plan and billing | {n} messages to Canta a day. | stays |  | shows data the singer reads; Build 15: was "{n} AI messages a day." (Robert's names, 13 Dec) | billing.sumAi |
| Profile › Plan and billing | Today's session every day. | stays |  | tells what to do or what happened; Build 15: was "Coach me every day." (Robert's names, 13 Dec) | billing.sumCoachDaily |
| Profile › Plan and billing | Today's session {n} a week. | stays |  | shows data the singer reads; Build 15: was "Coach me {n} a week." (Robert's names, 13 Dec) | billing.sumCoachWeekly |
| Profile › Plan and billing | Scores show, but are not kept. | stays |  | plan comparison | billing.sumForgets |
| Profile › Plan and billing | Every program, every day. | stays |  | tells what to do or what happened | billing.sumProgramsAll |
| Profile › Plan and billing | The first {n} days of a program. | stays |  | shows data the singer reads | billing.sumProgramsDays |
| Profile › Plan and billing | Scores and progress are kept. | stays |  | plan comparison | billing.sumRemembers |
| Profile › Plan and billing | {list} on the list, {month} new a month. | stays |  | shows data the singer reads | billing.sumSongs |
| Profile › Plan and billing | Save up to {n} takes. | stays |  | shows data the singer reads | billing.sumTakes |
| Profile › Plan and billing | Save as many takes as you like. | stays |  | tells what to do or what happened | billing.sumTakesAll |
| Profile › Plan and billing | Takes are not saved. | stays |  | tells what to do or what happened | billing.sumTakesNone |
| Profile › Plan and billing | Test mode. No real money. | stays |  | owner: taps cost nothing | billing.testMode |
| Profile › Plan and billing | This week: {names}. | stays |  | data for choosing a plan | billing.thisWeek |
| Profile › Plan and billing | No trial left. | stays |  | tells what to do or what happened | billing.trialNo |
| Profile › Plan and billing | Trial until {day}. | stays |  | shows data the singer reads | billing.trialOn |
| Profile › Plan and billing | Start a trial | stays |  | button, label or value | billing.trialStart |
| Profile › Plan and billing | Trial used. | stays |  | tells what to do or what happened | billing.trialUsed |
| Profile › Plan and billing | Try a plan on this phone | stays |  | tells what to do or what happened | billing.tryPlan |
| Profile › Plan and billing | {plan}, yearly, {price} | stays |  | shows data the singer reads | billing.year |
| Profile › Plan and billing / Profile › Plan and billing › Pause or cancel | Paused until {day}. Everything is kept. | stays |  | result of the tap | billing.paused |
| Profile › Plan and billing / Profile › Plan and billing › Pause or cancel +1 more | Plan | stays |  | button, label or value | billing.title |
| Profile › Plan and billing / Profile › Plan and billing › Pause or cancel +1 more | Nothing here for your account. | stays |  | tells what to do or what happened | team.none |
| Profile › Plan and billing / Settings › Duo or family (test) | That did not work. Try again. | stays |  | error / why it failed, with fix | billing.failed |
| Profile › Plan and billing › Pause or cancel | Cancel my plan | stays |  | button, label or value | billing.cancelNow |
| Profile › Plan and billing › Pause or cancel | Pause or cancel | stays |  | button, label or value | billing.cancelTitle |
| Profile › Plan and billing › Pause or cancel | Canceled. Yours until {day}. | stays |  | result of the tap; reworded in Build 16 (was "Cancelled. Yours until {day}.") | billing.cancelled |
| Profile › Plan and billing › Pause or cancel | Stay for {pct}% off, {n} months | stays |  | shows data the singer reads | billing.keepOffer |
| Profile › Plan and billing › Pause or cancel | Thanks for staying. | stays |  | result of the tap | billing.kept |
| Profile › Plan and billing › Pause or cancel | Need a break? Pause instead. | stays |  | tells what to do or what happened | billing.pauseFirst |
| Profile › Plan and billing › Pause or cancel | Pause for {n} months | stays |  | shows data the singer reads | billing.pauseMany |
| Profile › Plan and billing › Pause or cancel | Pause for 1 month | stays |  | button, label or value | billing.pauseOne |
| Profile › Plan and billing › Pause or cancel | Come back now | stays |  | button, label or value | billing.resume |
| Profile › Programs | Checking it against the rules… | stays |  | progress of something running | ai.checking |
| Profile › Programs | Canta's plan failed the checks. Closest preset: | stays |  | error / why it failed, with fix; Build 15: was "The AI's plan failed the checks. Closest preset:" (Robert's names, 13 Dec) | ai.failedTwice |
| Profile › Programs | Built by Canta | stays |  | product standard 35: the AI says it is AI; Build 15: was "Made by AI. Draft for review." (Robert's names, 13 Dec) | ai.madeTag |
| Profile › Programs | Make me a plan | stays |  | button, label or value | ai.make |
| Profile › Programs | Building your plan… | stays |  | progress of something running | ai.making |
| Profile › Programs | Sign in to make a plan. | stays |  | error / why it failed, with fix | ai.signIn |
| Profile › Programs | Anything to add? (optional) | stays |  | button, label or value | ai.wish |
| Profile › Programs | Ask me first | stays |  | button, label or value | program.adjustAsk |
| Profile › Programs | It offers to move you up. | stays |  | describes the choice | program.adjustAskLine |
| Profile › Programs | By itself | stays |  | button, label or value | program.adjustAuto |
| Profile › Programs | Moves you up when ready, and says so. | stays |  | describes the choice | program.adjustAutoLine |
| Profile › Programs | Pick one to start. | stays |  | tells what to do or what happened | program.adjustPick |
| Profile › Programs | When the plan should change: | stays |  | question or prompt to act on | program.adjustQ |
| Profile › Programs | Browse exercises yourself | stays |  | button, label or value | program.browse |
| Profile › Programs | No plan: pick what you like. | stays |  | describes the choice | program.browseLine |
| Profile › Programs | Day {n} | stays |  | shows data the singer reads | program.checkpoint |
| Profile › Programs | Choose this one | stays |  | button, label or value | program.choose |
| Profile › Programs | Chosen | stays |  | button, label or value | program.chosen |
| Profile › Programs | {n} days | stays |  | shows data the singer reads | program.days |
| Profile › Programs | End this program | stays |  | button, label or value | program.end |
| Profile › Programs | Keep going | stays |  | button, label or value | program.endNo |
| Profile › Programs | End it? Your results stay. | stays |  | asks before a destructive step | program.endSure |
| Profile › Programs | End it | stays |  | button, label or value | program.endYes |
| Profile › Programs | Its goals | stays |  | button, label or value | program.goalsTitle |
| Profile › Programs | Not measured yet | stays |  | button, label or value | program.notYet |
| Profile › Programs | Now | stays |  | button, label or value | program.nowAt |
| Profile › Programs | You're on {name}, day {n}. | stays |  | shows data the singer reads | program.onIt |
| Profile › Programs | {v}% | stays |  | shows data the singer reads | program.pct |
| Profile › Programs | {v} s | stays |  | shows data the singer reads | program.secs |
| Profile › Programs | Start this program | stays |  | button, label or value | program.start |
| Profile › Programs | At the start | stays |  | button, label or value | program.start1 |
| Profile › Programs | Started. Saved to your account. | stays |  | result of the tap | program.startedOnline |
| Profile › Programs | Started. Kept on this phone. | stays |  | result of the tap | program.startedPhone |
| Profile › Programs | Week 1 | stays |  | button, label or value | program.week1 |
| Profile › Programs / Home › today's program card | Day {n} of {all} | stays |  | shows data the singer reads | program.dayOf |
| Profile › Programs / Home › today's program card | Program progress | stays |  | button, label or value; reworded in Build 16 (was "Your progress") | program.progress |
| Profile › Programs / Home › weekly wrap-up | Your progress | stays |  | button, label or value; Build 15: was "Month by month" (Robert's names, 13 Dec) | week.months |
| Profile › Programs / Settings › Your set-up | Pick a program | stays |  | button, label or value | program.pick |
| Profile › Team | Profile | stays |  | button, label or value | team.back |
| Profile › Team | Bring on as a helper | stays |  | button, label or value | team.bringOn |
| Profile › Team | Close their account | stays |  | button, label or value | team.close |
| Profile › Team | Delete their account? This can't be undone. | stays |  | asks before a destructive step | team.closeSure |
| Profile › Team | Yes, close it | stays |  | button, label or value | team.closeYes |
| Profile › Team | Make content designer | stays |  | button, label or value | team.designer |
| Profile › Team | Their account's email | stays |  | button, label or value | team.email |
| Profile › Team | Keep it | stays |  | button, label or value | team.keep |
| Profile › Team | Let go | stays |  | button, label or value | team.letGo |
| Profile › Team | Log | stays |  | button, label or value | team.log |
| Profile › Team | Look up to help | stays |  | button, label or value | team.look |
| Profile › Team | Looked up. It is in the log. | stays |  | result of the tap | team.looked |
| Profile › Team | Close accounts | stays |  | button, label or value | team.powers.close_accounts |
| Profile › Team | Help users | stays |  | button, label or value | team.powers.help_users |
| Profile › Team | Bring on or let go a helper | stays |  | tells what to do or what happened | team.powers.manage_helpers |
| Profile › Team | Remove users | stays |  | button, label or value | team.powers.remove_users |
| Profile › Team | Admin | stays |  | button, label or value | team.roles.admin |
| Profile › Team | Content designer | stays |  | button, label or value | team.roles.content_designer |
| Profile › Team | Owner | stays |  | button, label or value | team.roles.owner |
| Profile › Team | Stop them signing in | stays |  | button, label or value | team.stop |
| Profile › Team | Team | stays |  | button, label or value | team.title |
| Profile › Team (owner AI panel) | Canta couldn't answer | stays |  | error / why it failed, with fix; Build 15: was "The AI couldn't answer" (Robert's names, 13 Dec) | ai.aiCouldNot |
| Profile › Team (owner AI panel) | AI this month: about ${usd} | stays |  | shows data the singer reads | ai.aiMonth |
| Profile › Team (owner AI panel) | AI this week: about ${usd} | stays |  | shows data the singer reads | ai.aiWeek |
| Profile › Team (owner AI panel) | Your reply | stays |  | button, label or value | ai.answer |
| Profile › Team (owner AI panel) | Asked for a person | stays |  | button, label or value | ai.askedPerson |
| Profile › Team (owner AI panel) | Bills out | stays |  | button, label or value | ai.billsOut |
| Profile › Team (owner AI panel) | Free: exercises {ex}, lessons {ls}, sessions {rs}. | stays |  | shows data the singer reads | ai.freeMark |
| Profile › Team (owner AI panel) | Free tier (a mark only) | stays |  | owner label | ai.freeTier |
| Profile › Team (owner AI panel) | AI limits | stays |  | button, label or value | ai.limits |
| Profile › Team (owner AI panel) | Money in | stays |  | button, label or value | ai.moneyIn |
| Profile › Team (owner AI panel) | {n} this month | stays |  | shows data the singer reads | ai.month |
| Profile › Team (owner AI panel) | Not set up yet | stays |  | button, label or value | ai.notYet |
| Profile › Team (owner AI panel) | AI on | stays |  | button, label or value | ai.on |
| Profile › Team (owner AI panel) | Overview | stays |  | owner heading | ai.overview |
| Profile › Team (owner AI panel) | Totals only. Test accounts left out. | stays |  | owner-only (Team): needed to read the totals | ai.overviewLine |
| Profile › Team (owner AI panel) | Paying singers | stays |  | button, label or value | ai.paying |
| Profile › Team (owner AI panel) | {p1} {a}. {p2} {b}. {p3} {c}. Late {g}. | stays |  | shows data the singer reads | ai.payingCounts |
| Profile › Team (owner AI panel) | Calls per person per day | stays |  | button, label or value | ai.perDay |
| Profile › Team (owner AI panel) | Calls per person per minute | stays |  | button, label or value | ai.perMinute |
| Profile › Team (owner AI panel) | Plans per person per day | stays |  | button, label or value | ai.plansPerDay |
| Profile › Team (owner AI panel) | Singers who practiced this week: {n} | stays |  | shows data the singer reads | ai.practised |
| Profile › Team (owner AI panel) | Help requests | stays |  | button, label or value | ai.requests |
| Profile › Team (owner AI panel) | No open help requests. | stays |  | tells what to do or what happened | ai.requestsNone |
| Profile › Team (owner AI panel) | Save limits | stays |  | button, label or value | ai.saveLimits |
| Profile › Team (owner AI panel) | Send reply | stays |  | button, label or value | ai.sendReply |
| Profile › Team (owner AI panel) | Sign-ups | stays |  | button, label or value | ai.signups |
| Profile › Team (owner AI panel) | 0 means no limit. | stays |  | how to fill the field | ai.splitLine |
| Profile › Team (owner AI panel) | Song splits a day, per person | stays |  | tells what to do or what happened | ai.splitPerDay |
| Profile › Team (owner AI panel) | Song splits | stays |  | button, label or value | ai.splits |
| Profile › Team (owner AI panel) | Counted from {day}. | stays |  | shows data the singer reads | ai.splitsFrom |
| Profile › Team (owner AI panel) | {n} today | stays |  | shows data the singer reads | ai.today |
| Profile › Team (owner AI panel) | AI use | stays |  | button, label or value | ai.usage |
| Profile › Team (owner AI panel) | Calls and cost per day. Never content. | stays |  | owner-only (Team): needed to read the log | ai.usageLine |
| Profile › Team (owner AI panel) | No AI calls yet. | stays |  | tells what to do or what happened | ai.usageNone |
| Profile › Team (owner AI panel) | {day}: {calls} calls, {people} people, about ${usd} | stays |  | shows data the singer reads | ai.usageRow |
| Profile › Team (owner AI panel) | {n} this week | stays |  | shows data the singer reads | ai.week |
| Profile › Team (owner AI panel) | {n} of {limit} sale places taken. | stays |  | owner data | billing.salePlaces |
| Profile › Team / Profile › Team (owner AI panel) | No name | stays |  | button, label or value | team.nobody |
| Profile › Team / Profile › Team (owner AI panel) | Can't reach the server. Try again soon. | stays |  | error / why it failed, with fix | team.offline |
| Profile › Team / Profile › Team (owner AI panel) | Done. It is in the log. | stays |  | result of the tap | team.saved |
| Profile › Your coaches | Coaching you since {date} | stays |  | Robert's words, 13 Dec: on each coach's card (Build 15) | coaches.since |
| Profile › Your coaches | Start | stays |  | button: says what the tap does (Build 15) | coaches.start |
| Profile › Your coaches | Message | stays |  | button: says what the tap does (Build 15) | coaches.message |
| Profile › Your coaches | {n} new | stays |  | says there is something new to read, on the Message button (Build 15) | coaches.unread |
| Profile › Your coaches | Takes you've sent | stays |  | heading: names the list under it (Build 15) | coaches.sent |
| Profile › Your coaches | Sent to {names} | stays |  | says who has the take (Build 15) | coaches.sentTo |
| Profile › Your coaches | Sending to {names} | stays |  | says the take has not arrived yet (Build 15) | coaches.sending |
| Profile › Your coaches | Notes from your coach | stays |  | heading: names the list under it (Build 15) | coaches.notes |
| Profile › Your coaches | Add a coach | stays |  | heading: names the list under it (Build 15) | coaches.add |
| Profile › Your coaches | Your coach's email | stays |  | names the box to fill in (Build 15) | coaches.email |
| Profile › Your coaches | Ask | stays |  | button: says what the tap does (Build 15) | coaches.ask |
| Profile › Your coaches | Asked {name}. | stays |  | status: says what just happened (Build 15) | coaches.asked |
| Profile › Your coaches | Asked {name}. Waiting for their yes. | stays |  | says an ask is waiting, so it isn't sent again (Build 15) | coaches.waiting |
| Profile › Your coaches | {name} wants to coach you. | stays |  | the question Yes and No answer (Build 15) | coaches.invite |
| Profile › Your coaches | Yes | stays |  | button: says what the tap does (Build 15) | coaches.yes |
| Profile › Your coaches | No | stays |  | button: says what the tap does (Build 15) | coaches.no |
| Profile › Your coaches | Sign in to add a coach. | stays |  | problem: says what to do next (Build 15) | coaches.signIn |
| Profile › Your coaches | Sign in | stays |  | button: says what the tap does (Build 15) | coaches.signInButton |
| Profile › Your coaches | That is not an email address. | stays |  | problem: says what to do next (Build 15) | coaches.notEmail |
| Profile › Your coaches › messages | Not sent. Check your connection and try again. | stays |  | problem: says what to do next (Build 15) | coaches.notSent |
| Profile › Your coaches › messages | That coach is not here. | stays |  | problem: says what to do next (Build 15) | coaches.noCoach |
| Profile › Your coaches › messages | Write a message | stays |  | names the box to write in (Build 15) | coaches.write |
| Profile › Your coaches › messages | Send | stays |  | button: says what the tap does (Build 15) | coaches.send |
| Profile › Your coaches › messages | You | goes |  | own messages show on their side, no "You" label needed (Build 16) | coaches.you |
| Profile › Your coaches › messages | Your coaches | stays |  | back button: where it goes (Build 15) | coaches.back |
| Profile › Your progress | Breath | stays |  | button, label or value | month.breath |
| Profile › Your progress | Days practiced | stays |  | button, label or value | month.days |
| Profile › Your progress | Comfort and confidence | stays |  | button, label or value | month.feel |
| Profile › Your progress | Comfort {c}, confidence {f} | stays |  | shows data the singer reads | month.feelV |
| Profile › Your progress | Ear and theory | stays |  | button, label or value | month.learn |
| Profile › Your progress | More | stays |  | button, label or value | month.more |
| Profile › Your progress | This shows after a timed hold. | stays |  | tells what to do or what happened | month.needBreath |
| Profile › Your progress | This shows after a range test. | stays |  | tells what to do or what happened | month.needRange |
| Profile › Your progress | This shows after you rate a week. | stays |  | tells what to do or what happened | month.needRating |
| Profile › Your progress | Shows after {n} sessions at one level. | stays |  | shows data the singer reads | month.needSessions |
| Profile › Your progress | This shows after a full week. | stays |  | tells what to do or what happened | month.needWeek |
| Profile › Your progress | Not enough yet. | stays |  | empty state | month.notYet |
| Profile › Your progress | One month so far. Change shows next month. | stays |  | why nothing to compare yet | month.oneMonth |
| Profile › Your progress | {v}% | stays |  | shows data the singer reads | month.pct |
| Profile › Your progress | {v} days a week | stays |  | shows data the singer reads | month.perWeek |
| Profile › Your progress | Pitch accuracy | stays |  | button, label or value | month.pitch |
| Profile › Your progress | Range | stays |  | button, label or value | month.range |
| Profile › Your progress | {lo} to {hi} | stays |  | shows data the singer reads | month.rangeV |
| Profile › Your progress | {month}: {v} | stays |  | shows data the singer reads | month.row |
| Profile › Your progress | {v} s | stays |  | shows data the singer reads | month.secs |
| Profile › Your progress | Song accuracy | stays |  | button, label or value | month.song |
| Profile › Your progress | Your progress | stays |  | button, label or value; Build 15: was "Month by month" (Robert's names, 13 Dec) | month.title |
| Profile › Your progress | Account not reached: this phone only. | stays |  | says what could not load | month.unreached |
| score screens (not-kept note) | Scores are not kept on the free plan. | stays |  | says why scores are missing | billing.notKept |
| Send to a coach | Back | stays |  | button, label or value | send.back |
| Send to a coach | Send | stays |  | button, label or value | send.go |
| Send to a coach | Nothing to send. Record a take first. | stays |  | error / why it failed, with fix | send.noTake |
| Send to a coach | You haven't got a coach yet. | stays |  | tells what to do or what happened | send.none |
| Send to a coach | Can't reach your coaches. Try again soon. | stays |  | error / why it failed, with fix | send.offline |
| Send to a coach | Choose who hears it. | stays |  | tells what to do or what happened | send.pick |
| Send to a coach | Sign in to send it. | stays |  | error / why it failed, with fix | send.signIn |
| Send to a coach | Sign in | stays |  | button, label or value | send.signInButton |
| Send to a coach | Send to a coach | stays |  | button, label or value | send.title |
| Settings › Account | Back | stays |  | button, label or value; Build 15: was "Profile" (these pages now go back to Settings) | account.back |
| Settings › Account | Type a whole email address. | stays |  | error / why it failed, with fix | account.badEmail |
| Settings › Account | Type your name. | stays |  | error / why it failed, with fix | account.badName |
| Settings › Account | Use 8 or more characters. | stays |  | error / why it failed, with fix | account.badPassword |
| Settings › Account | 3 to 24 letters, numbers, dots or underscores. | stays |  | error / why it failed, with fix | account.badUsername |
| Settings › Account | Change password | stays |  | button, label or value | account.changePassword |
| Settings › Account | Open the link in your email to finish. | stays |  | result of the tap | account.checkEmail |
| Settings › Account | Delete my account | stays |  | button, label or value | account.deleteAccount |
| Settings › Account | Email | stays |  | button, label or value | account.email |
| Settings › Account | I have an account | stays |  | button, label or value | account.haveAccount |
| Settings › Account | Check your email for the link. | stays |  | result of the tap | account.linkSent |
| Settings › Account | Make an account | stays |  | button, label or value | account.makeAccount |
| Settings › Account | Making your account… | stays |  | progress of something running | account.making |
| Settings › Account | Your name | stays |  | button, label or value | account.name |
| Settings › Account | Couldn't save it. Try again. | stays |  | error / why it failed, with fix | account.namesNotSaved |
| Settings › Account | Saved. | stays |  | result of the tap | account.namesSaved |
| Settings › Account | Type your email first. | stays |  | error / why it failed, with fix | account.needEmail |
| Settings › Account | New here? | stays |  | question or prompt to act on | account.newHere |
| Settings › Account | Password (8 or more characters) | stays |  | button, label or value | account.newPassword |
| Settings › Account | New password (8 or more characters) | stays |  | tells what to do or what happened | account.newPasswordLabel |
| Settings › Account | No account with that email. | stays |  | tells what to do or what happened | account.noAccount |
| Settings › Account | Can't reach the sign-in. Try again soon. | stays |  | error / why it failed, with fix | account.offline |
| Settings › Account | Or get a sign-in link by email | stays |  | tells what to do or what happened | account.orLink |
| Settings › Account | Password changed. | stays |  | result of the tap | account.passChanged |
| Settings › Account | Couldn't change it. Try again. | stays |  | error / why it failed, with fix | account.passNotChanged |
| Settings › Account | Password | stays |  | button, label or value | account.password |
| Settings › Account | Couldn't make the account. Check each box. | stays |  | error / why it failed, with fix | account.refused |
| Settings › Account | Save name | stays |  | button, label or value | account.saveNames |
| Settings › Account | Email me a link | stays |  | button, label or value | account.sendLink |
| Settings › Account | Sign in | stays |  | button, label or value | account.signIn |
| Settings › Account | Sign out | stays |  | button, label or value | account.signOut |
| Settings › Account | Signed in as {email} | stays |  | shows data the singer reads | account.signedInAs |
| Settings › Account | Signing in… | stays |  | progress of something running | account.signingIn |
| Settings › Account | That email has an account. Sign in. | stays |  | error / why it failed, with fix | account.taken |
| Settings › Account | Account | stays |  | button, label or value | account.title |
| Settings › Account | Username | stays |  | button, label or value | account.username |
| Settings › Account | Email or password is wrong. | stays |  | error / why it failed, with fix | account.wrong |
| Settings › Account › Delete my account | Your account and profile | stays |  | button, label or value | del.account |
| Settings › Account › Delete my account | Your plans built by Canta | stays |  | tells what to do or what happened; Build 15: was "Your plans made by the AI" (Robert's names, 13 Dec) | del.aiPlans |
| Settings › Account › Delete my account | Account | stays |  | button, label or value | del.back |
| Settings › Account › Delete my account | Deleting… | stays |  | progress of something running | del.deleting |
| Settings › Account › Delete my account | Your account is deleted. | stays |  | result of the tap | del.done |
| Settings › Account › Delete my account | Download my takes | stays |  | button, label or value | del.download |
| Settings › Account › Delete my account | Some recordings didn't delete. Try again. | stays |  | error / why it failed, with fix | del.filesLeft |
| Settings › Account › Delete my account | Your questions to a person | stays |  | button, label or value | del.helpAsks |
| Settings › Account › Delete my account | Keep my account | stays |  | button, label or value | del.keep |
| Settings › Account › Delete my account | Want your takes? Download them first. | stays |  | says to download first | del.keepFirst |
| Settings › Account › Delete my account | Your coaches, students and messages | stays |  | button, label or value | del.links |
| Settings › Account › Delete my account | Deleting accounts isn't switched on yet. | stays |  | says why delete is off | del.notReady |
| Settings › Account › Delete my account | Can't reach your account. Try again soon. | stays |  | error / why it failed, with fix | del.offline |
| Settings › Account › Delete my account | Your songs and settings on this phone | stays |  | tells what to do or what happened | del.phone |
| Settings › Account › Delete my account | Your programs and daily check-ins | stays |  | button, label or value | del.programs |
| Settings › Account › Delete my account | Your weekly ratings | stays |  | button, label or value | del.ratings |
| Settings › Account › Delete my account | Your {n} exercise results | stays |  | shows data the singer reads | del.results |
| Settings › Account › Delete my account | Your exercise results | stays |  | button, label or value | del.resultsAll |
| Settings › Account › Delete my account | Sign in first. | stays |  | error / why it failed, with fix | del.signedOut |
| Settings › Account › Delete my account | Delete my account | stays |  | button, label or value | del.start |
| Settings › Account › Delete my account | Delete everything? This can't be undone. | stays |  | asks before a destructive step | del.sure |
| Settings › Account › Delete my account | Your {n} recordings saved online | stays |  | shows data the singer reads | del.takes |
| Settings › Account › Delete my account | Your recordings saved online | stays |  | button, label or value | del.takesAll |
| Settings › Account › Delete my account | Delete my account | stays |  | button, label or value | del.title |
| Settings › Account › Delete my account | This deletes, for good: | stays |  | question or prompt to act on | del.what |
| Settings › Account › Delete my account | Yes, delete it | stays |  | button, label or value | del.yes |
| Settings › Demos and guide notes (staff) | Demo video link | stays |  | button, label or value | media.demo |
| Settings › Demos and guide notes (staff) | Exercise | stays |  | button, label or value | media.exercise |
| Settings › Demos and guide notes (staff) | Sung guide note link | stays |  | button, label or value | media.guide |
| Settings › Demos and guide notes (staff) | Links start with https:// | stays |  | how to fill the field | media.https |
| Settings › Demos and guide notes (staff) | Not saved. Owner or content designer only. | stays |  | error / why it failed, with fix | media.notSaved |
| Settings › Demos and guide notes (staff) | Save | stays |  | button, label or value | media.save |
| Settings › Demos and guide notes (staff) | Saved. | stays |  | result of the tap | media.saved |
| Settings › Demos and guide notes (staff) | Demos and guide notes | stays |  | button, label or value | media.title |
| Settings › Duo or family (test) | Their code: {code}. Lasts 2 days. | stays |  | shows data the singer reads | billing.codeIs |
| Settings › Duo or family (test) | End the group | stays |  | button, label or value | billing.endGroup |
| Settings › Duo or family (test) | End this group for everyone? | stays |  | asks before a destructive step | billing.endGroupSure |
| Settings › Duo or family (test) | {kind}: {n} of {size}. | stays |  | shows data the singer reads | billing.groupKind |
| Settings › Duo or family (test) | Duo or family | stays |  | button, label or value | billing.groupTitle |
| Settings › Duo or family (test) | Join | stays |  | button, label or value | billing.join |
| Settings › Duo or family (test) | Code from your partner | stays |  | button, label or value | billing.joinCode |
| Settings › Duo or family (test) | Keep | stays |  | button, label or value | billing.keepIt |
| Settings › Duo or family (test) | Leave the group | stays |  | button, label or value | billing.leave |
| Settings › Duo or family (test) | Leave this group? | stays |  | asks before a destructive step | billing.leaveSure |
| Settings › Duo or family (test) | Make a code | stays |  | button, label or value | billing.makeCode |
| Settings › Duo or family (test) | Make a duo | stays |  | button, label or value | billing.makeDuo |
| Settings › Duo or family (test) | Make a family | stays |  | button, label or value | billing.makeFamily |
| Settings › Duo or family (test) | Nothing shared yet. | stays |  | tells what to do or what happened | billing.noShares |
| Settings › Duo or family (test) | That take is on this phone only. | stays |  | tells what to do or what happened | billing.notOnline |
| Settings › Duo or family (test) | Open | stays |  | button, label or value | billing.open |
| Settings › Duo or family (test) | Remove | stays |  | button, label or value | billing.removeMember |
| Settings › Duo or family (test) | Share | stays |  | button, label or value | billing.share |
| Settings › Duo or family (test) | Share an exercise | stays |  | button, label or value | billing.shareEx |
| Settings › Duo or family (test) | Share a take | stays |  | button, label or value | billing.shareTake |
| Settings › Duo or family (test) | With | stays |  | button, label or value | billing.shareWith |
| Settings › Duo or family (test) | Shared. | stays |  | result of the tap | billing.shared |
| Settings › Duo or family (test) | Shared with you | stays |  | button, label or value | billing.sharesIn |
| Settings › Duo or family (test) | You shared | stays |  | button, label or value | billing.sharesOut |
| Settings › Duo or family (test) | Take back | stays |  | button, label or value | billing.takeBack |
| Settings › Duo or family (test) | Yes, remove | stays |  | button, label or value | billing.yesRemove |
| Settings › Duo or family (test) | you pay | stays |  | label | billing.youPay |
| Settings › Look | Back | stays |  | button, label or value; Build 15: was "Profile" (these pages now go back to Settings) | look.back |
| Settings › Look | Colors | stays |  | button, label or value; reworded in Build 16 (was "Colours") | look.label |
| Settings › Look | Look | stays |  | button, label or value | look.title |
| Settings › Look / Ask Canta | Dark | stays |  | button, label or value | look.dark |
| Settings › Look / Ask Canta | Light | stays |  | button, label or value | look.light |
| Settings › Look / Ask Canta | Same as my phone | stays |  | button, label or value | look.phone |
| Settings › Sound check | Tap Start to hear it again. | stays |  | tells what to do or what happened | soundCheck.again |
| Settings › Sound check | Try another mode | stays |  | button, label or value | soundCheck.anotherMode |
| Settings › Sound check | Back | stays |  | button, label or value | soundCheck.back |
| Settings › Sound check | Carry on without it | stays |  | button, label or value | soundCheck.carryOn |
| Settings › Sound check | Sound clock | stays |  | button, label or value | soundCheck.clock |
| Settings › Sound check | {word} (phone says “{state}”) | stays |  | shows data the singer reads | soundCheck.clockLine |
| Settings › Sound check | Last time, the chosen mic stopped the phone. | stays |  | explains why the mic changed | soundCheck.crashed |
| Settings › Sound check | The microphone would not start. | stays |  | tells what to do or what happened | soundCheck.failed |
| Settings › Sound check | Headphones | stays |  | button, label or value | soundCheck.headphones |
| Settings › Sound check | Another app is using the microphone. | stays |  | tells what to do or what happened | soundCheck.held |
| Settings › Sound check | Let the phone choose the mic | stays |  | tells what to do or what happened | soundCheck.letPhoneChoose |
| Settings › Sound check | How loud the microphone hears you | stays |  | accessible label | soundCheck.level |
| Settings › Sound check | Sing or speak. The bar should move. | stays |  | tells what to do or what happened | soundCheck.listening |
| Settings › Sound check | Microphone | stays |  | button, label or value | soundCheck.mic |
| Settings › Sound check | Not used | stays |  | button, label or value | soundCheck.micClosed |
| Settings › Sound check | Didn't start | stays |  | button, label or value | soundCheck.micFailed |
| Settings › Sound check | Mic heard sound | stays |  | button, label or value | soundCheck.micHeard |
| Settings › Sound check | Held by another app | stays |  | button, label or value | soundCheck.micHeld |
| Settings › Sound check | {yes}, level {n}% | stays |  | shows data the singer reads | soundCheck.micLevel |
| Settings › Sound check | Not found | stays |  | button, label or value | soundCheck.micMissing |
| Settings › Sound check | Microphone in use | stays |  | button, label or value | soundCheck.micName |
| Settings › Sound check | Refused | stays |  | diagnostic value | soundCheck.micRefused |
| Settings › Sound check | Working | stays |  | button, label or value | soundCheck.micWorking |
| Settings › Sound check | echo cancelling off | stays |  | button, label or value | soundCheck.modeBasic |
| Settings › Sound check | Mic mode: {mode}. | stays |  | shows data the singer reads | soundCheck.modeLine |
| Settings › Sound check | the phone's usual | stays |  | button, label or value | soundCheck.modePhone |
| Settings › Sound check | cleaned up, like a call | stays |  | button, label or value | soundCheck.modeProcessed |
| Settings › Sound check | raw (best for pitch) | stays |  | button, label or value | soundCheck.modeRaw |
| Settings › Sound check | Moving | stays |  | button, label or value | soundCheck.moving |
| Settings › Sound check | No | stays |  | button, label or value | soundCheck.no |
| Settings › Sound check | Still no sound, even without the mic. | stays |  | tells what to do or what happened | soundCheck.noMicStill |
| Settings › Sound check | Test without mic | stays |  | button, label or value | soundCheck.noMicTest |
| Settings › Sound check | Sound works without the mic. | stays |  | tells what to do or what happened | soundCheck.noMicWorks |
| Settings › Sound check | None seen | stays |  | button, label or value | soundCheck.noneSeen |
| Settings › Sound check | Listen to the note. | stays |  | tells what to do or what happened | soundCheck.note |
| Settings › Sound check | Now using {mic}. | stays |  | result of the tap | soundCheck.nowUsing |
| Settings › Sound check | Allow the microphone to continue. | stays |  | tells what to do or what happened | soundCheck.opening |
| Settings › Sound check | Sound goes to | stays |  | button, label or value | soundCheck.output |
| Settings › Sound check | Use the phone's own mic | stays |  | button, label or value | soundCheck.phoneMic |
| Settings › Sound check | Tap Start. A piano note plays. | stays |  | tells what to do or what happened | soundCheck.ready |
| Settings › Sound check | No microphone. The note still works. | stays |  | error / why it failed, with fix | soundCheck.refused |
| Settings › Sound check | What the phone says | stays |  | button, label or value | soundCheck.report |
| Settings › Sound check | Sound sent out | stays |  | button, label or value | soundCheck.sentOut |
| Settings › Sound check | Screenshot this if sound won't play. | stays |  | tells what to do | soundCheck.shoot |
| Settings › Sound check | Start | stays |  | button, label or value | soundCheck.start |
| Settings › Sound check | Starting the sound… | stays |  | progress of something running | soundCheck.starting |
| Settings › Sound check | Not moving | stays |  | button, label or value | soundCheck.still |
| Settings › Sound check | Stop | stays |  | button, label or value | soundCheck.stop |
| Settings › Sound check | Testing without the mic… | stays |  | progress of something running | soundCheck.testing |
| Settings › Sound check | Sound check | stays |  | button, label or value | soundCheck.title |
| Settings › Sound check | No microphone found. The note still works. | stays |  | error / why it failed, with fix | soundCheck.unavailable |
| Settings › Sound check | Not known | stays |  | button, label or value | soundCheck.unknown |
| Settings › Sound check | Yes | stays |  | button, label or value | soundCheck.yes |
| Settings › Sound check / Learn a song (song screen) | This browser won't share the microphone. Use Chrome. | stays |  | error / why it failed, with fix | song.micBrowser |
| Settings › Sound check / Learn a song (song screen) | Tap Start to try again. | stays |  | tells what to do or what happened | song.tryStart |
| Settings › Your set-up | Back | stays |  | button, label or value; Build 15: was "Profile" (these pages now go back to Settings) | setup.back |
| Settings › Your set-up | Birthday | stays |  | button, label or value | setup.birthday |
| Settings › Your set-up | Done | stays |  | button, label or value | setup.done |
| Settings › Your set-up | What do you want to work on? | stays |  | question or prompt to act on | setup.goals |
| Settings › Your set-up | How often will you practice? | stays |  | question or prompt to act on | setup.often |
| Settings › Your set-up | First reminder | stays |  | button, label or value | setup.reminderFirst |
| Settings › Your set-up | Second reminder | stays |  | button, label or value | setup.reminderSecond |
| Settings › Your set-up | Reminder times | stays |  | button, label or value | setup.reminders |
| Settings › Your set-up | Saved. | stays |  | result of the tap | setup.savedOnline |
| Settings › Your set-up | Saved on this phone. | stays |  | result of the tap | setup.savedPhone |
| Settings › Your set-up | Skip | stays |  | button, label or value | setup.skip |
| Settings › Your set-up | suggested | stays |  | button, label or value | setup.suggested |
| Settings › Your set-up | Your set-up | stays |  | button, label or value | setup.title |
| Settings › Your set-up | Your voice type | stays |  | button, label or value | setup.voice |
| Settings › Your set-up | Your range suggests {voice}. | stays |  | shows data the singer reads | setup.voiceSuggested |
| Settings › Your set-up | When will you practice? | stays |  | question or prompt to act on | setup.when |
| Settings › Your set-up | After work | stays |  | button, label or value | setup.whenHint |
| Settings › Your set-up | Where will you practice? | stays |  | question or prompt to act on | setup.where |
| Settings › Your set-up | In the car | stays |  | button, label or value | setup.whereHint |
| Settings › Your set-up (reminders) | Reminders are on. | stays |  | result of the tap | setup.remindersAreOn |
| Settings › Your set-up (reminders) | Reminders are blocked in your phone settings. | stays |  | says where to fix it | setup.remindersBlocked |
| Settings › Your set-up (reminders) | Couldn't turn them on. Try again. | stays |  | error / why it failed, with fix | setup.remindersFailed |
| Settings › Your set-up (reminders) | On iPhone, add the app first: | stays |  | question or prompt to act on | setup.remindersIos |
| Settings › Your set-up (reminders) | Tap Share, then Add to Home Screen. | stays |  | tells what to do or what happened | setup.remindersIos1 |
| Settings › Your set-up (reminders) | Then open it from your home screen. | stays |  | tells what to do or what happened | setup.remindersIos2 |
| Settings › Your set-up (reminders) | Once a day at most. Not after singing. | stays |  | already on the reminders setting; says how the setting behaves | setup.remindersLine |
| Settings › Your set-up (reminders) | This browser can't send reminders. | stays |  | tells what to do or what happened | setup.remindersNoBrowser |
| Settings › Your set-up (reminders) | Turn off reminders | stays |  | button, label or value | setup.remindersOff |
| Settings › Your set-up (reminders) | Turn on reminders | stays |  | button, label or value | setup.remindersOn |
| Settings › Your set-up (reminders) | Pick a time first. | stays |  | error / why it failed, with fix | setup.remindersPick |
| Sing | Free sing | stays |  | button, label or value | sing.freeSing |
| Sing | Learn a song | stays |  | button, label or value | sing.learnSong |
| Sing | Sing | stays |  | button, label or value | sing.title |
| Sing | Recent | stays |  | heading: names the list under it (Build 15) | library.recent |
| Sing › Free sing | Sing | stays |  | button, label or value | free.back |
| Sing › Free sing | Compressor | stays |  | button, label or value | free.comp |
| Sing › Free sing | Evens your volume; slightly delays hearing yourself. | stays |  | describes the choice | free.compLine |
| Sing › Free sing | Echo | stays |  | button, label or value | free.echo |
| Sing › Free sing | Repeats your voice, fading away. | stays |  | describes the choice | free.echoLine |
| Sing › Free sing | Effects | stays |  | button, label or value | free.effects |
| Sing › Free sing | Heard with Hear yourself on, and on playback. | stays |  | says how to hear the effect | free.effectsWhen |
| Sing › Free sing | EQ | stays |  | button, label or value | free.eq |
| Sing › Free sing | Makes your voice warmer or brighter. | stays |  | describes the choice | free.eqLine |
| Sing › Free sing | Brighter | stays |  | button, label or value | free.fx.bright |
| Sing › Free sing | Small club | stays |  | button, label or value | free.fx.club |
| Sing › Free sing | Bouncy | stays |  | button, label or value | free.fx.eighth |
| Sing › Free sing | As it is | stays |  | button, label or value | free.fx.flat |
| Sing › Free sing | Gentle | stays |  | button, label or value | free.fx.gentle |
| Sing › Free sing | Big hall | stays |  | button, label or value | free.fx.hall |
| Sing › Free sing | Long | stays |  | button, label or value | free.fx.long |
| Sing › Free sing | Moderate | stays |  | button, label or value | free.fx.moderate |
| Sing › Free sing | Off | stays |  | button, label or value | free.fx.off |
| Sing › Free sing | Small room | stays |  | button, label or value | free.fx.room |
| Sing › Free sing | Quick | stays |  | button, label or value | free.fx.slap |
| Sing › Free sing | Strong | stays |  | button, label or value | free.fx.strong |
| Sing › Free sing | Like a phone | stays |  | button, label or value | free.fx.telephone |
| Sing › Free sing | Warmer | stays |  | button, label or value | free.fx.warm |
| Sing › Free sing | Hide sound | stays |  | button, label or value | free.hideSound |
| Sing › Free sing | Hide your takes | stays |  | button, label or value | free.hideTakes |
| Sing › Free sing | Keep it | stays |  | button, label or value | free.keep |
| Sing › Free sing | Kept: {name} | stays |  | result of the tap | free.kept |
| Sing › Free sing | No microphone found, so nothing can be heard. | stays |  | error / why it failed, with fix | free.micMissing |
| Sing › Free sing | Mic blocked. Allow it in Chrome's site settings. | stays |  | error / why it failed, with fix | free.micRefused |
| Sing › Free sing | Name | stays |  | button, label or value | free.name |
| Sing › Free sing | – | stays |  | button, label or value | free.noNote |
| Sing › Free sing | No takes kept yet. | stays |  | tells what to do or what happened | free.noTakes |
| Sing › Free sing | Dashed line: the take you sing over. | stays |  | key to read the graph | free.overKey |
| Sing › Free sing | Singing over: {name} | stays |  | shows data the singer reads | free.overNow |
| Sing › Free sing | Sing on your own | stays |  | button, label or value | free.overStop |
| Sing › Free sing | Sing to see your note | stays |  | tells what to do | free.readNone |
| Sing › Free sing | Save | stays |  | button, label or value | free.save |
| Sing › Free sing | Sound | stays |  | button, label or value | free.sound |
| Sing › Free sing | Start | stays |  | button, label or value | free.start |
| Sing › Free sing | Stop | stays |  | button, label or value | free.stop |
| Sing › Free sing | Length {length} | stays |  | shows data the singer reads | free.takeLength |
| Sing › Free sing | Take volume | stays |  | button, label or value | free.takeVolume |
| Sing › Free sing | Your takes | stays |  | button, label or value | free.takes |
| Sing › Free sing | Throw away | stays |  | button, label or value | free.throwAway |
| Sing › Free sing | Take thrown away. | stays |  | result of the tap | free.thrown |
| Sing › Free sing | Free sing | stays |  | button, label or value | free.title |
| Sing › Free sing | Reverb | stays |  | button, label or value | free.verb |
| Sing › Free sing | Sounds like you're in a bigger room. | stays |  | describes the choice | free.verbLine |
| Sing › Free sing | Your note | stays |  | button, label or value | free.yourNote |
| Sing › Free sing / Learn a song (song screen) | No microphone found. The song still plays. | stays |  | error / why it failed, with fix | song.micMissing |
| Sing › Free sing / Learn a song (song screen) | Mic blocked. Allow it in Chrome's site settings. | stays |  | error / why it failed, with fix | song.micRefused |
| Sing › Free sing / Learn a song (song screen) | Hear it | stays |  | button, label or value | take.hear |
| Sing › Free sing / Learn a song (song screen) | Stop | stays |  | button, label or value | take.stop |
| Sing › Free sing / Learn a song (song screen) | Your take | stays |  | button, label or value | take.title |
| Sing › Free sing / Learn a song (song screen) | Undo | stays |  | button, label or value | take.undo |
| Sing › Free sing / Learn a song (song screen) +1 more | Hear yourself volume | stays |  | button, label or value | song.hearVolume |
| Sing › Free sing / Learn a song › Practice a line +2 more | The singer's notes, and yours | stays |  | accessible name of the note map | song.map |
| Sing › Free sing / Learn a song › Practice a line +3 more | Hear yourself | stays |  | button, label or value | song.hearYourself |
| Sing › Free sing / takes-full note | Saving takes needs a paid plan. | stays |  | tells what to do or what happened | billing.limitFreeSing |
| Sing › Practice a part | Practice a part | stays |  | button, label or value | part.back |
| Sing › Practice a part | Sing | stays |  | button, label or value | part.backSing |
| Sing › Practice a part | The part: {from} to {to} | stays |  | shows data the singer reads | part.edges |
| Sing › Practice a part | End | stays |  | button, label or value | part.end |
| Sing › Practice a part | Couldn't get the part ready. Try again. | stays |  | error / why it failed, with fix | part.failed |
| Sing › Practice a part | Key | stays |  | button, label or value | part.key |
| Sing › Practice a part | Key down | stays |  | button, label or value | part.keyDown |
| Sing › Practice a part | {n} down | stays |  | shows data the singer reads | part.keyDownBy |
| Sing › Practice a part | Original key | stays |  | button, label or value | part.keyOriginal |
| Sing › Practice a part | {n} up | stays |  | shows data the singer reads | part.keyUp |
| Sing › Practice a part | Key up | stays |  | button, label or value | part.keyUpLabel |
| Sing › Practice a part | Your lyrics | stays |  | button, label or value | part.lyrics |
| Sing › Practice a part | Type or paste the words | stays |  | field hint | part.lyricsHint |
| Sing › Practice a part | Getting the part ready… {n}% | stays |  | progress of something running | part.making |
| Sing › Practice a part | End here | stays |  | button, label or value | part.markEnd |
| Sing › Practice a part | Start here | stays |  | button, label or value | part.markStart |
| Sing › Practice a part | Split this song in Learn a song first. | stays |  | error / why it failed, with fix | part.needsSplit |
| Sing › Practice a part | Split a song in Learn a song first. | stays |  | error / why it failed, with fix | part.none |
| Sing › Practice a part | {n}% | stays |  | shows data the singer reads | part.percent |
| Sing › Practice a part | Play the part | stays |  | button, label or value | part.play |
| Sing › Practice a part | Speed | stays |  | button, label or value | part.speed |
| Sing › Practice a part | Start | stays |  | button, label or value | part.start |
| Sing › Practice a part | Stop | stays |  | button, label or value | part.stop |
| Sing › Practice a part | {n} half steps down fits your range. | stays |  | shows data the singer reads | part.suggestDown |
| Sing › Practice a part | {n} half steps up fits your range. | stays |  | shows data the singer reads | part.suggestUp |
| Sing › Practice a part | One half step down fits your range. | stays |  | shows data the singer reads (Build 20: one, not "1 half steps") | part.suggestDownOne |
| Sing › Practice a part | One half step up fits your range. | stays |  | shows data the singer reads (Build 20) | part.suggestUpOne |
| Sing › Practice a part | Use it | stays |  | button, label or value | part.suggestUse |
| Sing › Practice a part | Sing the whole song | stays |  | button, label or value | part.whole |
| Sing › Practice a part / Sing | Practice a part | stays |  | button, label or value | part.title |
| singing control bar | Close | stays |  | button, label or value | train.close |
| singing control bar | Singing controls | stays |  | accessible label | train.controls |
| singing control bar | Pause | stays |  | button, label or value | train.pause |
| singing control bar | Restart | stays |  | button, label or value | train.restart |
| singing control bar | Resume | stays |  | button, label or value | train.resume |
| singing screens (wireless note) | Wireless headphones add delay. Wired ones are better. | stays |  | says to switch headphones | sound.wireless |
| sliders | {n}% | stays |  | shows data the singer reads | song.percent |
| Sound settings sheet | Any octave | stays |  | button, label or value | train.anyOctave |
| Sound settings sheet | Sing on | stays |  | button, label or value | train.vowel |
| Sound settings sheet | "{v}" | stays |  | shows data the singer reads | train.vowelIs |
| sound-trouble box | Sound didn't start. | stays |  | error / why it failed, with fix | song.soundBlocked |
| sound-trouble box | It didn't load. Tap Start to try again. | stays |  | error / why it failed, with fix | song.soundLoad |
| sound-trouble box | Sound stopped. Tap Start to carry on. | stays |  | tells what to do or what happened | song.soundStalled |
| sound-trouble box | Tap Start again to play. | stays |  | tells what to do or what happened | song.soundTap |
| sound-trouble box | Reload the app. | stays |  | tells what to do or what happened | song.step1 |
| sound-trouble box | Unplug headphones, then reload. | stays |  | tells what to do or what happened | song.step2 |
| sound-trouble box | Close Chrome fully, then open it. | stays |  | tells what to do or what happened | song.step3 |
| sound-trouble box | Restart the phone. | stays |  | tells what to do or what happened | song.step4 |
| sound-trouble box | If it still won't play, in order: | stays |  | heading for fix steps | song.stepsTitle |
| Tab bar | Sections | stays |  | accessible label | app.tabsLabel |
| Tab bar / back buttons | Home | stays |  | button, label or value | tabs.home |
| Tab bar / back buttons | Learn | stays |  | button, label or value | tabs.learn |
| Tab bar / back buttons | Sing | stays |  | button, label or value | tabs.sing |
| Tab bar / back buttons | Train | stays |  | button, label or value | tabs.train |
| takes-full note | OK | stays |  | button, label or value | billing.ok |
| takes-full note | Your plan keeps {n} takes. | stays |  | shows data the singer reads | billing.takesFull |
| The start | Test into {name} | stays |  | shows data the singer reads | singer.placeInto |
| The start | How much singing have you done? | stays |  | question or prompt to act on | welcome.expLine |
| The start | Couldn't save that to your account. Try again. | stays |  | error / why it failed, with fix | welcome.notSaved |
| The start | Next | stays |  | button: says what the tap does (Build 15) | home.next |
| The start | Done | stays |  | button: says what the tap does (Build 15) | home.done |
| The tour | Today's session starts here. | stays |  | Robert, 13 Dec: the tour points at each tab; says what the tab is for (Build 15) | tour.home |
| The tour | Warm-ups and exercises. | stays |  | says what the tab is for (Build 15) | tour.train |
| The tour | Lessons. | stays |  | says what the tab is for (Build 15) | tour.learn |
| The tour | Songs and Free sing. | stays |  | says what the tab is for (Build 15) | tour.sing |
| The tour | Your profile, progress and settings. | stays |  | says what your picture opens (Build 15) | tour.you |
| The tour | Ask Canta anything. | stays |  | says what the bubble is for (Build 15) | tour.canta |
| The tour | Next | stays |  | button: says what the tap does (Build 15) | tour.next |
| The tour | Skip | stays |  | button: says what the tap does (Build 15) | tour.skip |
| The tour | Done | stays |  | button: says what the tap does (Build 15) | tour.done |
| Train | Programs | stays |  | button, label or value | program.door |
| Train | Warm-ups | stays |  | label: names what it opens (Build 15) | train.warmups |
| Train | Exercises | stays |  | label: names what it opens (Build 15) | train.exercises |
| Train | Body | stays |  | label: names what it opens (Build 15) | train.warmGroups.body |
| Train | Lips and tongue | stays |  | label: names what it opens (Build 15) | train.warmGroups.lips |
| Train | Hum and slide | stays |  | label: names what it opens (Build 15) | train.warmGroups.hum |
| Train | Quiet only | stays |  | names the switch (Build 15) | train.quietOnly |
| Train / Home › Sessions | About {mins} min · {n} exercises | stays |  | shows data the singer reads | train.minsSteps |
| Train / Home › today's program card | Today | stays |  | button, label or value | train.today |
| Train › category | {from} to {to} | stays |  | shows data the singer reads | train.levelSpan |
| Train › category | Not measured yet | stays |  | button, label or value | train.notMeasured |
| Train › category | {lo} to {hi} | stays |  | shows data the singer reads | train.rangeIs |
| Train › category | {level} | goes |  | Train rows drop the difficulty line; a row shows the level it opens at (Robert, 14 Dec) (Build 16) | train.tagLine |
| Train › category | {level} · Quiet | goes |  | Train rows drop the difficulty line; Quiet is its own mark now (Robert, 14 Dec) (Build 16) | train.tagLineQuiet |
| Train › Day 1 versus now | Sing {ex} again, and keep it. | stays |  | shows data the singer reads | dayone.again |
| Train › Day 1 versus now | A take couldn't be loaded. Try again. | stays |  | error / why it failed, with fix | dayone.cant |
| Train › Day 1 versus now | Day 1: {v} | stays |  | shows data the singer reads | dayone.first |
| Train › Day 1 versus now | Sing {ex} | stays |  | shows data the singer reads | dayone.go |
| Train › Day 1 versus now | Hear both, one after the other | stays |  | tells what to do or what happened | dayone.hear |
| Train › Day 1 versus now | ✓ Your first take is kept. | stays |  | tells what to do or what happened | dayone.kept |
| Train › Day 1 versus now | not scored | stays |  | button, label or value | dayone.noScore |
| Train › Day 1 versus now | Now: {v} | stays |  | shows data the singer reads | dayone.now |
| Train › Day 1 versus now | {v}% right notes | stays |  | shows data the singer reads | dayone.pct |
| Train › Day 1 versus now | Day 1: keep a take of {ex}. | stays |  | shows data the singer reads | dayone.save |
| Train › Day 1 versus now | Sing it, then tap {save}. | stays |  | shows data the singer reads | dayone.saveHow |
| Train › Day 1 versus now | Stop | stays |  | button, label or value | dayone.stop |
| Train › Day 1 versus now | Day 1 versus now | stays |  | button, label or value | dayone.title |
| Train › exercise | Back to Today's session | stays |  | button, label or value; Build 15: was "Back to Coach me" (Robert's names, 13 Dec) | coachMe.back |
| Train › exercise | A new record here. | stays |  | tells what to do or what happened | records.newRecord |
| Train › exercise | Your record here: {pct}%. | stays |  | shows data the singer reads | records.record |
| Train › exercise | Stop whenever you like. | stays |  | instruction | stepLines.stopAny |
| Train › exercise | Stop when it stops feeling easy; you don't have to finish the climb. | stays |  | instruction | stepLines.stopEasy |
| Train › exercise | Your best: {s} seconds | stays |  | shows data the singer reads | train.best |
| Train › exercise | Your longest "ee", day by day | stays |  | tells what to do or what happened | train.byDay |
| Train › exercise | The Blue Danube | stays |  | button, label or value | train.cues.chord |
| Train › exercise | the start of The Star-Spangled Banner | stays |  | tells what to do or what happened | train.cues.chordDown |
| Train › exercise | the first jump in Twinkle, Twinkle | stays |  | tells what to do or what happened | train.cues.fifth |
| Train › exercise | The Flintstones | stays |  | button, label or value | train.cues.fifthDown |
| Train › exercise | Here Comes the Bride | stays |  | button, label or value | train.cues.fourth |
| Train › exercise | the first jump in Somewhere Over the Rainbow | stays |  | tells what to do or what happened | train.cues.octave |
| Train › exercise | My Bonnie Lies Over the Ocean | stays |  | tells what to do or what happened | train.cues.sixth |
| Train › exercise | the first jump in Happy Birthday | stays |  | tells what to do or what happened | train.cues.step |
| Train › exercise | Mary Had a Little Lamb | stays |  | button, label or value | train.cues.stepDown |
| Train › exercise | Oh When the Saints | stays |  | button, label or value | train.cues.third |
| Train › exercise | Swing Low, Sweet Chariot | stays |  | button, label or value | train.cues.thirdDown |
| Train › exercise | Pause, throat open | stays |  | button, label or value | train.cycleHold |
| Train › exercise | Breathe in, low and silent | stays |  | button, label or value | train.cycleIn |
| Train › exercise | Breathe out, ribs in last | stays |  | button, label or value | train.cycleOut |
| Train › exercise | Round {k}: counts of {c} | stays |  | shows data the singer reads | train.cycleRound |
| Train › exercise | {date}: {s} s | stays |  | shows data the singer reads | train.dayIs |
| Train › exercise | Done | stays |  | button, label or value | train.done |
| Train › exercise | Take thrown away. | stays |  | result of the tap | train.draftGone |
| Train › exercise | Take saved. | stays |  | result of the tap | train.draftSaved |
| Train › exercise | Throw it away | stays |  | button, label or value | train.draftThrow |
| Train › exercise | Your last take here wasn't saved. | stays |  | tells what to do or what happened | train.draftWaiting |
| Train › exercise | End session | stays |  | button, label or value | train.endSession |
| Train › exercise | First tries, on average: {how} | stays |  | shows data the singer reads | train.firstAvg |
| Train › exercise | Your first time, so this is your best. | stays |  | tells what to do or what happened | train.firstBest |
| Train › exercise | First try on the note: {k} of {n} | stays |  | shows data the singer reads | train.firstTry |
| Train › exercise | Slide low to high and back. | stays |  | tells what to do or what happened | train.glide |
| Train › exercise | Goal: {s} s | stays |  | shows data the singer reads | train.goalIs |
| Train › exercise | Take your time. Tap Done when finished. | stays |  | instruction | train.guided |
| Train › exercise | {s} seconds | stays |  | shows data the singer reads | train.held |
| Train › exercise | Held | stays |  | button, label or value | train.heldIt |
| Train › exercise | How to do it | stays |  | button, label or value | train.howTo |
| Train › exercise | Which shapes | stays |  | button, label or value | train.jumpLevel |
| Train › exercise | {r} a second | stays |  | shows data the singer reads | train.lastSpeed |
| Train › exercise | {line} (last time {was}) | stays |  | shows data the singer reads | train.lastTime |
| Train › exercise | {c} cents | stays |  | shows data the singer reads | train.lastWidth |
| Train › exercise | Level | stays |  | accessible label | train.level |
| Train › exercise | Not scored. The line was there to watch. | stays |  | says why no score | train.lineOnly |
| Train › exercise | {a} and {b} | stays |  | shows data the singer reads | train.listAnd |
| Train › exercise | More about this | stays |  | button, label or value | train.moreAbout |
| Train › exercise | a bit off | stays |  | button, label or value | train.near.bitOff |
| Train › exercise | close | stays |  | button, label or value | train.near.close |
| Train › exercise | far off | stays |  | button, label or value | train.near.farOff |
| Train › exercise | very close | stays |  | button, label or value | train.near.veryClose |
| Train › exercise | You'll need | stays |  | button, label or value | train.need |
| Train › exercise | A new best. | stays |  | tells what to do or what happened | train.newBest |
| Train › exercise | Next: {name} | stays |  | shows data the singer reads | train.next |
| Train › exercise | Next | stays |  | button, label or value | train.nextOne |
| Train › exercise | Do Steady hiss once to set your goal. | stays |  | tells what to do or what happened | train.noGoal |
| Train › exercise | Not scored: no microphone. | goes | Build 19: with no mic the result says one line, "Done, not scored: no microphone." (step.doneNoScore) | error / why it failed, with fix | train.noMicScore |
| Train › exercise | no wobble | stays |  | button, label or value | train.noPart |
| Train › exercise | No regular wobble on the held notes. | stays |  | tells what to do or what happened | train.noWobble |
| Train › exercise | Too noisy to score. Try somewhere quieter. | stays |  | error / why it failed, with fix | train.noisy |
| Train › exercise | Not scored. Nothing here can be measured. | stays |  | error / why it failed, with fix | train.notScored |
| Train › exercise | Note {i} of {n} | stays |  | shows data the singer reads | train.noteOf |
| Train › exercise | {note} {s} s | stays |  | shows data the singer reads | train.noteSecs |
| Train › exercise | {hits} of {n} notes | stays |  | shows data the singer reads | train.notesHit |
| Train › exercise | Nothing sung, so nothing scored. | stays |  | error / why it failed, with fix | train.nothingSung |
| Train › exercise | {pct}% of the notes on pitch | stays |  | shows data the singer reads | train.onPitch |
| Train › exercise | start {a}; middle {b}; end {c} | stays |  | shows data the singer reads | train.overHold |
| Train › exercise | {note}: {what} | stays |  | shows data the singer reads | train.perRound |
| Train › exercise | Your range: {lo} to {hi} | stays |  | shows data the singer reads | train.rangeFound |
| Train › exercise | Now your highest comfortable note. | stays |  | tells what to do or what happened | train.rangeHigh |
| Train › exercise | Sing your lowest comfortable note on "ooh". | stays |  | tells what to do or what happened | train.rangeLow |
| Train › exercise | Was {lo} to {hi}. | stays |  | shows data the singer reads | train.rangeWas |
| Train › exercise | Keep your chin level. | stays |  | tells what to do or what happened | train.remind.chin |
| Train › exercise | Keep your face still. | stays |  | tells what to do or what happened | train.remind.face |
| Train › exercise | Let your jaw hang loose. | stays |  | tells what to do or what happened | train.remind.jaw |
| Train › exercise | Keep your neck and shoulders loose. | stays |  | tells what to do or what happened | train.remind.neck |
| Train › exercise | Let your tongue rest. | stays |  | tells what to do or what happened | train.remind.tongue |
| Train › exercise | Open tall, not wide. | stays |  | tells what to do or what happened | train.remind.wide |
| Train › exercise | That slide didn't come to rest on a note. | stays |  | error / why it failed, with fix | train.restNone.0 |
| Train › exercise | Try again and let it settle. | stays |  | error / why it failed, with fix | train.restNone.1 |
| Train › exercise | Your slides came to rest on {notes}. | stays |  | shows data the singer reads | train.restResult |
| Train › exercise | Slide {k}: came to rest on {note}. | stays |  | shows data the singer reads | train.restSlide |
| Train › exercise | You're doing it right when | stays |  | button, label or value | train.right |
| Train › exercise | Counted: the {k} of {n} rounds you sang. | stays |  | shows data the singer reads | train.roundsSung |
| Train › exercise | Warm-up finished. | stays |  | tells what to do or what happened | train.routineDone |
| Train › exercise | How far through the exercise | stays |  | accessible label | train.rungs |
| Train › exercise | {s} s | stays |  | shows data the singer reads | train.secs |
| Train › exercise | Time to settle: {s} s on average | stays |  | shows data the singer reads | train.settleIn |
| Train › exercise | Once settled: {how} | stays |  | shows data the singer reads | train.settled |
| Train › exercise | Slide done | stays |  | button, label or value | train.slid |
| Train › exercise | {pct}% steady. Not quite held. | stays |  | shows data the singer reads | train.steadyNo |
| Train › exercise | {pct}% steady. Held. | stays |  | shows data the singer reads | train.steadyYes |
| Train › exercise | {name}, step {i} of {n} | stays |  | shows data the singer reads | train.step |
| Train › exercise | Step {step} of 4, round {k} of 2 | stays |  | shows data the singer reads | train.stepOf |
| Train › exercise | still two notes taking turns | stays |  | button, label or value | train.stillTurns |
| Train › exercise | Sung at {level} | stays |  | shows data the singer reads | train.sungAt |
| Train › exercise | Take saved | stays |  | result of the tap | train.takeSaved |
| Train › exercise | Chin lifting | stays |  | button, label or value | train.tension.chin |
| Train › exercise | Face or brow tensing | stays |  | button, label or value | train.tension.face |
| Train › exercise | Jaw tight | stays |  | button, label or value | train.tension.jaw |
| Train › exercise | Neck or shoulders tensing | stays |  | button, label or value | train.tension.neck |
| Train › exercise | Tongue tensing | stays |  | button, label or value | train.tension.tongue |
| Train › exercise | Mouth going wide | stays |  | button, label or value | train.tension.wide |
| Train › exercise | Tick where you felt tension. | stays |  | tells what to do or what happened | train.tensionHead |
| Train › exercise | Kept. Later exercises will remind you. | stays |  | result of the tap | train.tensionSaved |
| Train › exercise | Stops after a second of quiet. | stays |  | how to stop the timer | train.timedGo |
| Train › exercise | Starts timing at your first sound. | stays |  | how to start the timer | train.timedWait |
| Train › exercise | I can hear the tone. | stays |  | problem: mic hears the tone | train.toneHeard.0 |
| Train › exercise | Put your headphones in. | stays |  | fix: headphones in | train.toneHeard.1 |
| Train › exercise | Too quiet to score. Sing closer or louder. | stays |  | error / why it failed, with fix | train.tooQuiet |
| Train › exercise | Try again | stays |  | button, label or value | train.tryAgain |
| Train › exercise | Held on "ee": {times} | stays |  | shows data the singer reads | train.vfeHeld1 |
| Train › exercise | Held on "ol": {times} | stays |  | shows data the singer reads | train.vfeHeld4 |
| Train › exercise | Tap Next for the next one. | stays |  | tells what to do or what happened | train.waitNext |
| Train › exercise | Watch out for | stays |  | button, label or value | train.watchOut |
| Train › exercise | Why it helps | stays |  | button, label or value | train.whyHelps |
| Train › exercise | Your wobble on the held notes | stays |  | tells what to do or what happened | train.wobbleHead |
| Train › exercise | {r} a second, {c} cents | stays |  | shows data the singer reads | train.wobblePart |
| Train › exercise | Speed: {r} a second | stays |  | shows data the singer reads | train.wobbleSpeed |
| Train › exercise | Width: {c} cents, top to bottom | stays |  | shows data the singer reads | train.wobbleWidth |
| Train › exercise | Your takes | stays |  | button, label or value | train.yourTakes |
| Train › exercise (arp19) | The top note is bright, easy and on pitch, not shouted. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.arp19.right |
| Train › exercise (arp19) | Only after warming up. | stays |  | How to do it: what to do | about.arp19.steps.0 |
| Train › exercise (arp19) | Sing "nay" up the big climb and back, bright and light. | stays |  | How to do it: what to do | about.arp19.steps.1 |
| Train › exercise (arp19) | Let the brightness carry the top note; never push it. | stays |  | How to do it: what to do | about.arp19.steps.2 |
| Train › exercise (arp19) | Stop climbing when it stops being easy. | stays |  | How to do it: what to do | about.arp19.steps.3 |
| Train › exercise (arp19) | Pushing or shouting at the top, getting heavier as you climb, your jaw tightening, and sliding up into the top note. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.arp19.watch |
| Train › exercise (arp19) | It covers an octave and a half in one breath, so it shows whether your voice stays connected from low to high. The bright "nay" helps the top come easily. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.arp19.why |
| Train › exercise (arp19) | An octave and a half, up and back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.arp19.goal |
| Train › exercise (arp19) | Stay bright and light at the top, never pushing. | stays |  | one line on how | ex.arp19.how |
| Train › exercise (arp19) | Octave-and-a-half arpeggio | stays |  | the exercise's name | ex.arp19.name |
| Train › exercise (arp19) | Big climb | stays |  | the plain line | ex.arp19.plain |
| Train › exercise (arp19) | nay | stays |  | the sound to sing, in the bubbles | ex.arp19.syl |
| Train › exercise (bends) | Each flick is quick and clean, and your line lands back on the same note every time. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.bends.right |
| Train › exercise (bends) | Sing "ah" on the note the piano gives you. | stays |  | How to do it: what to do | about.bends.steps.0 |
| Train › exercise (bends) | Flick to the very next note (a half step away) and straight back, as quick and light as you can. The piano shows you how. | stays |  | How to do it: what to do | about.bends.steps.1 |
| Train › exercise (bends) | Do four flicks, then hold the note. | stays |  | How to do it: what to do | about.bends.steps.2 |
| Train › exercise (bends) | The rounds switch between flicking up and flicking down. | stays |  | How to do it: what to do | about.bends.steps.3 |
| Train › exercise (bends) | Keep it quiet, and stay where your voice is comfortable. | stays |  | How to do it: what to do | about.bends.steps.4 |
| Train › exercise (bends) | Slow, smeary flicks, getting louder, and reaching for high notes. This isn't a range exercise. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.bends.watch |
| Train › exercise (bends) | Most runs are built from small, quick moves like this one. Getting one clean makes the longer ones easier. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.bends.why |
| Train › exercise (bends) | One note, a quick flick to its neighbor. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.bends.goal |
| Train › exercise (bends) | Flick to the next note and straight back, quick and light. | stays |  | one line on how | ex.bends.how |
| Train › exercise (bends) | Note bends | stays |  | the exercise's name | ex.bends.name |
| Train › exercise (bends) | ah | stays |  | the sound to sing, in the bubbles | ex.bends.syl |
| Train › exercise (blah) | Your jaw and tongue feel floppy and nothing feels held. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.blah.right |
| Train › exercise (blah) | Let your jaw hang loose and your tongue flop. | stays |  | How to do it: what to do | about.blah.steps.0 |
| Train › exercise (blah) | Sing a lazy "blah" on every note. | stays |  | How to do it: what to do | about.blah.steps.1 |
| Train › exercise (blah) | Sloppy is the point; don't tidy it up. | stays |  | How to do it: what to do | about.blah.steps.2 |
| Train › exercise (blah) | Doing it neatly. Neat is the opposite of the point. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.blah.watch |
| Train › exercise (blah) | A tongue-release drill in the same family as La-Ga — deliberately sloppy, so nothing in the tongue or jaw gets a chance to hold. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.blah.why |
| Train › exercise (blah) | A floppy "blah blah blah", jaw hanging. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.blah.goal |
| Train › exercise (blah) | Let your jaw and tongue flop, because sloppy is the point. | stays |  | one line on how | ex.blah.how |
| Train › exercise (blah) | Blah | stays |  | the exercise's name | ex.blah.name |
| Train › exercise (blah) | blah | stays |  | the sound to sing, in the bubbles | ex.blah.syl |
| Train › exercise (brighta) | You feel a gentle stretch the whole time, and the sound is bright and clear but not pushed. Nothing tightens as you go up. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.brighta.right |
| Train › exercise (brighta) | Stick out your tongue and hold the tip with the cloth. | stays |  | How to do it: what to do | about.brighta.steps.0 |
| Train › exercise (brighta) | If you can, watch in a mirror. Your tongue should stay out on every note. | stays |  | How to do it: what to do | about.brighta.steps.1 |
| Train › exercise (brighta) | Pull gently, just enough to feel a stretch at the back of your tongue. Don't yank. | stays |  | How to do it: what to do | about.brighta.steps.2 |
| Train › exercise (brighta) | Sing "a" as in "cat" on the five-note scale. | stays |  | How to do it: what to do | about.brighta.steps.3 |
| Train › exercise (brighta) | Make it bright and whiny, like a child complaining. | stays |  | How to do it: what to do | about.brighta.steps.4 |
| Train › exercise (brighta) | Start each note gently. Don't slam into it. | stays |  | How to do it: what to do | about.brighta.steps.5 |
| Train › exercise (brighta) | Go only as high as feels comfortable. | stays |  | How to do it: what to do | about.brighta.steps.6 |
| Train › exercise (brighta) | Hitting the vowel hard, losing the bright sound, yanking your tongue, and going past comfortable. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.brighta.watch |
| Train › exercise (brighta) | Holding the tongue out stops its root pulling on your voice box, and the bright "a" trains the part of your voice that cuts through. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.brighta.why |
| Train › exercise (brighta) | Find your bright, cutting tone, tongue out. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.brighta.goal |
| Train › exercise (brighta) | Stick out your tongue and hold the tip with the cloth. | stays |  | one line on how | ex.brighta.how |
| Train › exercise (brighta) | Tongue-out bright "a" | stays |  | the exercise's name | ex.brighta.name |
| Train › exercise (brighta) | A clean cloth, washcloth or paper towel. | stays |  | You'll need: what to have ready | ex.brighta.need |
| Train › exercise (brighta) | a | stays |  | the sound to sing, in the bubbles | ex.brighta.syl |
| Train › exercise (buzz) | You feel a tickle on your lip or teeth the whole time, and the buzz doesn't fade on the high notes. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.buzz.right |
| Train › exercise (buzz) | Rest your top teeth lightly on your bottom lip and make "vvv" with your voice. | stays |  | How to do it: what to do | about.buzz.steps.0 |
| Train › exercise (buzz) | Sing the pattern on that buzz. The rounds switch between vvv and zzz: for zzz, the tip of your tongue sits just behind your top teeth. | stays |  | How to do it: what to do | about.buzz.steps.1 |
| Train › exercise (buzz) | Keep the buzz steady from the first note to the last. | stays |  | How to do it: what to do | about.buzz.steps.2 |
| Train › exercise (buzz) | The buzz turning into a hiss with no note, pushing harder as you go up, and clenching your jaw. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.buzz.watch |
| Train › exercise (buzz) | Like the straw, the narrow buzz sends a little pressure back toward your vocal folds so they work with less effort. A steady buzz means steady air. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.buzz.why |
| Train › exercise (buzz) | A steady buzz, the air even. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.buzz.goal |
| Train › exercise (buzz) | Let your lips and teeth tickle, and keep the buzz even all the way. | stays |  | one line on how | ex.buzz.how |
| Train › exercise (buzz) | Buzzing | stays |  | the exercise's name | ex.buzz.name |
| Train › exercise (buzz) | vvv | stays |  | the sound to sing, in the bubbles | ex.buzz.syl |
| Train › exercise (buzz) | vvv | stays |  | the sounds to sing, in the bubbles | ex.buzz.syls.0 |
| Train › exercise (buzz) | zzz | stays |  | the sounds to sing, in the bubbles | ex.buzz.syls.1 |
| Train › exercise (bwoop) | You can hear the "w" in every "bwoop", every note is short and separate, and the high notes come out as easily and as quietly as the low ones. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.bwoop.right |
| Train › exercise (bwoop) | Sing a short, light "bwoop" on every note, like a bubble popping. | stays |  | How to do it: what to do | about.bwoop.steps.0 |
| Train › exercise (bwoop) | Say it in three quick parts: "b", then "woo", then "p". Don't skip the "w". It's "bwoop", not "boop". | stays |  | How to do it: what to do | about.bwoop.steps.1 |
| Train › exercise (bwoop) | Round your lips for the "woo" and close them again on the "p". | stays |  | How to do it: what to do | about.bwoop.steps.2 |
| Train › exercise (bwoop) | Leave a tiny gap between notes. Don't join them up. | stays |  | How to do it: what to do | about.bwoop.steps.3 |
| Train › exercise (bwoop) | Keep it quiet all the way. The top notes should be as light as the bottom ones. | stays |  | How to do it: what to do | about.bwoop.steps.4 |
| Train › exercise (bwoop) | The "w" dropping out so it turns into "boop", notes getting long or joining up, getting louder as you climb, and pushing for the top. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.bwoop.watch |
| Train › exercise (bwoop) | A short, light note is over before you can push on it, so it's a gentle way to visit your high notes. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.bwoop.why |
| Train › exercise (bwoop) | Short, light "bwoop"s bouncing toward your top. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.bwoop.goal |
| Train › exercise (bwoop) | Short, light, separate notes, each one a quick "bwoop". | stays |  | one line on how | ex.bwoop.how |
| Train › exercise (bwoop) | Bwoop | stays |  | the exercise's name | ex.bwoop.name |
| Train › exercise (bwoop) | bwoop | stays |  | the sound to sing, in the bubbles | ex.bwoop.syl |
| Train › exercise (cheekpuffs) | You hear a clear note, your cheeks stay puffed the whole time, pinching your nose changes nothing, and your shoulders keep making full circles. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.cheekpuffs.right |
| Train › exercise (cheekpuffs) | Puff out your cheeks and close your lips loosely. | stays |  | How to do it: what to do | about.cheekpuffs.steps.0 |
| Train › exercise (cheekpuffs) | Make a sound, letting the air out through your lips in a small, steady stream. It should be a real note, not just air. | stays |  | How to do it: what to do | about.cheekpuffs.steps.1 |
| Train › exercise (cheekpuffs) | Pinch your nose on and off. The sound shouldn't change. | stays |  | How to do it: what to do | about.cheekpuffs.steps.2 |
| Train › exercise (cheekpuffs) | Sing three notes up and back like this. | stays |  | How to do it: what to do | about.cheekpuffs.steps.3 |
| Train › exercise (cheekpuffs) | Roll your shoulders back in full, slow circles the whole time. | stays |  | How to do it: what to do | about.cheekpuffs.steps.4 |
| Train › exercise (cheekpuffs) | Blowing air with no note behind it, shrugging up and down instead of circling, and your shoulders stopping while you sing. Your cheeks going flat, and the air rushing out all at once. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.cheekpuffs.watch |
| Train › exercise (cheekpuffs) | Like the straw, puffed cheeks send a little pressure back toward your vocal folds so they work easily. The shoulder rolls stop your shoulders locking up. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.cheekpuffs.why |
| Train › exercise (cheekpuffs) | Keep rolling your shoulders. | stays |  | a cue while singing | ex.cheekpuffs.cue |
| Train › exercise (cheekpuffs) | The straw's easy feeling, without a straw. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.cheekpuffs.goal |
| Train › exercise (cheekpuffs) | Puff out your cheeks and close your lips loosely. | stays |  | one line on how | ex.cheekpuffs.how |
| Train › exercise (cheekpuffs) | Cheek puffs | stays |  | the exercise's name | ex.cheekpuffs.name |
| Train › exercise (cheekpuffs) | oo | stays |  | the sound to sing, in the bubbles | ex.cheekpuffs.syl |
| Train › exercise (chewhum) | Your jaw keeps chewing freely on every note, the hum doesn't break, and your jaw feels looser afterwards. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.chewhum.right |
| Train › exercise (chewhum) | Close your lips and hum. | stays |  | How to do it: what to do | about.chewhum.steps.0 |
| Train › exercise (chewhum) | Chew slowly while you hum, as if you had gum. | stays |  | How to do it: what to do | about.chewhum.steps.1 |
| Train › exercise (chewhum) | Start with a few slow slides from low to high and back. | stays |  | How to do it: what to do | about.chewhum.steps.2 |
| Train › exercise (chewhum) | Then hum the five-note scale with the piano, chewing all the way through. | stays |  | How to do it: what to do | about.chewhum.steps.3 |
| Train › exercise (chewhum) | A wobbly sound is fine. Being exactly on the note doesn't matter here. | stays |  | How to do it: what to do | about.chewhum.steps.4 |
| Train › exercise (chewhum) | Stopping the chewing on the high notes, pushing for the top, and worrying about how it sounds. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.chewhum.watch |
| Train › exercise (chewhum) | Chewing keeps your jaw moving on its own, so it stops gripping when you sing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.chewhum.why |
| Train › exercise (chewhum) | Keep chewing. | stays |  | a cue while singing | ex.chewhum.cue |
| Train › exercise (chewhum) | Loosen your jaw: hum as you chew. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.chewhum.goal |
| Train › exercise (chewhum) | Close your lips and hum. | stays |  | one line on how | ex.chewhum.how |
| Train › exercise (chewhum) | Chew and hum | stays |  | the exercise's name | ex.chewhum.name |
| Train › exercise (chewhum) | mmm | stays |  | the sound to sing, in the bubbles | ex.chewhum.syl |
| Train › exercise (chrom) | Every tiny step is its own note, not a smear. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.chrom.right |
| Train › exercise (chrom) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.chrom.steps.0 |
| Train › exercise (chrom) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.chrom.steps.1 |
| Train › exercise (chrom) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.chrom.steps.2 |
| Train › exercise (chrom) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.chrom.steps.3 |
| Train › exercise (chrom) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.chrom.steps.4 |
| Train › exercise (chrom) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. Half steps getting squashed together or skipped. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.chrom.watch |
| Train › exercise (chrom) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.chrom.why |
| Train › exercise (chrom) | Every tiny step up and back, clean. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.chrom.goal |
| Train › exercise (chrom) | Go slowly enough to place each tiny step, then speed up. | stays |  | one line on how | ex.chrom.how |
| Train › exercise (chrom) | Chromatic run | stays |  | the exercise's name | ex.chrom.name |
| Train › exercise (chrom) | Half-step run | stays |  | the plain line | ex.chrom.plain |
| Train › exercise (chrom) | my | stays |  | the sound to sing, in the bubbles | ex.chrom.syl |
| Train › exercise (demo) | Hear the sung note | stays |  | button, label or value | media.hear |
| Train › exercise (demo) | Demo | stays |  | button, label or value | media.watch |
| Train › exercise (descend) | One of the safest patterns there is. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.descend.care |
| Train › exercise (descend) | The bottom note sounds as light as the top one, and each note lands cleanly. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.descend.right |
| Train › exercise (descend) | Start the top note lightly on "oo", as if from above. | stays |  | How to do it: what to do | about.descend.steps.0 |
| Train › exercise (descend) | Come down the five notes, keeping that same light sound. | stays |  | How to do it: what to do | about.descend.steps.1 |
| Train › exercise (descend) | Don't let it get heavier as you go lower. | stays |  | How to do it: what to do | about.descend.steps.2 |
| Train › exercise (descend) | Letting weight creep back in on the way down. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.descend.watch |
| Train › exercise (descend) | Most people drag their heavy low voice upward, which is why they hit a ceiling. Starting high and light, and keeping that lightness on the way down, trains the part of your voice everyday speech never uses. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.descend.why |
| Train › exercise (descend) | Top down instead of bottom up. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.descend.goal |
| Train › exercise (descend) | Start light at the top and stay light coming down. | stays |  | one line on how | ex.descend.how |
| Train › exercise (descend) | Descending five-tone | stays |  | the exercise's name | ex.descend.name |
| Train › exercise (descend) | Five notes down | stays |  | the plain line | ex.descend.plain |
| Train › exercise (descend) | oo | stays |  | the sound to sing, in the bubbles | ex.descend.syl |
| Train › exercise (farinelli) | The breath in makes no sound, there's no click or pressure in your throat during the pause, and your ribs stay wide into the breath out. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.farinelli.right |
| Train › exercise (farinelli) | Breathe in silently for the count, low into your belly and lower ribs. | stays |  | How to do it: what to do | about.farinelli.steps.0 |
| Train › exercise (farinelli) | Pause for the count with your ribs still wide. Don't shut your breath off in your throat; just stop breathing in. | stays |  | How to do it: what to do | about.farinelli.steps.1 |
| Train › exercise (farinelli) | Breathe out silently for the count, keeping your ribs wide as long as you can. | stays |  | How to do it: what to do | about.farinelli.steps.2 |
| Train › exercise (farinelli) | Each round the counts get one longer. | stays |  | How to do it: what to do | about.farinelli.steps.3 |
| Train › exercise (farinelli) | A click or pressure in your throat during the pause, which means you've shut it off instead of pausing, and your chest collapsing the moment you breathe out. Stop if you get dizzy. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.farinelli.watch |
| Train › exercise (farinelli) | This trains the suspension — the moment between filling up and singing. Most breath problems are not lung capacity, they are the collapse that happens the instant you start. Holding the shape of the inhale while the air leaves is what singers mean by support. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.farinelli.why |
| Train › exercise (farinelli) | In for a count, pause, out. Silent. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.farinelli.goal |
| Train › exercise (farinelli) | Hold the breath with your throat open and ribs wide, nothing gripping. | stays |  | one line on how | ex.farinelli.how |
| Train › exercise (farinelli) | Farinelli breath | stays |  | the exercise's name | ex.farinelli.name |
| Train › exercise (farinelli) | Breath counts | stays |  | the plain line | ex.farinelli.plain |
| Train › exercise (farinelli) | silent | stays |  | the sound to sing, in the bubbles | ex.farinelli.syl |
| Train › exercise (gee) | Only useful if your tone is actually airy. If it is not, this is not your exercise. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.gee.care |
| Train › exercise (gee) | Each note starts clean and clear, not breathy, and it doesn't get loud. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.gee.right |
| Train › exercise (gee) | Sing "gee" on every note: the back of your tongue touches the roof of your mouth for the "g", then pops lightly into "ee". | stays |  | How to do it: what to do | about.gee.steps.0 |
| Train › exercise (gee) | Keep the pop light, not hard. | stays |  | How to do it: what to do | about.gee.steps.1 |
| Train › exercise (gee) | Let your tongue drop away from the roof of your mouth for the "ee". | stays |  | How to do it: what to do | about.gee.steps.2 |
| Train › exercise (gee) | If "gee" feels sticky, use "kee". | stays |  | How to do it: what to do | about.gee.steps.3 |
| Train › exercise (gee) | Making it loud and effortful. Letting the back of your tongue stay high for the vowel. Not sure if your voice is airy? Save a take and listen back; an airy voice sounds like breath mixed into the note. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.gee.watch |
| Train › exercise (gee) | The "g" builds a little pressure and lets it go, which helps your vocal folds meet cleanly. That's the fix for a breathy, airy tone. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.gee.why |
| Train › exercise (gee) | Firms up a breathy, leaky tone. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.gee.goal |
| Train › exercise (gee) | Let the back of your tongue pop lightly into the vowel. | stays |  | one line on how | ex.gee.how |
| Train › exercise (gee) | Gee | stays |  | the exercise's name; Build 15: was "Gee (or Kee)" (Robert's names, 13 Dec) | ex.gee.name |
| Train › exercise (gee) | gee | stays |  | the sound to sing, in the bubbles | ex.gee.syl |
| Train › exercise (goo) | The "oo" stays round, and the top note feels as easy as the bottom one. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.goo.right |
| Train › exercise (goo) | Round your lips and start each note with a light "g", opening into "oo". | stays |  | How to do it: what to do | about.goo.steps.0 |
| Train › exercise (goo) | Keep the sound round and easy, up and back. | stays |  | How to do it: what to do | about.goo.steps.1 |
| Train › exercise (goo) | Don't push the top note. | stays |  | How to do it: what to do | about.goo.steps.2 |
| Train › exercise (goo) | Your lips spreading toward "uh", pushing the top note, and a hard "g". | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.goo.watch |
| Train › exercise (goo) | The "g" helps your vocal folds meet cleanly, and the round "oo" keeps the sound light. Together they help a voice that flips or cracks on the way up stay connected. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.goo.why |
| Train › exercise (goo) | A round, easy sound up and back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.goo.goal |
| Train › exercise (goo) | Round your lips and let the back of your tongue lift lightly. | stays |  | one line on how | ex.goo.how |
| Train › exercise (goo) | Goo | stays |  | the exercise's name | ex.goo.name |
| Train › exercise (goo) | goo | stays |  | the sound to sing, in the bubbles | ex.goo.syl |
| Train › exercise (guh) | The top note sounds like the same voice as the bottom one, without a crack or a shout. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.guh.right |
| Train › exercise (guh) | Sing "guh" on every note, starting each with a light "g". | stays |  | How to do it: what to do | about.guh.steps.0 |
| Train › exercise (guh) | Keep your jaw loose and the vowel a relaxed "uh", as in "up". | stays |  | How to do it: what to do | about.guh.steps.1 |
| Train › exercise (guh) | Keep the same weight on the top note as the bottom: don't thin out and flip, and don't push. | stays |  | How to do it: what to do | about.guh.steps.2 |
| Train › exercise (guh) | Flipping to a thin, airy sound at the top, pushing the top note, and your jaw tightening. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.guh.watch |
| Train › exercise (guh) | The "g" helps your vocal folds stay together and the relaxed "uh" keeps your voice steady, so it can stay connected as it goes up. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.guh.why |
| Train › exercise (guh) | A warm sound, high and back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.guh.goal |
| Train › exercise (guh) | Keep your jaw loose and the sound the same weight at the top. | stays |  | one line on how | ex.guh.how |
| Train › exercise (guh) | Guh | stays |  | the exercise's name | ex.guh.name |
| Train › exercise (guh) | guh | stays |  | the sound to sing, in the bubbles | ex.guh.syl |
| Train › exercise (harm3) | Your line stays on your note while the piano holds its own. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.harm3.right |
| Train › exercise (harm3) | Listen to your note first: it plays alone. | stays |  | How to do it: what to do | about.harm3.steps.0 |
| Train › exercise (harm3) | Then the piano holds a note a third below. | stays |  | How to do it: what to do | about.harm3.steps.1 |
| Train › exercise (harm3) | Hold your own note on "oo" until its bubble ends. | stays |  | How to do it: what to do | about.harm3.steps.2 |
| Train › exercise (harm3) | Sliding down to the piano's note. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.harm3.watch |
| Train › exercise (harm3) | Holding your own part against another is the first step to singing harmony. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.harm3.why |
| Train › exercise (harm3) | Hold your note; the piano holds another. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.harm3.goal |
| Train › exercise (harm3) | Keep your breath steady and your note level. | stays |  | one line on how | ex.harm3.how |
| Train › exercise (harm3) | Harmony: thirds | stays |  | the exercise's name; Build 15: was "Hold over a third" (Robert's names, 13 Dec) | ex.harm3.name |
| Train › exercise (harm3) | oo | stays |  | the sound to sing, in the bubbles | ex.harm3.syl |
| Train › exercise (harm5) | Your line stays on your note while the piano holds its own. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.harm5.right |
| Train › exercise (harm5) | Listen to your note first: it plays alone. | stays |  | How to do it: what to do | about.harm5.steps.0 |
| Train › exercise (harm5) | Then the piano holds a note a fifth below. | stays |  | How to do it: what to do | about.harm5.steps.1 |
| Train › exercise (harm5) | Hold your own note on "oo" until its bubble ends. | stays |  | How to do it: what to do | about.harm5.steps.2 |
| Train › exercise (harm5) | Sliding down to the piano's note. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.harm5.watch |
| Train › exercise (harm5) | A fifth is wide and steady to sing against, so it's a good second step. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.harm5.why |
| Train › exercise (harm5) | Hold your note; the piano holds another. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.harm5.goal |
| Train › exercise (harm5) | Keep your breath steady and your note level. | stays |  | one line on how | ex.harm5.how |
| Train › exercise (harm5) | Harmony: fifths | stays |  | the exercise's name; Build 15: was "Hold over a fifth" (Robert's names, 13 Dec) | ex.harm5.name |
| Train › exercise (harm5) | oo | stays |  | the sound to sing, in the bubbles | ex.harm5.syl |
| Train › exercise (hiss) | Not a competition. If you feel light-headed, stop. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.hiss.care |
| Train › exercise (hiss) | The hiss sounds the same at the end as at the start, your shoulders stay down, and your time grows over the weeks. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.hiss.right |
| Train › exercise (hiss) | Stand or sit tall with your shoulders relaxed. | stays |  | How to do it: what to do | about.hiss.steps.0 |
| Train › exercise (hiss) | Breathe in low and wide, so your belly and lower ribs move, not your shoulders. | stays |  | How to do it: what to do | about.hiss.steps.1 |
| Train › exercise (hiss) | Let the air out on a quiet, even "sss", like a slow leak. | stays |  | How to do it: what to do | about.hiss.steps.2 |
| Train › exercise (hiss) | Keep the hiss the same strength from start to finish. Stop before you have to squeeze. | stays |  | How to do it: what to do | about.hiss.steps.3 |
| Train › exercise (hiss) | Shoulders rising on the way in. The hiss starting loud and dying — that means the ribs collapsed early. Squeezing the last bit out with the stomach, which teaches exactly the clamping you are trying to avoid. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.hiss.watch |
| Train › exercise (hiss) | The s is a tiny controlled leak, so almost no air escapes and you get a long, measurable exhale. More usefully, you can hear unevenness — a wobbly hiss means a wobbly airstream, which would have come out as a wobbly note. Silent breathing gives you no feedback at all; this does. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.hiss.why |
| Train › exercise (hiss) | One long, even hiss, timed. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.hiss.goal |
| Train › exercise (hiss) | Breathe in low and wide, then let the air out slow and even. | stays |  | one line on how | ex.hiss.how |
| Train › exercise (hiss) | Steady hiss | stays |  | the exercise's name | ex.hiss.name |
| Train › exercise (hiss) | sss | stays |  | the sound to sing, in the bubbles | ex.hiss.syl |
| Train › exercise (holdnote) | Your line stays inside the note for most of the hold and the screen says "Held". | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.holdnote.right |
| Train › exercise (holdnote) | Listen to the note. | stays |  | How to do it: what to do | about.holdnote.steps.0 |
| Train › exercise (holdnote) | Sing it back softly on "ooh" and settle onto it. | stays |  | How to do it: what to do | about.holdnote.steps.1 |
| Train › exercise (holdnote) | Hold it steady for the five seconds with slow, even breath. | stays |  | How to do it: what to do | about.holdnote.steps.2 |
| Train › exercise (holdnote) | Every third note is near the edge of your range; keep those extra soft. | stays |  | How to do it: what to do | about.holdnote.steps.3 |
| Train › exercise (holdnote) | Drifting flat as your breath runs out, wobbling on the edge notes, and getting louder to stay on. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.holdnote.watch |
| Train › exercise (holdnote) | Landing a note is half the job; staying on it is the other half. Long notes in songs show every wobble. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.holdnote.why |
| Train › exercise (holdnote) | Land on the note and stay. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.holdnote.goal |
| Train › exercise (holdnote) | Keep the breath slow and even so the note stays put. | stays |  | one line on how | ex.holdnote.how |
| Train › exercise (holdnote) | Hold the note | stays |  | the exercise's name | ex.holdnote.name |
| Train › exercise (holdnote) |  | stays |  | the sound to sing, in the bubbles | ex.holdnote.syl |
| Train › exercise (hum) | You feel a buzz around your nose, lips or cheeks, your jaw is loose behind the hum, and it stays soft. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.hum.right |
| Train › exercise (hum) | "mmm" rounds: lips gently together, teeth apart, jaw loose. | stays |  | How to do it: what to do | about.hum.steps.0 |
| Train › exercise (hum) | "nnn" rounds: tip of your tongue on the ridge behind your top teeth, lips slightly apart. | stays |  | How to do it: what to do | about.hum.steps.1 |
| Train › exercise (hum) | "ng" rounds, as at the end of "sing": the back of your tongue touches the roof of your mouth. | stays |  | How to do it: what to do | about.hum.steps.2 |
| Train › exercise (hum) | Keep every hum gentle and feel the buzz in your face. | stays |  | How to do it: what to do | about.hum.steps.3 |
| Train › exercise (hum) | Rest a fingertip under your chin, in the soft spot behind the bone. It should stay soft while you hum. | stays |  | How to do it: what to do | about.hum.steps.4 |
| Train › exercise (hum) | Clenching the jaw behind closed lips. Humming too loudly. The soft spot under your chin going hard or pushing down against your finger. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.hum.watch |
| Train › exercise (hum) | All three send the sound out through your nose instead of your mouth, which is the same gentle, low-pressure way of getting your folds going. They differ in where the block is: M at the lips is the mildest, NG at the back of the tongue is the strongest and is the classic siren sound. The strong buzz in your face makes resonance easy to feel. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.hum.why |
| Train › exercise (hum) | Three hums, blocking the mouth three ways. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.hum.goal |
| Train › exercise (hum) | Lips together, jaw loose, and feel the buzz in your face. | stays |  | one line on how | ex.hum.how |
| Train › exercise (hum) | Humming | stays |  | the exercise's name; Build 15: was "Humming: M, N, NG" (Robert's names, 13 Dec) | ex.hum.name |
| Train › exercise (hum) | mmm | stays |  | the sound to sing, in the bubbles | ex.hum.syl |
| Train › exercise (hum) | mmm | stays |  | the sounds to sing, in the bubbles | ex.hum.syls.0 |
| Train › exercise (hum) | nnn | stays |  | the sounds to sing, in the bubbles | ex.hum.syls.1 |
| Train › exercise (hum) | ng | stays |  | the sounds to sing, in the bubbles | ex.hum.syls.2 |
| Train › exercise (interval) | You land the jump on the first try more often, and your line settles quickly. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.interval.right |
| Train › exercise (interval) | Listen to the note. | stays |  | How to do it: what to do | about.interval.steps.0 |
| Train › exercise (interval) | Read the jump above the map, like "A fifth up". | stays |  | How to do it: what to do | about.interval.steps.1 |
| Train › exercise (interval) | Hear the second note in your head before you sing it. | stays |  | How to do it: what to do | about.interval.steps.2 |
| Train › exercise (interval) | Sing the first note softly, then move to the jump and land it. If you're off, slide onto it. | stays |  | How to do it: what to do | about.interval.steps.3 |
| Train › exercise (interval) | Guessing, overshooting the big jumps, and starting the first note off pitch, which throws the jump off too. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.interval.watch |
| Train › exercise (interval) | Songs are made of jumps from one note to the next. Hearing the jump in your head first, then landing it, is how you learn to sing a tune you've just heard. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.interval.why |
| Train › exercise (interval) | A note plays. Sing the jump from it. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.interval.goal |
| Train › exercise (interval) | Hear the jump in your head first, then land it cleanly. | stays |  | one line on how | ex.interval.how |
| Train › exercise (interval) | Sing the interval | stays |  | the exercise's name | ex.interval.name |
| Train › exercise (interval) |  | stays |  | the sound to sing, in the bubbles | ex.interval.syl |
| Train › exercise (laga) | If your jaw hinge clicks or aches, use a smaller opening. Never force it wide. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.laga.care |
| Train › exercise (laga) | Your chin doesn't move on any syllable. The syllables still sound clear and normal, even with the jaw still. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.laga.right |
| Train › exercise (laga) | Let your jaw drop open, loose and comfortable. | stays |  | How to do it: what to do | about.laga.steps.0 |
| Train › exercise (laga) | Rest a knuckle under your chin so you can feel if it moves. | stays |  | How to do it: what to do | about.laga.steps.1 |
| Train › exercise (laga) | Sing la-ga-la-ga-la, one syllable per note: the tip of your tongue makes "la", the back of your tongue makes "ga". | stays |  | How to do it: what to do | about.laga.steps.2 |
| Train › exercise (laga) | Only your tongue moves. Keep the rest of your face still too. | stays |  | How to do it: what to do | about.laga.steps.3 |
| Train › exercise (laga) | As the notes go higher, make more room by opening taller, not wider. | stays |  | How to do it: what to do | about.laga.steps.4 |
| Train › exercise (laga) | The jaw closing slightly on every consonant — universal at first, and exactly the habit being broken. Jutting the jaw forward instead of letting it drop back. Clenching it open: rigid is not the same as relaxed. Opening wider, smile-shaped, on the high notes. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.laga.watch |
| Train › exercise (laga) | In most people the jaw moves whenever the tongue does, and that gets in the way of the voice. "La" uses the tip of your tongue and "ga" the back, so switching quickly between them only works if your tongue moves on its own. Keeping your jaw still makes it do its own job. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.laga.why |
| Train › exercise (laga) | Free your tongue from your jaw. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.laga.goal |
| Train › exercise (laga) | Hang your jaw still, and a knuckle under your chin will feel it. | stays |  | one line on how | ex.laga.how |
| Train › exercise (laga) | Slack-jaw La-Ga | stays |  | the exercise's name | ex.laga.name |
| Train › exercise (laga) | A mirror, or just a knuckle under your chin. | stays |  | You'll need: what to have ready | ex.laga.need |
| Train › exercise (laga) | la | stays |  | the sound to sing, in the bubbles | ex.laga.syl |
| Train › exercise (laga) | la | stays |  | the sounds to sing, in the bubbles | ex.laga.syls.0 |
| Train › exercise (laga) | ga | stays |  | the sounds to sing, in the bubbles | ex.laga.syls.1 |
| Train › exercise (lipstongue) | Every word is clear, the sound doesn't stop between words, and the notes stay on pitch. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.lipstongue.right |
| Train › exercise (lipstongue) | Say the phrase slowly a few times before you sing it. | stays |  | How to do it: what to do | about.lipstongue.steps.0 |
| Train › exercise (lipstongue) | Sing it on the pattern, one syllable per note. | stays |  | How to do it: what to do | about.lipstongue.steps.1 |
| Train › exercise (lipstongue) | Make the consonants crisp with your lips and tongue; keep your jaw loose. | stays |  | How to do it: what to do | about.lipstongue.steps.2 |
| Train › exercise (lipstongue) | Keep the sound flowing between words, like one smooth line. | stays |  | How to do it: what to do | about.lipstongue.steps.3 |
| Train › exercise (lipstongue) | Start slowly. Speed comes later. | stays |  | How to do it: what to do | about.lipstongue.steps.4 |
| Train › exercise (lipstongue) | The sound cutting out on the consonants, your jaw chopping on every syllable, rushing until the words blur, and pushing the consonants from your throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.lipstongue.watch |
| Train › exercise (lipstongue) | Songs need clear words without breaking the line. These train your lips and tongue to move quickly while the sound keeps flowing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.lipstongue.why |
| Train › exercise (lipstongue) | Lips and tongue work; the tone flows. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.lipstongue.goal |
| Train › exercise (lipstongue) | Keep your lips and tongue quick and light while the air stays steady. | stays |  | one line on how | ex.lipstongue.how |
| Train › exercise (lipstongue) | Lips and tongue | stays |  | the exercise's name | ex.lipstongue.name |
| Train › exercise (lipstongue) | mom | stays |  | the sound to sing, in the bubbles | ex.lipstongue.syl |
| Train › exercise (lipstongue) | mom | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.0 |
| Train › exercise (lipstongue) | my | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.1 |
| Train › exercise (lipstongue) | made | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.2 |
| Train › exercise (lipstongue) | me | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.3 |
| Train › exercise (lipstongue) | mash | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.4 |
| Train › exercise (lipstongue) | my | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.5 |
| Train › exercise (lipstongue) | M | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.6 |
| Train › exercise (lipstongue) | and | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.7 |
| Train › exercise (lipstongue) | Ms | stays |  | the sounds to sing, in the bubbles | ex.lipstongue.syls.8 |
| Train › exercise (liptrill) | Very safe. Some people anatomically cannot trill their lips — use Raspberry slide, Tongue trill or Straw singing instead. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.liptrill.care |
| Train › exercise (liptrill) | The flutter keeps going on every note, including the top, and you hear a note, not just air. Your lips feel ticklish, not tight. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.liptrill.right |
| Train › exercise (liptrill) | Close your lips loosely and blow so they flutter, like a horse's "brrr". | stays |  | How to do it: what to do | about.liptrill.steps.0 |
| Train › exercise (liptrill) | Add your voice and keep the air steady so the flutter keeps going. | stays |  | How to do it: what to do | about.liptrill.steps.1 |
| Train › exercise (liptrill) | If your lips keep stopping, press a fingertip lightly into each cheek just beside the corners of your mouth and lift a little. | stays |  | How to do it: what to do | about.liptrill.steps.2 |
| Train › exercise (liptrill) | Follow the pattern. Let the top notes stay light. | stays |  | How to do it: what to do | about.liptrill.steps.3 |
| Train › exercise (liptrill) | The trill stalling at the top. That means the air stopped or the throat gripped. Tensing the lips instead of relaxing them. Going so breathy there is air but no tone. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.liptrill.watch |
| Train › exercise (liptrill) | Your lips make a little resistance in front of your voice, so your vocal folds need less push and meet more gently. The lips only keep fluttering if your air is steady, so it trains your breath too. It also smooths out the place where your voice flips. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.liptrill.why |
| Train › exercise (liptrill) | Add your voice to a lip flutter. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.liptrill.goal |
| Train › exercise (liptrill) | Keep your lips loose and the air steady so they keep fluttering. | stays |  | one line on how | ex.liptrill.how |
| Train › exercise (liptrill) | Lip trills | stays |  | the exercise's name | ex.liptrill.name |
| Train › exercise (liptrill) | brrr | stays |  | the sound to sing, in the bubbles | ex.liptrill.syl |
| Train › exercise (loo) | Your chin doesn't move, the notes join smoothly, and the "oo" stays round. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.loo.right |
| Train › exercise (loo) | Let your jaw hang slightly open and keep it still. | stays |  | How to do it: what to do | about.loo.steps.0 |
| Train › exercise (loo) | Sing "loo" on every note; only the tip of your tongue moves for each "l". | stays |  | How to do it: what to do | about.loo.steps.1 |
| Train › exercise (loo) | Keep the notes smooth and joined, like one long line. | stays |  | How to do it: what to do | about.loo.steps.2 |
| Train › exercise (loo) | Keep your lips gently rounded for the "oo". | stays |  | How to do it: what to do | about.loo.steps.3 |
| Train › exercise (loo) | The jaw closing a little on every L. That is the exact habit the slack-jaw exercise exists to break, and it is universal at first. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.loo.watch |
| Train › exercise (loo) | The "l" uses only the tip of your tongue, so a "loo" scale checks whether your tongue can move without your jaw, while the sound stays smooth from note to note. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.loo.why |
| Train › exercise (loo) | A smooth scale; only your tongue moves. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.loo.goal |
| Train › exercise (loo) | Keep your jaw still so only the tip of your tongue moves. | stays |  | one line on how | ex.loo.how |
| Train › exercise (loo) | Loo | stays |  | the exercise's name | ex.loo.name |
| Train › exercise (loo) | loo | stays |  | the sound to sing, in the bubbles | ex.loo.syl |
| Train › exercise (match) | Your line settles onto the note and stays there. Over the weeks you land closer on the first try and slide less. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.match.right |
| Train › exercise (match) | Listen to the note. | stays |  | How to do it: what to do | about.match.steps.0 |
| Train › exercise (match) | Sing it back on a soft "ooh". | stays |  | How to do it: what to do | about.match.steps.1 |
| Train › exercise (match) | Watch your line. Above the note? Slide down slowly. Below? Slide up slowly. Small steps; don't jump or guess. | stays |  | How to do it: what to do | about.match.steps.2 |
| Train › exercise (match) | When you're on it, hold it there. | stays |  | How to do it: what to do | about.match.steps.3 |
| Train › exercise (match) | Too high or low for you? Turn on Any octave and sing it an octave up or down. | stays |  | How to do it: what to do | about.match.steps.4 |
| Train › exercise (match) | Guessing or jumping around instead of sliding, singing loudly (soft makes it easier to hear yourself), and straining for a note when you could switch octave. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.match.watch |
| Train › exercise (match) | Most people who sing off pitch can hear fine; the link between ear and voice just isn't trained. Seeing your pitch while you sing gives your voice the feedback it's missing, and sliding in small steps trains the fine control that guessing never does. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.match.why |
| Train › exercise (match) | A note plays. Sing it and hold. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.match.goal |
| Train › exercise (match) | Listen first, then sing softly and settle right onto it. | stays |  | one line on how | ex.match.how |
| Train › exercise (match) | Match the note | stays |  | the exercise's name | ex.match.name |
| Train › exercise (match) |  | stays |  | the sound to sing, in the bubbles | ex.match.syl |
| Train › exercise (matchtone) | Sing "ooh" against it, softly. Your line stays hidden until the tone stops, so go by the wobble. | stays |  | How to do it at Advanced | about.matchtone.byLevel.3.steps.3 |
| Train › exercise (matchtone) | The wobble disappears, the sound feels smooth and settled, and your line sits on the note. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.matchtone.right |
| Train › exercise (matchtone) | Put your headphones in. | stays |  | How to do it: what to do | about.matchtone.steps.0 |
| Train › exercise (matchtone) | A plain tone plays. Your job: hear the wobble between your voice and the tone, and make it disappear. | stays |  | How to do it: what to do | about.matchtone.steps.1 |
| Train › exercise (matchtone) | Sing "ooh" against it, softly. | stays |  | How to do it: what to do | about.matchtone.steps.2 |
| Train › exercise (matchtone) | A wobble means you're slightly off. Slide slowly until it disappears and the sound is smooth. | stays |  | How to do it: what to do | about.matchtone.steps.3 |
| Train › exercise (matchtone) | Hold it there, smooth, until the tone stops. Then tap Next for the next one. | stays |  | How to do it: what to do | about.matchtone.steps.4 |
| Train › exercise (matchtone) | Singing too loudly to hear the tone, jumping instead of sliding, and skipping the headphones (the microphone would hear the tone). | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.matchtone.watch |
| Train › exercise (matchtone) | A plain tone has nothing in it to hide behind, so when you're slightly off you hear a wobble, and it vanishes when you're on. It teaches you to hear "in tune" without looking at the screen. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.matchtone.why |
| Train › exercise (matchtone) | Match a plain tone until the wobble disappears. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.matchtone.goal |
| Train › exercise (matchtone) | Put your headphones in. | stays |  | one line on how | ex.matchtone.how |
| Train › exercise (matchtone) | Lose the wobble | stays |  | the exercise's name; Build 15: was "Match the tone" (Robert's names, 13 Dec) | ex.matchtone.name |
| Train › exercise (matchtone) | Headphones. | stays |  | You'll need: what to have ready | ex.matchtone.need |
| Train › exercise (matchtone) | ooh | stays |  | the sound to sing, in the bubbles | ex.matchtone.syl |
| Train › exercise (mee) | The "ee" stays bright and clear on every note, your jaw stays loose, and the top notes don't turn shrill. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.mee.right |
| Train › exercise (mee) | Start each note on a soft hum of "m", then open to "ee". | stays |  | How to do it: what to do | about.mee.steps.0 |
| Train › exercise (mee) | Keep the "ee" bright, but don't spread it into a smile. | stays |  | How to do it: what to do | about.mee.steps.1 |
| Train › exercise (mee) | Let your jaw hang loose; your tongue rises for the "ee" by itself. | stays |  | How to do it: what to do | about.mee.steps.2 |
| Train › exercise (mee) | Keep the top notes light. | stays |  | How to do it: what to do | about.mee.steps.3 |
| Train › exercise (mee) | Spreading into a shrill smile. Clamping the jaw to get the tongue high — the tongue should do that on its own. "Ee" is also the hardest vowel to start cleanly, so be patient with it. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.mee.watch |
| Train › exercise (mee) | "Ee" is the vowel that most easily finds a clear, bright sound, which is why voice therapy often starts with it. The M in front keeps the start soft. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.mee.why |
| Train › exercise (mee) | A bright "ee", started softly. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.mee.goal |
| Train › exercise (mee) | Keep it bright without spreading into a smile, and let the jaw hang. | stays |  | one line on how | ex.mee.how |
| Train › exercise (mee) | Mee | stays |  | the exercise's name | ex.mee.name |
| Train › exercise (mee) | mee | stays |  | the sound to sing, in the bubbles | ex.mee.syl |
| Train › exercise (messa) | Do not take the loud part to maximum. This is about control at the edges, not peak volume. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.messa.care |
| Train › exercise (messa) | Your line stays flat on the note from soft to loud and back, and the quiet end is as steady as the start. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.messa.right |
| Train › exercise (messa) | Swell from soft to full and back while only the volume changes. | stays |  | How to do it: what to do | about.messa.steps.0 |
| Train › exercise (messa) | As it gets louder, let your belly and lower ribs do the work, not your throat. | stays |  | How to do it: what to do | about.messa.steps.1 |
| Train › exercise (messa) | Keep the note dead level. It tends to creep sharp as you get louder. | stays |  | How to do it: what to do | about.messa.steps.2 |
| Train › exercise (messa) | Going sharp on the way up and flat on the way down. The vibrato speeding up or vanishing. A lopsided shape — the quiet half on the way back down is the hard half. Breaking into a different register at the quiet end. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.messa.watch |
| Train › exercise (messa) | Getting louder usually pulls a note sharp. Learning to change only the volume shows your breath and your voice are working together. Only the volume should change; the note, its color and any vibrato stay put. | stays |  | behind "More about this" (tier two, 3 Nov); left there; reworded in Build 16 (was "Getting louder usually pulls a note sharp. Learning to chang") | about.messa.why |
| Train › exercise (messa) | Soft, loud, soft on one held note. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.messa.goal |
| Train › exercise (messa) | Swell from soft to full and back while only the volume changes. | stays |  | one line on how | ex.messa.how |
| Train › exercise (messa) | Messa di voce | stays |  | the exercise's name | ex.messa.name |
| Train › exercise (messa) | Soft, loud, soft | stays |  | the plain line | ex.messa.plain |
| Train › exercise (messa) | ah | stays |  | the sound to sing, in the bubbles | ex.messa.syl |
| Train › exercise (minor5) | You land the darker note exactly, not the plain one out of habit; the line shows if you sing it high. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.minor5.right |
| Train › exercise (minor5) | The third note is a half step lower than in the plain run, which gives it a darker, sadder sound. Listen to it before you sing. | stays |  | How to do it: what to do | about.minor5.steps.0 |
| Train › exercise (minor5) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.minor5.steps.1 |
| Train › exercise (minor5) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.minor5.steps.2 |
| Train › exercise (minor5) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.minor5.steps.3 |
| Train › exercise (minor5) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.minor5.steps.4 |
| Train › exercise (minor5) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.minor5.steps.5 |
| Train › exercise (minor5) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.minor5.watch |
| Train › exercise (minor5) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.minor5.why |
| Train › exercise (minor5) | The same run, with a darker middle. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.minor5.goal |
| Train › exercise (minor5) | Lean into the darker step and keep your jaw still. | stays |  | one line on how | ex.minor5.how |
| Train › exercise (minor5) | Five-note minor run | stays |  | the exercise's name | ex.minor5.name |
| Train › exercise (minor5) | my | stays |  | the sound to sing, in the bubbles | ex.minor5.syl |
| Train › exercise (mum) | Very safe. The best first exercise in most sessions. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.mum.care |
| Train › exercise (mum) | Nothing stiffens as the notes rise. Your head and shoulders keep moving through every repetition. The "uh" sounds the same on every note, and the top is no louder than the bottom. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.mum.right |
| Train › exercise (mum) | Sing "mum" on every note: lips closed on the M, open to a short "uh", close again. | stays |  | How to do it: what to do | about.mum.steps.0 |
| Train › exercise (mum) | Keep the hum buzzing in your lips as you open. | stays |  | How to do it: what to do | about.mum.steps.1 |
| Train › exercise (mum) | Start each note gently, and keep the vowel from drifting. | stays |  | How to do it: what to do | about.mum.steps.2 |
| Train › exercise (mum) | Say it the way you'd speak it, at talking volume. Don't get louder as the notes climb. | stays |  | How to do it: what to do | about.mum.steps.3 |
| Train › exercise (mum) | Keep your head loose and moving a little, and your shoulders rolling. | stays |  | How to do it: what to do | about.mum.steps.4 |
| Train › exercise (mum) | Don't worry about how it sounds yet. How free it feels is what counts. | stays |  | How to do it: what to do | about.mum.steps.5 |
| Train › exercise (mum) | A hard start. The vowel drifting toward "mam" or "mom" as you go up. That drift is a sign the outer neck and jaw muscles have started gripping. Also pressing the lips hard, which chokes it. Your head or shoulders freezing on the higher notes. Your chin lifting as the notes rise. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.mum.watch |
| Train › exercise (mum) | The closed M makes the sound start gently, since you can't slam into an M, and gives your voice a little resistance to work against. The M at the end lets you check the buzz is still there after the vowel. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.mum.why |
| Train › exercise (mum) | Keep your head loose and your shoulders rolling. | stays |  | a cue while singing | ex.mum.cue |
| Train › exercise (mum) | An easy hum to start the voice. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.mum.goal |
| Train › exercise (mum) | Keep the hum buzzing in your lips as you open. | stays |  | one line on how | ex.mum.how |
| Train › exercise (mum) | Mum | stays |  | the exercise's name | ex.mum.name |
| Train › exercise (mum) | mum | stays |  | the sound to sing, in the bubbles | ex.mum.syl |
| Train › exercise (nay) | This is supposed to sound ugly. Sharp, piercing, whiny, annoying. It is not a finished sound and you should not sing songs like this — it is a temporary tool to find a coordination, and you drop it once you have found it. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.nay.care |
| Train › exercise (nay) | It sounds unmistakably whiny and bright, and your voice gets louder without you pushing. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.nay.right |
| Train › exercise (nay) | First say "nay, nay, nay" out loud like a whiny little kid, and let your face act it out. | stays |  | How to do it: what to do | about.nay.steps.0 |
| Train › exercise (nay) | Then sing it on the pattern, one "nay" per note. | stays |  | How to do it: what to do | about.nay.steps.1 |
| Train › exercise (nay) | Keep it bright, not heavy. Ugly on purpose is fine. | stays |  | How to do it: what to do | about.nay.steps.2 |
| Train › exercise (nay) | Smile into it. This is the one exercise where a wide mouth is right. | stays |  | How to do it: what to do | about.nay.steps.3 |
| Train › exercise (nay) | Overdo the brat, not the volume. Too bratty works better than halfway. | stays |  | How to do it: what to do | about.nay.steps.4 |
| Train › exercise (nay) | Pushing, or making it heavy instead of bright — carrying chest weight up rather than letting the twang do the work. Forcing the nasal quality instead of letting it happen. Drifting into a darker or in-between version, or being polite with it. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.nay.watch |
| Train › exercise (nay) | The N starts your voice easily. The bratty sound narrows the space just above your vocal folds, which puts the sound right where ears are most sensitive, so your voice sounds much louder without more effort. That's why it helps you cross the break without shouting. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.nay.why |
| Train › exercise (nay) | A bright, bratty sound that rings. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.nay.goal |
| Train › exercise (nay) | Make it bright and nasal, never heavy, as you pass where your voice flips. | stays |  | one line on how | ex.nay.how |
| Train › exercise (nay) | Bratty Nay | stays |  | the exercise's name | ex.nay.name |
| Train › exercise (nay) | nay | stays |  | the sound to sing, in the bubbles | ex.nay.syl |
| Train › exercise (neckrelease) | Your neck and shoulders feel looser and nothing hurts. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.neckrelease.right |
| Train › exercise (neckrelease) | Knead the tops of your shoulders with both hands for a few seconds. | stays |  | How to do it: what to do | about.neckrelease.steps.0 |
| Train › exercise (neckrelease) | Tip your head toward one shoulder and breathe out slowly. Then the other side. | stays |  | How to do it: what to do | about.neckrelease.steps.1 |
| Train › exercise (neckrelease) | Tip your head toward the opposite armpit and let it hang there for three slow breaths. Then the other side. | stays |  | How to do it: what to do | about.neckrelease.steps.2 |
| Train › exercise (neckrelease) | Roll your shoulders back in a few slow circles. | stays |  | How to do it: what to do | about.neckrelease.steps.3 |
| Train › exercise (neckrelease) | Pulling hard, tipping your head back, and stretching into pain. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.neckrelease.watch |
| Train › exercise (neckrelease) | Tight neck and shoulder muscles pull on the area around your voice box. Loosening them first makes singing easier. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.neckrelease.why |
| Train › exercise (neckrelease) | Loosen your neck and shoulders. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.neckrelease.goal |
| Train › exercise (neckrelease) | Knead the tops of your shoulders with both hands for a few seconds. | stays |  | one line on how | ex.neckrelease.how |
| Train › exercise (neckrelease) | Neck and shoulder release | stays |  | the exercise's name | ex.neckrelease.name |
| Train › exercise (neckrelease) |  | stays |  | the sound to sing, in the bubbles | ex.neckrelease.syl |
| Train › exercise (ninetone) | Every note is clean and even, you reach the end without gasping, and the top isn't slower or louder. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.ninetone.right |
| Train › exercise (ninetone) | Take a low breath, then sing the whole scale up and back on "lah" in one breath. | stays |  | How to do it: what to do | about.ninetone.steps.0 |
| Train › exercise (ninetone) | Keep the air moving so each note is separate and even. | stays |  | How to do it: what to do | about.ninetone.steps.1 |
| Train › exercise (ninetone) | Don't slow down at the top; keep it light there. | stays |  | How to do it: what to do | about.ninetone.steps.2 |
| Train › exercise (ninetone) | If you run out of breath, pick a slower level. | stays |  | How to do it: what to do | about.ninetone.steps.3 |
| Train › exercise (ninetone) | Smearing notes together. Slowing down at the top. Accenting each note from the throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.ninetone.watch |
| Train › exercise (ninetone) | It's long enough to cross the place where your voice flips, and fast enough that you can't force each note. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.ninetone.why |
| Train › exercise (ninetone) | Nine notes up and back, one breath. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.ninetone.goal |
| Train › exercise (ninetone) | Keep the air flowing so every step stays separate and even. | stays |  | one line on how | ex.ninetone.how |
| Train › exercise (ninetone) | Nine-tone scale | stays |  | the exercise's name | ex.ninetone.name |
| Train › exercise (ninetone) | Nine-note scale | stays |  | the plain line | ex.ninetone.plain |
| Train › exercise (ninetone) | lah | stays |  | the sound to sing, in the bubbles | ex.ninetone.syl |
| Train › exercise (noo) | The "oo" stays round all the way up, and the top feels lighter, not heavier. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.noo.right |
| Train › exercise (noo) | Start each note on a light "n", with the tip of your tongue behind your top teeth, then open into "oo". | stays |  | How to do it: what to do | about.noo.steps.0 |
| Train › exercise (noo) | Round your lips fully, like a gentle kiss. | stays |  | How to do it: what to do | about.noo.steps.1 |
| Train › exercise (noo) | Keep the sound light as you climb. | stays |  | How to do it: what to do | about.noo.steps.2 |
| Train › exercise (noo) | The "oo" spreading toward "uh" as you climb, and making it so dark and hooty that it goes breathy. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.noo.watch |
| Train › exercise (noo) | The N starts the sound gently, and the "oo" takes weight off your voice. Use it when you've been pushing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.noo.why |
| Train › exercise (noo) | A gentle start into the roundest vowel. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.noo.goal |
| Train › exercise (noo) | Round your lips fully and keep the sound light as you climb. | stays |  | one line on how | ex.noo.how |
| Train › exercise (noo) | Noo | stays |  | the exercise's name | ex.noo.name |
| Train › exercise (noo) | noo | stays |  | the sound to sing, in the bubbles | ex.noo.syl |
| Train › exercise (octleap) | This is where people hurt themselves in a warm-up. Never do it first. If the top note cracks, go back to sirens rather than repeating the leap. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.octleap.care |
| Train › exercise (octleap) | The top note lands right on pitch without sliding up into it, and it's no louder than the bottom. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.octleap.right |
| Train › exercise (octleap) | Only do this after warming up, never first. | stays |  | How to do it: what to do | about.octleap.steps.0 |
| Train › exercise (octleap) | Sing a light "ma" on the low note. | stays |  | How to do it: what to do | about.octleap.steps.1 |
| Train › exercise (octleap) | Float up to the top note without reaching; think of it as the same size as the bottom one. | stays |  | How to do it: what to do | about.octleap.steps.2 |
| Train › exercise (octleap) | Come back down to the low note gently. | stays |  | How to do it: what to do | about.octleap.steps.3 |
| Train › exercise (octleap) | Reaching up for it, and sliding up into the top note instead of landing on it; your line shows the slide. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.octleap.watch |
| Train › exercise (octleap) | It trains your voice to jump a big distance and land cleanly, which songs ask for all the time, and it builds confidence at the top. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.octleap.why |
| Train › exercise (octleap) | Low note, jump the octave, land back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.octleap.goal |
| Train › exercise (octleap) | Stay light on the low note and float up without reaching. | stays |  | one line on how | ex.octleap.how |
| Train › exercise (octleap) | Octave leaps | stays |  | the exercise's name | ex.octleap.name |
| Train › exercise (octleap) | ma | stays |  | the sound to sing, in the bubbles | ex.octleap.syl |
| Train › exercise (octrep) | The classic overreach drill. Late in a session, and stop the half step before it gets effortful, not after. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.octrep.care |
| Train › exercise (octrep) | All four top notes are on pitch and sound the same; none gets louder or heavier. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.octrep.right |
| Train › exercise (octrep) | Only late in a session, after warming up. | stays |  | How to do it: what to do | about.octrep.steps.0 |
| Train › exercise (octrep) | Sing "buh" up to the top note and sing it four times. | stays |  | How to do it: what to do | about.octrep.steps.1 |
| Train › exercise (octrep) | Keep the fourth top note as easy as the first: same size, same weight. | stays |  | How to do it: what to do | about.octrep.steps.2 |
| Train › exercise (octrep) | Stop before a round feels effortful, not after. | stays |  | How to do it: what to do | about.octrep.steps.3 |
| Train › exercise (octrep) | Getting heavier or louder each repeat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.octrep.watch |
| Train › exercise (octrep) | A stamina test. The first top note is easy. The question is whether the fourth is. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.octrep.why |
| Train › exercise (octrep) | Up the octave, top note four times. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.octrep.goal |
| Train › exercise (octrep) | Keep the top as easy the last time as the first. | stays |  | one line on how | ex.octrep.how |
| Train › exercise (octrep) | Octave repeat | stays |  | the exercise's name | ex.octrep.name |
| Train › exercise (octrep) | buh | stays |  | the sound to sing, in the bubbles | ex.octrep.syl |
| Train › exercise (pattern card) | Hear the pattern | stays |  | button, label or value | train.hearPattern |
| Train › exercise (pattern card) | Stop | stays |  | button, label or value | train.stopPattern |
| Train › exercise (penta) | The skips land right on their notes, with no sliding into them. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.penta.right |
| Train › exercise (penta) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.penta.steps.0 |
| Train › exercise (penta) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.penta.steps.1 |
| Train › exercise (penta) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.penta.steps.2 |
| Train › exercise (penta) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.penta.steps.3 |
| Train › exercise (penta) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.penta.steps.4 |
| Train › exercise (penta) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.penta.watch |
| Train › exercise (penta) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.penta.why |
| Train › exercise (penta) | A skipping run, like a folk tune. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.penta.goal |
| Train › exercise (penta) | Let the skips land lightly, the breath flowing underneath. | stays |  | one line on how | ex.penta.how |
| Train › exercise (penta) | Pentatonic run | stays |  | the exercise's name | ex.penta.name |
| Train › exercise (penta) | Skipping run | stays |  | the plain line | ex.penta.plain |
| Train › exercise (penta) | my | stays |  | the sound to sing, in the bubbles | ex.penta.syl |
| Train › exercise (peterpiper) | Every word is clear, the sound doesn't stop between words, and the notes stay on pitch. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.peterpiper.right |
| Train › exercise (peterpiper) | Say the phrase slowly a few times before you sing it. | stays |  | How to do it: what to do | about.peterpiper.steps.0 |
| Train › exercise (peterpiper) | Sing it on the pattern, one syllable per note. | stays |  | How to do it: what to do | about.peterpiper.steps.1 |
| Train › exercise (peterpiper) | Make the consonants crisp with your lips and tongue; keep your jaw loose. | stays |  | How to do it: what to do | about.peterpiper.steps.2 |
| Train › exercise (peterpiper) | Keep the sound flowing between words, like one smooth line. | stays |  | How to do it: what to do | about.peterpiper.steps.3 |
| Train › exercise (peterpiper) | Start slowly. Speed comes later. | stays |  | How to do it: what to do | about.peterpiper.steps.4 |
| Train › exercise (peterpiper) | The sound cutting out on the consonants, your jaw chopping on every syllable, rushing until the words blur, and pushing the consonants from your throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.peterpiper.watch |
| Train › exercise (peterpiper) | Songs need clear words without breaking the line. These train your lips and tongue to move quickly while the sound keeps flowing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.peterpiper.why |
| Train › exercise (peterpiper) | Quick lips that never stop the sound. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.peterpiper.goal |
| Train › exercise (peterpiper) | Pop the lips lightly from the breath, never from the throat. | stays |  | one line on how | ex.peterpiper.how |
| Train › exercise (peterpiper) | Peter Piper | stays |  | the exercise's name | ex.peterpiper.name |
| Train › exercise (peterpiper) | Pe | stays |  | the sound to sing, in the bubbles | ex.peterpiper.syl |
| Train › exercise (peterpiper) | Pe | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.0 |
| Train › exercise (peterpiper) | ter | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.1 |
| Train › exercise (peterpiper) | Pi | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.2 |
| Train › exercise (peterpiper) | per | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.3 |
| Train › exercise (peterpiper) | picked | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.4 |
| Train › exercise (peterpiper) | a | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.5 |
| Train › exercise (peterpiper) | peck | stays |  | the sounds to sing, in the bubbles | ex.peterpiper.syls.6 |
| Train › exercise (pops) | Each consonant is crisp, the note stays the same, and nothing pushes from your throat. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.pops.right |
| Train › exercise (pops) | Sing "puh, buh, tuh, duh" on one note. | stays |  | How to do it: what to do | about.pops.steps.0 |
| Train › exercise (pops) | Make each consonant with a small puff from your lips or the tip of your tongue, not your throat. | stays |  | How to do it: what to do | about.pops.steps.1 |
| Train › exercise (pops) | Keep your jaw still and the notes short and light. | stays |  | How to do it: what to do | about.pops.steps.2 |
| Train › exercise (pops) | A grunt or click from your throat, your jaw bouncing, and getting louder. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.pops.watch |
| Train › exercise (pops) | A clean consonant at the start of a word lets the vowel after it start cleanly, without pushing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.pops.why |
| Train › exercise (pops) | Short, crisp consonants that start each note. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.pops.goal |
| Train › exercise (pops) | Release each consonant with a small puff of air, jaw still. | stays |  | one line on how | ex.pops.how |
| Train › exercise (pops) | Consonant pops | stays |  | the exercise's name | ex.pops.name |
| Train › exercise (pops) | puh | stays |  | the sound to sing, in the bubbles | ex.pops.syl |
| Train › exercise (pops) | puh | stays |  | the sounds to sing, in the bubbles | ex.pops.syls.0 |
| Train › exercise (pops) | buh | stays |  | the sounds to sing, in the bubbles | ex.pops.syls.1 |
| Train › exercise (pops) | tuh | stays |  | the sounds to sing, in the bubbles | ex.pops.syls.2 |
| Train › exercise (pops) | duh | stays |  | the sounds to sing, in the bubbles | ex.pops.syls.3 |
| Train › exercise (posture) | All three points touch the wall without strain, and away from it nothing feels held. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.posture.right |
| Train › exercise (posture) | Stand with your back to a wall so your heels, backside and the back of your head all touch it. | stays |  | How to do it: what to do | about.posture.steps.0 |
| Train › exercise (posture) | If your head only reaches the wall by lifting your chin, stop just short. | stays |  | How to do it: what to do | about.posture.steps.1 |
| Train › exercise (posture) | Notice how far back your head had to come. That's your neutral. | stays |  | How to do it: what to do | about.posture.steps.2 |
| Train › exercise (posture) | Step away and keep your ears over your shoulders. | stays |  | How to do it: what to do | about.posture.steps.3 |
| Train › exercise (posture) | Roll your shoulders back and let them drop. | stays |  | How to do it: what to do | about.posture.steps.4 |
| Train › exercise (posture) | Tuck your chin in slightly, then relax there. | stays |  | How to do it: what to do | about.posture.steps.5 |
| Train › exercise (posture) | Check back in now and then while you practice. | stays |  | How to do it: what to do | about.posture.steps.6 |
| Train › exercise (posture) | When you practice, prop your phone up at eye level so you're not looking down. | stays |  | How to do it: what to do | about.posture.steps.7 |
| Train › exercise (posture) | Your head poking forward, your chin lifting while you sing, and holding the posture stiffly. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.posture.watch |
| Train › exercise (posture) | A forward head pulls on the muscles around your voice box, and the pull gets worse when you sing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.posture.why |
| Train › exercise (posture) | Find an easy, neutral stance. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.posture.goal |
| Train › exercise (posture) | Stand with your back to a wall so your heels, backside and the back of your head all touch it. | stays |  | one line on how | ex.posture.how |
| Train › exercise (posture) | Posture check | stays |  | the exercise's name | ex.posture.name |
| Train › exercise (posture) | A wall. | stays |  | You'll need: what to have ready | ex.posture.need |
| Train › exercise (posture) |  | stays |  | the sound to sing, in the bubbles | ex.posture.syl |
| Train › exercise (pulses) | Your chest hand stays still when you breathe in, your belly hand moves in on each "ha", the breath refills by itself between bursts, and your throat doesn't grunt or squeeze. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.pulses.right |
| Train › exercise (pulses) | Put one hand on your chest and one on your belly, just below your ribs. | stays |  | How to do it: what to do | about.pulses.steps.0 |
| Train › exercise (pulses) | Breathe in so the belly hand moves out and the chest hand stays still. | stays |  | How to do it: what to do | about.pulses.steps.1 |
| Train › exercise (pulses) | Say short bursts of "ha, ha, ha, ha". | stays |  | How to do it: what to do | about.pulses.steps.2 |
| Train › exercise (pulses) | Feel your belly pull in on each "ha", then let it spring back out so the next breath comes in by itself. | stays |  | How to do it: what to do | about.pulses.steps.3 |
| Train › exercise (pulses) | Now move your chest hand to your lower back and try a firm "shh", as if quieting a room. Both hands should feel a kick. | stays |  | How to do it: what to do | about.pulses.steps.4 |
| Train › exercise (pulses) | Keep your shoulders and throat relaxed. Short and light, not loud. | stays |  | How to do it: what to do | about.pulses.steps.5 |
| Train › exercise (pulses) | Chest still lifting? Lie on your back with a book on your belly and breathe so the book rises. Then try again standing. | stays |  | How to do it: what to do | about.pulses.steps.6 |
| Train › exercise (pulses) | Pushing the sound from your throat (it sounds like a cough), your shoulders bouncing, and speeding up as you go. If you feel light-headed, slow down. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.pulses.watch |
| Train › exercise (pulses) | It wakes up the belly muscles that power your voice, and teaches a quick, easy refill between phrases. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.pulses.why |
| Train › exercise (pulses) | Short "ha-ha-ha" bursts from the belly. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.pulses.goal |
| Train › exercise (pulses) | Let your belly kick in for each burst, with shoulders and throat relaxed. | stays |  | one line on how | ex.pulses.how |
| Train › exercise (pulses) | Breath pulses | stays |  | the exercise's name | ex.pulses.name |
| Train › exercise (pulses) | ha | stays |  | the sound to sing, in the bubbles | ex.pulses.syl |
| Train › exercise (rangecheck) | Both notes feel easy enough to sing every day. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.rangecheck.right |
| Train › exercise (rangecheck) | Sit or stand comfortably. | stays |  | How to do it: what to do | about.rangecheck.steps.0 |
| Train › exercise (rangecheck) | When asked, sing your lowest comfortable note on "ooh" and hold it until the screen moves on. Comfortable means clear and easy, not your absolute bottom. | stays |  | How to do it: what to do | about.rangecheck.steps.1 |
| Train › exercise (rangecheck) | Then sing your highest comfortable note the same way: not a squeak or a strain. | stays |  | How to do it: what to do | about.rangecheck.steps.2 |
| Train › exercise (rangecheck) | Do it again every few weeks; your range often grows. | stays |  | How to do it: what to do | about.rangecheck.steps.3 |
| Train › exercise (rangecheck) | Pushing for an impressive top note, since every exercise uses this range and a strained top makes every exercise strain, and growling or whispering at the bottom. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.rangecheck.watch |
| Train › exercise (rangecheck) | Every exercise in Train fits itself to this range, so it's worth getting honest notes. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.rangecheck.why |
| Train › exercise (rangecheck) | Your lowest and highest comfortable notes. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.rangecheck.goal |
| Train › exercise (rangecheck) | Sing comfortably at your bottom and then your top, never straining. | stays |  | one line on how | ex.rangecheck.how |
| Train › exercise (rangecheck) | Find your range | stays |  | the exercise's name; Build 15: was "Range check" (Robert's names, 13 Dec) | ex.rangecheck.name |
| Train › exercise (rangecheck) | ooh | stays |  | the sound to sing, in the bubbles | ex.rangecheck.syl |
| Train › exercise (raspberry) | The raspberry keeps going all the way up and back, and it feels floppy and a bit silly. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.raspberry.right |
| Train › exercise (raspberry) | Let the tip of your tongue rest a little way out between your lips. | stays |  | How to do it: what to do | about.raspberry.steps.0 |
| Train › exercise (raspberry) | Blow so your lips and tongue flutter together, then add your voice. | stays |  | How to do it: what to do | about.raspberry.steps.1 |
| Train › exercise (raspberry) | Slide slowly from low to high and back. | stays |  | How to do it: what to do | about.raspberry.steps.2 |
| Train › exercise (raspberry) | Do three or four slides, then tap Done. | stays |  | How to do it: what to do | about.raspberry.steps.3 |
| Train › exercise (raspberry) | The flutter stopping at the top (your air stopped), pushing, and tensing your lips or tongue. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.raspberry.watch |
| Train › exercise (raspberry) | It gives the same gentle resistance as lip trills, and it's easier for many people. The loose tongue also relaxes the back of your tongue. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.raspberry.why |
| Train › exercise (raspberry) | A floppy raspberry, sliding up and back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.raspberry.goal |
| Train › exercise (raspberry) | Keep your tongue and lips loose and let the air do the work. | stays |  | one line on how | ex.raspberry.how |
| Train › exercise (raspberry) | Raspberry slide | stays |  | the exercise's name | ex.raspberry.name |
| Train › exercise (raspberry) | pbbb | stays |  | the sound to sing, in the bubbles | ex.raspberry.syl |
| Train › exercise (redleather) | Every word is clear, the sound doesn't stop between words, and the notes stay on pitch. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.redleather.right |
| Train › exercise (redleather) | Say the phrase slowly a few times before you sing it. | stays |  | How to do it: what to do | about.redleather.steps.0 |
| Train › exercise (redleather) | Sing it on the pattern, one syllable per note. | stays |  | How to do it: what to do | about.redleather.steps.1 |
| Train › exercise (redleather) | Make the consonants crisp with your lips and tongue; keep your jaw loose. | stays |  | How to do it: what to do | about.redleather.steps.2 |
| Train › exercise (redleather) | Keep the sound flowing between words, like one smooth line. | stays |  | How to do it: what to do | about.redleather.steps.3 |
| Train › exercise (redleather) | Start slowly. Speed comes later. | stays |  | How to do it: what to do | about.redleather.steps.4 |
| Train › exercise (redleather) | The sound cutting out on the consonants, your jaw chopping on every syllable, rushing until the words blur, and pushing the consonants from your throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.redleather.watch |
| Train › exercise (redleather) | Songs need clear words without breaking the line. These train your lips and tongue to move quickly while the sound keeps flowing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.redleather.why |
| Train › exercise (redleather) | Clear words at speed, the tone unbroken. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.redleather.goal |
| Train › exercise (redleather) | Move your tongue tip lightly and keep the air flowing through the words. | stays |  | one line on how | ex.redleather.how |
| Train › exercise (redleather) | Red leather | stays |  | the exercise's name | ex.redleather.name |
| Train › exercise (redleather) | red | stays |  | the sound to sing, in the bubbles | ex.redleather.syl |
| Train › exercise (redleather) | red | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.0 |
| Train › exercise (redleather) | lea | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.1 |
| Train › exercise (redleather) | ther | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.2 |
| Train › exercise (redleather) | yel | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.3 |
| Train › exercise (redleather) | low | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.4 |
| Train › exercise (redleather) | lea | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.5 |
| Train › exercise (redleather) | ther | stays |  | the sounds to sing, in the bubbles | ex.redleather.syls.6 |
| Train › exercise (restnote) | The "hmm" feels as easy as a sigh, and your three slides come to rest on the same note or the one next to it. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.restnote.right |
| Train › exercise (restnote) | Close your lips and sigh out an easy "hmm", as if you're thinking something over. Let it slide down until it comes to rest. Don't steer it. | stays |  | How to do it: what to do | about.restnote.steps.0 |
| Train › exercise (restnote) | Do that two more times, starting each one a little higher, with a pause in between. After each one, the screen shows the note you came to rest on. | stays |  | How to do it: what to do | about.restnote.steps.1 |
| Train › exercise (restnote) | On the last one, hold that note and let your jaw drop open to "ah". Keep it just as easy. | stays |  | How to do it: what to do | about.restnote.steps.2 |
| Train › exercise (restnote) | Tap Done. | stays |  | How to do it: what to do | about.restnote.steps.3 |
| Train › exercise (restnote) | Sliding so low that the sound turns gravelly or pressed. Stop where it's still easy. Don't aim for a note; let your voice choose. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.restnote.watch |
| Train › exercise (restnote) | An easy "hmm" shows you what singing with no extra effort feels like, and the note it comes to rest on is a relaxed place to start from. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.restnote.why |
| Train › exercise (restnote) | Hum, slide down, find where your voice rests. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.restnote.goal |
| Train › exercise (restnote) | Hum, let it slide down, and see where it comes to rest. | stays |  | one line on how | ex.restnote.how |
| Train › exercise (restnote) | Resting note | stays |  | the exercise's name; Build 15: was "Find your resting note" (Robert's names, 13 Dec) | ex.restnote.name |
| Train › exercise (restnote) | hmm | stays |  | the sound to sing, in the bubbles | ex.restnote.syl |
| Train › exercise (run5) | Every bubble fills, you can hear each note separately even at speed, and the top note is as light as the rest. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.run5.right |
| Train › exercise (run5) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.run5.steps.0 |
| Train › exercise (run5) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.run5.steps.1 |
| Train › exercise (run5) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.run5.steps.2 |
| Train › exercise (run5) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.run5.steps.3 |
| Train › exercise (run5) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.run5.steps.4 |
| Train › exercise (run5) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.run5.watch |
| Train › exercise (run5) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.run5.why |
| Train › exercise (run5) | A quick, even run up and back. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.run5.goal |
| Train › exercise (run5) | Keep the air moving so every step is light and clean. | stays |  | one line on how | ex.run5.how |
| Train › exercise (run5) | Five-note run | stays |  | the exercise's name | ex.run5.name |
| Train › exercise (run5) | my | stays |  | the sound to sing, in the bubbles | ex.run5.syl |
| Train › exercise (siren) | Your line on the screen moves smoothly with no jumps, and the flip gets smoother each slide. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.siren.right |
| Train › exercise (siren) | Make an "ng" sound, as at the end of "sing". | stays |  | How to do it: what to do | about.siren.steps.0 |
| Train › exercise (siren) | Slide slowly from your lowest comfortable note to your highest and back, like a siren. | stays |  | How to do it: what to do | about.siren.steps.1 |
| Train › exercise (siren) | Keep the same gentle volume all the way. | stays |  | How to do it: what to do | about.siren.steps.2 |
| Train › exercise (siren) | Go slowly through the place where your voice flips. Don't push through it. | stays |  | How to do it: what to do | about.siren.steps.3 |
| Train › exercise (siren) | Do three or four slides, then tap Done. | stays |  | How to do it: what to do | about.siren.steps.4 |
| Train › exercise (siren) | Speeding up through the break to hide it. Getting louder as you go up. If it flips or cracks, that is too much air pressure for what the folds can hold — the fix is less push, not more. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.siren.watch |
| Train › exercise (siren) | By removing the note targets, you remove the place where singers brace for the break. Your voice is allowed to change gear gradually instead of jumping a cliff. It is the most common warm-up there is. What your voice does on a siren, it does everywhere else. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.siren.why |
| Train › exercise (siren) | A smooth slide, low to high. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.siren.goal |
| Train › exercise (siren) | Slide slowly through where your voice flips, without pushing or getting louder. | stays |  | one line on how | ex.siren.how |
| Train › exercise (siren) | Sirens | stays |  | the exercise's name | ex.siren.name |
| Train › exercise (siren) | ng | stays |  | the sound to sing, in the bubbles | ex.siren.syl |
| Train › exercise (staccato) | Each note is short and clean with silence between, there's no click or grunt at the start, and the notes stay on pitch even though they're short. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.staccato.right |
| Train › exercise (staccato) | Sing a short, light "bah" on each note, with a tiny gap between notes. | stays |  | How to do it: what to do | about.staccato.steps.0 |
| Train › exercise (staccato) | Start each note with a small puff from your belly, not from your throat. | stays |  | How to do it: what to do | about.staccato.steps.1 |
| Train › exercise (staccato) | Keep your jaw still; only your lips make the "b". | stays |  | How to do it: what to do | about.staccato.steps.2 |
| Train › exercise (staccato) | Keep it light, like gently bouncing a ball. | stays |  | How to do it: what to do | about.staccato.steps.3 |
| Train › exercise (staccato) | Pressing hard instead of staying light. The jaw bouncing on every note. A click or grunt at the start of each one — that is a hard glottal attack; back off to "hoo". | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.staccato.watch |
| Train › exercise (staccato) | Short notes force your folds to come together and separate cleanly, over and over. A long note lets you hide a weak or sticky closure; a short one does not. It is also the standard preparation for runs, because every pitch has to be started individually rather than smeared through. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.staccato.why |
| Train › exercise (staccato) | Short, separated notes on one syllable. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.staccato.goal |
| Train › exercise (staccato) | Bounce each note from your breath, light, with the jaw still. | stays |  | one line on how | ex.staccato.how |
| Train › exercise (staccato) | Staccato | stays |  | the exercise's name | ex.staccato.name |
| Train › exercise (staccato) | Short bouncy notes | stays |  | the plain line | ex.staccato.plain |
| Train › exercise (staccato) | bah | stays |  | the sound to sing, in the bubbles | ex.staccato.syl |
| Train › exercise (straw) | A narrow straw into water is a heavy load — build up to it. If you have a diagnosed voice problem, do this with a professional, not an app. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.straw.care |
| Train › exercise (straw) | Pinching your nose changes nothing. You feel a gentle pressure building behind the straw, and the top notes come easily. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.straw.right |
| Train › exercise (straw) | Seal your lips around the straw so all the sound goes through it. | stays |  | How to do it: what to do | about.straw.steps.0 |
| Train › exercise (straw) | Pinch your nose on and off while you make a sound. If the sound changes, air is leaking through your nose. | stays |  | How to do it: what to do | about.straw.steps.1 |
| Train › exercise (straw) | Sing the pattern through the straw along with the piano. | stays |  | How to do it: what to do | about.straw.steps.2 |
| Train › exercise (straw) | Keep your head turning slowly side to side the whole time. | stays |  | How to do it: what to do | about.straw.steps.3 |
| Train › exercise (straw) | Let the high notes come by letting go, not by pushing. | stays |  | How to do it: what to do | about.straw.steps.4 |
| Train › exercise (straw) | Air escaping around the straw, or through your nose. Your head stopping or stiffening on certain notes, or pushing for the top. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.straw.watch |
| Train › exercise (straw) | The straw sends a little pressure back toward your vocal folds, which helps them vibrate with less effort. It is the same idea as lip trills, but the straw sets the resistance for you. It is the best-researched exercise in the app. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.straw.why |
| Train › exercise (straw) | Keep turning your head slowly. | stays |  | a cue while singing | ex.straw.cue |
| Train › exercise (straw) | A straw makes high notes easier. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.straw.goal |
| Train › exercise (straw) | Seal your lips around the straw so all the sound goes through it. | stays |  | one line on how | ex.straw.how |
| Train › exercise (straw) | Straw phonation | stays |  | the exercise's name | ex.straw.name |
| Train › exercise (straw) | A thin drinking straw. | stays |  | You'll need: what to have ready | ex.straw.need |
| Train › exercise (straw) | Straw singing | stays |  | the plain line | ex.straw.plain |
| Train › exercise (straw) | oo | stays |  | the sound to sing, in the bubbles | ex.straw.syl |
| Train › exercise (sustain) | Your line stays flat for the whole hold, including the last few seconds, and the sound doesn't wobble or fade. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.sustain.right |
| Train › exercise (sustain) | Breathe in low and easy. | stays |  | How to do it: what to do | about.sustain.steps.0 |
| Train › exercise (sustain) | When the piano plays, start the note gently on "ee". | stays |  | How to do it: what to do | about.sustain.steps.1 |
| Train › exercise (sustain) | Hold it at the same soft volume until its bubble ends. | stays |  | How to do it: what to do | about.sustain.steps.2 |
| Train › exercise (sustain) | Keep your line flat on the note right to the end. | stays |  | How to do it: what to do | about.sustain.steps.3 |
| Train › exercise (sustain) | Doing it loud, which is tiring and teaches nothing. The pitch sagging in the last third. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.sustain.watch |
| Train › exercise (sustain) | One soft held note shows everything: wobble, drift, air leaking, tiredness. The line shows you exactly where it slips. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.sustain.why |
| Train › exercise (sustain) | One soft note, held steady. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.sustain.goal |
| Train › exercise (sustain) | Keep the breath steady so the note stays flat and level. | stays |  | one line on how | ex.sustain.how |
| Train › exercise (sustain) | Sustained note | stays |  | the exercise's name | ex.sustain.name |
| Train › exercise (sustain) | ee | stays |  | the sound to sing, in the bubbles | ex.sustain.syl |
| Train › exercise (tensioncheck) | Your chin stays level, your mouth stays tall, the "ah" stays the same vowel all the way up and your face stays still. If anything strains, sit that round out. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tensioncheck.right |
| Train › exercise (tensioncheck) | Prop your phone up at eye level. | stays |  | How to do it: what to do | about.tensioncheck.steps.0 |
| Train › exercise (tensioncheck) | Stand tall and easy (see Posture check). | stays |  | How to do it: what to do | about.tensioncheck.steps.1 |
| Train › exercise (tensioncheck) | Sing a light "ah" on three notes up and back, starting low. | stays |  | How to do it: what to do | about.tensioncheck.steps.2 |
| Train › exercise (tensioncheck) | Keep your eyes and chin level. | stays |  | How to do it: what to do | about.tensioncheck.steps.3 |
| Train › exercise (tensioncheck) | Let your jaw drop so your mouth opens tall, not wide. | stays |  | How to do it: what to do | about.tensioncheck.steps.4 |
| Train › exercise (tensioncheck) | As the notes rise, let the sound get lighter. Don't push. | stays |  | How to do it: what to do | about.tensioncheck.steps.5 |
| Train › exercise (tensioncheck) | When you finish, tick every place you felt tension. | stays |  | How to do it: what to do | about.tensioncheck.steps.6 |
| Train › exercise (tensioncheck) | Your chin lifting or your eyes looking up as the notes rise, or tucking your chin down hard instead. Also a tight jaw that barely opens, a mouth spreading wide, a clenched face or brow, and pushing for volume. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tensioncheck.watch |
| Train › exercise (tensioncheck) | Once you know your own tension spots, you know what to watch for in every exercise after this. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tensioncheck.why |
| Train › exercise (tensioncheck) | Find where you tense up, before training. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tensioncheck.goal |
| Train › exercise (tensioncheck) | Prop your phone up at eye level. | stays |  | one line on how | ex.tensioncheck.how |
| Train › exercise (tensioncheck) | Tension check | stays |  | the exercise's name; Build 15: was ""Ah" tension check" (Robert's names, 13 Dec) | ex.tensioncheck.name |
| Train › exercise (tensioncheck) | ah | stays |  | the sound to sing, in the bubbles | ex.tensioncheck.syl |
| Train › exercise (threerun) | All three notes are clear on the way down and on the way up, with no slide between them. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.threerun.right |
| Train › exercise (threerun) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.threerun.steps.0 |
| Train › exercise (threerun) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.threerun.steps.1 |
| Train › exercise (threerun) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.threerun.steps.2 |
| Train › exercise (threerun) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.threerun.steps.3 |
| Train › exercise (threerun) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.threerun.steps.4 |
| Train › exercise (threerun) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.threerun.watch |
| Train › exercise (threerun) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.threerun.why |
| Train › exercise (threerun) | Three notes down, three up. The smallest run. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.threerun.goal |
| Train › exercise (threerun) | Keep the air moving so every step is light and clean. | stays |  | one line on how | ex.threerun.how |
| Train › exercise (threerun) | Three-note run | stays |  | the exercise's name | ex.threerun.name |
| Train › exercise (threerun) | my | stays |  | the sound to sing, in the bubbles | ex.threerun.syl |
| Train › exercise (threestep) | Every bubble fills and your line moves in clean steps, not slides, between the notes. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.threestep.right |
| Train › exercise (threestep) | Listen to the first note. | stays |  | How to do it: what to do | about.threestep.steps.0 |
| Train › exercise (threestep) | Sing "ah" up three notes and back, smooth and joined, like one line. | stays |  | How to do it: what to do | about.threestep.steps.1 |
| Train › exercise (threestep) | Land each note in the middle of its bubble; slide if you're off. | stays |  | How to do it: what to do | about.threestep.steps.2 |
| Train › exercise (threestep) | Stop climbing when it gets uncomfortable, or drop an octave. | stays |  | How to do it: what to do | about.threestep.steps.3 |
| Train › exercise (threestep) | Chopping the notes apart, sliding between them, and pushing as it climbs. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.threestep.watch |
| Train › exercise (threestep) | Songs move from note to note. A small three-note pattern is the gentlest way to start moving in tune. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.threestep.why |
| Train › exercise (threestep) | Move between notes, smooth and in tune. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.threestep.goal |
| Train › exercise (threestep) | Listen to the first note. | stays |  | one line on how | ex.threestep.how |
| Train › exercise (threestep) | Three-note steps | stays |  | the exercise's name | ex.threestep.name |
| Train › exercise (threestep) | ah | stays |  | the sound to sing, in the bubbles | ex.threestep.syl |
| Train › exercise (tonguecresc) | Your tongue stays out as you get louder, and your line stays flat on the note. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tonguecresc.right |
| Train › exercise (tonguecresc) | Stick your tongue out and down, as in Tongue-out singing. | stays |  | How to do it: what to do | about.tonguecresc.steps.0 |
| Train › exercise (tonguecresc) | If you can, watch in a mirror. Your tongue should stay out on every note. | stays |  | How to do it: what to do | about.tonguecresc.steps.1 |
| Train › exercise (tonguecresc) | When the note plays, start it quietly on "ah" and grow louder through the hold. | stays |  | How to do it: what to do | about.tonguecresc.steps.2 |
| Train › exercise (tonguecresc) | Keep your tongue out the whole time. If it starts pulling in, stop growing and stay at that volume. | stays |  | How to do it: what to do | about.tonguecresc.steps.3 |
| Train › exercise (tonguecresc) | Never go to your loudest. | stays |  | How to do it: what to do | about.tonguecresc.steps.4 |
| Train › exercise (tonguecresc) | If the tongue retracts as you get louder, you have gone past your usable dynamic today. Back off rather than pushing through. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tonguecresc.watch |
| Train › exercise (tonguecresc) | Getting louder is precisely when people re-grip. Holding the release while you crescendo proves the tongue stays out of the way under load, not just when it is easy. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tonguecresc.why |
| Train › exercise (tonguecresc) | Tongue out, quiet growing to full. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tonguecresc.goal |
| Train › exercise (tonguecresc) | Keep your tongue out as you grow louder, backing off if it pulls in. | stays |  | one line on how | ex.tonguecresc.how |
| Train › exercise (tonguecresc) | Tongue-out with a crescendo | stays |  | the exercise's name | ex.tonguecresc.name |
| Train › exercise (tonguecresc) | Tongue out, getting louder | stays |  | the plain line | ex.tonguecresc.plain |
| Train › exercise (tonguecresc) | ah | stays |  | the sound to sing, in the bubbles | ex.tonguecresc.syl |
| Train › exercise (tonguefwd) | Your tongue stays in place for the whole scale, the hum stays even, and your head moves freely without the hum catching. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tonguefwd.right |
| Train › exercise (tonguefwd) | Slide the tip of your tongue forward between your upper teeth and upper lip, so your top lip bulges a little. | stays |  | How to do it: what to do | about.tonguefwd.steps.0 |
| Train › exercise (tonguefwd) | Close your lips and hum the five-note scale. | stays |  | How to do it: what to do | about.tonguefwd.steps.1 |
| Train › exercise (tonguefwd) | Turn your head slowly side to side as you hum. | stays |  | How to do it: what to do | about.tonguefwd.steps.2 |
| Train › exercise (tonguefwd) | Once that's easy, let your head drop forward and roll it loosely from side to side instead. | stays |  | How to do it: what to do | about.tonguefwd.steps.3 |
| Train › exercise (tonguefwd) | Keep your neck, throat and tongue relaxed. | stays |  | How to do it: what to do | about.tonguefwd.steps.4 |
| Train › exercise (tonguefwd) | Your tongue slipping back into your mouth, and your neck or throat tightening on the high notes. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tonguefwd.watch |
| Train › exercise (tonguefwd) | With the tongue forward, it can't bunch up at the back of your mouth and crowd the sound. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tonguefwd.why |
| Train › exercise (tonguefwd) | Keep your head moving slowly. | stays |  | a cue while singing | ex.tonguefwd.cue |
| Train › exercise (tonguefwd) | Hum with the tongue tucked forward. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tonguefwd.goal |
| Train › exercise (tonguefwd) | Slide the tip of your tongue forward between your upper teeth and upper lip, so your top lip bulges a little. | stays |  | one line on how | ex.tonguefwd.how |
| Train › exercise (tonguefwd) | Tongue-forward hum | stays |  | the exercise's name | ex.tonguefwd.name |
| Train › exercise (tonguefwd) | mmm | stays |  | the sound to sing, in the bubbles | ex.tonguefwd.syl |
| Train › exercise (tongueout) | Do not yank your tongue. It is a diagnostic posture, not a way to perform. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.tongueout.care |
| Train › exercise (tongueout) | Your tongue stays out on every note, including the top ones, and nothing in your throat tightens. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tongueout.right |
| Train › exercise (tongueout) | Stick your tongue out and down toward your chin, and keep it there. | stays |  | How to do it: what to do | about.tongueout.steps.0 |
| Train › exercise (tongueout) | If you can, watch in a mirror. Your tongue should stay out on every note. | stays |  | How to do it: what to do | about.tongueout.steps.1 |
| Train › exercise (tongueout) | If your tongue keeps creeping back in, hold the tip with a clean cloth or paper towel and pull it gently out, just enough to feel a stretch at the back. | stays |  | How to do it: what to do | about.tongueout.steps.2 |
| Train › exercise (tongueout) | Start each note gently. Don't hit it hard. | stays |  | How to do it: what to do | about.tongueout.steps.3 |
| Train › exercise (tongueout) | The tongue creeping back in as you go up. That creep is the diagnosis. Only the tip out, so the root is still bunched. Trying for a beautiful tone — it will sound odd, and that is fine. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tongueout.watch |
| Train › exercise (tongueout) | Your tongue is attached to a bone that is attached to your larynx. A bunched, retracted tongue root physically pulls on your larynx. Sticking your tongue out and down stops the root bunching backward, so for the first time you get to hear what your voice sounds like without that interference. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tongueout.why |
| Train › exercise (tongueout) | Tongue out, so its root can't pull. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tongueout.goal |
| Train › exercise (tongueout) | Stick your tongue out and down toward your chin, and keep it there. | stays |  | one line on how | ex.tongueout.how |
| Train › exercise (tongueout) | Tongue-out singing | stays |  | the exercise's name | ex.tongueout.name |
| Train › exercise (tongueout) | uh | stays |  | the sound to sing, in the bubbles | ex.tongueout.syl |
| Train › exercise (tonguetip) | Your chin doesn't move and you can hear each "l" and "t" clearly. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tonguetip.right |
| Train › exercise (tonguetip) | Let your jaw hang a little open and keep it still. | stays |  | How to do it: what to do | about.tonguetip.steps.0 |
| Train › exercise (tonguetip) | Sing "la" up the scale and "ta" coming down, flicking only the tip of your tongue. | stays |  | How to do it: what to do | about.tonguetip.steps.1 |
| Train › exercise (tonguetip) | Keep the "la" notes joined and the "ta" notes crisp. | stays |  | How to do it: what to do | about.tonguetip.steps.2 |
| Train › exercise (tonguetip) | Your jaw moving with your tongue, and pushing the "t" from your throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tonguetip.watch |
| Train › exercise (tonguetip) | The tip of your tongue makes most of the consonants in English. Training it to move on its own keeps your jaw out of the way of your words. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tonguetip.why |
| Train › exercise (tonguetip) | A quick tongue tip, the jaw still. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tonguetip.goal |
| Train › exercise (tonguetip) | Flick only the tip of your tongue and keep the jaw hanging still. | stays |  | one line on how | ex.tonguetip.how |
| Train › exercise (tonguetip) | Tip of the tongue | stays |  | the exercise's name | ex.tonguetip.name |
| Train › exercise (tonguetip) | la | stays |  | the sound to sing, in the bubbles | ex.tonguetip.syl |
| Train › exercise (tonguetip) | la | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.0 |
| Train › exercise (tonguetip) | la | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.1 |
| Train › exercise (tonguetip) | la | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.2 |
| Train › exercise (tonguetip) | la | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.3 |
| Train › exercise (tonguetip) | la | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.4 |
| Train › exercise (tonguetip) | ta | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.5 |
| Train › exercise (tonguetip) | ta | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.6 |
| Train › exercise (tonguetip) | ta | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.7 |
| Train › exercise (tonguetip) | ta | stays |  | the sounds to sing, in the bubbles | ex.tonguetip.syls.8 |
| Train › exercise (tonguetrill) | The trill keeps rolling and your cheeks stay puffed on every note. | stays |  | How to do it at Advanced | about.tonguetrill.byLevel.3.right |
| Train › exercise (tonguetrill) | Keep the trill going and close your lips until only a little air gets out. Your cheeks will puff out. Keep them puffed and sing the pattern. | stays |  | How to do it at Advanced | about.tonguetrill.byLevel.3.steps.3 |
| Train › exercise (tonguetrill) | The trill keeps rolling through every note and your jaw stays loose. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.tonguetrill.right |
| Train › exercise (tonguetrill) | Rest the tip of your tongue lightly behind your top teeth. | stays |  | How to do it: what to do | about.tonguetrill.steps.0 |
| Train › exercise (tonguetrill) | Blow so the tip flutters, like a rolled "r", then add your voice. | stays |  | How to do it: what to do | about.tonguetrill.steps.1 |
| Train › exercise (tonguetrill) | Sing the pattern on the trill, keeping it rolling on every note. | stays |  | How to do it: what to do | about.tonguetrill.steps.2 |
| Train › exercise (tonguetrill) | Can't roll an "r"? Many people can't. Use Lip trills or Raspberry slide instead. | stays |  | How to do it: what to do | about.tonguetrill.steps.3 |
| Train › exercise (tonguetrill) | Tensing your tongue to force the trill, the trill stopping on the high notes, and your jaw tightening. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.tonguetrill.watch |
| Train › exercise (tonguetrill) | The trill loosens your tongue and, like lip trills, gives a gentle resistance that eases your vocal folds. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.tonguetrill.why |
| Train › exercise (tonguetrill) | A rolled "r" carried through every note. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.tonguetrill.goal |
| Train › exercise (tonguetrill) | Rest your tongue tip behind your top teeth and let the air flutter it. | stays |  | one line on how | ex.tonguetrill.how |
| Train › exercise (tonguetrill) | Tongue trill | stays |  | the exercise's name | ex.tonguetrill.name |
| Train › exercise (tonguetrill) | rrr | stays |  | the sound to sing, in the bubbles | ex.tonguetrill.syl |
| Train › exercise (turns) | Each little turn is clean and rolls straight into the next, without a gap. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.turns.right |
| Train › exercise (turns) | Sing "my" on every note at first, so each note is its own little start. | stays |  | How to do it: what to do | about.turns.steps.0 |
| Train › exercise (turns) | When that's easy, sing "my" on the first note and let the rest flow on the vowel. | stays |  | How to do it: what to do | about.turns.steps.1 |
| Train › exercise (turns) | Keep your jaw still and your air moving. Every note gets the same weight. | stays |  | How to do it: what to do | about.turns.steps.2 |
| Train › exercise (turns) | Keep the top note light; don't slow down or push there. | stays |  | How to do it: what to do | about.turns.steps.3 |
| Train › exercise (turns) | If you can't land every note, pick a slower level. Speed comes after accuracy. | stays |  | How to do it: what to do | about.turns.steps.4 |
| Train › exercise (turns) | Notes smearing together, slowing down at the top, your jaw chopping on each note, and getting louder as you climb. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.turns.watch |
| Train › exercise (turns) | Runs need every note placed quickly and cleanly. Learning them slowly first, then speeding up, is how singers build them; rushing just practices the smear. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.turns.why |
| Train › exercise (turns) | Small turns that climb, one after another. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.turns.goal |
| Train › exercise (turns) | Keep each turn light and let it roll into the next. | stays |  | one line on how | ex.turns.how |
| Train › exercise (turns) | Three-note turns | stays |  | the exercise's name | ex.turns.name |
| Train › exercise (turns) | Little turns | stays |  | the plain line | ex.turns.plain |
| Train › exercise (turns) | my | stays |  | the sound to sing, in the bubbles | ex.turns.syl |
| Train › exercise (uniqueny) | Every word is clear, the sound doesn't stop between words, and the notes stay on pitch. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.uniqueny.right |
| Train › exercise (uniqueny) | Say the phrase slowly a few times before you sing it. | stays |  | How to do it: what to do | about.uniqueny.steps.0 |
| Train › exercise (uniqueny) | Sing it on the pattern, one syllable per note. | stays |  | How to do it: what to do | about.uniqueny.steps.1 |
| Train › exercise (uniqueny) | Make the consonants crisp with your lips and tongue; keep your jaw loose. | stays |  | How to do it: what to do | about.uniqueny.steps.2 |
| Train › exercise (uniqueny) | Keep the sound flowing between words, like one smooth line. | stays |  | How to do it: what to do | about.uniqueny.steps.3 |
| Train › exercise (uniqueny) | Start slowly. Speed comes later. | stays |  | How to do it: what to do | about.uniqueny.steps.4 |
| Train › exercise (uniqueny) | The sound cutting out on the consonants, your jaw chopping on every syllable, rushing until the words blur, and pushing the consonants from your throat. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.uniqueny.watch |
| Train › exercise (uniqueny) | Songs need clear words without breaking the line. These train your lips and tongue to move quickly while the sound keeps flowing. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.uniqueny.why |
| Train › exercise (uniqueny) | Crisp words while the sound keeps flowing. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.uniqueny.goal |
| Train › exercise (uniqueny) | Keep your jaw loose and let the lips and tongue do the work. | stays |  | one line on how | ex.uniqueny.how |
| Train › exercise (uniqueny) | Unique New York | stays |  | the exercise's name | ex.uniqueny.name |
| Train › exercise (uniqueny) | u | stays |  | the sound to sing, in the bubbles | ex.uniqueny.syl |
| Train › exercise (uniqueny) | u | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.0 |
| Train › exercise (uniqueny) | nique | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.1 |
| Train › exercise (uniqueny) | New | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.2 |
| Train › exercise (uniqueny) | York | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.3 |
| Train › exercise (uniqueny) | u | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.4 |
| Train › exercise (uniqueny) | nique | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.5 |
| Train › exercise (uniqueny) | New | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.6 |
| Train › exercise (uniqueny) | York | stays |  | the sounds to sing, in the bubbles | ex.uniqueny.syls.7 |
| Train › exercise (vfe) | Consistency over six weeks is the active ingredient. Two minutes twice a day beats twenty minutes on Sunday. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.vfe.care |
| Train › exercise (vfe) | The screen says "On the note", the sound stays soft but clear, and your times grow week by week. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.vfe.right |
| Train › exercise (vfe) | The screen tells you each part; tap Next between parts. | stays |  | How to do it: what to do | about.vfe.steps.0 |
| Train › exercise (vfe) | Holds on "ee": soft, but with a buzzy, slightly nasal sound so it stays forward. Hold as long as you can. | stays |  | How to do it: what to do | about.vfe.steps.1 |
| Train › exercise (vfe) | Slides on "knoll": round your lips until they're almost closed and feel them buzz. Slide slowly, without a creaky sound at the bottom. | stays |  | How to do it: what to do | about.vfe.steps.2 |
| Train › exercise (vfe) | Holds on "ol": the same nearly closed lips, on each note the screen gives you. | stays |  | How to do it: what to do | about.vfe.steps.3 |
| Train › exercise (vfe) | Start every sound gently: no hard click at the start, and no breathy sound. | stays |  | How to do it: what to do | about.vfe.steps.4 |
| Train › exercise (vfe) | Doing it loudly. It is meant to be soft and engaged. Squeezing out the last seconds to beat your time. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.vfe.watch |
| Train › exercise (vfe) | Physical therapy for your voice, and very well researched. Doing it every day matters far more than doing it hard. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.vfe.why |
| Train › exercise (vfe) | Four soft exercises, twice each, twice daily. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.vfe.goal |
| Train › exercise (vfe) | Keep it soft but steady, because gentle every day beats hard once. | stays |  | one line on how | ex.vfe.how |
| Train › exercise (vfe) | Vocal Function Exercises | stays |  | the exercise's name | ex.vfe.name |
| Train › exercise (vfe) | Long soft notes | stays |  | the plain line | ex.vfe.plain |
| Train › exercise (vfe) | ee | stays |  | the sound to sing, in the bubbles | ex.vfe.syl |
| Train › exercise (vibrato) | Your line turns from two clear steps into one quick, even wave, and keeps waving on the held note while your volume stays the same. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.vibrato.right |
| Train › exercise (vibrato) | Sing "ah" on the lower of the two notes the piano gives you. You can pick "oh" or "ee" in the gear instead. | stays |  | How to do it: what to do | about.vibrato.steps.0 |
| Train › exercise (vibrato) | Go back and forth between the two notes, slowly at first, along with the piano. | stays |  | How to do it: what to do | about.vibrato.steps.1 |
| Train › exercise (vibrato) | Speed up, keeping both notes light, until going back and forth turns into one quick, even wobble. | stays |  | How to do it: what to do | about.vibrato.steps.2 |
| Train › exercise (vibrato) | When the piano holds the lower note, stay on it and let the wobble carry on by itself. Watch your line. | stays |  | How to do it: what to do | about.vibrato.steps.3 |
| Train › exercise (vibrato) | Keep it easy, no louder than talking. If no wobble comes, hold the note steady; that's fine. | stays |  | How to do it: what to do | about.vibrato.steps.4 |
| Train › exercise (vibrato) | Shaking your jaw or your head to make it wobble, pushing louder to make it wobble, and forcing it in a part of your range where it doesn't come. Leave that round and try the next. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.vibrato.watch |
| Train › exercise (vibrato) | A wobble tends to come by itself once your voice is free and easy; it isn't something you make. This lets you see yours, how fast and how wide it is, and grow it a little at a time. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.vibrato.why |
| Train › exercise (vibrato) | Two notes trading faster, until they wobble. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.vibrato.goal |
| Train › exercise (vibrato) | Go back and forth between the notes, faster, then stay on the lower one. | stays |  | one line on how | ex.vibrato.how |
| Train › exercise (vibrato) | Vibrato | stays |  | the exercise's name | ex.vibrato.name |
| Train › exercise (vibrato) | A gentle wobble | stays |  | the plain line | ex.vibrato.plain |
| Train › exercise (vibrato) | ah | stays |  | the sound to sing, in the bubbles | ex.vibrato.syl |
| Train › exercise (vowels) | Each vowel sounds clearly different, but the note and loudness don't change, and your line stays flat across all five. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.vowels.right |
| Train › exercise (vowels) | Sing "mah, meh, mee, moh, moo" on the same note, one per beat. | stays |  | How to do it: what to do | about.vowels.steps.0 |
| Train › exercise (vowels) | Change only the shape of your mouth and tongue between vowels; keep your breath and sound steady. | stays |  | How to do it: what to do | about.vowels.steps.1 |
| Train › exercise (vowels) | Keep your jaw loose; don't let it clamp for "ee" or "oo". | stays |  | How to do it: what to do | about.vowels.steps.2 |
| Train › exercise (vowels) | The note shifting when the vowel changes (your line shows it), the sound fading on "oo", and your jaw clamping on "ee". | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.vowels.watch |
| Train › exercise (vowels) | Songs change vowel on almost every word. Keeping the note and the sound steady while only your mouth changes is what keeps clear words in tune. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.vowels.why |
| Train › exercise (vowels) | Every vowel clear on one easy note. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.vowels.goal |
| Train › exercise (vowels) | Change only the shape of your mouth and keep the breath and tone steady. | stays |  | one line on how | ex.vowels.how |
| Train › exercise (vowels) | Five vowels | stays |  | the exercise's name | ex.vowels.name |
| Train › exercise (vowels) | mah | stays |  | the sound to sing, in the bubbles | ex.vowels.syl |
| Train › exercise (vowels) | mah | stays |  | the sounds to sing, in the bubbles | ex.vowels.syls.0 |
| Train › exercise (vowels) | meh | stays |  | the sounds to sing, in the bubbles | ex.vowels.syls.1 |
| Train › exercise (vowels) | mee | stays |  | the sounds to sing, in the bubbles | ex.vowels.syls.2 |
| Train › exercise (vowels) | moh | stays |  | the sounds to sing, in the bubbles | ex.vowels.syls.3 |
| Train › exercise (vowels) | moo | stays |  | the sounds to sing, in the bubbles | ex.vowels.syls.4 |
| Train › exercise (wah) | It stays quiet and light, and the top rounds feel as easy as the bottom ones. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.wah.right |
| Train › exercise (wah) | Start with your lips rounded, as for "w", and open smoothly into "ah". | stays |  | How to do it: what to do | about.wah.steps.0 |
| Train › exercise (wah) | Sing it small and quiet, coming down the three notes. | stays |  | How to do it: what to do | about.wah.steps.1 |
| Train › exercise (wah) | Keep the same light sound as the rounds go higher. | stays |  | How to do it: what to do | about.wah.steps.2 |
| Train › exercise (wah) | Getting loud — it stops working as a mix exercise the moment you push. Dropping the jaw too far and losing the focus. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.wah.watch |
| Train › exercise (wah) | The "w" can only start softly, and coming down from the top note carries the lighter top part of your voice downward. That helps the two parts of your voice blend without needing volume. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.wah.why |
| Train › exercise (wah) | A small, quiet "wah" coming down. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.wah.goal |
| Train › exercise (wah) | Round your lips and stay quiet, like a small cry coming down. | stays |  | one line on how | ex.wah.how |
| Train › exercise (wah) | Wah | stays |  | the exercise's name | ex.wah.name |
| Train › exercise (wah) | wah | stays |  | the sound to sing, in the bubbles | ex.wah.syl |
| Train › exercise (yawnsigh) | Some people simply cannot yawn on demand. That is normal. | stays |  | behind "More about this", at the end of Watch out for (3 Nov) | about.yawnsigh.care |
| Train › exercise (yawnsigh) | Your throat feels open and relaxed, and the sigh slides down smoothly. | stays |  | behind "More about this": how to tell it's right (tier two, 3 Nov) | about.yawnsigh.right |
| Train › exercise (yawnsigh) | Start a real yawn and feel the back of your throat open. | stays |  | How to do it: what to do | about.yawnsigh.steps.0 |
| Train › exercise (yawnsigh) | Halfway through, let it out as a sigh on "ah", sliding from high to low. | stays |  | How to do it: what to do | about.yawnsigh.steps.1 |
| Train › exercise (yawnsigh) | Keep it easy and light; don't push. | stays |  | How to do it: what to do | about.yawnsigh.steps.2 |
| Train › exercise (yawnsigh) | Do it three or four times, then tap Done. | stays |  | How to do it: what to do | about.yawnsigh.steps.3 |
| Train › exercise (yawnsigh) | Over-yawning. An exaggerated yawn pulls the tongue root back and pushes the voice box down, giving a woofy, swallowed sound. Use it to release, not as a way to sing. | stays |  | behind "More about this": what to avoid (tier two, 3 Nov) | about.yawnsigh.watch |
| Train › exercise (yawnsigh) | A yawn opens the throat and lowers the voice box. It is one of the first things a voice therapist gives to a voice that is working too hard. | stays |  | behind "More about this" (tier two, 3 Nov); left there | about.yawnsigh.why |
| Train › exercise (yawnsigh) | A real yawn, released into a sigh. | stays |  | the plain line: what the exercise is for (shortened in Build 9) | ex.yawnsigh.goal |
| Train › exercise (yawnsigh) | Start a real yawn, then let it fall into a sigh. | stays |  | one line on how | ex.yawnsigh.how |
| Train › exercise (yawnsigh) | Yawn-sigh | stays |  | the exercise's name | ex.yawnsigh.name |
| Train › exercise (yawnsigh) | ah | stays |  | the sound to sing, in the bubbles | ex.yawnsigh.syl |
| Train › exercise / Home › Sessions +1 more | Advanced warm-up | stays |  | button, label or value | routineNames.advanced |
| Train › exercise / Home › Sessions +1 more | Cool-down | stays |  | button, label or value | routineNames.cooldown |
| Train › exercise / Home › Sessions +1 more | Daily warm-up | stays |  | button, label or value | routineNames.daily |
| Train › exercise / Home › Sessions +1 more | Intermediate warm-up | stays |  | button, label or value | routineNames.intermediate |
| Train › exercise / Home › Sessions +1 more | Quiet session | stays |  | button, label or value | routineNames.quiet |
| Train › exercise / Home › Sessions +1 more | Today's plan | stays |  | button, label or value | routineNames.today |
| Train › exercise / Home › Sessions +1 more | Today's cool-down | stays |  | button, label or value | routineNames.todaycool |
| Train › exercise / Learn | Back to the test | stays |  | button, label or value; Build 15: was "Back to the check" (Robert's names, 13 Dec) | singer.backToCheck |
| Train › exercise / Learn a song › Practice a line | Saved | stays |  | result of the tap | train.saved |
| Train › exercise / Learn a song › Practice a line | Saved on this phone | stays | Build 19: not shown on a result with no mic | result of the tap | train.savedPhone |
| Train › exercise / Learn a song › Practice a line +2 more | Carry on without it | stays |  | button, label or value | song.carryOn |
| Train › exercise / Sing › Free sing | A bit high | stays |  | button, label or value | train.readHigh |
| Train › exercise / Sing › Free sing | A bit low | stays |  | button, label or value | train.readLow |
| Train › exercise / Sing › Free sing | On the note | stays |  | button, label or value | train.readOn |
| Train › exercise / singing control bar | Skip | stays |  | button, label or value | train.skip |
| Train › exercise / singing control bar +1 more | Sound settings | stays |  | button, label or value | train.soundSheet |
| Train › exercise / Train | Start | stays |  | button, label or value | train.start |
| Train › exercise / Train › category | That exercise is not here. | stays |  | says the exercise is missing | train.missing |
| Train › exercise / Train › category +1 more | Agility | stays |  | button, label or value | cats.agility |
| Train › exercise / Train › category +1 more | Breath | stays |  | button, label or value | cats.breath |
| Train › exercise / Train › category +1 more | Pitch | stays |  | button, label or value | cats.pitch |
| Train › exercise / Train › category +1 more | Range | stays |  | button, label or value | cats.range |
| Train › exercise / Train › category +1 more | Tone | stays |  | button, label or value | cats.tone |
| Train › exercise / Train › category +1 more | Warm-up | stays |  | button, label or value | cats.warmup |
| Train › exercise / Train › category +1 more | Articulation | stays |  | button, label or value | cats.words |
| Train › exercise / Train › Day 1 versus now | Save take | stays |  | button, label or value | train.saveTake |
| Train › exercise result (what to fix) | Add {name} to my plan | stays |  | shows data the singer reads | train.fix.add |
| Train › exercise result (what to fix) | Added to this week's plan. | stays |  | result of the tap | train.fix.added |
| Train › exercise result (what to fix) | Added to next week's plan. | stays |  | result of the tap | train.fix.addedNext |
| Train › exercise result (what to fix) | Do {name} now | stays |  | shows data the singer reads | train.fix.doNow |
| Train › exercise result (what to fix) | Long notes drifted. Keep them steady. | stays |  | tells what to do or what happened | train.fix.drift |
| Train › exercise result (what to fix) | Mostly flat. Aim a touch higher. | stays |  | tells what to do or what happened | train.fix.flat |
| Train › exercise result (what to fix) | Late on the starts. Come in sooner. | stays |  | tells what to do or what happened | train.fix.late |
| Train › exercise result (what to fix) | Next week's plan | stays |  | button, label or value | train.fix.nextWeek |
| Train › exercise result (what to fix) | Start a program to add it. | stays |  | tells what to do or what happened | train.fix.noPlan |
| Train › exercise result (what to fix) | Not sent yet. Sent once you're online. | stays |  | tells what to do or what happened | train.fix.notSent |
| Train › exercise result (what to fix) | Mostly sharp. Aim a touch lower. | stays |  | tells what to do or what happened | train.fix.sharp |
| Train › exercise result (what to fix) | This week's plan | stays |  | button, label or value | train.fix.thisWeek |
| Train › exercise takes / Library › Takes | Your takes | stays |  | button, label or value | takes.title |
| Train › next week's plan from Canta | Change next week like this? | stays |  | question or prompt to act on | ai.weekAsk |
| Train › next week's plan from Canta | Looking at your week… | stays |  | progress of something running | ai.weekAsking |
| Train › next week's plan from Canta | Your plan changed for next week. | stays |  | result of the tap | ai.weekChanged |
| Train › next week's plan from Canta | Canta's change failed the checks. | stays |  | error / why it failed, with fix; Build 15: was "The AI's change failed the checks." (Robert's names, 13 Dec) | ai.weekFailed |
| Train › next week's plan from Canta | Your plan stays as it is. | stays |  | result of the tap | ai.weekKept |
| Train › next week's plan from Canta | No change needed this week. | stays |  | tells what to do or what happened | ai.weekSame |
| Train › next week's plan from Canta | Next week's plan | stays |  | button, label or value | ai.weekTitle |
| Train › next week's plan from Canta / Ask Canta | Cancel | stays |  | button, label or value | ai.cancel |
| Train › next week's plan from Canta / Ask Canta | Do it | stays |  | button, label or value | ai.doIt |
| Train › Sing the interval | Down the chord: 5, 3, 1 | stays |  | tells what to do or what happened | train.shapes.chordDown |
| Train › Sing the interval | Up the chord: 1, 3, 5 | stays |  | tells what to do or what happened | train.shapes.chordUp |
| Train › Sing the interval | {jump} down | stays |  | shows data the singer reads | train.shapes.down |
| Train › Sing the interval | A fifth | stays |  | button, label or value | train.shapes.fifth |
| Train › Sing the interval | A fourth | stays |  | button, label or value | train.shapes.fourth |
| Train › Sing the interval | An octave | stays |  | button, label or value | train.shapes.octave |
| Train › Sing the interval | A seventh | stays |  | button, label or value | train.shapes.seventh |
| Train › Sing the interval | A sixth | stays |  | button, label or value | train.shapes.sixth |
| Train › Sing the interval | A step | stays |  | button, label or value | train.shapes.step |
| Train › Sing the interval | A third | stays |  | button, label or value | train.shapes.third |
| Train › Sing the interval | {jump} up | stays |  | shows data the singer reads | train.shapes.up |
| Train › Sing the interval | Hold "ee" on {note}, soft and long. | stays |  | shows data the singer reads | train.vfe1 |
| Train › Sing the interval | Slide up on "knoll", lowest to highest. | stays |  | tells what to do or what happened | train.vfe2 |
| Train › Sing the interval | Slide down on "knoll", highest to lowest. | stays |  | tells what to do or what happened | train.vfe3 |
| Train › Sing the interval | Hold "ol" on {note}, soft and long. | stays |  | shows data the singer reads | train.vfe4 |
| trial-ended card | Your trial has ended. | stays |  | tells what to do or what happened | billing.trialEnded |
| trial-ended card | Stay on free | stays |  | button, label or value | billing.trialFree |
| trial-ended card | Pick a plan | stays |  | button, label or value | billing.trialPay |
| Profile | Canta | stays |  | a label or a button (Build 16) | profile.canta |
| Profile | Change my plan by itself | stays |  | a label or a button (Build 16) | profile.cantaAuto |
| Profile | Ask me first | stays |  | a label or a button (Build 16) | profile.cantaAsk |
| Profile | Your picture | stays |  | a label or a button (Build 16) | profile.picture |
| Profile | Take a photo | stays |  | a label or a button (Build 16) | profile.takePhoto |
| Profile | Choose a photo | stays |  | a label or a button (Build 16) | profile.choosePhoto |
| Profile | Remove picture | stays |  | a label or a button (Build 16) | profile.removePhoto |
| Profile | Not sent. | stays |  | a problem, with its next step (Build 16) | profile.pictureFailed |
| Profile | That photo couldn't be used. Try another. | stays |  | a problem, with its next step (Build 16) | profile.pictureBad |
| Profile | Try again | stays |  | a problem, with its next step (Build 16) | profile.tryAgain |
| Profile | Add your name | stays |  | a label or a button (Build 16) | profile.addName |
| Profile › Your coaches | {done} of {all} done | stays |  | a label or a button (Build 16) | coaches.doneOf |
| Profile › Your coaches | Add a coach | stays |  | a label or a button (Build 16) | coaches.addTitle |
| Profile › Your coaches | Your coach's code | stays |  | a label or a button (Build 16) | coaches.code |
| Profile › Your coaches | Or their email | stays |  | a label or a button (Build 16) | coaches.orEmail |
| Profile › Your coaches | Connect | stays |  | a label or a button (Build 16) | coaches.connect |
| Profile › Your coaches | Connected to {name}. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.connected |
| Profile › Your coaches | A code has six letters and numbers. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.notCode |
| Profile › Your coaches | Use the code or the email. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.oneWay |
| Profile › Your coaches | Pause | stays |  | a label or a button (Build 16) | coaches.pause |
| Profile › Your coaches | Pause {name}? | stays |  | a question the person answers here (Build 16) | coaches.pauseTitle |
| Profile › Your coaches | Everything stays. Nothing new comes until you resume. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.pauseLine |
| Profile › Your coaches | Paused. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.paused |
| Profile › Your coaches | Resume | stays |  | a label or a button (Build 16) | coaches.resume |
| Profile › Your coaches | Stop working together | stays |  | a label or a button (Build 16) | coaches.stop |
| Profile › Your coaches | Stop working with {name}? | stays |  | a question the person answers here (Build 16) | coaches.stopTitle |
| Profile › Your coaches | They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime. | stays |  | Robert's words (Build 17, 15 Dec; was "Your takes, messages and assignments stay.") | coaches.stopLine |
| Profile › Your coaches | Stopped. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.stopped |
| Profile › Your coaches | Not now | stays |  | a label or a button (Build 16) | coaches.keep |
| Profile › Your coaches | Edit | stays |  | a label or a button (Build 16) | coaches.edit |
| Profile › Your coaches | Delete | stays |  | a label or a button (Build 16) | coaches.delete |
| Profile › Your coaches | Save | stays |  | a label or a button (Build 16) | coaches.save |
| Profile › Your coaches | Cancel | stays |  | a label or a button (Build 16) | coaches.cancel |
| Profile › Your coaches | Delete this message? | stays |  | a question the person answers here (Build 16) | coaches.deleteSure |
| Profile › Your coaches | Edited | stays |  | a label or a button (Build 16) | coaches.edited |
| Profile › Your coaches | Deleted. | stays |  | a status or the line that decides the next tap (Build 16) | coaches.deleted |
| Profile › Your coaches | Preview | goes | Build 18: Pause, Stop and editing a message are real now | a label or a button (Build 16) | coaches.preview |
| Profile › Your coaches | Nothing was changed. | goes | Build 18: Pause, Stop and editing a message are real now | a status or the line that decides the next tap (Build 16) | coaches.previewDone |
| Profile › Your coaches | New message | stays |  | a label or a button (Build 16) | coaches.newMessages |
| Settings › Preview the coach side | Preview the coach side | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.go |
| Settings › Preview the coach side | Sample data | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.sample |
| Settings › Preview the coach side | Your students | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.students |
| Settings › Preview the coach side | Add a student | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.addStudent |
| Settings › Preview the coach side | Your code | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.yourCode |
| Settings › Preview the coach side | Students type this in Add a coach. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.shareCode |
| Settings › Preview the coach side | Student's email | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.studentEmail |
| Settings › Preview the coach side | Invite | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.invite |
| Settings › Preview the coach side | Invited {name}. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.invited |
| Settings › Preview the coach side | {n}h ago | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.hoursAgo |
| Settings › Preview the coach side | yesterday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.yesterday |
| Settings › Preview the coach side | {n} days ago | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.daysAgo |
| Settings › Preview the coach side | Sent a take · {ago} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.sentTake |
| Settings › Preview the coach side | {n} new | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.newN |
| Settings › Preview the coach side | No practice in {n} days | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.idle |
| Settings › Preview the coach side | Check in | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.checkIn |
| Settings › Preview the coach side | Level {level} · up {n} this month | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.up |
| Settings › Preview the coach side | {done} of {of} done this week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.doneWeek |
| Settings › Preview the coach side | Level {level} · {voice} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.levelVoice |
| Settings › Preview the coach side | Overview | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.tabs.overview |
| Settings › Preview the coach side | Takes | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.tabs.takes |
| Settings › Preview the coach side | Work | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.tabs.work |
| Settings › Preview the coach side | Stats | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.tabs.stats |
| Settings › Preview the coach side | Takes {n} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.takesN |
| Settings › Preview the coach side | New takes to hear ({n}) | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.toHear |
| Settings › Preview the coach side | Assign | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assign |
| Settings › Preview the coach side | Message | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.message |
| Settings › Preview the coach side | Done this week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.doneCard |
| Settings › Preview the coach side | Average score this week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.scoreCard |
| Settings › Preview the coach side | Canta's read | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.cantaRead |
| Settings › Preview the coach side | This week's work | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.thisWeek |
| Settings › Preview the coach side | Scores are up: {now}% this week, {then}% last week. | stays |  | Robert's own words from the mockup (Part 8) (Build 16) | coachSide.readUp |
| Settings › Preview the coach side | Scores are down: {now}% this week, {then}% last week. | stays |  | Robert's own words from the mockup (Part 8) (Build 16) | coachSide.readDown |
| Settings › Preview the coach side | {what} slipped: {now}%, was {then}%. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.readSlipped |
| Settings › Preview the coach side | No practice in {n} days. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.readIdle |
| Settings › Preview the coach side | Steady week. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.readSteady |
| Settings › Preview the coach side | Too new to compare yet. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.readNew |
| Settings › Preview the coach side | Warm-ups | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.cats.warm |
| Settings › Preview the coach side | Exercises | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.cats.ex |
| Settings › Preview the coach side | Lessons | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.cats.lesson |
| Settings › Preview the coach side | First take vs latest | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.firstLatest |
| Settings › Preview the coach side | First | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.first |
| Settings › Preview the coach side | Latest | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.latest |
| Settings › Preview the coach side | This week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.weekGroup |
| Settings › Preview the coach side | Earlier | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.earlier |
| Settings › Preview the coach side | New | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.unheard |
| Settings › Preview the coach side | Play | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.play |
| Settings › Preview the coach side | Stop | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.stop |
| Settings › Preview the coach side | Note on this take | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.noteOnTake |
| Settings › Preview the coach side | {name} sees this. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.noteSees |
| Settings › Preview the coach side | Write it for me | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.writeForMe |
| Settings › Preview the coach side | Written by Canta. Read it, then send. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.writtenBy |
| Settings › Preview the coach side | Undo | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.undo |
| Settings › Preview the coach side | Save | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.save |
| Settings › Preview the coach side | Saved. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.saved |
| Settings › Preview the coach side | Send | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.send |
| Settings › Preview the coach side | Sent to {name}. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.sent |
| Settings › Preview the coach side | Nothing was sent. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.nothingSent |
| Settings › Preview the coach side | What {name} sees | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.theySee |
| Settings › Preview the coach side | Reply | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.reply |
| Settings › Preview the coach side | Your note | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.yourNote |
| Settings › Preview the coach side | This week's checklist | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.checklist |
| Settings › Preview the coach side | Assign more | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignMore |
| Settings › Preview the coach side | Past weeks | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.pastWeeks |
| Settings › Preview the coach side | {n} weeks ago | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.weekAgo |
| Settings › Preview the coach side | {n}w ago | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.weekShort |
| Settings › Preview the coach side | Last week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.lastWeek |
| Settings › Preview the coach side | {done} of {of} done | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.weekDone |
| Settings › Preview the coach side | Note for this week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.weekNote |
| Settings › Preview the coach side | Your private notes | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.privateNotes |
| Settings › Preview the coach side | Only you see these. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.onlyYou |
| Settings › Preview the coach side | Week by week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.chart |
| Settings › Preview the coach side | Score | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.chartBy.score |
| Settings › Preview the coach side | Work done | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.chartBy.work |
| Settings › Preview the coach side | Practice days | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.chartBy.days |
| Settings › Preview the coach side | Scores by week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.table |
| Settings › Preview the coach side | Week | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.week |
| Settings › Preview the coach side | Since starting | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.gained |
| Settings › Preview the coach side | Range: {now}, was {from} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.rangeGained |
| Settings › Preview the coach side | Level {now}, was {from} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.levelGained |
| Settings › Preview the coach side | Earnings from {name} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.earnings |
| Settings › Preview the coach side | This month: ${n} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.earnMonth |
| Settings › Preview the coach side | Since starting: ${n} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.earnAll |
| Settings › Preview the coach side | Assign to {name} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignTo |
| Settings › Preview the coach side | Warm-ups | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignBy.warm |
| Settings › Preview the coach side | Exercises | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignBy.ex |
| Settings › Preview the coach side | Lessons | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignBy.lesson |
| Settings › Preview the coach side | Song parts | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.assignBy.part |
| Settings › Preview the coach side | {n} picked across all | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.picked |
| Settings › Preview the coach side | Review | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.review |
| Settings › Preview the coach side | Every day | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.everyDay |
| Settings › Preview the coach side | M | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.0 |
| Settings › Preview the coach side | T | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.1 |
| Settings › Preview the coach side | W | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.2 |
| Settings › Preview the coach side | T | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.3 |
| Settings › Preview the coach side | F | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.4 |
| Settings › Preview the coach side | S | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.5 |
| Settings › Preview the coach side | S | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.days.6 |
| Settings › Preview the coach side | Monday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.0 |
| Settings › Preview the coach side | Tuesday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.1 |
| Settings › Preview the coach side | Wednesday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.2 |
| Settings › Preview the coach side | Thursday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.3 |
| Settings › Preview the coach side | Friday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.4 |
| Settings › Preview the coach side | Saturday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.5 |
| Settings › Preview the coach side | Sunday | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.dayNames.6 |
| Settings › Preview the coach side | Link or video (optional) | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.link |
| Settings › Preview the coach side | Note (optional) | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.note |
| Settings › Preview the coach side | Build it with Canta | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.buildCanta |
| Settings › Preview the coach side | Built by Canta. Change anything, then review. | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.builtCanta |
| Settings › Preview the coach side | Back | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.back |
| Settings › Preview the coach side | Remove | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.remove |
| Settings › Preview the coach side | Message {name} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.messageTo |
| Settings › Preview the coach side | Write a message | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.write |
| Settings › Preview the coach side | Loading… | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.loading |
| Settings › Preview the coach side | {n}% | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.pct |
| Settings › Preview the coach side | {done} of {of} | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.doneOf |
| Settings › Preview the coach side | K7Q2LM | stays |  | the coach-side preview on sample data, as Robert listed it (Part 8) (Build 16) | coachSide.sampleCode |
| Profile › Programs | Current | stays |  | a label or a button (Build 16) | program.current |
| Profile › Programs | Past | stays |  | a label or a button (Build 16) | program.past |
| Profile › Programs | Start again | stays |  | a label or a button (Build 16) | program.startAgain |
| Profile › Programs | Ended {date} | stays |  | a label or a button (Build 16) | program.endedOn |
| Profile › Programs | This ends {name}. | stays |  | a status or the line that decides the next tap (Build 16) | program.endsOther |
| Profile › Programs | A deleted plan | stays |  | a label or a button (Build 16) | program.deleted |
| Profile › Programs | Delete | stays |  | a label or a button (Build 16) | program.deletePlan |
| Profile › Programs | Delete this plan? | stays |  | a question the person answers here (Build 16) | program.deleteSure |
| Profile › Programs | Fit to {n} minutes by Canta. | stays |  | a status or the line that decides the next tap (Build 16) | program.fitted |
| Profile › Programs | Change time | stays |  | a label or a button (Build 16) | program.fitChange |
| Profile › Your progress › Past weeks | Past weeks | stays |  | a label or a button (Build 16) | week.pastWeeks |
| Profile › Your progress › Past weeks | Loading… | stays |  | a label or a button (Build 16) | week.loading |
| Learn › a lesson | Mark not done | stays |  | a label or a button (Build 16) | learn.notDone |
| Sing › a song › Parts | Song | stays |  | a label or a button (Build 16) | parts.switchLabel |
| Sing › a song › Parts | Whole song | stays |  | a label or a button (Build 16) | parts.whole |
| Sing › a song › Parts | Parts | stays |  | a label or a button (Build 16) | parts.parts |
| Sing › a song › Parts | {from} to {to} | stays |  | a label or a button (Build 16) | parts.times |
| Sing › a song › Parts | {times} · {takes} | stays |  | a label or a button (Build 16) | parts.row |
| Sing › a song › Parts | {n} takes | stays |  | a label or a button (Build 16) | parts.takes |
| Sing › a song › Parts | 1 take | stays |  | a label or a button (Build 16) | parts.oneTake |
| Sing › a song › Parts | {n} · best {pct}% | stays |  | a label or a button (Build 16) | parts.takesBest |
| Sing › a song › Parts | No takes yet. | stays |  | a status or the line that decides the next tap (Build 16) | parts.noTakes |
| Sing › a song › Parts | Practice | stays |  | a label or a button (Build 16) | parts.practice |
| Sing › a song › Parts | Edit parts | stays |  | a label or a button (Build 16) | parts.edit |
| Sing › a song › Parts | No parts found. Mark them in Edit parts. | stays |  | a status or the line that decides the next tap (Build 16) | parts.none |
| Sing › a song › Parts | Nailed | stays |  | a label or a button (Build 16) | parts.nailed |
| Sing › a song › Parts | Mark done | stays |  | a label or a button (Build 16) | parts.markDone |
| Sing › a song › Parts | Mark not done | stays |  | a label or a button (Build 16) | parts.markNotDone |
| Sing › a song › Parts | Tap a part to change it. | stays |  | a status or the line that decides the next tap (Build 16) | parts.pick |
| Sing › a song › Parts | Name | stays |  | a label or a button (Build 16) | parts.name |
| Sing › a song › Parts | Save | stays |  | a label or a button (Build 16) | parts.save |
| Sing › a song › Parts | Add a part | stays |  | a label or a button (Build 16) | parts.add |
| Sing › a song › Parts | Remove | stays |  | a label or a button (Build 16) | parts.remove |
| Sing › a song › Parts | Part removed. | stays |  | a status or the line that decides the next tap (Build 16) | parts.removed |
| Sing › a song › Parts | Done | stays |  | a label or a button (Build 16) | parts.done |
| Sing › a song › Parts | Part {n} | stays |  | a label or a button (Build 16) | parts.newName |
| Sing › a song › Parts | The song, with its parts | stays |  | a label or a button (Build 16) | parts.strip |
| Sing › a song › Parts | No room. Make a part shorter first. | stays |  | a problem, with its next step (Build 16) | parts.noRoom |
| Sing › a song › Parts | That part was removed. | stays |  | a status or the line that decides the next tap (Build 16) | parts.gone |
| Sing › a song › Parts | More | stays |  | a label or a button (Build 16) | parts.more |
| Sing › a song › Parts | Song's voice | stays |  | a label or a button (Build 16) | parts.songVoice |
| Sing › a song › Parts | Your voice | stays |  | a label or a button (Build 16) | parts.yourVoice |
| Sing › a song › Parts | Sing the {name} | stays |  | a label or a button (Build 16) | parts.sing |
| Sing › a song › Parts | Play it on repeat | stays |  | a label or a button (Build 16) | parts.repeat |
| Sing › a song › Parts | {pct}% right notes | stays |  | a label or a button (Build 16) | parts.score |
| Sing › a song › Parts | Too little sung to score. | stays |  | a status or the line that decides the next tap (Build 16) | parts.unscored |
| Sing › a song › Parts | Keep this take | stays |  | a label or a button (Build 16) | parts.keep |
| Sing › a song › Parts | Kept. | stays |  | a status or the line that decides the next tap (Build 16) | parts.kept |
| Sing › a song › Parts | Your takes | stays |  | a label or a button (Build 16) | parts.yourTakes |
| Sing › a song › Parts | Send your best to your coach | stays |  | a label or a button (Build 16) | parts.sendBest |
| Home › Change today's session › Prepare for a performance | Prepare for a performance | stays |  | a label or a button (Build 16) | perform.title |
| Home › Change today's session › Prepare for a performance | When is it? | stays |  | a question the person answers here (Build 16) | perform.when |
| Home › Change today's session › Prepare for a performance | Tomorrow. | stays |  | a status or the line that decides the next tap (Build 16) | perform.tomorrow |
| Home › Change today's session › Prepare for a performance | In {n} days. | stays |  | a status or the line that decides the next tap (Build 16) | perform.daysAway |
| Home › Change today's session › Prepare for a performance | Pick a day after today. | stays |  | a problem, with its next step (Build 16) | perform.pickLater |
| Home › Change today's session › Prepare for a performance | Your set, in order | stays |  | a label or a button (Build 16) | perform.set |
| Home › Change today's session › Prepare for a performance | Add songs to your Library first. | stays |  | a problem, with its next step (Build 16) | perform.noSongs |
| Home › Change today's session › Prepare for a performance | Move {title} | stays |  | a label or a button (Build 16) | perform.move |
| Home › Change today's session › Prepare for a performance | Take {title} out | stays |  | a label or a button (Build 16) | perform.takeOut |
| Home › Change today's session › Prepare for a performance | Add a song from your Library | stays |  | a label or a button (Build 16) | perform.add |
| Home › Change today's session › Prepare for a performance | Build my plan | stays |  | a label or a button (Build 16) | perform.build |
| Home › Change today's session › Prepare for a performance | Stop preparing | stays |  | a label or a button (Build 16) | perform.stop |
| Home › Change today's session › Prepare for a performance | Warm-up | stays |  | a label or a button (Build 16) | perform.warmup |
| Home › Change today's session › Prepare for a performance | Work the {part} of {title} | stays |  | a label or a button (Build 16) | perform.workPart |
| Home › Change today's session › Prepare for a performance | Sing {title} through | stays |  | a label or a button (Build 16) | perform.workSong |
| Home › Change today's session › Prepare for a performance | The whole set, in order: {n} songs | stays |  | a label or a button (Build 16) | perform.workSet |
| Home › Change today's session › Prepare for a performance | The whole set: {first} | stays |  | a label or a button (Build 20: one song, not "1 songs") | perform.workSetOne |
| Home › Change today's session › Prepare for a performance | Show day: warm-up only. | stays |  | a status or the line that decides the next tap (Build 16) | perform.showDay |
| Home › Change today's session › Prepare for a performance | A light run of the set. | stays |  | a status or the line that decides the next tap (Build 16) | perform.lightRun |
| Home › Change today's session › Prepare for a performance | Performance today | stays |  | a label or a button (Build 16) | perform.today |
| Home › Change today's session › Prepare for a performance | Performance tomorrow | stays |  | a label or a button (Build 16) | perform.inOne |
| Home › Change today's session › Prepare for a performance | Performance in {n} days | stays |  | a label or a button (Build 16) | perform.inDays |
| Home › Change today's session › Prepare for a performance | Again | stays |  | a label or a button (Build 16) | perform.again |
| Home › Change today's session › Prepare for a performance | Fitted to {n} minutes. | stays |  | a status or the line that decides the next tap (Build 16) | perform.fitted |
| every lock | {plan} · ${price}/mo | stays |  | a label or a button (Build 16) | billing.planPrice |
| Team › a stopped account | Let back in | stays |  | a label or a button (Build 16) | team.letIn |
| Profile (streak) | Practice today to start a streak. | stays |  | a status or the line that decides the next tap (Build 16) | streak.none |
| Library | Hide | stays |  | a label or a button (Build 16) | library.hide |
| Library | Hidden ({n}) | stays |  | a label or a button (Build 16) | library.hiddenRow |
| Library | Show | stays |  | a label or a button (Build 16) | library.show |
| Library | Holds | stays |  | a label or a button (Build 16) | library.kindLabel |
| Library | Songs to listen to | stays |  | a label or a button (Build 16) | library.kinds3.listen |
| Library | Takes | stays |  | a label or a button (Build 16) | library.kinds3.takes |
| Library | Practice | stays |  | a label or a button (Build 16) | library.kinds3.practice |
| Library | Play all | stays |  | a label or a button (Build 16) | library.playAll |
| Library | Stop | stays |  | a label or a button (Build 16) | library.stopAll |
| Library | Add | stays |  | a label or a button (Build 16) | library.addItems |
| Library | Search | stays |  | a label or a button (Build 16) | library.search |
| Library | Nothing matches. | stays |  | a status or the line that decides the next tap (Build 16) | library.noMatch |
| Library | Added | stays |  | a label or a button (Build 16) | library.added |
| Library | Song parts | stays |  | a label or a button (Build 16) | library.pickParts |
| Library | Send all to your coach | stays |  | a label or a button (Build 16) | library.sendAll |
| Library | Sending {n} takes to your coach. | stays |  | a status or the line that decides the next tap (Build 16) | library.sendingAll |
| Library | Sending 1 take to your coach. | stays |  | a status or the line that decides the next tap (Build 16) | library.sendOne |
| Library | {i} of {n} | stays |  | a label or a button (Build 16) | library.runOf |
| Library | Start | stays |  | a label or a button (Build 16) | library.start |
| Library | Skip | stays |  | a label or a button (Build 16) | library.skip |
| Library | Stop | stays |  | a label or a button (Build 16) | library.stopRun |
| Library | All done. | stays |  | a status or the line that decides the next tap (Build 16) | library.allDone |
| Library | Again | stays |  | a label or a button (Build 16) | library.again |
| Your takes | No takes yet. | stays |  | a status or the line that decides the next tap (Build 16) | takes.none |
| Your takes | Clear Before | stays |  | a label or a button (Build 16) | takes.clearBefore |
| Train › a group | Quiet | stays |  | a label or a button (Build 16) | train.quietMark |
| Train or Learn › a locked item | Earn XP, then pass the Level-up test. | stays |  | a status or the line that decides the next tap (Build 16) | xp.getThere |
| Help › Your questions | Close | stays |  | a label or a button (Build 16) | ai.closeRequest |
| Help › Your questions | Withdraw | stays |  | a label or a button (Build 16) | ai.withdraw |
| Help › Your questions | Not sent. Try again. | stays |  | a problem, with its next step (Build 16) | ai.withdrawFailed |
| Help › Your questions | Closed. | stays |  | a status or the line that decides the next tap (Build 16) | ai.closed |
| Today's session, a routine, Train › exercise result (no mic) | Done, not scored: no microphone. | stays | Build 19: the one line a result with no mic shows (Robert, 16 Dec) | a status or the line that decides the next tap | step.doneNoScore |
| Today's session › Session stopped; Home › Today's session | {n} of {all} steps done. | stays | Build 19: only steps sung count as done | a status or the line that decides the next tap | step.soFar |
| Today's session › Session stopped; Home › Today's session | {n} done, {k} skipped, of {all}. | stays | Build 19: skips said apart, in Robert's words | a status or the line that decides the next tap | step.soFarSkips |
| Today's session › Session stopped; Home › Today's session | Your takes are saved. | stays | Build 19: only when this session kept a take | a status or the line that decides the next tap | step.takesSaved |
| Train | Your exercises | stays | Build 19: Your exercises (only an account with its own) | a label or a button | train.mine |
| Train › Your exercises › one | A warm-up of your own. | stays | Build 19: Your exercises (only an account with its own) | a status or the line that decides the next tap | train.mineWarm |
| Train › Your exercises › one | An exercise of your own. | stays | Build 19: Your exercises (only an account with its own) | a status or the line that decides the next tap | train.mineEx |
| Train › Your exercises › one | Sing with the piano. Each round goes up. | stays | Build 19: Your exercises (only an account with its own) | a status or the line that decides the next tap | train.mineHow |
| Train › Your exercises › one | Sing along. Rounds go up, then down. | stays | Build 19: Your exercises (only an account with its own) | a status or the line that decides the next tap | train.mineHowBack |
| Train › Your exercises › one | See where it came from | stays | Build 19: Your exercises (only an account with its own) | a label or a button | train.mineLink |
| Train › Your exercises › one, opened straight | Loading… | stays | Build 19: Your exercises (only an account with its own) | a status or the line that decides the next tap | train.mineLoading |
| Train › Your exercises › one | Edit | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.edit |
| Train › Your exercises › one › Edit | Edit exercise | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.title |
| Train › Your exercises › one › Edit | Your exercises | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.back |
| Train › Your exercises › one › Edit | Name | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.name |
| Train › Your exercises › one › Edit | Part {n} of {m} | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.part |
| Train › Your exercises › one › Edit | Notes | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.notes |
| Train › Your exercises › one › Edit | Tap a note to change it. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.notesHint |
| Train › Your exercises › one › Edit | Note {n} of {m} | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.noteN |
| Train › Your exercises › one › Edit | Up | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.up |
| Train › Your exercises › one › Edit | Down | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.down |
| Train › Your exercises › one › Edit | Up a half step | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.upName |
| Train › Your exercises › one › Edit | Down a half step | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.downName |
| Train › Your exercises › one › Edit | Add a note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.add |
| Train › Your exercises › one › Edit | Remove note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.remove |
| Train › Your exercises › one › Edit | Sung on | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.sound |
| Train › Your exercises › one › Edit | Use on every note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.soundAll |
| Train › Your exercises › one › Edit | Length | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.length |
| Train › Your exercises › one › Edit | {n} beats | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.beats |
| Train › Your exercises › one › Edit | 1 beat | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.beat |
| Train › Your exercises › one › Edit | ½ beat | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.halfBeat |
| Train › Your exercises › one › Edit | Start note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.key |
| Train › Your exercises › one › Edit | Same note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.keyFixed |
| Train › Your exercises › one › Edit | From your range | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.keyRange |
| Train › Your exercises › one › Edit | Starts near the bottom of your range. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.keyRangeHint |
| Train › Your exercises › one › Edit | Lower | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.lower |
| Train › Your exercises › one › Edit | Higher | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.higher |
| Train › Your exercises › one › Edit | Climb | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.climb |
| Train › Your exercises › one › Edit | Each round goes up | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.step |
| Train › Your exercises › one › Edit | {n} half steps | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.halfSteps |
| Train › Your exercises › one › Edit | 1 half step | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.halfStep |
| Train › Your exercises › one › Edit | How far up | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.far |
| Train › Your exercises › one › Edit | Stays on one note | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.farNone |
| Train › Your exercises › one › Edit | Then back down | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.backDown |
| Train › Your exercises › one › Edit | {n} rounds | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.rounds |
| Train › Your exercises › one › Edit | 1 round | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.round1 |
| Train › Your exercises › one › Edit | Rhythm | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.rhythm |
| Train › Your exercises › one › Edit | First note on its own | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.lead |
| Train › Your exercises › one › Edit | Rest before each round | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.gap |
| Train › Your exercises › one › Edit | No rest | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.noRest |
| Train › Your exercises › one › Edit | Speed | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.tempo |
| Train › Your exercises › one › Edit | {n} beats a minute | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.bpm |
| Train › Your exercises › one › Edit | Slower | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.slower |
| Train › Your exercises › one › Edit | Faster | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.faster |
| Train › Your exercises › one › Edit | Hear it | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.hear |
| Train › Your exercises › one › Edit | Stop | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.stop |
| Train › Your exercises › one › Edit | Save | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.save |
| Train › Your exercises › one › Edit | Saving… | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.saving |
| Train › Your exercises › one › Edit | Cancel | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.cancel |
| Train › Your exercises › one › Edit | Saved. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.saved |
| Train › Your exercises › one › Edit | Give it a name. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.needName |
| Train › Your exercises › one › Edit | Every note needs something to sing. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.needSound |
| Train › Your exercises › one › Edit | Not saved. No signal. Try again. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.offline |
| Train › Your exercises › one › Edit | Changed on another phone. Your changes weren't saved. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.changed |
| Train › Your exercises › one › Edit | Show the newer one | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.loadNewer |
| Train › Your exercises › one › Edit | Can't save this one. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.refused |
| Train › Your exercises › one › Edit | Your unsaved changes are back. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.restored |
| Train › Your exercises › one › Edit | Throw them away | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.drop |
| Train › Your exercises › one › Edit | Delete exercise | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.delete |
| Train › Your exercises › Edit the list | {name} deleted. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.deleted |
| Train › Your exercises › Edit the list | Undo | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.undo |
| Train › Your exercises › one › Edit | This exercise isn't here. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.notFound |
| Train › Your exercises › one › Edit | Loading… | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.loading |
| Train › Your exercises › one › Edit | Can't reach your exercises. Try again soon. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.offlineOpen |
| Train › Your exercises › one › Edit | Try again | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.tryAgain |
| Train › Your exercises › Edit the list | Edit the list | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.order |
| Train › Your exercises › Edit the list | Your exercises | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.orderTitle |
| Train › Your exercises › Edit the list | Done | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.orderDone |
| Train › Your exercises › Edit the list | Move up | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.moveUp |
| Train › Your exercises › Edit the list | Move down | stays |  | Build 20: editing Your exercises (only its owner) | a label or a button | mineEdit.moveDown |
| Train › Your exercises › Edit the list | Not moved. No signal. Try again. | stays |  | Build 20: editing Your exercises (only its owner) | a status or the line that decides the next tap | mineEdit.notMoved |
| Train › Your exercises › one, no signal | Can't reach your exercises. Try again soon. | stays | Build 19: Your exercises (only an account with its own) | a problem, with its next step | train.mineOffline |
| Home › Today's session (a performance ahead) › Start, the time picked | All of today's work: about {n} minutes. | stays |  | Build 21: said when all of the day's work is shorter than the time picked (it read "Fitted to 11 minutes" after 20) | a status or the line that decides the next tap | perform.allOf |
