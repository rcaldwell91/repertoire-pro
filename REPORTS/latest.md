# Report, 9 Dec 2026, commit 28f6fa9

Big build 10.

## Short version

- **Part 1, nothing locked:** done and live. `LOCKS_ON` is off. Nothing is locked for anyone; each item shows its level as a plain label.
- **Part 2, the new ladder:** done and live. Sixteen levels, one skill each, your lists exactly. No lesson needed moving. Free tier is a mark only.
- **Part 3, small ones:** done and live. Train says "More sessions". The 37 old test results are left alone. Voice type and the four goals are as they were.
- **Part 4, billing:** **built, not live.** Everything the app can do without Stripe is built and tested. The database script and the two server functions are written but **not applied or deployed**: the database tool asked for your yes and got no answer, so I stopped. I did not work around it. Nothing about billing runs for any singer.
- **Checks:** every check passes. Three timing checks failed once each under load and passed when run alone (below).

**Not checked, first:**
- **Billing against a real server and a real Stripe:** not checked at all. The database script has not run, so the row rules, `my_plan()` and the grace rule on the server are untested. The suite answers those calls with pretend answers; it proves what the app does with them, not what the server says.
- **Stripe's own behavior:** no Stripe account yet, and Stripe can't be reached from my machine. Subscribe, renew, cancel, failed card, coming back: none tested. The webhook's signature check is proved with signatures I made myself, not Stripe's.
- **The monthly song-split limit** is tested on the separator's code; the separator isn't deployed to the GPU service (Build 8's wait for the Modal key), so nothing is live.
- **Nothing was tried on a real phone.**

## What works

### Part 1, nothing locked (live)

- One setting, `LOCKS_ON` (`web/src/core/settings.ts`), off. With it off no exercise, difficulty, lesson, program step or Coach me step is locked for anyone. Singer levels, level checks, placement and "Singer level" in Profile still work. Each item shows its level as a plain label ("Beginner 2"); never a lock or "Opens at".
- With it on, the Build 8 lock rules come back as built.
- **Proof:** the levels suite runs both ways: an app built with the locks on (lock line, lock screen, kept-open, daily warm-up open, check pass, Coach me) and the app as it ships (`nothing-locked-list`, `nothing-locked-exercise`, `nothing-locked-lesson`, `nothing-locked-coach`, `levels-still-work`). Unit tests take the setting as a parameter and run both ways. Broken builds caught: the locks on in the shipped app; a lesson still locked with locks off; an exercise open to everyone with locks on; the level label missing; a daily step locked.

### Part 2, the new ladder (live)

- `BAND_EXERCISES` and the placing rules are replaced by `LADDER` in `core/levels.ts`: your 16 levels with their skill, exercises, warm-ups, sessions and lessons.
- **Opening rule:** an exercise opens at its level at its easiest difficulty; the next difficulty 2 levels later; the third 4 later; capped at 16. Lip trills: octave at Intermediate 3, octave-and-a-half at Advanced 3. Warm-ups follow the same rule. Never locked: the daily warm-up (every step plays), every Voice care lesson, Free sing, Learn a song, Practice a part of a song, the range check.
- Each level's "Proves" line names the skill of the level before. Level checks keep their rules: up to 3 takes, judged exercises only, 80%, plus one lesson check where one fits; a take the app wasn't sure of never counts against the singer.
- **Ids:** every exercise and lesson id in your list exists and appears once. Not placed, as you said: the range check, Today's plan, the cool-down session and the 8 Voice care lessons.
- **Lesson moves: none.** No lesson sits before one it depends on (same level counts as after). `LESSON_NEEDS` and a unit test hold that.
- **Free tier:** Beginner 1 and 2, Intermediate 1 and 2, plus everything never locked: stored as a mark (data and the owner overview, "Free tier" line on Team; not shown to singers). **Second way into Intermediate 1** for free singers only: Beginner 1 and 2 exercises at Intermediate difficulty, 90% right. The 90 is one setting (`FREE_CHECK_PASS`) and a guess until measured.
- `web/docs/levels.md` is regenerated from the data (skill line, "New here" counts per level); a unit test fails if it drifts.
- **Thin levels, for you and Ja Ronn (nothing built for them):**
  - **Levels with 2 or fewer new exercises:** 8 (2), 11 (2), 12 (2), 14 (2), 16 (1).
  - **Warm-ups from level 13 up:** none. The last warm-up opens at level 8 (Tongue forward).
  - **Lessons from level 13 up:** 2 at level 13 (Modes, Playing with a band), 1 each at 14, 15 and 16.
- **Proof:** 22 unit tests on the ladder (every id real and placed once, the opening rule, Lip trills, lesson order, the free mark, the 90% way in, nothing lost, docs match); levels suite 17 checks; broken builds caught: an exercise opening at the wrong level, a session at the wrong level, plus the Build 8 ones.

### Part 3, small ones (live)

- Train's "More programs" is "More sessions" (Train and the Learn link), with its check and broken build.
- The 37 old test results: left as they are. I deleted the unapplied `2026-12-08-results-removed.sql` so the column is not added by accident.
- Voice type keeps its six names. The four goals are as in Build 9.

### Part 4, billing, test mode only (not live)

What is built (all behind `BILLING_ON`, off):
- **One settings file** (`web/src/core/billing.ts`): Plan 1 and Plan 2, $1 / $2 monthly, $10 / $20 yearly, 7 days of grace, and the free limits. Each marked "placeholder, Robert to decide".
- **Server side** (written, **not applied, not deployed**):
  - `scripts/db/2026-12-09-billing.sql` (+ a dry-run script that ends by raising an error so everything rolls back): four tables with row security and no grant to anyone; functions `my_plan`, `billing_overview`, `billing_allowed`, `plan_access`, `split_allowance`; the webhook secret kept in Supabase's Vault. The role table (who can read and who can change what) is at the top of the script and in `web/docs/billing.md`.
  - `supabase/functions/stripe-webhook`: checks Stripe's signature (HMAC-SHA256, 5-minute window), refuses live-mode events, handles each event once, and is the only thing that writes a plan.
  - `supabase/functions/billing`: Checkout, the customer portal (cancel at the period's end, no refund), and a one-time owner "set up" that makes the products, prices, portal settings and webhook endpoint in Stripe. It refuses any key that isn't a test key.
- **App:** Profile "Plan (test)" for the owner and test accounts only (the server decides); the Plan screen (four buy buttons, Manage or cancel, grace line, "Try the free limits on this phone"); "Paying singers" on Team shows counts by plan. Stripe's return address `#/profile/billing?paid=1` now opens the billing screen (it used to fall to Home: the test found that).
- **Free limits** (switched off; on only where billing is on, or an owner/test account tries them): Coach me 1 a week (kept on the phone), the first 7 days of the 30-day program, Free sing without saved, loaded or sung-over takes, AI 10 a day (server side, in the AI function), 1 song split a month (server side, in the separator). Voice care, the streak and the singer level stay free. Plan 1 has no limits and keeps the skill wall; Plan 2 opens everything (with `LOCKS_ON` on).
- **Failed card:** the plan stays 7 days from the first failure, then the free limits; paying again brings it back; cancelling keeps what was paid for; nothing is deleted.
- **Proof, what I could check:** 30 unit tests on the settings, the access rule for every status and boundary, signature checks (good, changed body, wrong secret, too old, missing, two signatures), event to row for every event, the free AI cap, the exact bodies sent to Stripe, and the SQL script's own rules (row security on, no grant, no function that sets a plan, no delete). Billing suite, 11 checks in a browser: hidden from a singer, shown to a tester, off means off, the preview limits, Checkout asks for the right plan, the return line, Manage and the grace line, the owner's counts, the limits on and off by plan. 7 broken builds, all caught. Separator: 3 new tests (second split of a month refused; no limit for someone without one; each person's own number).
- **Renewal reminders:** Stripe sends its own ("Send emails about upcoming renewals", a switch in Stripe's settings; live mode only, Stripe sends no customer emails from a sandbox). So I built none. Needs that switch on when billing goes live.

## What was measured

- Unit tests: 661 pass. Types, lint: clean (one old warning).
- Browser suites, each run on the built app, in one full run: every suite passes except two that failed under load and passed when run alone straight after: Your takes (the check `lib-send`, "Back returns to Library", 17 of 17 alone) and Takes (hung after its 20th check for an hour; I stopped it; 21 of 21 alone). Earlier in the build Free sing (the check `free-fx-readout`, the known timing check) failed once and passed on the rerun, and Train's `lib-fx-any` failed once under load and passed alone. None of these screens changed in this build. The cause isn't proven.
- Live: the site's 31 files match the build after each part.
- The Train suite's `lib-fx-any` once failed under load and passed alone and in a full run.

## Not tried on a real phone

- Nothing in this build was tried on a real phone. For Part 4 nothing has run against a real server or Stripe at all (see "Not checked, first").

## Your taps

1. **To go on with billing, one yes:** the database tool needs your yes to run `web/scripts/db/2026-12-09-billing.sql` (I'll do the dry run first, then apply, then read back; it adds four tables and a few functions and changes nothing that exists). Reply **"apply billing"**.
2. **Stripe, the fewest steps.** Only you can do these (it's your identity and your bank details):
   1. Make a free Stripe account at dashboard.stripe.com and stay in **Test mode**. No bank details are needed for test mode.
   2. Reply **"Stripe is in"**. I'll then ask for the one secret through Supabase's own box (the value never comes to me or the chat). I make the products, prices, portal and webhook myself, then run the tests with Stripe's test cards and report each one.
   3. Later, before real money: switch on "Send emails about upcoming renewals" in Stripe's settings.
3. **Modal key (Build 8):** nothing new; reply "Modal key is in" when it is.
4. **The 37 old test results:** you said leave them; they stay.
5. **My choices:** reply "keep" or name any to change (listed in "My choices" in the log entry).

## My choices

- Plan 2 has the same AI and split caps as Plan 1 (the owner's numbers on Team); it differs by having no skill wall. "Everything open" read as levels, not as no caps, to protect cost.
- The free tier's Coach me limit is kept on the phone (a convenience cap, no server cost). AI and splits are on the server.
- The server has its own copy of the billing switch (`billing_settings.billing_on`, off), because the server can't read the app's file. Both are off; a unit test holds the SQL default.
- The test accounts are an exact list (rp-test, rp-test2, rp-coach), not a pattern, so nobody can sign up into it.
- Billing screens are reachable from Profile, "Plan (test)", only for the owner and test accounts. An owner or test account can switch the free limits on for itself on its phone, to test them.
- The webhook's signing secret goes into Supabase's Vault, made by the owner's one-time "Set up test prices" button, so you never copy it. Only `STRIPE_SECRET_KEY` needs entering by you, in Supabase's own box.
- Stripe is given the singer's email when they start Checkout (it needs one for receipts).
- A "late" grace counts from the first failure and is not moved by later retries.
- The free tier's "first 7 days of the 30-day program" is the Pitch and top range program (the only 30-day one).
- "More sessions" also renamed the Learn link.
