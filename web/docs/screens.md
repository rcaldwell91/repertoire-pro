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
