# Report, 11 Dec 2026, commit f95a492

Big build 13 (it also finishes Build 12, whose own report was never written: its Parts 1 and 2 are in Build 12's commits, and the rest is below).

## Short version

- **All five parts are live**, each on main before the next. Billing and the locks are still off, in the app and on the server. No singer sees a price, a limit or a lock.
- **Part 1, cancelling and stopping:** finished. The database test ran on test accounts only, was undone, and matched, so it was applied. The cancel screen, the "your plan ended" notice with downloads, the warning, and hiding paid data are built.
- **Part 2, Build 12 Parts 4 to 9:** built:
  - duo and family
  - the sale, counted for real
  - locked things that stay visible, and the three offer moments
  - the new placement tests
  - the 15-day program, "First steps"
  - Coach me in the AI's knowledge
  - the lip trills fix, checked live
  - the AI now asks before opening anything it only offered
- **Part 3, your 10 Dec decisions:** all in:
  - a welcome page for a first visit
  - no phone number at sign-up
  - the range comes from the account
  - "Songs stay on the phone that added them."
  - no "Draft for review" on lessons
  - your trial settings
  - email confirmation built and switched off
- **Part 4, what you hit on your phone:** fixed:
  - songs can be renamed, removed with Undo, and moved up or down
  - new songs get a clean name from the file
  - a half-split song carries on by itself when the app opens
  - every step of the daily warm-up, sessions and Coach me can be skipped
  - the breath hiss no longer counts background noise
- **Part 5, closing the holes:** the table is in `web/docs/actions.md`: 19 things, 88 actions. I fixed 19 tonight, each with a check and a broken build it catches. 17 are still missing, with reasons below.
- **New standing rule:** "never stop to wait for Robert" is now in the RULEBOOK. Nothing this build waited on you.

## Skipped, waiting on Robert

Nothing stopped for a tap this time. These three need you or your accounts:

1. **Stripe** (everything that takes or holds money: Checkout, pause, discount, the sale's coupon, cards, Apple Pay and Google Pay). It's all built and switched off. When you're ready:
   1. Make a Stripe account at stripe.com and stay in its test area ("Test mode").
   2. In Stripe: Developers, API keys, then "Reveal test key" on the Secret key.
   3. In Supabase: Edge Functions, Secrets, Add new secret, name `STRIPE_SECRET_KEY`, paste it, Save.
   4. Tell me "Stripe is in". I'll make the plans, prices and webhook myself, then run Stripe's test cards.
2. **Email confirmation at sign-up** (built and switched off). Only you can make the account in your name and change your domain's settings:
   1. Buy a domain for Repertoire, if there isn't one yet.
   2. Make a free account at resend.com with Repertoire's own email.
   3. In Resend: Domains, Add domain. Copy the records it shows into the domain's DNS settings, and wait for "Verified".
   4. In Resend: API Keys, Create API key ("Sending access"), then copy it.
   5. In Supabase: Edge Functions, Secrets, Add new secret, name `RESEND_API_KEY`, paste it, Save.
   6. In Supabase: Authentication, Hooks, Add hook, "Send Email hook", HTTPS, choose `send-email`, then Generate secret. Save that secret too, as `SEND_EMAIL_HOOK_SECRET`, then save the hook.
   7. Tell me the domain. I'll set it, test with a test account, and turn on "Confirm email" with your yes.
3. **Stripe's own help pages are blocked from my machine**, so the "for later" list of Stripe settings (Part 2, item 9) is from memory, not checked. To unblock: add `docs.stripe.com` to this environment's allowed sites (environment settings, Network). Or I can check it the day Stripe goes live.

## Not checked

- **Nothing on a real phone.**
- **Roles (a limited admin's powers):** not run. It needs a test account made a limited admin in the database, and this build changed nothing about roles.
- **Why Free sing fails under load:** not found. It passes alone, and this build didn't change Free sing.
- **Nothing against Stripe.** No payment, pause, discount, sale coupon or card trial has run through Stripe. The Stripe setting names in the for-later list come from memory (see above).
- **Email sending:** there's no domain, so nothing has been sent. The function is live and answers "email is switched off".
- **The 30-day delete of a stopped singer's data runs on no schedule yet.** It's built and does nothing while billing is off. I've only run it on test accounts, inside a test that's undone at the end.
- **A real split restarted on the live splitter:** not tried. The "same file, no new song" rule is proved in the splitter's own tests, which run outside Modal. Two deliberately broken versions were caught. The live splitter deployed fine with it.
- **The breath hiss in a real noisy room:** proved with measured levels in the unit tests, not a real room.
- **"Keeps the rounds sung when hidden":** proved with a recorded voice in the test browser, not a real phone call.
- **Reminders after sign-out:** the test browser has no push service, so I used a stand-in for this phone's reminder sign-up.
- **Offline behaviour:** proved in the test browser with a cut or stand-in connection, never with a phone actually going offline.
- **The AI:** checked live with three questions. They don't cover the AI's plan-change limits with billing on.

## Not tried on a real phone

Everything in this build. I can't use a phone, and you asked me not to ask you to try. The checks ran in a real Chrome at phone size, signed in as the test accounts.

## What works

What I checked myself, with proof, part by part.

**Part 1: cancelling and stopping** (commit 2744b11, live)
- The stopping script's test ran on the live database, on test accounts only, and was undone. Predicted equalled actual. I then applied it (migration `stopping_paid_data`).
- I read it back live, signed in as each of the three test accounts: every billing and paid-data table refused direct reads and writes. The 30-day sweep refused a singer (403, "service_only"). The billing function's cancel answered 503 ("not_ready", billing off). The webhook refused an unsigned call (400).
- Billing screens: 17 of 17 browser checks. 12 of 12 broken builds caught. 697 unit tests passed.
- Free singers' scores: a unit test proves they never go to the account and only the practice day goes up. A broken version was caught.
- Live site: 31 files, 0 different.

**Part 2: Build 12, Parts 4 to 9** (commit 9355336, live)
- **Duo, family and the sale:** the database script's test ran and was undone. It matched every expected result:
  - a full duo refuses a third person
  - the payer's plan reaches a member
  - sharing a song is refused
  - the sale stops at its limit
  - "who to tell" works
  - only the owner sees the list
  - a singer can't take a sale place themselves

  Then I applied it (migration `groups_and_sale`).
- **Browser checks:** billing 20 of 20, levels 18 of 18, AI 28 of 28, programs 20 of 20, plus set-up, account, wording, weeks, Day 1, tracking, lessons and streak, all passing.
- **Broken builds, all caught:** sharing sends the wrong thing, the sale ending is told too early, a locked door opens, placement uses the ordinary check.
- **Live AI proof** (on the deployed function):
  - "set lip trills to advanced" used the real exercise and asked before changing anything.
  - "What is Coach me?" was answered correctly.
  - An opening the AI only suggested waited for "Open it".
- **Programs:** "First steps" (15 days) passes every program rule. Lengths are now 15, 30 and 60. On the programs page, "just browse" is a link, so it never shows more than 4 choices.
- **Placement tests:** "some experience" tests into Intermediate 1 with Sustain, Match the note, Loo and Lips and tongue, one judged exercise from each Beginner level, each training that level's skill. "Lots" tests into Advanced 1 and Expert 1 the same way.
- **For later (Stripe, list only)** is in `web/docs/billing.md`: automatic retries and failed-card emails, renewal reminders, trial abuse (we already allow one trial per account and per card), Apple Pay and Google Pay. Not checked, see above.

**Part 3: your 10 Dec decisions** (commit a873000, live)
- **Browser checks:** set-up 26 of 26 (the welcome page, no phone box, the songs line), account 16 of 16 (a brand-new sign-up has no phone box), tracking (the range came from the account and the welcome didn't ask again), lessons 23 of 23 (no "Draft for review"), main suite 15 of 15.
- **8 of 8 broken builds caught.**
- **Trial settings:** the test was undone and matched, then I applied it (migration `trial_decided`). Read back: 14 days, no card, at sign-up, 5 songs, billing still off, no trials made.
- **Email:** the function is live and answers "email is switched off" (503). A unit test proves it only ever sends from Repertoire's own domain. A switched-on broken version was caught.
- **Live site:** 31 files, 0 different.

**Part 4: what you hit on your phone** (commit c1f42da, live)
- **Song list and stuck split:** 9 checks in a new suite.
  - rename, reorder, remove with Undo, and gone for good after Undo runs out
  - "YTDown.com YouTube Media Jolene 009 128k (1).mp3" is offered as "Jolene"
  - a song with only its first 30 seconds, after the app was closed and reopened, finished by itself with no new upload
  - a song whose job the splitter had lost started again by itself and finished
  - a half-split song's screen always offers a way to finish

  The splitter's answers were stood in by the test, so nothing real was split.
- **The splitter's free restart:** 17 of 17 of its own tests pass, and 2 broken versions were caught. Three older splitter tests fail the same way without my change: this machine has no splitting model and no test song. The live deploy went green.
- **Skip:** 5 of 5. Before a step, while it runs, through to the end, and on Coach me's first (exercise) step.
- **Breath hiss:** with a fan-like noise heard during the count-in, the noise alone never starts the clock. A hiss over it is timed and ends when only the noise is left. 2 broken versions were caught.
- **Suites:** Train 95 of 95, song 20, library 7, levels 18, main 15, lessons 23, all passing.
- **Broken builds:** all caught, after I fixed three faults in my own new test (it switched edit mode off when run alone, and didn't report a check it never reached).
- **Live site:** 31 files, 0 different.

**Part 5: closing the holes** (commit f95a492, live: 31 files, 0 different)
- A read of every screen, store and database rule gave the table in `web/docs/actions.md`.
- Each fix tonight has a check and a broken build. 13 of 13 broken builds were caught:
  - a take belongs to whoever sang it, so another account's take on the same phone is neither shown nor sent up
  - each account has its own set-up answers on a shared phone
  - a take deleted with no signal is removed online later and doesn't come back
  - a check-in or a program saved with no signal reaches the account later, once only (checked live on the test account, then cleared)
  - signing out turns that phone's reminders off
  - you can change your password while signed in
  - hiding the app partway through a sung exercise keeps the rounds sung
  - the AI says it didn't answer after 45 seconds, and you can ask again
  - saving every take shows progress and has Stop
  - leaving or ending a group, or removing someone, asks first
- **Found by the full run, and fixed:**
  - The reminder time you pick on the set-up page could vanish a moment later, taking the "Turn on reminders" button with it. Cause: the page loads your answers from the account in the background, and a late load overwrote a change made first. Tonight's shared-phone fix exposed it. Now a late load never undoes what you just changed. The reminders check failed on tonight's build and passed all 6 on Part 4's, which is how I pinned it to tonight. It passes 6 of 6 now, and its broken build is caught.
  - Nine broken builds (of 620) pointed at code that had since changed, so they could never run. I repointed eight, and all eight were caught. The ninth tested a row tag Build 9 removed, so I dropped it. A new unit test now fails if any broken build stops applying, and I proved it catches one.
- **Live, as a stranger:** a fresh browser at phone size on the live address shows the welcome page ("Short daily singing practice.", "Make an account", "Try it first"). "Try it first" opens Home. No page errors, and nothing runs off the screen.

## What was measured

- **`web/docs/actions.md`:** 19 things and 88 actions, plus who else can see each one.
  - there before tonight: 43
  - built tonight: 19
  - still missing: 17
  - not wanted, by a decision already made: 9
- **The full run of every browser suite** (35 suites, one at a time, on the Part 5 build):
  - 29 passed first time.
  - Scoring accuracy and loudness didn't start, because the run didn't pass them their recordings. Run with them, accuracy passed 22 of 22 and loudness 16 of 16. On accuracy, no right note was marked wrong and no wrong note was marked right: the Build 8 standard.
  - Free sing failed 19 of 22 under load (its timing check read 0.16 seconds where it allows 0.12), then passed 22 of 22 alone. It has done this in earlier builds, and I still haven't found why.
  - Practise a line failed 1 of 29 (Next line didn't move on) while I was rebuilding the app mid-run. It passed 29 of 29 alone.
  - Reminders failed for real (see Part 5). It is fixed and passes 6 of 6.
  - Roles wasn't run (see "Not checked").
  - After the last fixes, Train (95), way out (6) and Practise a line (29) passed again, and all 4 way-out broken builds were caught.
- **Unit tests:** 719 of 719 (one new: every broken build still applies).

## For Robert to decide

Worst first. These are the missing ones that need a decision, or are look-and-feel:

1. **A shared phone, older and signed-out recordings:** takes from before 11 Dec, or sung while signed out, have no owner. Whoever uses the phone still sees them. "Speak it" pairs are the same. Hide them once someone signs in, or leave them?
2. **Changing your name, username or email:** not possible yet. Email needs the email sender (above). Name and username are a small build if you want them.
3. **The Team screen can stop an account but not let it back in.** The server already can. It's a one-button build if you want it.
4. **Cancelling a song split partway:** there's no Stop. You can only remove the song.
5. **A level check or a Coach me session after the app is closed** starts again. Keep them across closing?
6. **Past programs, past check-ins and past weeks** aren't listed anywhere.
7. **"By itself or asks first"** can't be changed after a program starts.
8. **Help requests:** a singer can't withdraw one, and the team can't mark one closed.
9. **Search** on long lists (songs, takes): none yet. Lists are short today.
10. **Takes:** they can't be renamed, there's no "hide", and Free sing and exercise takes can't be sent to a coach.
11. **A newer weekly rating made with no signal**, for a week the account already has, stays on the phone. It's rare.
12. **AI plans:** can't be deleted, and aren't in the records download.

## My choices

- The RULEBOOK's top line now says "follow the later instruction ... never stop to ask", to match the new standing rule.
- The new standing rule is in RULEBOOK section 1, in Robert's words.
- "First steps" (15 days: breath, clean starts, then pitch, lighter) is the 15-day draft. It ends by offering Foundations.
- A 15-day program, like a 30-day one, ends by offering the next.
- On the programs page, "just browse" became a link, to keep to 4 choices with three presets.
- The trial's start date on the server stays empty until billing is switched on, so testers' accounts don't all start a trial that day.
- The welcome page shows only on a first visit, judged by no sign-in, range, results or set-up on the phone.
- The welcome's draft lines: "Short daily singing practice." and "Exercises, songs and lessons, at your level."
- "Songs stay on the phone that added them." shows only where the phone has no songs.
- A removed song has 8 seconds of Undo, then is gone from the phone.
- A restarted split counts no new song only if its voice and music never reached the phone, and only within this month or last.
- The hiss counts a sound only at 3 times the room's level, and ends at under 30% of the hiss's own level.
- The AI waits 45 seconds for an answer, and 150 for a plan.
- When the AI's words only offer ("if you'd like", "I can"), the app shows "Open it" and "No thanks".
- The sale tells a singer on Home 30 days before their half price ends.
- A take shared in a group is a link that lasts a week.
- A check-in sent again first checks the day isn't already on the account, because the database allows two.
- I dropped the broken build for Vibrato's "wobble measured" row tag, because Build 9 removed those tags on your yes.
- Your choices from Build 12 are all kept.

## Your taps

1. Nothing is waiting on you to carry on.
2. When you want money in: "Stripe is in" (steps above).
3. When you want sign-up emails: the Resend steps above.
4. The list under "For Robert to decide": reply with the numbers you want built.
