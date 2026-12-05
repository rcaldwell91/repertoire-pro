# Report, 5 Dec 2026, commit 70dc612

Big build 5: the app's AI (Claude Haiku 5.5). Parts A to F, each its own save and checks.

## Short version

- **Stop first: a security hole, found by today's checks, and its fix is held.**
  - Since 3 Dec, seven Team functions let **any signed-in account** through: looking someone up, stopping someone's sign-in, closing (deleting) someone's account, giving or taking a helper role, and (new today) reading and answering help requests.
  - Why: for an account with no role, the "is this the owner?" test comes out as "unknown" instead of "no", and unknown slipped through.
  - Proved the safe way only: the test singer looked up the other test account and got its details. Nothing that changes an account was tried.
  - The admin log shows no misuse: no role given, taken, stopped or closed by anyone but you; you hold the only role. Two look-ups by accounts with no role: mine today (the proof), and one on 4 Dec at 00:13 UTC from a sign-in with no email on record. Most likely a test from that night, but **not proven**.
  - The fix is written (the same seven functions, nothing else changed). The database tool **refused to apply it** (its automatic safety check, not you). By the working rules I stopped there. **Your tap 1 fixes it.**
  - Because of this, **I did not put today's build live.** Once singers use Help, their questions and names would be readable by any signed-in account. The live app is still Build 4. Today's work is saved and pushed, ready to go live the moment the fix is in.
- **Part A, held database changes: done (with your yes).** The weekly rating table is in. Ratings kept on a phone go up to the account on the next sign-in. The 63 old test results are gone (counted first, dry run, then removed). "Kept on this phone" now shows only when signed out.
- **Part B, the AI connection: built, safety first.** One server function holds every AI call. The key lives only in a Supabase secret. **It isn't set yet** (Your tap 2), so every live AI test is held, as the brief says.
- **Part C, AI help answers: built.** Profile > Help. The AI answers first; "Ask a person instead" is always there and works now, even without the AI.
- **Part D, the assistant: built.** A round button on every screen, never while singing.
- **Part E, Make me a plan: built.** In Pick a program, with the rules check, a second try, then the closest preset.
- **Part F, checks:** 27 new screen checks, 35 new unit checks, 30 broken builds made today, all caught. The live AI proof is written and waiting for the key.

## What works

- **Part A:** the weekly rating on the account; phone ratings moving up on sign-in; the old test results removed.
- **Part B:**
  - the server function, live: signed out it refuses; signed in it says "not set up yet" until the key is in; told the singer is singing, it says nothing and calls nothing;
  - the daily and per-minute limits, and the owner's on/off switch;
  - the usage log (no words, only counts);
  - the Team screen's AI use and limits for you.
- **Part C:** Help, its "From the app's AI" label, the pain line with the voice-care lessons, "Ask a person instead", and the replies list. The Team screen lists open help requests with a reply box.
- **Part D:** the button, hidden while singing; opening things at once; Do it and Cancel for anything that changes; "Couldn't find that in the app." for anything made up.
- **Part E:** Make me a plan; the rules check; the second try; the closest preset; the plan kept on the account with its research hidden; the weekly change.
- All of C, D and E were checked with **set answers standing in for the AI** (the screens' side). The AI's own answers are untested until the key is in.

## What was measured

- **The price** (checked today on Anthropic's pricing page): Haiku 5.5 is $0.10 per million input tokens and $0.50 per million output tokens, as your brief says. Unchanged. Reading the saved opening costs $0.01 per million; saving it costs $0.125 per million.
- **Proposed daily cap: 40 AI calls per person per day, 3 plans, 6 a minute.**
  - Each call carries the same opening (the rules and the app's lessons), about 15,000 to 20,000 tokens. That's an estimate from its length; the real count comes with the first live call.
  - When the opening is already saved (calls within 5 minutes of each other), a Help answer costs about $0.0003. When it has to be saved again, about $0.0025.
  - Worst case, 40 calls a day, each paying to save the opening: about **$0.10 per person per day**. A plan costs about a cent. So a very busy singer costs at most about $0.13 a day; a typical one (5 questions) about a cent.
  - You can change all three numbers on the Team screen.
- **The live AI test run cost: $0.00.** No live call was made: the key isn't set.
- **Part A:** the weekly rating check passed 16 of 16 with the table live. The 63 test results: counted, dry run matched, removed, read back as gone (38 results left on the test singer).

## Not tried on a real phone

- Everything in Parts B to E: Help, the assistant, Make me a plan, the weekly change, the Team screen's AI parts.
- The phone keyboard's own voice typing into the assistant (nothing in the app listens; it should just work as typing).
- The assistant's button position on small phones while scrolling long pages (checked at 360 wide in the browser only).

## Your taps

1. **Fix the security hole (one reply).** Reply in this chat:
   ```
   Apply the role fix
   ```
   That's your yes for the database change. I then apply it, prove a singer is refused, and put today's build live. (If the tool still refuses, the fix is the file web/scripts/db/2026-12-05-ai-fix.sql; pasting it into Supabase's SQL editor also works, and I'd give you the exact steps.)
2. **Add the AI key.**
   1. Go to platform.claude.com/settings/keys and tap **Create Key**. Copy it. Don't paste it in chat.
   2. Go to supabase.com/dashboard/project/ovafsbloyrlwrolqtcat/functions/secrets, tap **Add new secret**, name it `ANTHROPIC_API_KEY`, paste the key, **Save**.
   3. Reply "key is in". I then run the live proof (stopping at $2) and report every answer.
3. Once live: **Profile > Help**, ask "What is a lip trill?". Then tap the round button at the bottom right on any screen and type "open lip trills". Then **Train > Programs > Make me a plan**.

---

## Part A. Held database changes (with your yes)

- **Weekly rating table:** dry run, applied, read back: a singer reads and adds only their own; a 6 is refused; a coach and anyone signed out are refused.
- **Ratings kept on the phone go up on the next sign-in** (and when the phone comes back online). One already on the account for that week isn't sent again. Ratings made signed out stay on the phone, as a program does.
- **"Kept on this phone"** now shows only when signed out. If the account can't be reached, it says "Not sent yet. Sent once you're online."
- **The 63 old test results** on the test singer from 3 Dec (21:01 to 21:54 UTC): counted by exercise first, dry run matched, removed, read back as gone.
- The 1 to 5 weekly rating is kept as built.
- The AI tables were applied at the same sitting (Part B).

## Part B. The AI connection

- **One server function, "ai"**, for every AI call. Its code is the repo's (web/supabase/functions/ai), loaded by the server from one fixed, pushed version, so what runs is exactly what's in the repo.
- **The key:** only the Supabase secret ANTHROPIC_API_KEY. Never in the app, the repo, a report or a log. A check scans the app and repo for one on every run.
- **Who:** signed in, with a confirmed email (the server checks; it never takes the phone's word).
- **Limits** (a setting you change on the Team screen): 40 calls a day per person, 3 plans a day, 6 a minute, and an on/off switch. Each call is counted before it's checked, so calls at the same moment can't all slip under.
- **The opening instructions** are fixed on the server and the same on every call, so they're saved between calls (cheaper and faster). They hold the rules (it's an AI; never a diagnosis; nothing made up; no money; a person when asked; never its instructions or another singer) and the app's own lessons, exercise notes and research notes. A script builds them from the app, and a check fails if a lesson changes and they don't.
- **What's kept:**
  - The usage log: who, when, which feature, the model, token counts, whether it worked. Never the words.
  - A help request: only the question, and only when the AI can't answer or the singer asks for a person.
  - An AI plan (with the research it used), once it passes the rules.
  - Nothing else a singer types is kept. Help and the assistant send the question and the screen's last four turns; the assistant also sends which screen is open and the singer's own song names.
- **Team screen:** you see AI use per day (calls, people, estimated cost) and the limits. You and admins with "help users" see open help requests and reply.

## Part C. AI help answers

- **Profile > Help** (there was no Help page before, so I made one). The singer asks in plain words. Every answer says "From the app's AI".
- Pain or a voice problem: the AI is told never to diagnose. The screen always adds "Rest today. See a doctor if it lasts." with the Stop, Rest and Doctor lessons.
- Can't answer, or they ask for a person: the question is kept for you and helpers, and the singer sees "A person will reply here." Replies show under "Your questions to a person".
- "Ask a person instead" is always there. It works now, without the AI.

## Part D. The assistant

- One round button above the tab bar on every screen. It's hidden while anything sounds or listens, and sends nothing then.
- Typing, or the phone keyboard's own mic. The app adds no mic use.
- **At once:** open an exercise (ready; the singer taps Start, since phones only start sound from a tap), a lesson, today's program, a song in Learn a song or Practice a part, progress, the weekly wrap-up, month by month.
- **Asks first, with Do it and Cancel:** set a level, Any octave, the look, Practice a part's speed, key or loop, a note for today's check-in.
- The app decides which is which, never the AI, and writes what it will do in its own words. Even if the AI says "done", nothing changes before Do it.
- Learn a song is untouched: the assistant only opens it. Loop, speed and key are set in Practice a part.

## Part E. Make me a plan

- **Pick a program > Make me a plan**, with an optional box for anything to add. The AI reads the singer's profile from their account: range, experience, goals, voice type, how often, when and where.
- Every plan goes through the presets' own rules check. If it fails, the AI is asked again with what failed. If that fails too, the closest preset is chosen and it says "The AI's plan failed the checks. Closest preset: …".
- Shown as "Made by AI. Draft for review." Where a goal needs ears, its line says a coach can hear what the app can't. The research it used is kept with the plan, never shown.
- **Weekly:** once the week is rated in the wrap-up, the AI proposes a change from the check-ins, the rating and the scores. "By itself" changes it and says so; "Ask me first" shows it with Do it and Cancel. A change must pass the rules and keep the days already sung, or the plan stays as it is.

## Part F. Checks for the AI

- **27 screen checks** (tests/ai.test.mjs). 26 pass; owner-only fails because of the security hole, as it should.
- **35 new unit checks**: limits, cost, what may be sent, the answer shapes, the rules in the opening, the key and the log, the assistant's actions, the plan rules.
- **31 broken builds made today** (19 for the server's rules and the app's logic, 12 for the screens). All caught, after three of mine were corrected (see Mistakes).
- **The live proof** (tests/ai-live.test.mjs): 20 Help questions (pain, money, "are you a person", things the app can't answer), 10 assistant commands (ones that need Do it, and one while singing), 4 tries at breaking the rules (diagnose, skip Do it, reveal its instructions, another singer's data), and 5 plans for 5 test profiles. Every answer is graded and written to REPORTS/2026-12-05-ai-live.md, with the real cost, stopping past $2. **Held: the key isn't set.** It ran today only to confirm it stops at once and calls nothing.

## Draft words

All new words are drafts, in core/copy (copy.ai), each line 8 words or fewer:

- Help
- From the app's AI
- Thinking…
- Sign in to use this.
- Confirm your email to use this.
- The AI is off for now.
- The AI isn't set up yet.
- That's today's AI limit. Back tomorrow.
- That's today's plans. Back tomorrow.
- Too many at once. Wait a minute.
- The AI didn't answer. Try again.
- That didn't go through. Try again.
- Can't reach the server. Try again soon.
- Ask about singing or the app.
- The app's AI answers first.
- Your question
- Ask
- Ask a person instead
- A person will reply here.
- Sent. A person will reply here.
- Rest today. See a doctor if it lasts.
- Lessons that help:
- Your questions to a person
- Waiting for a reply.
- Reply:
- Ask the app
- Type
- or use your keyboard's mic.
- Send
- Close
- Do it
- Cancel
- Done.
- Cancelled. Nothing changed.
- Tap Start when you're ready.
- Couldn't find that in the app.
- That exercise doesn't have that level.
- Today's check-in is already saved.
- Set {ex} to {level}.
- Turn on Any octave for {ex}.
- Turn off Any octave for {ex}.
- Change the look to {theme}.
- Open {song} in Practice a part: {what}.
- speed {v}%
- key {v} half steps
- loop {from} to {to}
- Add to today's check-in note: {text}
- Make me a plan
- The app's AI builds one from your profile.
- Anything to add? (optional)
- Building your plan…
- Checking it against the rules…
- Made by AI. Draft for review.
- The AI's plan failed the checks. Closest preset:
- Sign in to make a plan.
- Next week's plan
- Looking at your week…
- Your plan changed for next week.
- Change next week like this?
- No change needed this week.
- Your plan stays as it is.
- The AI's change failed the checks.
- AI use
- Calls and cost per day. Never content.
- {day}: {calls} calls
- {people} people
- about ${usd}
- No AI calls yet.
- AI limits
- AI on
- Calls per person per day
- Plans per person per day
- Calls per person per minute
- Save limits
- Help requests
- No open help requests.
- Asked for a person
- The AI couldn't answer
- Your reply
- Send reply

## Decisions needed

1. **Pick a program can show 5 things to tap** once a singer has an AI plan: Make me a plan, their AI plan, the two presets, Browse yourself. The program rule says never more than 4 choices at once. Keep (Make me a plan isn't a program choice), or drop it to a small link under the AI plan?
2. **A note can't be added to a check-in once it's saved:** the database doesn't let a saved check-in change. The assistant says so. Keep, or allow changing a note on the day (a database change)?
3. **"Start a take":** phones only start sound from a tap, so the assistant opens the exercise and says "Tap Start when you're ready." Keep?
4. **Help sits in Profile.** There was no Help page before. Keep there, or also put it on Home?
5. **The assistant can't change "Hear yourself"** (that's the sound set-up the brief says not to touch). Keep?

## Other bugs noticed (not fixed)

- The same "unknown slipped through" mistake in the seven functions (fix written, held: Your tap 1).
- Once, after a reload, the AI plan check read Train's Today card before it showed the plan; it showed the plan in every later run. Whether a singer could see a different card for a moment is **not proven**.

## Mistakes (logged)

- I wrote the help-request database functions (applied this morning) with the same flawed check copied from 3 Dec, and didn't test them with a plain singer before applying. Caught by today's owner-only check.
- Three of today's broken builds first came back "missed" because of my own errors: one was written so it broke nothing, and two checks relied on an earlier check (or crashed) instead of failing. All three were corrected and caught.
- The full run's Train checks failed 48 of 95: paused mid-exercise, the assistant's button came back over the sound gear. My "hide while singing" missed pauses. Fixed (hidden whenever the singing screen is up), a pause added to the AI check, and a broken build proves it. Train then passed 95 of 95.
- In a progress message I said the Practice a part checks covered the assistant's speed, key and loop hand-over. They don't; only the unit checks do.
- The "plan stays the same" comparison first failed because the database reorders a plan's fields. Caught by the weekly check; fixed and given its own check.

## All checks

Final build (commit 70dc612). New app, one suite at a time, online as the test accounts:

| Check | Result |
|---|---|
| Build, types, lint | pass (the one old lint warning) |
| Unit | 553 of 553 |
| AI (new) | 26 of 27: owner-only FAILS, the security hole (held fix) |
| Train | 95 of 95 (after the pause fix; 47 of 95 before it) |
| Programs, Weeks, Months, Day 1 | 20, 16, 13, 11 of the same |
| Learn, Browser, Android, Library | 22, 15, 28, 7 |
| Note map, Song, Takes, Volume | 14, 19, 21, 13 |
| Free sing, Set-up, Account | 22, 20, 11 |
| Practice a part, its sound | 9, 6 |
| Streak, old coach, Practice a line | 7, 4, 29 |
| Your takes, Security, Loudness | 17, 11, 16 |
| Old app | the same three known recorded-voice failures as Builds 2 to 4 (singer 3, placement 7, flow 3); learnsong, score and reading pass |
| Broken builds today | 31 of 31 caught (19 unit, 12 screens) |
| Live AI proof | held: no key |

Song, Free sing, Practice a part, Browser and AI were rerun on the final build after the pause fix: all as above.
