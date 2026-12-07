# Report, 7 Dec 2026, commit 65c11c0

Big build 7, all five parts.

## Short version

- **Song-split limit (Part 1): built, but the server half is waiting for a deploy.**
  - 5 splits per person per day, changeable on Team.
  - At the limit the singer sees "Today's song splits are used. More tomorrow." with Try again, and the song stays in the list.
  - The 6th split is refused by the separator itself, proven in its own tests.
  - That separator code isn't live yet: its deploy tool needs a kind of connection this session's network doesn't allow. Your tap 1 is how to put it live.
- **Lessons (Part 2):** the six lines are cut or softened, as you listed, and the AI knows the new words.
- **No headphones (Part 3): no problem found.** A clean take, sung over the app's own piano leaking from a speaker, was scored every time. Nothing needed changing.
- **Plan changes (Part 4): now reach the account.** With no signal, a change waits on the phone with "Not sent yet. Sent once you're online.", then goes up when the phone is back online. Proven with the network cut and restored.
- **Reference notes and quiet exercises (Part 5): nothing broken.**
  - Every round of every scored exercise plays its reference note first: 4,331 rounds checked.
  - The 48 quiet exercises are as tagged on 3 Dec.

- **Checks:**
  - Every check of the new app passes on the final build: 592 unit tests, 29 browser suites, and the separator's 31 tests.
  - The song suite stopped partway in the full run, from a clash in my own test tool (below). Once that was fixed, it passed all 20.
  - The old app's recorded-voice checks fail as in Builds 2 to 6. It's frozen and unchanged.
  - Its reading check failed one timing item, then passed when run again. The cause isn't proven, and nothing it uses changed.
- **Live:** the live site matches the build (30 files, 0 differ). The AI service runs this build, with the new lesson words.

## What works

**Part 1, song splits:**
- **Team (owner only)** has "Song splits a day, per person", set to 5, and Save. 0 means no limit, and 100 is the most.
- **Who can change it:** only you. A singer can read the number, because the separator asks for it with the singer's own sign-in, but can't change it.
- **How the separator enforces it:**
  - It reads the number from the database, keeps it for a minute, and counts each person's splits itself.
  - The 6th of the day is refused there, whatever the phone does.
  - If the database can't be reached, the last number read stands. Before any is read, it's 5.
- **At the limit the singer sees:** "Today's song splits are used. More tomorrow." with a Try again button. The song stays in their list.
- **Found and fixed on the way:** before this, a song refused for the day was saved as refused and never offered a split again. That "no Try again" was my own 3 Dec design, not your decision. Now Try again splits it another day.

**Part 2, the six lessons:**
- **Using a mic:**
  - "Hearing yourself can help" is gone.
  - The delay line stays, worded to what Pfordresher & Mantell (2012) found: "When your own voice comes back late, it can throw off your timing." Their study found a late echo disrupted singing's timing about as much as piano playing's.
  - Wired over wireless stays.
- **Singing with a cold:**
  - The humming, "light and short" and "a day or two off does no harm" are gone.
  - It now says:
    - "A blocked nose with no throat symptoms: you can usually sing."
    - "A sore throat, or a rough or lost voice: rest your voice."
    - "A day off now can save a longer time off later."
    - plus the three weeks.
  - Its check now asks two questions:
    - "Your cold has given you a sore throat. You should…" Answer: rest your voice.
    - "A blocked nose, but your throat feels fine. You can…" Answer: usually sing.
- **Vowels:**
  - "Singers reshape vowels on high notes… so the sound fits the note." There's no "easier".
  - The line that the research is mostly on classical and higher voices is kept.
  - Check: "On high notes, singers often…" Answer: reshape the vowel a little.
- **Recorded voice:** "almost everyone dislikes it" is gone. It now says: "part of what you hear reaches you through your own head. A recording lacks that sound, so it sounds different from what you hear while singing."
- **Performance:**
  - "Before the day, do a realistic run-through in front of someone. It feels close to the real thing, so it is a safe place to practice with the nerves."
  - Check: "a run-through in front of someone…" Answer: feels close to the real thing.
- **Signs to stop:** "throat feels tight" is kept, and now cited to the body research it came from (its "Signposting" line).
- **The AI:** its knowledge is regenerated, and the AI service runs this build, so it has the new words. The sources stay hidden from it.

**Part 4, plan changes:**
- **Every change to the plan under way** (an exercise added after a take, a level moved up, an easier week, ending it) is kept on the phone at once and marked not sent.
- **It's marked sent only when the account confirms it has the change.**
- **With no signal:** it goes up when the phone is back online, or at the next sign-in, the way weekly ratings do.
- **The account never overwrites it:** the account's older copy never replaces a change the phone hasn't sent yet.
- **After "Added to this week's plan."** the app says "Not sent yet. Sent once you're online." until the account has it.

## What was measured

**Part 1:**
- **The separator's own tests (31 pass):**
  - With the limit at 5, five splits start, and the 6th is refused with "daily limit".
  - Someone else can still split.
  - The number is asked for once, with the person's own sign-in, then kept for a minute.
  - If the database can't be reached, the last number stands; before any is read, 5.
- **The separator's reading code, run here against the real database with a real test-singer sign-in:** it read 5. A bad sign-in was refused.
- **The database change:**
  - Dry run first, undone: a singer reads 5, can't change it and can't read the table; the owner can set it; 101 is refused; signed out is refused.
  - Then applied, and read back through the real connection the same.
- **On the built app:**
  - At the limit, the message, Try again and the song kept were all checked.
  - Team shows the field to the owner only.
- **Not proven live:** the 6th split refused by the live separator. Its new code isn't deployed (see Your taps).

**Part 3, no headphones.**

How it was tested: the app's own live sound was fed back into the mic the way a phone speaker leaks into its own mic:
- 0.15 s late;
- with a room's echo dying away over 0.25, 0.5 or 1 second;
- at loudnesses from 22 dB under the voice to 7 dB over it;
- with a real sung voice on the notes.

Results:
- Mum at Intermediate (27 notes) and Beginner (27 notes), and Lip trills (18 notes): every clean take was scored, every note right, never "Too noisy".
- At worst, 2 of the 6 quiet-beat readings were notes. The rule needs 3 of 6 to refuse.
- The worst case (1-second room, 13 dB under the voice) is now a standing check.
- A broken copy that makes the rule slightly stricter fails that check. That proves the leak really reaches the mic, and that the real rule has margin.
- Nothing was changed, and the mic and sound set-up are untouched.
- **What I couldn't test:** the room's echo was made up (decaying noise), not a real room's. A real phone at full volume could leak more than tested.

**Part 4.** Signed in as the test singer, with a program on the account, on the built app:
- **The database cut off:** "Added to this week's plan." and "Not sent yet. Sent once you're online." both shown; the account didn't have it.
- **Back online:** the line went, and the account had the added exercise.
- **Two broken builds caught:** a change called sent without the account, and a change not sent when back online.
- **Not proven by a check:** "the account's older copy never overwrites an unsent change". I couldn't make the app reach the account for reading but not for saving, which is what that check needs.

**Part 5, reference notes.** Checked from the app's own note layouts:
- **What was covered:** all 51 scored exercises, every level, up and down, in a low and a high singer's range.
- **Runs, scales, held notes and Vibrato:** all 4,331 rounds have their reference note first, a note played alone on the round's first note, ending before it, including every key change.
- **Sing the interval:** every turn plays its starting note alone, then the jump is sung. The reference is the note you jump from.
- **Match the note:** every turn plays its note first.
- **The note-by-note ones** (Hold the note, Match the note at Beginner, Match the tone, the Vocal Function Exercises): every scored note plays first. Only the Vocal Function Exercises' slides play nothing first, and they aren't scored.
- **No notes to find:** Steady hiss and the Range check.
- **None missing.** The check now stands as a test. Removing a later round's reference makes it fail, which I tried and then put back.

**Part 5, quiet exercises:** 48 of the 63, as tagged on 3 Dec:

Neck and shoulder release, "Ah" tension check, Find your resting note, Lip trills, Buzzing, Raspberry slide, Tongue trill, Straw phonation, Cheek puffs, Chew and hum, Humming: M, N, NG, Tongue-forward hum, Sirens, Steady hiss, Farinelli breath, Sustained note, Vocal Function Exercises, Mum, Mee, Noo, Wah, Tongue-out singing, Yawn-sigh, Goo, Loo, Slack-jaw La-Ga, Blah, Three-note run, Five-note run, Five-note minor run, Pentatonic run, Chromatic run, Three-note turns, Note bends, Descending five-tone, Range check, Five vowels, Red leather, Unique New York, Peter Piper, Lips and tongue, Consonant pops, Tip of the tongue, Match the note, Sing the interval, Hold the note, Three-note steps, Match the tone.

How a singer finds them:
1. Train, then any group: each quiet one's card says "· Quiet ·" in its line (for example "Beginner · Quiet · Notes").
2. Train > More routines > "Quiet session": 8 of them (Steady hiss, Farinelli breath, Lip trills, Humming, Sirens, Mum, Noo, Tongue-out singing).
3. After finishing a program day: "Later, if you like: a quiet set." opens the same Quiet session.

There's no single list of all 48 together. I didn't change that.

**Broken builds:**
- **App:** 6 new broken copies, all caught:
  - Part 1 (2): the limit offering no Try again; the field shown to an admin;
  - Part 3 (1): the noisy rule too strict for a speaker;
  - Part 4 (2): a change called sent too early; never sent when back online;
  - plus the Part 5 check, broken by hand and put back.
- **Separator:** 3 new broken copies (the owner's limit not used; asked for on every split; no limit by default). All 24 of the separator's are caught.

## The new words, all drafts

- **Team:**
  - "Song splits a day, per person"
  - "0 means no limit."
- **At the limit:** "Today's song splits are used. More tomorrow."
- **After adding to the plan with no signal:** "Not sent yet. Sent once you're online." (your words).
- **The six lessons' new lines,** as quoted above.

## Found along the way

- **The limit would have stranded songs:** a song refused for the day was saved as refused, with no way to split it again (fixed in Part 1, above).
- **My test-tool mistake:**
  - The song checks' "server off" step left its network interceptor answering after it was switched off. My new limit check then got two answers and the song suite stopped.
  - Fixed in the test tool only. The app was never affected.
- **My Part 5 check, first version:** it wrongly flagged Sing the interval. That exercise plays the note to jump from, not the first sung note. I corrected the check, and nothing in the app changed.
- **Removed from the mic lesson's hidden sources:** Bottalico 2017 and Jones & Keough 2008. They no longer back any line in it.
- **Separator README:** it now says the limit needs a deploy to go live.

## Not tried on a real phone

Nothing in this build was tried on a phone by me. Part by part:
- **Part 1:** a 6th real split refused, live. This needs the separator deployed first.
- **Part 2:** reading the changed lessons on a phone.
- **Part 3:** a real phone's speaker and mic, in a real room. Tested only with the app's sound fed back in software.
- **Part 4:** a real phone losing signal and getting it back. Tested by cutting the browser's connection to the database.
- **Part 5:** hearing the reference notes. Checked from the note layouts, not by ear.

## Your taps

1. **Put the separator's limit live.** Its code is in the repo, but the GPU service's deploy tool can't connect from here. Either:
   - **On your computer** (with Modal set up), from the repository folder: `modal deploy services/separator/app.py`.
   - **Or reply "deploy from GitHub".** I'll add a deploy step that runs when the code is pushed. It needs the GPU service's key stored in GitHub's settings, which is a step you'd take, and I'll give you the exact screens.
2. **Team:** Profile > Team. "Song splits a day, per person" should show 5.
3. **A decision:** "the full song stays usable" at the limit. Today a song can only be played in Learn a song once it's split. So at the limit it's kept, and splits the next day with Try again, but it doesn't play whole. Making it play whole would change Learn a song, which this build said to leave alone. Reply "play it whole" if you want that next.
4. **No headphones:** Train > Mum on the phone's speaker, no headphones, a quiet room. It should score you.
5. **Offline plan:** with a program running, switch on airplane mode, sing Mum a little flat, add the exercise to this week's plan. Check that "Not sent yet" shows, then that it goes once you're back online.
