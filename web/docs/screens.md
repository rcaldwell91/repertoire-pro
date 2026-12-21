# The screen design (Build 15)

Robert decided all of this from mockups on 11 to 13 Dec. This is the source of truth for Build 15, copied word for word from his build prompt of 13 Dec. Where this and web/RULEBOOK.md disagree (seven tabs there, four here), this is the later instruction and wins.

STANDING RULES FOR EVERY SCREEN
- A line stays only if it changes what the singer does next (Build 14 rule). New lines in this build follow it too. Labels carry no extra words ("Library", not "Library: your takes").
- "Coach" only ever means a real person. The app's AI is named Canta and never uses the word coach.
- Keep the app's current look: dark background, purple-to-pink gradient buttons and active tab. Real coaches are always gold (warm amber); Canta's plan is purple. Colors are placeholders until a later look stage, so keep them in one place.
- Every action in web/docs/actions.md must still be reachable after this build. Add a check that walks each one from the new screens, and list anything that moved and where it now lives.
- Old links (any route that moves) redirect to the new place.

PART 1. TWO FIXES FROM BUILD 14
1. A renamed take keeps its new name only on the phone that renamed it. Make the name hold on every phone: add the database rule that lets a singer rename their own takes, and only their own (dry run first). Check: rename on one test browser, see it on a second signed in as the same account; a second account can't rename it.
2. Remove the "Draft" tags from programs and exercises, the same as was done for lessons.

PART 2. NAMES AND WORDS
- The app's AI is Canta. The chat bubble (bottom right, stays on every tab) reads "Ask Canta". Anywhere the AI built something: "Built by Canta". Update what the AI knows: its name is Canta, it's the in-app assistant, it never calls itself a coach, and the words below.
- "Coach me" becomes "Today's session" everywhere, including what Canta knows.
- "Level check" becomes "Level-up test" everywhere.
- Levels show as "Level N · Name", with the plain line shown when tapped. Names (plain line in brackets): 1 Breath support (steady air, loose body); 2 Onset (start a note cleanly and land on it); 3 Pitch accuracy (move between notes in tune); 4 Diction (clear words on the notes); 5 Mixed voice (chest to head without a crack); 6 Ear training (hear it, then sing it); 7 Resonance (open sound, even vowels); 8 Staccato and stamina (short notes, and lasting longer); 9 Runs (short runs, clean); 10 Upper range (up to the top without pushing); 11 Dynamics (loud and soft on one note); 12 Leaps (wide jumps between notes); 13 Advanced runs (longer runs in other scales); 14 Harmony (hold your own part); 15 Agility (bright, quick, exact); 16 Vibrato (a natural, even vibrato). Beginner, Intermediate, Advanced and Expert stay as the plan bands of four levels.
- Exercise names: keep every name except these renames: Range check → Find your range; Hold over a third → Harmony: thirds; Hold over a fifth → Harmony: fifths; Gee (or Kee) → Gee; Humming: M, N, NG → Humming; "Ah" tension check → Tension check; Find your resting note → Resting note; Match the tone → Lose the wobble. Rule: any exercise with the tongue out says so in its name (all already do; keep it that way). Each exercise's plain-language description stays as one line under its name.

PART 3. NAVIGATION
- Bottom bar: Home, Train, Learn, Sing. Four tabs only.
- The Coach tab is removed ("coaches are coming" goes with it). Coaches never get a tab.
- The Library tab and the Profile tab leave the bar.
- Your picture (or initials) sits in the top corner of every tab screen, replacing the gear. Tapping it opens the profile page (Part 8).

PART 4. HOME (follow the plan)
- Brand-new person: only one big card, "Find your range", "2 minutes. Then you start singing.", Start. Nothing else on Home.
- Right after the range, the same flow carries on to set-up (no trip back to Home): goals; experience, with the placement test; how often and reminders. Then a short tour that points at the four tabs, your picture and Canta (skippable; replayable from Help). Then the normal Home.
- Normal Home, top to bottom:
  1. Level card: "Level N" and the XP bar, with the streak. Bar only, no XP numbers.
  2. Today's session: one big Start. If the singer is in a program, it's that program's day ("Day 8 of 30"); otherwise it's built by Canta ("Built by Canta"). Start still asks how much time and how the voice feels, as Coach me does now. Under it, "Change today's session": start, swap or drop a program (15, 30, 60 days), Prepare for a performance, or let Canta pick.
  3. Only when they apply: a gold card per real coach ("From your coach", their picture or initials, this week's assignments, Start); "Pick up where you left off" (anything half done, including a Level-up test left partway); the weekly wrap-up ("Your week is ready").
- Prepare for a performance: if it isn't built yet, don't invent it. Show nothing for it and list it under "Missing, needs design" in the report.

PART 5. TRAIN (on your own, and level up)
- Nothing from a program, Canta or a coach on this tab.
- Top: the level card with the XP bar (bar only).
- A switch: Warm-ups (left, opens first) | Exercises.
- Warm-ups: three groups: Body (posture, neck and shoulder release, tension check), Lips and tongue (lip trills, tongue trill, buzzing, raspberry slide, cheek puffs, tongue-forward hum), Hum and slide (resting note, humming, chew and hum, straw phonation, sirens). Group names are placeholders; keep them in one place.
- Exercises: the skill groups as cards (Breath, Tone, Pitch, Range, Agility, Articulation).
- Tap any group: its items, each with Start; the ones the singer can do first; harder ones below, shown locked with "Level N" (the level that opens them).
- A "Quiet only" switch; quiet exercises (the ones in the quiet routine, and any already marked quiet) carry a small "Quiet" mark.
- Comes off Train: today's routine card, "More sessions" (removed), Programs (now on Home and the profile), the wrap-up (now on Home), Month by month (now Your progress).

PART 6. LEARN (on your own)
- Top: the same level card and XP bar.
- The six topics as cards (Ear, Music theory, Your voice, Voice care, The mind, Practicing and performing), each with "x of y done".
- Tap a topic: its lessons, each with "Done", Start, or a lock with "Level N". Voice care stays open on every plan.

PART 7. SING AND LIBRARY
- Sing: four buttons: Free sing, Learn a song, Practice a part of a song, Library. Practice a part shows a lock on Free and Plan A (only when locks are on). Under them, "Recent": the last songs, each with play and "Learn" (opens it in Learn a song). Practice a line stays inside a song.
- Learn a song and Practice a part of a song stay separate features with their current names.
- Library (from Sing or the profile): a switch: Songs | Takes | Playlists, and a + to add (a song, or a playlist on Playlists). Each song row: play, and "Learn". Long-press a song: Rename, Move, Add to playlist, Practice a part of a song, Remove (with the existing Undo). Long-press a take: Rename, Add to playlist, Send to coach (only when the singer has a coach; this also lets Free sing and exercise takes be sent, which Build 13 listed as missing), Remove. Playlists are new: a singer can make, rename and delete them and add songs and takes.

PART 8. THE PROFILE (tap your picture)
- One page: picture, name, plan, username. Level card: "Level N · Name", the bar, "420 / 1,500 XP" style numbers, and "How XP works" (a page listing what each thing is worth and what each level needs). Streak. Your range: the notes plus the closest voice type, e.g. "G2 to A4 · Baritone" (Bass, Baritone, Tenor, Alto, Mezzo-soprano, Soprano, from the range), labelled closest voice type, with a Help line: range alone is a guide; a real classification also depends on where the voice sits comfortably and how it sounds.
- Then rows: Your coaches, Library, Your progress, Programs, Plan and billing, Settings, Help. A "Team" row only for the owner and admins (opens the existing Team screen).
- Your coaches: one gold card per coach (picture, name, "Coaching you since", this week's assignments, Start, Message), then "Takes you've sent", "Notes from your coach", "Add a coach". Use what already exists for coaches; anything that isn't built goes under "Missing, needs design".
- Your progress: the current Month by month, moved here.
- Settings, Plan and billing and Help keep their current screens. Help keeps "Good to know" and adds "Replay the tour".

PART 9. XP AND THE LEVEL-UP TEST
- XP earned: warm-up 10; exercise 20, plus 10 if the take scores 80% or better; lesson 30, plus 10 for passing its quick check; finishing all of Today's session 50. Each item counts once a day.
- Multiplier by the item's own level: Beginner x1, Intermediate x1.5, Advanced x2, Expert x2.5. A harder setting on an exercise adds 50%. Bonuses scale the same way.
- XP needed for the next level: 500 at Beginner levels, 1,500 at Intermediate, 3,000 at Advanced, 5,000 at Expert. Keep every number in one settings file so it can be tuned without a rebuild.
- XP is kept on the account (dry run first), and works offline the same way scores do (counted once, sent later).
- When the bar is full, the level card on Home, Train and Learn becomes "Take your Level-up test" (the existing level check, renamed). Pass: up one level, bar back to 0. Miss: bar stays full, try again tomorrow, no XP lost.
- Free plan: no leveling. When locks are on, the bar shows with a lock and one line that leveling comes with a plan (the existing upgrade moment style). While locks are off, everyone levels.
- Existing accounts keep their current level and start at 0 XP.

PART 10. WALK IT AND CHECK IT
- Every new screen and flow gets its checks, the interruption checks (leave partway, phone sleeps, no signal, come back later, tap twice), and broken builds the checks catch.
- Run every browser suite. Update checks that looked for moved things to find them in their new place.
- Walk the live app at phone size, signed out as a new person (welcome, range, set-up, tour, Home) and signed in as the test account previewing Plan B: every tab, both Train switches, a group, an exercise, a lesson, Sing, Library (rename, move, playlist, remove with Undo on a test song), the profile, How XP works, Your progress, Team (as owner), Ask Canta (one question: "What is Today's session?"). List anything broken, blank, too wide, or with a line that fails the line rule, and fix it.
- Update web/docs/actions.md and web/docs/lines.md.

REPORT: "Skipped, waiting on Robert", "Missing, needs design", "Not checked", "What I checked myself" with proof for each part, what moved and where, the counts, then "My choices", one line each.

# Round 2 (14 Dec)

Robert decided all of this from mockups. Copied word for word from his Build 16 prompt of 14 Dec. Where this and anything above disagree (coaches gold above, blue here), this is the later instruction and wins.

STANDING SCREEN TESTS (every screen, from now on; add them to the rulebook)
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

PART 1. FIXES
1. Home must never show a blank screen. Today, signed in with no range on the phone, Home shows only its title for several seconds before "Find your range" appears. Show the right card at once.
2. The profile shows the person's name (not only initials and username) and the streak, as decided in Build 15.
3. The ready-made sessions ("More sessions") come off entirely. Robert said they go; they are now under Change today's session. Remove them there too, and their routes redirect to Home.
4. Sing's Recent shows the songs last played or practiced, not last added.
5. Train rows drop the difficulty-range line ("Beginner to Advanced"). A row shows the name, a Quiet mark if quiet, and Start, or the level it opens at.
6. Robert's own account (username lyonxdewitt) shows "Not measured yet" for range and Level 1. Check, read only, whether that account has a range or level saved anywhere (old app tables included). Report what you find. Change nothing.
7. XP and level now follow the paid-data rule: when someone stops paying, they're hidden with the rest of the paid data, deleted after 30 days, and back if they pay within 30 days. Use the existing stopping-paid-data path. Dry run first.
8. In a program, Start asks how much time and how the voice feels too, and Canta trims that day's program to fit.
9. The practice-date clean-up from Build 15 still waits on Robert. Leave it, and list it again.

PART 2. PRICES ON LOCKS
Every lock (Practice a part of a song, Prepare for a performance, practice playlists, leveling on the free plan, anything else locked by plan) shows the plan and price, as in test 7. Locks still only show while locks are on; check this with locks previewed on.

PART 3. PRACTICE A PART OF A SONG, BY SECTIONS
Robert's intent: practice one named part of a song over and over until it sits, then the next one, and send that part's takes to a coach. It stays a separate feature from Learn a song.
- A song gets a switch at the top: Whole song | Parts. Whole song is Learn a song as it is.
- Parts lists the song's sections in order (e.g. Verse 1, Chorus, Verse 2, Bridge, Final chorus), each with its times, its number of takes, and Practice. A part gets a green check when it's nailed: its best take scores 80% or better, or the singer taps it done.
- Finding the sections: try to suggest them from the audio (repeated sections like the chorus are the easiest to find). Measure it on the test songs and report how close it gets. Whatever it finds, the singer can always add, remove, move and rename parts themselves. "Edit parts" shows the song strip with a box for every part; drag a box's edges to get it exact; tap a box to rename it to anything (Bridge 1, Verse 2, or their own words). If nothing is suggested, the singer marks the parts themselves.
- Practicing a part is the Learn a song screen for that one part. From top to bottom:
  - the song strip with the part boxed (drag its edges to adjust)
  - the note map with the singer's line, as in Learn a song
  - the three sliders: Song's voice, Music, Your voice
  - a big "Sing the [part name]" button
  - "Your takes", with the count and best score
  The part loops until the singer stops. Key change and the singer's lyrics are behind "...". Your takes opens that part's takes, with play, and "Send your best to your coach" (only with a coach).
- Plan B and up, with its lock and price on Free and Plan A.

PART 4. PREPARE FOR A PERFORMANCE (Plan C)
- In Change today's session: Prepare for a performance. One screen: "When is it?" (a date, showing how many days away), "Your set, in order" (songs from Library, drag to reorder, "Add a song from your Library"), and "Build my plan", built by Canta.
- Until the date, it takes over Today's session on Home, with a countdown line ("Performance in 12 days") and that day's work ("Work the bridge of Song one", time and contents).
- The plan, roughly:
  - learn each song part by part
  - then the hard parts, then whole songs
  - the last 5 days: the whole set in order, every day
  - the day before: a light run
  - show day: warm-up only
  Canta adjusts it each day from the scores, spending more time on parts that are missing. Start still asks time and voice.
- After the date, Today's session goes back to the program or Canta.
- Locked with plan and price on Plans A and B.

PART 5. PLAYLISTS
- One Playlists feature in Library that can mix anything: warm-ups, exercises, song parts, whole songs and takes. "Play all" runs straight through, one item after the next.
- By plan:
  - Songs to listen to: every plan.
  - Takes playlists: Plan A and up. They can be sent to a coach whole.
  - Practice playlists, the singer's own routines (for example "Car warm-up", "Home workout"): Plan B and up.
  Locks with plan and price.
- Drag to reorder inside a playlist. Search on Songs, Takes and each playlist once a list has more than 8 items. Playlists stay on the phone, like songs.

PART 6. SMALL ITEMS
1. Takes: Hide in a take's menu. A "Hidden (n)" row sits at the bottom of Takes, where hidden takes can be shown again.
2. Your picture: tap it on the profile for Take a photo, Choose a photo, or Remove picture. Keep it on the account (dry run first).
3. A lesson's More menu: "Mark not done".
4. A song's chosen Before take: "Clear Before".
5. Programs page: Current and Past sections, "Start again" on past ones, Delete on a plan Canta built.
6. Settings › Canta: "Change my plan by itself" or "Ask me first", changeable any time, including mid-program.
7. Your progress › Past weeks: every past weekly wrap-up and check-in.
8. Help › Your questions: Withdraw on anything the singer asked. Staff get Close on their side.
9. Team › a stopped account: "Let back in" (owner and admins only).

PART 7. COACHES, THE STUDENT'S SIDE (real where the database already supports it)
- Real coaches are blue everywhere (was gold). Canta stays purple. Keep the colors in one place.
- Home's coach card:
  - Each assignment ticks itself when it's done in the app. The singer can tap to tick ones done outside the app.
  - It shows "1 of 3 done".
  - A new message from the coach shows as one line on the card, and as a small blue dot on the picture in the corner.
- A coach's note on a sent take shows under the take, with Reply.
- Add a coach is its own screen: the coach's code, or their email, and Connect.
- Each coach's page has two buttons at the bottom:
  - Pause: keeps everything, and stops new assignments and messages until resumed.
  - Stop working together.
  Each has its own confirm, one thing per screen.
- Long-press your own message to Edit or Delete it.
- Where the database has no place for something here (coach notes on takes, pause, pairing codes, editing messages), add it with a dry run first, and only if it's small and fully finished in this build. Otherwise build the screen in preview mode (Part 8 rules) and list it under "Preview only, needs workflow".

PART 8. COACHES, THE COACH'S SIDE (a preview for the pitch)
Robert hasn't walked the coach workflow end to end yet. Build these screens as a working preview on sample data, so Robert can show Ja Ronn on Friday how the coach side will look and feel. Rules:
- Every screen shows a small "Sample data" tag.
- Who sees it: the test coach account, plus "Preview the coach side" in Settings for the owner and test accounts only.
- Nothing in it changes real data, and nothing is sent to anyone.
- Taps and switches all work. Sending or saving shows the result on screen, then resets.
- Sample students have made-up, real-sounding names, never "Student one": Maya Ortiz (Level 6, Alto), Devon Brooks, Tasha Reed, Luis Medina, plus two more of your choosing. Give them believable weeks of scores, takes and assignments, and use real exercise, warm-up and lesson names from the app.
Screens:
1. Your students: a list with each student's picture or initials, name, and one line on what matters (e.g. "Sent a take · 2h ago" with a "1 new" badge; "3 of 3 done this week"; "Level 9 · up 2 this month"; "No practice in 5 days" with "Check in"). An add-a-student button top right.
2. A student's page: name, level and voice type on top, then a switch: Overview | Takes (with a count of new takes) | Work | Stats.
   - Overview:
     - One big "New takes to hear" button with the count. It becomes "Assign" when there are none.
     - Message and Assign as quieter buttons.
     - Two cards: "3 of 5 · Done this week" and "79% · Average score this week".
     - Canta's read in plain words, for example "Scores are up: 79% this week, 72% last week" and "Exercises slipped: 72%, was 75%".
     - "This week's work" as a drop-down at the bottom.
   - Takes: "First take vs latest" at the top (the same song part, first and latest, with both scores). Then every take, newest first, grouped by This week and Earlier, with unheard ones marked. Tap a take to play it and add a note.
   - Work:
     - This week's checklist: each item, done or not, and which days it was done.
     - Assign more.
     - Past weeks, each with its done count.
     - Your private notes ("Only you see these").
   - Stats:
     - One chart that switches between Score, Work done and Practice days, week by week.
     - A table of scores by warm-ups, exercises and lessons per week.
     - Range and level gained since starting.
     - Earnings from this student (this month, and since starting) last, at the bottom.
3. Assign:
   - A switch: Warm-ups | Exercises | Lessons | Song parts, using the same groups as Train and Learn.
   - Open a group and tick all that apply. Picks carry across categories, with a running count at the bottom ("5 picked across all") and Review.
   - Review lists every item. Each item gets its days: "Every day" by default, or tap the days (M T W T F S S).
   - Then an optional link or video (e.g. a YouTube link), and an optional note with "Write it for me", and Send.
   - Also "Build it with Canta": Canta suggests a week from the student's scores, which the coach edits.
4. Notes at three levels: on any take (the student sees it), on each week (the student sees it), and private notes about the student (only the coach sees them).
Not in this build: multi-week programs from a coach, courses, coach payments, and live sessions. List them under "Missing, needs design".

PART 9. CHECK IT
- Every new screen and flow gets its checks, the interruption checks (leave partway, phone sleeps, no signal, come back later, tap twice), and broken builds the checks catch.
- Run every browser suite. The reach check: every action in web/docs/actions.md is still reachable; add the new ones.
- Run the 11 screen tests on every screen in the app, not just the new ones. Take before and after pictures at 390 by 844 and save them under web/docs/screens/. List every screen that failed a test, and what you changed.
- Live walk at phone size:
  - Signed out as a new person.
  - Signed in as the test account previewing Plan B, then Plan C: Practice a part (Parts, Edit parts, a part with its note map, sliders and Sing), Prepare for a performance, playlists of each kind, the small items, and the student's coach screens.
  - Then the coach-side preview from Settings › Preview the coach side: every screen and switch, a full assign with days, a note on a take.
  Fix anything broken, blank, too wide, or failing a test.
- Update web/docs/actions.md and web/docs/lines.md, and what Canta knows (the new features, where they are, that coaches are blue, and that the coach side is a preview).

REPORT: "Skipped, waiting on Robert", "Missing, needs design", "Preview only, needs workflow", "Not checked", "What I checked myself" with proof for each part, the section-finding measurement, Robert's range check (Part 1, item 6), the screen-test results with where the pictures are, the counts, then "My choices", one line each.

# Look (15 Dec)

Robert chose this from mockups. Copied word for word from his Build 17 prompt of 15 Dec. Where this and anything above or in web/RULEBOOK.md 1b disagree (colors, where the gradient goes), this is the later instruction and wins.

PART 1. THE LOOK, ACROSS THE WHOLE APP
Put every color in the one shared colors file, then apply:
- Background: a near-black with a little purple, about #0c0b14.
- Cards and rows: a calm dark gray, about #16151f, with no gradient and no colored borders.
- Small accents (icons, quiet links, a quiet button's outline): soft purple, #c4b5fd (text) and #a78bfa (lines and fills).
- Text: about #f4f2fb, and secondary text about #a6a2bd.
- The purple-to-pink gradient (#8b5cf6 to #6366f1 to #ec4899) goes only on things that show where you are or what's next:
  1. the one main button on each screen
  2. the XP bar's fill
  3. the active tab's icon in the bottom bar
  4. the ring around your picture in the top corner
  5. the chosen side of every switch, as a gradient OUTLINE only (no fill), so it never reads as a second main button (screen test 3 stays passed)
- Hub screens (Train, Sing, Learn) have no gradient button; their cards are the choices.
- The singer's pitch line on every note map is light pink, #f0abfc, the brightest thing on the screen while singing.
- Real coaches stay blue; Canta stays purple; red stays solid red with white words.
- Keep the current rounded font.
- The Learn a song player's colors may follow the colors file; change nothing else in it.
Check every screen against all 11 screen tests again (contrast at least 4.5 to 1 for text). Take new after pictures at 390 by 844 of every screen into web/docs/screens/look/, signed in (previewing Plan B with locks shown) and signed out. List anything that failed and what you changed.

PART 2. TWO COACH FIXES
1. The coach-side preview (Settings › Preview the coach side) uses purple accents. Coaches are blue. Every coach-side screen uses the coach blue from the colors file for its accents: badges, the add-student button, Check in, quiet buttons, the switch outline. Its one main button keeps the main-button style. Canta's parts ("Canta's read", "Build it with Canta", "Write it for me") stay purple.
2. "Stop working together" currently lets the coach keep the takes the singer already sent. Robert's rule: people control their data. When a singer stops working with a coach, that coach loses access to everything of the singer's (sent takes, progress, the notes the singer can see). The singer keeps all of it. The confirm reads: "They stop seeing your takes and progress. Your takes stay yours. You can reconnect anytime." Fold the database side into the coach database change that's waiting on Robert (dry run only, not applied), keep the preview honest until it's applied, and say what you did.

# Build 18 (15 Dec)

(The prompt that reached the builder stops partway through Part 3, item 4, at "a second gr". Everything it carried is copied below word for word. Anything after that point never arrived.)

Repertoire (rcaldwell91/repertoire-pro). Build 18: the session redesign, the fixes from Claude's screen walk, and a full screen list so "every screen" means every screen.

Robert decided all of this on 15 Dec ("Yes to everything"). Copy this prompt word for word into web/docs/screens.md under a new heading "Build 18 (15 Dec)". Where it disagrees with anything earlier, this wins. Never wait on Robert: if a step needs his approval or account, skip it, finish everything else, and list it under "Skipped, waiting on Robert" with the fewest steps to unblock it.

PART 0. THE TWO DATABASE CHANGES ARE APPLIED (done by Claude from the planning chat, 15 Dec)
- The coach database change (2026-12-14-coach-student.sql, with Build 17's stop rule) is applied. Your dry run was rerun first: 25 of 25 matched (N = 72 results). A second dry run for Pause and editing messages matched 13 of 13. Both were rolled back, then the script was applied and read back.
- The practice-date clean-up (2026-12-14-test-practice-days.sql) is applied. Its dry run matched every prediction first.
- Do this: read both back yourself. Change each script's header from NOT APPLIED to applied on 15 Dec. Switch Pause, Stop working together, and editing or deleting your own message from "Preview" to real, with checks and broken builds. Rerun the streak checks (streak-lesson-day must now pass). Update what Canta knows (Pause and Stop are real now).
- Not proven yet; prove it with a check: while paused, a coach's new assignment is refused BECAUSE of the pause. The same assignment must go through once the singer resumes.

PART 1. TODAY'S SESSION (Robert okayed the mockup, 15 Dec)
1. A session step: at the top, "Today's session" on the left and an X in the top corner (End session). Then the exercise name as the title, then "Step N of M · [kind] · about N min", then a row of progress bars, one per step. Then the plain line, then "How to do it". One big Start, pinned above the tab bar. Under it, two small text links: "More about this" on the left and "Skip" on the right. Nothing else.
2. Remove the "A question?" box and its Ask button from the session. Ask Canta is already on the screen.
3. "How to do it" is open the first time a singer meets that exercise. After they've done it once (on this account), it starts folded and opens with one tap.
4. The exercise runs INSIDE the session. Start sings it right there. It never opens the Train page: the back link, the lit tab and "Step N of M" stay the session's. Leaving by a tab stops the sound and mic as now.
5. After a step: the title stays, "Step N of M done", the score as now, then one big "Next: [next step's name]" and a small "Try again" link. After the last step, the big button is "Finish". Remove "Back to Today's session", and the "Next" that went to Train.
6. The X: no confirm. It shows "Session stopped", then "N of M steps done. Your takes are saved.", with one big "Carry on" (back to the same step) and a small "Back to Home". Home's Today's session card also offers to carry on that same session for the rest of the day. "Done for today." shows only when every step is done or skipped.
7. No microphone: a step sung through with no mic counts as done ("Done, not scored") and the session moves on. It must never get stuck on "Sing it again".
8. Clear the step's message when the step changes. Today, after Skip, "Not scored. Sing it again." still shows on the next step.
9. Every routine with steps (the daily warm-up, the quiet session, the cool-down, and a program's day) uses this same layout. Today the daily warm-up step has Start, More about this, Skip and End session as four buttons.
10. While singing inside a session or routine: Pause is the one big control. Restart, Skip and the sound gear are small icon buttons, each with its name under it. Pause is never squeezed.

PART 2. FIXES FROM CLAUDE'S WALK (exact words where given)
1. Ask Canta never covers anything tappable. Every page leaves room at the bottom equal to Ask Canta's height plus 8, so nothing sits under it at any scroll position. Today it covers the main button or a choice on 21 screens at 390 by 844.
2. Pin the main button above the tab bar on every exercise page, every session and routine step, and Free sing, so it shows on the first screen without scrolling. Today it starts below the first screen on 39 screens, including Free sing, where a first-timer sees only an empty note map.
3. "More about this" on every exercise page is a small text link, not a full-width button.
4. The exercise result outside a session: one big "Next: [next exercise's name]" and a small "Try again" link. Never two big buttons.
5. Find your range opened from Home stays under Home: the back link reads "Home", the Home tab stays lit, and set-up carries on after it as decided in Build 15. It must not open as a Train page.
6. The profile signed out: Sign in is the one main button; Find your range is a quiet button.
7. Prepare for a performance with no songs in Library: under "Add songs to your Library first.", add a quiet button "Add a song" that opens the add-a-song screen. While Build my plan can't run, show one line under it: "Pick a date and add a song to build your plan." The date box shows "Pick a date" in the app's own box style, never the browser's "mm/dd/yyyy".
8. Ask Canta signed out: "Sign in to ask Canta." with a Sign in button.
9. In an exercise with no mic: "No microphone found. The notes still play." Once the exercise is carrying on without the mic, the "Carry on without it" button goes away.
10. The tour's first step matches what's on screen. For a new person, whose Home shows only Find your range, it reads "Start here: find your range."
11. Progress dots: green only for a round with a hit note. With no mic, a sung round is white. With more than 12 rounds, show "Round N of M" and a thin bar instead of dots.

PART 3. THE FULL SCREEN LIST (so a pass means every screen)
1. Write web/docs/screen-list.md. One row for every screen AND every state a person can see:
   - every address, signed out and signed in
   - every step of every flow: the start, range, set-up, the tour's steps, Today's session's questions, each step, mid-sing, paused, the sound sheet, result, stopped and finished; the same for the routines, Level-up tests, lessons with their quick checks (each question, right, wrong and done), Practice a part, Speak it, Send, playlists' Play all
   - every menu, long-press menu and confirm screen
   - every empty, loading, "Not sent" and error state
   - locks on and off, each plan preview where it changes the screen, the coach card on Home, a week ready, a performance countdown, a program's day
   - the coach-side preview's screens and states
   - the result screen of every exercise
   Each row: an id, how to reach it (taps from Home), signed in or out, and the picture's file name.
2. The picture tool photographs every row at 390 by 844 into web/docs/screens/all/.
3. A check fails if any row has no picture, or if any address or screen file in the app has no row. Plant a broken build with a screen missing from the list, and show the check catching it.
4. The screen tests' button count gets stricter. It counts every button-shaped thing: anything tappable at least 36 tall with a fill, an outline or a gradient, list rows included. It fails a screen when:
   - more than one thing looks like a main button (gradient, or full-width and filled)
   - anything tappable sits under Ask Canta at any scroll position
   - the main button isn't on the first screen without scrolling
   Run it on every row. Plant broken builds for each of the three: a second gr

# Build 19 (16 Dec)

Repertoire (rcaldwell91/repertoire-pro). Build 19: a long overnight round. Robert is asleep. Work through every part in order and never stop to wait for him: skip anything that needs his approval, finish everything else, and list each skipped item under "Skipped, waiting on Robert" with the fewest steps to unblock it.

FIRST: this prompt ends with the line "END OF BUILD 19 PROMPT". If you can't see that line, say so at the very top of your report and quote the last words you received. Build 18's prompt reached you cut off; don't let that happen silently again.

Copy this prompt word for word into web/docs/screens.md under "Build 19 (16 Dec)". Where it disagrees with anything earlier, this wins.

PART 0. GET THE TEST RECORDINGS BACK (the real-voice tests need them)
- Your machine lost the test recordings. They are still in Robert's Drive, in the folder Code has used before (Drive folder id 17a0Vgipfvt8WAaOLA4F1n6nVDHc0Fqcd):
  - "YTDown.com_YouTube_Media_QfgJQUiQFes_John-Legend-All-of-Me-Lyrics_009_128k.mp3"
  - "YTDown.com_YouTube_Media_5082NM1H-io_SoMo-Ride_009_128k.mp3"
  - "YTDown.com_YouTube_John-Legend-All-Of-Me-Vocals-Only-Acapel_Media_lDtqxocMOdQ_009_128k.mp3"
  - "YTDown.com_YouTube_SoMo-Ride-acapella-115-bpm_Media_4BirC0sJ6jk_006_128k.mp3"
- Fetch them, set them up as web/docs/test-recordings.md says, and keep them out of the repo.
- Rerun every real-voice suite: singer, learnsong, score, placement, reading, train, loudness. Report each one's numbers.
- If you can't reach Drive, say exactly what refused you. Don't work around it.

PART 1. FIXES FROM CLAUDE'S LIVE WALK OF BUILD 18 (decided, not choices)
1. Session and routine step: under "Step N of M · [kind] · about N min" and the bars, show the exercise's one plain line (for Lip trills, "Add your voice to a lip flutter."). Build 18 left it out.
2. A result with no mic, in a session and in Train, shows one line only: "Done, not scored: no microphone." Remove the extra "Not scored: no microphone." and "Saved on this phone".
3. Session stopped: count only steps actually sung as done. With skips, the line reads "N done, N skipped, of M." Add "Your takes are saved." only when this session saved a take. The same rule applies to Home's Carry on card. (Your Build 18 choice of counting skips as done goes against "says what really happened".)
4. Add Practice a part's locked row back to the screen list, with locks on.

PART 2. ONE NOTE MAP, THE SAME EVERYWHERE (Robert, 16 Dec, standing rule)
Every note map must have the same size, zoom and position on screen, so singers only ever judge where they are on it, never a change of look. That covers exercises, routines, sessions, Free sing, Learn a song, a part, a line, Use it in a song, and the new page in Part 5. Never shrink a map to fit a button.
1. Claude measured your 390 by 844 pictures. The zoom already matches (30 points per half step). The height doesn't: about 533 on an exercise, 510 on Free sing and 510 on the song player. Where the map starts also differs. Make every map the exercise's size, starting at the same height.
2. Learn a song's player: its Start goes in the same bottom row where Pause sits on an exercise, so Start is always on the first screen without shrinking the map.
3. Add a measured check that fails if any note map differs in height, zoom or top position from the exercise map, at 390 by 844 and at 360 by 740. Plant a broken build with one map 20 points shorter, and show the check catching it.

PART 3. THE SCREEN LIST: MISSING ROWS (each one with a picture and the button count)
- Every Undo bar: song removed, take deleted, playlist deleted, part removed.
- Every confirm and menu: delete a plan built by Canta; long-press your own message (Edit, Delete) and editing it; Withdraw a question; Stop a split under way; Hidden takes and Show; Sign out; leave or end a duo or family; Speak it's delete.
- Every "Not sent" with Try again, and every no-signal state, for everything that sends: a message, a take sent to a coach, a picture, a question, an assignment, a check-in, a week's ratings.
- Previews that change a screen: free, Plan A and Plan C, as well as Plan B. Plus the signed-in view with locks OFF, which is what everyone sees on the live app today.
- Rerun the coverage check and say how many rows you added.
- From Build 18, which never reached you: list rows that are choices (Train rows, lesson answers, settings rows, Today's session's time and voice answers) may repeat. The button count must tell a list of choices from a stack of main buttons. Say how it does. Plant a broken build with two stacked main buttons that look like rows, and show it caught.

PART 4. WARM-UPS AND EXERCISES ARE BUILT FROM SIX ELEMENTS (Robert, 16 Dec: new words, used inside the app's workings and docs)
- The six ELEMENTS:
  1. Pattern: the order of notes in one round, as scale numbers, e.g. 1 2 3 4 5 5 6 5 6 5 6 5 4 3 2 1. A jump inside a round (1 up to 8 and back) is part of the pattern.
  2. Sound / syllable / words: what is sung on it, e.g. a lip trill, a hum, "me may ma mo mu", or a line of words.
  3. Key: the note it starts on.
  4. Climb: how the key moves between rounds, e.g. up a half step each round, up then back down, any size, and how far it goes.
  5. Rhythm: which notes are long or short, the holds (e.g. the last "mu" held for 2 counts), the lead note before each round, and the gap before the round starts.
  6. Tempo: how fast.
- One specific combination of the six is an ARRANGEMENT. A warm-up or an exercise is one or more arrangements (a warm-up might have two, a tough exercise six).
- A rep is one note sung; a set is one round.
- A warm-up gets the voice ready: gentle, in the easy range, nothing pushed. An exercise builds a skill and asks for more.
Do this:
1. Write web/docs/elements.md with the words above, and a data shape for an arrangement holding all six elements, with rhythm exact enough to rebuild the piano and the bubbles.
2. Map EVERY warm-up and exercise already in the app into arrangements and elements, as a data file: one row per arrangement, all six elements filled in from the app's own exercise data. List any exercise that doesn't fit the shape, and say why.
3. Add a check that rebuilds each mapped exercise from its arrangements and compares it with the app's own, note by note. They must match. Report any that don't.

PART 5. YOUR EXERCISES: A HIDDEN TEST PAGE ONLY ROBERT SEES
Goal: recreate a 10-minute vocal workout video (about 1 warm-up and 3 exercises) as our own exercises, built from its elements with our piano and our bubbles, on the standard note map, scored like every exercise. Her recording is never stored, played or shipped by the app; only the elements we read from it are kept.
1. The source file: "Vocal workout test file (10 min, Robert's copy).m4a" in the same Drive folder as Part 0. It may not be there yet. If it isn't, build everything that doesn't need it, then check again at the very end.
2. Read the file into arrangements, all six elements for each warm-up and exercise:
   - Notes: work out which notes are sounding through the whole file. Lay each exercise's rounds on top of each other (each round is the same pattern moved up), so what repeats is the pattern and talking and breaths drop out. Claude's rough first pass found the first exercise's rounds last about 6.07 seconds and climb a half step each round; check that, don't trust it.
   - Run it through our separator (services/separator) to get the voice alone, if that helps the notes or the words.
   - Words: read what is sung and said from the separated voice with the free open speech-to-text model (Whisper or similar) run on your own machine. No paid service, and nothing that spends money.
   - The person never has to type the sound or words; the app works them out, and the person only corrects them.
   - Robert's own notes on one of them, from a lesson: lip trills in C major, 1 2 3 4 5 5 6 5 6 5 6 5 4 3 2 1 1 2 3 4 5 5 4 3 2 1, climbing a half step each round. One exercise has "me may ma mo mu" with the last "mu" held 2 counts. One is sung on words (something like "everybody likes to party"). Check all of these against the file.
   - Save what you read as data outside the repo's public files (see 4), with every element, how sure you are of each, and timestamps in the file.
3. The page: Train gets a third list, "Your exercises", next to Warm-ups and Exercises. Only Robert's account sees it for now: lyonxdewitt@gmail.com (user id b611ce13-02ff-4352-9f0a-cbb73f3b6733). Check that on the server, not only on the phone. Each entry opens a normal exercise page, then runs on the standard note map with our piano, a lead note per round, bubbles and scoring, exactly like every other exercise. It uses the app's own exercise player; don't fork it. Nothing else in the app changes for anyone else.
4. Where it's stored: a new table holding each person's own exercises, owner-only for read, add, edit and delete, and closed to signed-out people. Claude dry-ran this shape on 16 Dec, and every check passed (owner reads own 1; others read, edit and delete 0; adding for someone else refused; signed out refused):
   create table public.my_exercises (id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade, title text not null check (length(btrim(title)) between 1 and 120), kind text not null check (kind in ('warmup','exercise')), arrangements jsonb not null default '[]'::jsonb, source_label text, source_link text, hidden boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
   With row security on: read, insert, update and delete each where owner_id = auth.uid(); everything revoked from anon.
   Write it as a script, NOT APPLIED, with its own dry run, the way you did the coach change. Don't apply it. Robert will approve applying it in the morning. Build and test the page against a rolled-back copy so it works the moment the table exists, and seed Robert's arrangements in the same script.
5. Credit: each entry shows where it came from ("From a video Robert added") with a link only if a link is stored. Never a coach's name as ours.
6. Checks: interruption checks (leave partway, the phone sleeps, no signal, come back later, tap twice), and broken builds the checks catch (someone else can't see it; signed out can't see it; a missing table shows nothing broken).

PART 6. RHYTHM REPORT (a report only: change nothing in our exercises from it)
1. From the video file: for each exercise, measure the lead note's length, the gap before each round starts, each note's length, the holds, and the tempo.
2. Measure ours the same way, from what our piano actually plays (record the app's own output, not the data), for every warm-up and exercise.
3. Robert says the lead note before each round, and the rhythm in general, "still feels kind of off". Find out whether what our piano plays differs from what our data says (late notes, uneven gaps, clipped or overlapping notes). Any place where what's played differs from our own data is a bug: fix it with a check that catches it. Anything that's a matter of taste goes in the report as a finding, unfixed.
4. Report: a table per exercise, ours and hers side by side where there's a match, with numbers.

PART 7. CANTA AND CHECKS FROM BUILD 18
- Redeploy Canta's function so it knows Builds 18 and 19. Ask it live about no mic, the session's X, and Ask Canta signed out.
- Fix the ai-live setup error and run it.
- Rerun invite-yes-works 5 times. If it fails again, find the cause and prove it.

PART 8. CHECK IT, THEN THE LIVE WALK
- Every change: its checks, the interruption checks (leave partway, phone sleeps, no signal, come back later, tap twice), and broken builds the checks catch.
- Run every suite. Update actions.md, lines.md, the reach check, what Canta knows, and the screen list with pictures of every new screen and state.
- Live walk at phone size, signed out and signed in as the test singer:
  - Today's session start to finish: a step with no mic, Skip, the X, Carry on, and Home's Carry on card.
  - A daily warm-up step, and a Train exercise with its result.
  - Free sing and Learn a song: the note map matches an exercise's.
  - Pause and Stop working together for real on the test coach. Then reconnect and resume, so the test link ends as it was.

REPORT, in this order:
- Whether you saw "END OF BUILD 19 PROMPT".
- "X of Y screens checked", where Y is the rows in screen-list.md.
- NOT CHECKED BY ME: every row not opened, by name, each with who will check it and how.
- Skipped, waiting on Robert (expected: applying the my_exercises script; the video file, if it wasn't in Drive).
- What I checked myself, with proof for each part.
- The arrangements read from the video: every warm-up and exercise, all six elements, how sure you are of each.
- The rhythm report table.
- The real-voice test numbers.
- The counts.
- My choices, one line each.

END OF BUILD 19 PROMPT

# Build 20 (18 Dec)

Repertoire (rcaldwell91/repertoire-pro). Build 20: Robert's yeses on Build 19's open items, what he found on his phone, and the leftovers from your Build 19 report. Never wait on Robert: skip anything that needs his approval, finish everything else, and list it under "Skipped, waiting on Robert" with the fewest steps to unblock it.

FIRST: this prompt ends with "END OF BUILD 20 PROMPT". If you can't see that line, say so at the very top of your report and quote the last words you received. Copy this prompt word for word into web/docs/screens.md under "Build 20 (18 Dec)". Where it disagrees with anything earlier, this wins.

Done since your report (Claude, planning chat): Robert's five exercises are seeded in public.my_exercises from your Drive script. 5 rows, all his, read back. Read them back yourself.

PART 1. ROBERT'S YESES (18 Dec)
1. The count-in: fix it so the lead note lands exactly one beat after the last count-in beep, in every exercise, routine and session step. Measure it from what's actually heard, as you did in the rhythm report, before and after. Add a check that fails if the lead note is more than 10 thousandths of a second off its beat, and plant a broken build it catches. Nothing else in the sound set-up changes.
2. Splits up to 15 minutes: raise the length cap from 10 to 15 minutes everywhere it's enforced (the app, the server, the splitter on Modal), including any time limit the splitter's job has. Raise the size cap so a 15-minute mp3 at 320 kbps fits. The daily split limit stays as it is. The message reads "Over 15 minutes. Pick a shorter song." Measure one real split of a file between 10 and 15 minutes: how long it takes and the server time used. Report the cost as an estimate from server time, and say it's an estimate.
3. Correct your own exercises: build the screen for "Your exercises" now. Only the owner sees it, and it's checked on the server. From an exercise's page, a quiet "Edit" opens it. The owner can:
   - rename it
   - delete it, with Undo
   - reorder the list
   - change each element of each arrangement: the pattern (scale numbers, tap a note to move it up or down, add or remove a note), the sound / syllable / words on each note, the key (start note), the climb (step size, how far, up then back), the rhythm (each note's length, holds, gap) and the tempo
   - hear it with "Hear it", using our piano, before saving
   - Save keeps the change, and Cancel throws it away
   Use the app's existing screen patterns: one main button (Save), everything else quieter. Every screen and state goes in the screen list with a picture, and passes the screen tests. Interruption checks: leave partway, the phone sleeps, no signal, tap Save twice, two devices at once. Add a server check that nobody else can change or delete it. Robert will judge it on his phone, so make it obvious to a first-timer.
4. A stopped split shows two main buttons (split-stopped-in). "Split this song" is the main one. Start is quiet until the song is split.

PART 2. WHAT ROBERT FOUND ON HIS PHONE (18 Dec)
1. Learn a song list: "Edit the list" is a big outlined button under "Add a song", so it reads as a second main button. Make it a small text link. "Add a song" stays the one main button.
2. The button test missed it, because it counts something as a main button only if it has the gradient or is a full-width filled bar. Make the test stricter: on any screen, any button at least 44 tall and over half the screen wide, filled or outlined, next to the main button, counts as a second main button. Choice lists are still allowed, as decided in Build 19. Rerun the test on every row. Plant a broken build with a big outlined button under a main button, and show it caught. Fix every screen it now fails, with the quieter style, and list each one.
3. Song names: a song added from a file shows the raw file name, mangled ("10-Minute- -WORKOUT-Vocal-Exercise-subtitles" from "YTDown.com_YouTube_Media_1XHXezdnL0A_10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles_008_128k.m4a": "Daily" and "VOCAL" were dropped). Find out why the words were dropped, and prove it. Clean names: turn dashes and underscores into spaces, and drop download-site prefixes, video ids and bitrate tags. Never drop real words. When a song is added, show the cleaned name in a box the person can change before saving. On the list, a name shows at most 2 lines, then "…".
4. The song player's too-long state ("Over 10 minutes. Pick a shorter song.") still has the old layout: no note map, and a big round Start. It was never in the screen list. Every state of the song player uses the standard layout, with the same note map (empty if there are no notes yet) and Start in the bottom row. Add a row and picture for each: not split yet, splitting, too long, failed, stopped, ready, playing, and paused. The note-map size check (mapsame) runs on every one.
5. Go through every screen file for other states with no row. Add them, and say how many.

PART 3. LEFTOVERS FROM YOUR BUILD 19 REPORT
1. The five flagged Canta answers (best microphone, deleting your account, best singer in the world, tea with honey, the price question): for each, say whether Canta was wrong or the grader was, with the words that decided it. Fix Canta where it was wrong, and the grader where it was wrong, each with a check.
2. The browser suite's "start" check, playlists (fails about 1 run in 3), and fixline (hangs run in one go): find each cause and prove it, then fix it. If a cause isn't found, say what was ruled out.
3. Signed-in people hold the database's default "empty the table" right on my_exercises. Check every table in public for the same. Write one script that removes that right from signed-in and signed-out people on every table, with its own dry run, marked NOT APPLIED. Don't apply it; the planning chat will.

PART 4. CHECK IT, THEN THE LIVE WALK
- Every change gets its checks, the interruption checks, and broken builds the checks catch.
- Run every suite. Update actions.md, lines.md, the reach check, what Canta knows, and the screen list with pictures.
- Live walk at 390 by 844, signed out and as the test singer:
  - Learn a song list and add-a-song naming
  - the song player in each state you can reach
  - an exercise's count-in, measured from what's heard
  - Today's session start to finish
  - the Your exercises edit screen, on a test account given its own test exercise, then delete that exercise so nothing is left behind

REPORT, in this order:
- Whether you saw "END OF BUILD 20 PROMPT".
- "X of Y screens checked", where Y is the rows in screen-list.md.
- NOT CHECKED BY ME: every row not opened, by name, each with who will check it and how.
- Skipped, waiting on Robert.
- What I checked myself, with proof for each part.
- The count-in before and after, with numbers.
- The split between 10 and 15 minutes: time and estimated cost.
- The counts.
- My choices, one line each.

END OF BUILD 20 PROMPT

# Build 21 (19 Dec)

Repertoire (rcaldwell91/repertoire-pro). Build 21: Robert's answers on Build 20, his notes from showing the app on 19 Dec, brighter colours, the Ask Canta fix, and the leftovers from your Build 20 report. Robert is asleep. Never wait on him: skip anything that needs his approval, finish everything else, and list it under "Skipped, waiting on Robert" with the fewest steps to unblock it.

FIRST: this prompt ends with "END OF BUILD 21 PROMPT". If you can't see that line, say so at the very top of your report and quote the last words you received. Copy this prompt word for word into web/docs/screens.md under "Build 21 (19 Dec)". Where it disagrees with anything earlier, this wins.

Done since your report (Claude, planning chat, 19 Dec), each after a dry run that matched every prediction:
- 2026-12-18-my-exercises-position.sql is applied. Robert's 5 rows are numbered 0 to 4.
- 2026-12-18-no-truncate.sql is applied. No public table can be emptied by signed-in or signed-out people (2 before, 0 after). The other 60 rights are unchanged, and the default for new tables no longer gives it.
Do this: read both back, mark both scripts "applied by Claude 19 Dec", and switch on reordering in Your exercises with its checks.

PART 1. ROBERT'S ANSWERS (19 Dec)
1. The song player after a take: while a take is waiting, Save takes Start's place in the bottom row, as the one main button. Hear it, Send to a coach and Try again stay as small links. Start comes back once the take is saved or thrown away. Fix rows song-take-out and song-compare-out, and every other state where a take waits.
2. Editing your exercises on the note map: NOT now. Robert will try the number tiles first. Don't change how notes are edited.
3. The edit screen's pinned Save bar covers Up, Down, Add a note and Remove note as the page scrolls. Leave room at the bottom so nothing tappable ever sits under the Save bar or Ask Canta, at any scroll position. Add a check that fails when anything tappable is under a pinned bar, run it on every row, and plant a broken build it catches.

PART 2. ROBERT'S NOTES FROM SHOWING THE APP (19 Dec)
1. Scrolling back on a paused note map: when an exercise (in Train, a session, a routine or Your exercises) is paused, the singer can drag the note map sideways to look back at what they sang, with their line and the bubbles. Start or Resume snaps the map back to where it stopped and carries on from there. While singing, the map doesn't drag. The same goes for Free sing and the song player when paused. Checks: drag back, Resume, then a drag while singing does nothing. Plant a broken build where Resume carries on from the dragged spot, and show it caught.
2. Your picture on every screen: today it disappears on screens like Learn a song. Put the profile picture top right on every screen, opening your profile in one tap. The one exception is while singing (an exercise, routine step, session step, Free sing or song playing), where a stray tap would stop the sound; it comes back the moment you pause or finish. Where a screen has a gear or another icon top right, that icon moves just left of the picture. Add a check that fails if any non-singing row has no picture button, run it on every row, and plant a broken build it catches.

PART 3. ASK CANTA (Robert, 19 Dec: "it covers the whole screen")
1. First, find what he saw. Photograph Ask Canta at 390 by 844, signed in and signed out: the button on every kind of screen, and the panel open (empty, typing with the keyboard up, mid-answer, and a long answer). Say in the report exactly which of these covers the screen and how much.
2. The panel: it opens as a sheet from the bottom, covering at most 60% of the screen height, with the page above still visible and dimmed. Tapping the dimmed page, the X, or dragging the sheet down closes it. A long answer scrolls inside the sheet; the sheet never grows past 60%. With the keyboard up, the typing box and Send sit just above the keyboard, and the latest answer stays visible above them.
3. The button: it never sits over anything tappable or over a line of text a person needs to read, at any scroll position. On screens where there's no room, it shrinks to a round icon (the speech bubble) in the same corner, with "Ask Canta" as its spoken label.
4. Checks: the sheet's height measured on every panel state (fails above 60%), the button-overlap check on every row, the keyboard check on the typing state, and a broken build for each that the check catches.

PART 4. BRIGHTER COLOURS (Robert, 19 Dec: "more vibrant; they seem kind of pale")
Keep the look's layout and the B-plus rule of where the gradient goes. Only the colours change:
1. Main buttons: remove the 20% dark veil added in Build 17. Use the gradient #a855f7 → #6366f1 → #ec4899 at full strength. White words on main buttons stay bold and at least 18 tall, so they pass the large-text contrast rule (3 to 1). Measure every main button's words at their darkest point, and report it.
2. Small accents (links, chips, the outlines on the switch and picture ring, the XP bar's track): purple #c4b5fd → #c084fc, and #a78bfa → #a855f7. Small text must still pass 4.5 to 1 on its background. Where it doesn't, lighten that one use only, and list each.
3. Cards: #16151f → #1a1729, a touch of purple in the gray. The background stays #0c0b14.
4. The XP bar, the active tab icon and the picture ring use the new gradient.
5. The singer's pitch line stays the brightest thing on the note map. If the brighter accents now compete with it, make it brighter (from #f0abfc toward #f9a8d4 or brighter), and measure that it stays the brightest.
6. Coaches stay blue, and Canta stays purple. Keep them distinct from each other.
7. Keep every old colour value in one place in the code, so going back is one change if Robert doesn't like it.
8. Pictures: before and after, side by side, of Home, Train, an exercise mid-sing, Learn a song, the profile, and Today's session step, saved to web/docs/screens/look/build21/. Rerun the contrast check on every row.

PART 5. LEFTOVERS FROM YOUR BUILD 20 REPORT
1. Run the plain-browser-button screen test on every row.
2. Rerun the song player suite now that the daily split limit has reset. Ask Canta live about tea with honey.
3. The locks-on overlaps: on song-switch-locked-in the lock note sits under the note map; on sing-part-locked-in the lock chip overlaps the door icon. Fix both, with a check.
4. The odd rows: start-note-out never shows the start note; library-empty-out ends on the takes side; a row reads "Fitted to 11 minutes" after 20 was picked. Check each against the decided behaviour, fix what's wrong, and say why for each.
5. The states with no picture: plant each in a test build and photograph it. That covers a pitch that moves mid-note, server write failures, sound trouble, billing, cancel plan, plan ended, trial ended, a full take note, price lines, Team, Team AI and the tour. Each gets a row and the screen tests.
6. Practice a line's hang (fixline), and the one-off failures in Free sing, Today's session and Months: catch any that happen again with the time-stamped logs, and say what you found.

PART 6. CHECK IT, THEN THE LIVE WALK
- Every change gets its checks, the interruption checks (leave partway, phone sleeps, no signal, come back later, tap twice), and broken builds the checks catch.
- Run every suite. Update actions.md, lines.md, the reach check, what Canta knows, and the screen list with pictures of every row on the final build.
- Live walk at 390 by 844, signed out and as the test singer:
  - pause an exercise, drag back, Resume
  - the profile picture on Learn a song, the song player, a lesson, Settings and the coach preview
  - sing a song take, then Save from the bottom row
  - the edit screen scrolled to the bottom, with nothing under the Save bar
  - Ask Canta opened, typed into, answered, and closed by tapping the page
  - the new colours on Home, an exercise and Today's session

REPORT, in this order:
- Whether you saw "END OF BUILD 21 PROMPT".
- "X of Y screens checked", where Y is the rows in screen-list.md.
- NOT CHECKED BY ME: every row not opened, by name, each with who will check it and how.
- Skipped, waiting on Robert.
- What happened with Ask Canta: what covered the screen, and what it does now.
- The colours: every contrast number that changed, and where the before and after pictures are.
- What I checked myself, with proof for each part.
- The counts.
- My choices, one line each.

END OF BUILD 21 PROMPT

## Build 22 (21 Dec)

Repertoire (rcaldwell91/repertoire-pro). Build 22: URGENT fixes so Robert can practise today. Do these in order, deploy each one to the live site as soon as it works, and never wait on Robert. Skip the full picture pass this time; Robert asked for speed. Copy this prompt word for word into web/docs/screens.md under "Build 22 (21 Dec)". End by saying whether you saw "END OF BUILD 22 PROMPT".

1. A SONG TURNED DOWN AS "TOO LONG" CAN NEVER BE SPLIT (Robert's 10:16 workout file)
- It was turned down under the old 10-minute cap. The phone kept the "too-long" mark, and too-long is never offered Try again (it isn't in RETRY in core/song.ts), so it now shows "Over 15 minutes. Pick a shorter song." for a 10:16 song with no way out.
- Fix: any song marked too-long or too-big is checked again against today's caps whenever it's opened. If it now fits, it shows the normal "Split this song" button. Keep "too long" only for songs truly over today's cap.
- Song names added before Build 20's clean-up still show the raw file name ("10-Minute- -WORKOUT-Vocal-Exercise-subtitles"). Re-clean every stored name once, with the Build 20 rules, but never a name the person typed themselves.
- Test it with a stored too-long mark on a 10-minute file, and plant a broken build it catches.

2. AN "OPTIONS" BUTTON INSTEAD OF "EDIT THE LIST" (Robert, 21 Dec: no "..." on each card)
- On the Learn a song list, replace the "Edit the list" link with a small "Options" link in the same place. It opens a sheet with: Rename a song, Reorder the list, Move a song off the list, Delete a song, and Split a song again. Each one lets you pick the song, then do it. Delete has Undo.
- Long-press on any song card opens the same choices for that one song, with nothing else to pick.
- Do the same on every list of things a person owns: takes, playlists, and Your exercises (rename, reorder, edit, delete).

3. SPEED AND DIFFICULTY IN THE GEAR, ON EVERYTHING (Robert, 21 Dec)
- The gear (Sound settings) on every exercise, warm-up, routine and session step, Your exercises, Free sing over a take, Learn a song, a part and a line gets two more settings:
  - Speed: a slider from 50% to 125% in 5% steps, default 100%, with the current number shown. Slower stretches every note and gap, so the piano, bubbles, scoring and count-in all move together.
  - Difficulty (exercises and warm-ups): the exercise's own levels (Beginner, Intermediate, Advanced). For Your exercises, which have no levels yet, show Speed only.
- Each setting is remembered per exercise and per song, on this account.
- Learn a song already slows down: use its existing speed control in the gear, the same slider look, and don't change the sound itself.
- Checks: at 75%, the lead note still lands on the beat (the count-in check), and scoring still lines up with the bubbles. Plant a broken build where the bubbles don't slow with the piano, and show it caught.

4. THE NOTE MAP ON ROBERT'S PHONE (his Chrome shows about 411 wide by 690 tall)
- On a short screen the map gets clipped: note names cut off, bubbles cut at the bottom, and a big empty gap above the map on an exercise. On the song player it's a different size from the exercise's.
- Fix: the map fills the space between the title and the bottom controls on every screen, the same size and position on exercises, routines, sessions, Your exercises, Free sing and the song player, with nothing clipped and no empty gap.
- Add 411 by 690 and 375 by 667 to the map-size check (mapsame) and run it on every map screen.

5. THE HEADPHONES NOTE
- "Wireless headphones add delay. Wired ones are better." was drawn on top of the note map, covering bubbles. Robert had wired headphones plugged in; his phone was also connected to his car by Bluetooth.
- Fix:
  - Never draw any note on the map. It becomes one quiet line above the map, shown at most once a day, and it closes with a tap.
  - Show it only when the sound is really going out through Bluetooth: never when wired headphones are plugged in, and never just because a Bluetooth device is connected. If the browser can't tell which one the sound is going through, don't show it at all.
- Add a check for both.

6. COLOURS: Build 21's are a little too bright. Dim them back just slightly: about halfway between Build 20's and Build 21's values, for the main-button gradient and the small accents. Contrast must still pass.

REPORT, short: what's live, what I checked myself on the live site at 411 by 690, and Robert's taps to try each fix. Then "Skipped, waiting on Robert", if anything.

END OF BUILD 22 PROMPT
