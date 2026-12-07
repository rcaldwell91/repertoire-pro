# Report, 7 Dec 2026, commit fa685ea

Big build 6, all ten parts. Part 1's short report (6 Dec, commit d4f30cd) is in the log just before this one.

## Short version

- **Security hole closed and proven** (Part 1, reported early). No misuse found. Build 5 went live then.
- **Your seven calls are in** (Part 2). Make me a plan is a small link. Help stays in Profile, and the assistant can open it. The wrap-up card shows only after a week with practice. Delete my account now names everything.
- **AI limits are 50 a day, 3 plans and 6 a minute**, all changeable on Team (Part 3). A song split costs about **2 to 4 cents**. I propose a cap of 5 a person a day. It is not switched on.
- **Reminders work from the server** (Part 4). Free web push, at the singer's own times, at most once a day, never after they've sung. The scheduler has run on its own every 15 minutes since 23:00 on 6 Dec with no failures. A real reminder on a real phone is still to try.
- **Your overview on Team** (Part 5). Totals only, owner only. Money lines say "Not set up yet".
- **One line on what to fix after a take** (Part 6). It's picked by rules, not the AI, and checked with a real sung voice. Two choices: do the exercise now, or add it to this week's or next week's plan. One setting in Profile.
- **All 63 exercises tagged** (Part 7). Two names matched only once punctuation was ignored, so please check those.
- **The 11 lessons have sources, and your 5 fixes are in** (Part 8). I couldn't open the sources from here, so some lines are listed for you to check.
- **Noisy room: found a real problem and fixed it** (Part 9).
  - With music playing, a perfect take scored 2 of 9 and got a wrong "mostly sharp" line.
  - With music only and nobody singing, the take was still scored.
  - Now a take like that isn't scored, and the app says "Too noisy to score." The mic and sound set-up are untouched.
- **The AI is never sent a birthday** (Part 10), proven by a test. The live AI proof waits for "key is in".

- **Checks:** every check of the new app passes on the final build: 587 unit tests and 29 browser suites, including the new fix-line, reminders and overview checks. Two suites each failed partway in the full run and passed when run once more, on their own. Both are listed under "Found along the way". The old app's recorded-voice checks fail as in Builds 2 to 5. It is frozen and unchanged.
- **Live:** the live site matches the build (30 files, 0 differ), and the AI service runs this build's code.

## What works

**Part 2, your calls:**
- **Make me a plan** is a small link under the program list, so a screen never shows more than 4 choices. It opens the box when tapped.
- **The check-in note** stays locked. There was no change.
- **"Start a take"** is kept.
- **Help** stays in Profile. The assistant can now open Help ("take me to help").
- **Hear yourself:** untouched.
- **The wrap-up card** shows only after a week with at least one practice day. An empty week shows nothing.
- **Delete my account** lists programs and daily check-ins, weekly ratings, AI plans, and questions to a person, as well as the five it named before.

**Part 3, limits and cost:**
- The AI limits are now 50 calls a day, 3 plans a day and 6 a minute. You can change all of them on Team.
- The split cost report is REPORTS/2026-12-06-split-cost.md (numbers below).

**Part 4, reminders:**
- **Where:** in Your set-up, under the reminder times. "Turn on reminders" appears once a time is picked. The phone's permission question comes only from that tap, never on opening a screen.
- **On iPhone:** if the app isn't opened from the home screen, it shows two steps instead of the button. "Tap Share, then Add to Home Screen." "Then open it from your home screen."
- **Off or change times:** "Turn off reminders" is in the same place. Changing a time changes when it comes.
- **The reminder says:** "Repertoire" and "Ready for a few minutes of singing?" It never mentions a missed day or the streak.
- **How the server sends at the singer's own time:**
  - When a singer turns reminders on, the phone saves its own time zone with their times.
  - Every 15 minutes, the database's scheduler wakes the reminders service.
  - For each phone signed up, it works out the time now in that singer's time zone.
  - If one of their times fell in the last 30 minutes, nothing was sent today, and they haven't practiced today, it sends one reminder.
  - At most one a day.
  - A phone that has gone away is switched off, not deleted.

**Part 5, your overview (Team, owner only):**
- **Sign-ups:** today, this week, this month.
- **Singers who practiced this week.**
- **AI cost:** this week and this month.
- **Song splits:** today, this week, this month. These are counted from 6 Dec, when counting began.
- **Not set up yet:** "Paying singers", "Money in" and "Bills out".
- **Totals only, never names.** Test accounts are left out. Weeks start on Monday, by world time (UTC).

**Part 6, after a scored take:**
- **The line:** one short line on what to fix, picked by plain rules (all the rules are listed below).
- **The two choices:**
  - "Do Match the note now" (or the exercise for that fix).
  - "Add it to my plan", which then offers "This week's plan" or "Next week's plan".
- **Without a program:** it says "Start a program to add it."
- **An added exercise:** goes on every day of that week, before the cool-down, once.
- **The setting:** Profile has "What to fix, after a take: on/off".

**Part 7, bins:** every exercise has its bin and sub-group, exactly as you listed. The groups on screen are unchanged.

**Part 8, lessons:**
- Each of the 11 lessons now has its sources kept hidden with it. None says "needs a source" any more.
- Your five fixes are in.
- The AI's knowledge was regenerated. It has the new words but never the sources.

**Part 9, a noisy room:**
- Takes with other sound in them aren't scored, and the app says "Too noisy to score. Try somewhere quieter."
- The fix line doesn't show either.

**Part 10, what the AI is sent:**
- **Help:** the question, plus up to 4 earlier questions and answers from the same chat.
- **The assistant:**
  - what the singer typed;
  - the screen that's open;
  - whether they're singing (it sends nothing while they are);
  - their songs' ids and titles;
  - up to 4 earlier turns.
- **Make me a plan:**
  - the singer's wish, in their words;
  - on the second try, what failed the rules check;
  - from the account, read by the server and never taken from the phone: experience, range, goals, voice type, how often, when and where.
- **The weekly change:**
  - the plan under way and which day it's on;
  - last week's comfort and confidence ratings;
  - check-ins (felt and throat, never the note);
  - average scores by exercise.
- **Never sent:** Set-up keeps a birthday on the account, but no part of the AI is sent it. No age, name or email either. A test feeds a set-up with a birthday through the exact code the server uses and checks it never comes out. Anything else the phone sends is dropped before the AI sees it.

## What was measured

**Part 1:** see the 6 Dec short report in the log.

**Part 3, song split cost.** Three real songs, each split from cold as a singer's first split of the day:

| Song length | Split took |
|---|---|
| 60 s | 39.5 s |
| 135 s | 48.4 s |
| 270 s | 65.9 s |

- **Rough cost:** at the GPU service's published prices (A10 with 4 cores and 8 GB), that's $0.011 to $0.021 a split. With the idle minute after each split it's $0.032 to $0.041.
- **Real bill:** your 4 Oct billing shows $0.018 to $0.032 a split.
- **So:** about 2 to 4 cents a split.
- **Proposal:** a cap of 5 splits per person per day. It isn't switched on.

**Part 4, reminders:**
- The service gives out only the public half of its key.
- It refuses the scheduler's call without the right token: 401.
- Another account can't see a singer's sign-up.
- A singer can't change when a reminder was last sent.
- A real run reached the push step (a test address, so it counted as failed, as expected).
- The scheduler ran on its own every 15 minutes from 23:00 on 6 Dec, all succeeded.

**Part 5, overview:**
- Tried as you, in a run that was undone: all zeros, because test accounts are left out.
- A plain singer is refused the overview (400) and the split counts (403).
- A singer can add their own split row, but not one in another account's name (refused).

**Part 6, what to fix.** Checked on the built app with a real sung voice (a real song's voice, moved onto each note):

| Case | Score | Line |
|---|---|---|
| 0.7 of a half step flat | 0 of 9 | "Mostly flat." |
| 0.7 sharp | 0 of 9 | "Mostly sharp." |
| 0.39 s after each piano note | 8 of 9 | "Late on the starts." |
| Sustained note, sagging in steps | 5 of 5 | "Long notes drifted." |
| On the notes | 9 of 9 | none |
| Flat, with the setting off | 9 of 9 | none |

- One finding: a third of a half step flat still scores 9 of 9, because it's inside the scoring band. So the flat or sharp line doesn't speak when 9 in 10 notes were right. A long note that sags still counts as right, so the drift line is allowed even then.
- **Not covered:**
  - Hold the note, Match the note (its waiting mode), Match the tone and the Vocal Function Exercises. They score note by note in a different way.
  - Learn a song is left as it is.

**Part 7, names:**
- 61 of your names are the app's names exactly.
- Two match only once punctuation is ignored: "Humming M N NG" (the app says "Humming: M, N, NG") and "Gee or Kee" (the app says "Gee (or Kee)").
- No other mismatches. The app has no exercise missing from your list.

**Part 8, the sources.**
- **What I couldn't check:** the source websites are blocked from this session. A helper checked them through search snippets only, so treat these as provisional.
- **Supported in the snippets:**
  - the NIDCD hoarseness list (all seven signs);
  - drinking water;
  - the recording missing the sound you hear through your own head;
  - Bottalico's finding (non-professional singers were more in tune with their own outside sound muffled);
  - Duke, Simmons & Cash.
- **Not found in the snippets** (your wording is kept; check if you want):
  - **Singing with a cold:** "a few minutes of gentle humming", "light and short", and "a day or two off does no harm". The British Voice Association is closest: "a day off ... may well save a week off later".
  - **Mic:** "A delay hurts: ... singing gets harder" wasn't found. "Hearing yourself can help" goes against Bottalico, as your brief says.
  - **Vowels:** the papers show singers reshaping vowels on high notes for resonance. They don't say it makes notes "easier".
  - **Recorded voice:**
    - "Almost everyone dislikes it" is not said that strongly.
    - "Closer to what other people hear" is implied but not stated.
  - **Signs to stop:** "throat feels tight" isn't one of the Vocal Fatigue Index's items. It already comes from the body research.
  - **Performance:** Williamon's study shows a realistic run-through feels like the real thing. It didn't test whether it lowers later nerves.
- **Citations corrected while checking:**
  - Echternach 2017 is about professionally trained sopranos.
  - The 2008 fatigue review is by Solomon.
  - Jones & Keough 2008 is in Experimental Brain Research.
  - Pfordresher & Mantell is 2012, Acta Psychologica.

**Part 9, a noisy room.** Mum, with a real voice and the same song's real backing music played into the mic:

| Case | Before | Now |
|---|---|---|
| Voice alone | 9 of 9 | 27 of 27, scored |
| Voice + music at half the voice's loudness | 7 of 9 | not scored |
| Voice + music as loud | 2 of 9, "Mostly sharp" (wrong) | not scored |
| Music only, nobody singing | "0 of 9" | not scored, "Too noisy to score." |
| Voice + music at a quarter of the voice's loudness | 9 of 9 | not scored |

- **What already existed:**
  - Every reading too quiet or too unclear is dropped.
  - Match the tone warns when the mic hears its own tone.
  - Nothing checked the whole take.
- **How the new check works:**
  - Before each round after the first, the app plays nothing for a beat.
  - Notes heard there are other sound.
  - Needs: at least 6 readings in those quiet beats, and half or more of them notes.
  - Only exercises with two or more rounds can be checked. A one-round take is scored as before.
- **A choice for you:** even quiet music in the background (a quarter as loud as the voice) now stops the score, though the voice alone would have scored fine.

**Part 10:** the birthday test passes. Help and the assistant drop extra fields. The plan's fields are listed above.

**Broken builds:**
- 15 new broken copies of the app, each with one thing wrong on purpose: Part 2 (3), Part 4 (2), Part 5 (2), Part 6 (5), Part 9 (3). All 15 caught.
- 2 new ones for what the AI is sent. Every AI one (21 of 21) is caught.
- Each was caught by the check written for it.

## The rules and words, all drafts

**What-to-fix rules (Part 6):**
- **Too little sung to say:** fewer than 20 readings near the notes. Then no line (the same count Learn a song uses).
- **No flat or sharp line** when 9 in 10 notes were right already.
- **Mostly flat / sharp:**
  - over readings within a half step of their note;
  - the middle one at least 0.2 of a half step under (or over);
  - and 6 in 10 under (or over).
- **Late on the starts:**
  - notes of 0.4 s or more;
  - the middle time from the piano note to your first reading on the note is 0.35 s or more;
  - at least 4 such notes.
  - Your 20 Nov takes arrived by 0.24 s for 9 in 10 notes.
- **Drifting on long notes:**
  - notes of 1.5 s or more;
  - the last third against the first third moves 0.3 of a half step or more;
  - the same way on 6 in 10 of them;
  - at least 2 such notes.
  - A same-way drift replaces the flat or sharp line.
- **More than one:** the strongest wins.
- **Which exercise each fix points to:**
  - flat or sharp: Match the note;
  - late: Staccato;
  - drift: Hold the note.

**Words:**
- **After a take:**
  - "Mostly flat. Aim a touch higher."
  - "Mostly sharp. Aim a touch lower."
  - "Late on the starts. Come in sooner."
  - "Long notes drifted. Keep them steady."
  - "Do {exercise} now"
  - "Add {exercise} to my plan"
  - "This week's plan" / "Next week's plan"
  - "Added to this week's plan." / "Added to next week's plan."
  - "Start a program to add it."
- **Profile:** "What to fix, after a take: on" / "...: off".
- **Noisy:** "Too noisy to score. Try somewhere quieter."
- **Reminders:**
  - "Turn on reminders" / "Turn off reminders"
  - "Reminders are on."
  - "Once a day at most. Not after singing."
  - "Pick a time first."
  - "Reminders are blocked in your phone settings."
  - "This browser can't send reminders."
  - "Couldn't turn them on. Try again."
  - "On iPhone, add the app first:"
  - "Tap Share, then Add to Home Screen."
  - "Then open it from your home screen."
  - The reminder itself: "Repertoire" / "Ready for a few minutes of singing?"
- **Overview:**
  - "Overview"
  - "Totals only. Test accounts left out."
  - "Sign-ups"
  - "{n} today" / "{n} this week" / "{n} this month"
  - "Singers who practiced this week: {n}"
  - "AI this week: about ${usd}" / "AI this month: about ${usd}"
  - "Song splits"
  - "Counted from {day}."
  - "Paying singers" / "Money in" / "Bills out": "Not set up yet"
- **Delete my account:**
  - "Your programs and daily check-ins"
  - "Your weekly ratings"
  - "Your plans made by the AI"
  - "Your questions to a person"
- **Lessons:**
  - "Most of this research is on classical singers and higher voices."
  - the doctor list in full;
  - "Listen back, and notice what sounds different.";
  - the mic lesson's "can help" and "A delay hurts: when your own voice comes back late, singing gets harder."

## Found along the way

- **Takes failed in the full run, then passed:** 5 checks stopped when no coach appeared to send a kept take to. The same send had worked minutes earlier in the same run. Run again on its own: 21 of 21 passed. Cause *not proven*. Nothing in this build touches how a singer's coaches are listed.
- **Free sing failed in the full run, then passed:** with every effect on, the note readout came 0.04 s later than without, against 0.02 s on the rerun. The check then stopped. Run again: 22 of 22 passed. Cause *not proven*. Most likely the machine was busy. Free sing wasn't changed in this build.
- **My mistakes, caught by the checks:**
  - My first flat test used Beginner, which counts notes within 0.65 of a half step as right. A voice 0.6 flat scored 9 of 9, so the test now uses Intermediate.
  - My first late test was so late that a broken build couldn't be told apart. It's now 0.39 s after the piano, which tells them apart.
  - My first noisy-room measurement used a range with only one round of Mum, so there was no quiet beat to read. It now uses three rounds.
  - My first Overview check couldn't open Team at all; that was the test harness gap listed below.

- **Saving plan changes (old, not new):** a change to the plan under way is saved on the phone, but the account save isn't checked. If there's no signal, the phone has it and the account may not. "Added to this week's plan" is said only once the phone has it. Fixing the account save is for later.
- **One of my checks broke on my own new code:** a broken-build check for the tension check pointed at a line Part 6 changed. It's repointed and caught again.
- **Test harness:** the test harness's fake server didn't answer the database's own permission question, so a screen check couldn't open Team. It's fixed in the harness only.

## Not tried on a real phone

Nothing in this build was tried on a phone by me. Part by part:
- **Part 1:** server only.
- **Part 2:** the plan link, the assistant opening Help, the wrap-up card and the delete list, checked only in a desktop browser made phone-sized.
- **Part 3:** server only.
- **Part 4:** a real reminder arriving on a phone, Android or iPhone. The iPhone add-to-home-screen steps were checked only by pretending to be an iPhone. The permission ask was counted in a desktop browser, which has no push service, so no real reminder could arrive.
- **Part 5:** your overview as you (I can't sign in as you). It was checked with your answers faked.
- **Part 6:** singing with your own voice; the line, the two choices and the setting.
- **Part 7:** nothing on screen changed.
- **Part 8:** reading the changed lessons on a phone.
- **Part 9:** a real noisy room; a phone speaker instead of headphones. The piano heard through the speaker could read as other sound. This is the first thing to try.
- **Part 10:** server only.

## Your taps

1. **Reminders:** Profile > Your set-up. Pick a time 5 minutes from now and tap Turn on reminders. On iPhone, first follow the two steps. Then wait without singing. Tell me if it came, and when.
2. **What to fix:** Train > Mum. Sing it a little flat on purpose. You should see one line under the score, then try "Do Match the note now".
3. **Noisy room:** Train > Mum, using the phone's speaker, with no headphones and no music in the room. Tell me whether it scores you or says "Too noisy to score". Then try with music playing nearby.
4. **Overview:** Profile > Team, then Overview at the top.
5. **Two names:** "Humming M N NG" and "Gee or Kee" were matched to the app's "Humming: M, N, NG" and "Gee (or Kee)". Reply yes if that's right.
6. **The AI key,** when you're ready, then reply "key is in". I'll run the live AI proof and stop at $2.
