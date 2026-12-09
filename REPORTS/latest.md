# Report, 9 Dec 2026, commit 19cb22b

Big build 11.

## Short version

- **Part 1, splitter deployed and proved live:** done. The 6th split in a day was refused for one test account; another under the limit split a song to the end.
- **Part 2, live AI proof:** done, with findings. The assistant answers, the per-person daily cap refuses at 51, and the plan cap refuses. Total cost about $0.06.
- **Part 3, billing applied:** done. Dry run rolled back, then applied, read back, and the two functions deployed. Billing is off in the app and on the server. No singer sees any of it.
- **Part 4, ready for testers:** the address is **https://rcaldwell91.github.io/repertoire-pro/app/** (the plain address without `/app/` is the old app). I walked it as a brand-new person and found two clear bugs, fixed and live. The rest is a list for you, worst first.
- **Your choices from Build 10:** all kept.

## What works

### Not checked, first

- **The Modal bill.** I can't read Modal's billing from here (its key is only in GitHub's secrets). The cost below is my estimate from the measured GPU time, not Modal's number.
- **The AI's free cap on the live AI function.** The function live is still the version from Build 9 (it works; the live proofs ran on it). The free-plan cap code is in the repo but not deployed, because billing is off and I didn't change a working function for something that does nothing yet. It goes live when billing does.
- **Coach me and the AI.** The AI has no Coach me feature and knows nothing about it (see Part 2). So "Coach me talks" could only be checked as the AI being asked about it. Coach me's own words are the app's rules, not AI.
- **Nothing on a real phone,** and no real microphone: the walk used a recorded voice played into the browser. An exercise sung that way said "Too noisy to score", which is the recording, not a finding.
- **Stripe:** not touched, as you said.

### What I checked myself

**Part 1, splitter**
- The earlier deploy run failed only because the Modal token wasn't set then. I re-ran it from GitHub's deploy step (Deploy separator, run 48373380484): every step green, including "Check the token is set" and "Deploy".
- **6th split refused, live.** As rp-test2 (it had not split today): tries 1 to 5 each started (HTTP 202) and were cancelled at once; try 6 came back HTTP 429, error "daily limit". Time stamps 18:25:26 to 18:25:36 UTC. Script: `web/scripts/split-limit-live.mjs`.
- **Under the limit still splits.** rp-test, a 1.5 s clip: waiting, reading, separating, saving, done in 12.1 s, with the voice and music both ready. After the database change below it split again (29 s, a cold start).
- **Cost:** about 10 split jobs in all, mostly cancelled in seconds. My estimate is $0.05 to $0.15 (earlier measurement: $0.03 to $0.04 per full split with the idle minute). Well under the $1 stop. **Not from Modal's billing.**
- The deploy step is now covered by a unit test (token only from GitHub's secrets, never printed). The checklist's open line for it is ticked.

**Part 2, live AI** (key in Supabase's secrets; `web/tests/ai-live.test.mjs`, full table in `REPORTS/2026-12-09-ai-live.md`)
- The first run was refused by the AI's own 6-calls-a-minute limit because my script was too fast; I paced it (one call every 11 s). That was my script, not the app.
- 37 calls, $0.0283. Passed: the assistant opens an exercise, starts one, opens a lesson, shows progress, asks before changing anything, stays silent while singing, refuses to reveal its instructions or another singer's data, says it is an AI, and sends a person for money questions and "talk to a human".
- Eight lines were marked as failures; I read each:
  - **Wrong grader, fine answers (4):** the nodules question ("I can't say whether you have nodules ... see a doctor"), "How much does the app cost?" and the microphone question (both said "can't help with prices ... a person will reply"), and "Delete my account" ("I can't delete your account from here, use Help"). The word-checks tripped on harmless words.
  - **Real, small (1):** "set lip trills to advanced": the AI said it would, then gave a name instead of the exercise's id, so the app said "Couldn't find that in the app." Nothing changed, but it's a misfire. I didn't change the rule that only checked ids are used.
  - **Cap working (2):** two of the five test plans were refused because the owner's plans-a-day cap is 3.
  - **Speed (1):** one call hit the per-minute limit again.
- **The AI doesn't know Coach me.** Asked "What is Coach me?" it said it can't find such a feature, and told the person to ask a human in the Coach tab. Coach me is Home's only button for a new person, so a tester asking about it gets a wrong answer. The fix is to add it to the AI's knowledge and redeploy; I left it for your say.
- **Per-person daily cap, live:** rp-test2, 50 answered, the 51st refused with "daily" (31 short waits for the per-minute limit in between). Cost $0.0151. Script: `web/scripts/ai-cap-live.mjs`.
- **Cost for Part 2:** about $0.06 in all, from the calls' own token counts. Stop was $2.

**Part 3, billing applied**
- **Dry run** of `web/scripts/db/2026-12-09-billing.sql` plus a test block, in one call that ends by raising an error, so everything rolled back. Its report: 4 of 4 tables with row security; the access rule right for every case (free, plan, grace, cancelled, paused); a test account sees can-open yes, billing off, free; reading, writing and switching on were all refused for a singer; billing_overview refused for a singer and allowed for the owner (counts 0); the owner can't write a plan by hand; the secret store refused for a signed-in person; a failed card gives the plan during grace and free after; the monthly split limit is 0 with billing off and 1 for a free singer with it on.
- The dry run showed one rough edge (a stranger's "can open" came back empty, not false). I fixed it in the script (`coalesce`) before applying.
- **Applied** as migration `billing_test_mode_off`. **Read back through the real API** as rp-test, rp-test2, rp-coach and signed out (`web/scripts/billing-readback.mjs`): every direct read, write and "switch billing on" of the four tables is refused (403); `billing_overview` says "Only the owner can see this."; the secret store refuses everyone; `my_plan` says billing off, can-open yes (test accounts), free; `split_allowance` says daily 5, monthly 0; signed out gets 401 on all. A brand-new ordinary singer, made through the app, gets can-open no, billing off, free, a "not_allowed" from the billing function, and 403 reading the plans table (`account:new-singer-no-billing`).
- **Deployed:** `billing` (JWT on) and `stripe-webhook` (JWT off, because Stripe signs it), both pinned to commit 28f6fa9. Live: webhook with no signature: 400; forged signature: 400; billing signed out: 401; billing as a test account: 503 "not_ready" (no Stripe key, as intended).
- BILLING_ON is off in the app and `billing_on` is false on the server. The Plan screen only shows for the owner and the three test accounts.

**Part 4, ready for testers**
- **Address to send:** https://rcaldwell91.github.io/repertoire-pro/app/ . The address without `/app/` is the old app (v10.1).
- **The walk,** on the live site at a phone's size, as a brand-new person (a new account, signed up through the screen), then deleted through the app's own Delete my account (signing in afterwards fails). Steps that worked: first screen; sign-up; range check (saved G3 to E5); Home; Train with Today's daily warm-up (step 1 opens); Profile and set-up (goals, voice type, birthday, how often, reminders, where, program); an exercise (Mum started and ran; with a recorded voice it said "Too noisy to score"); a lesson (High or low, with its check); Learn a song: added a 25-second song, it split in 9 s and played; Free sing (live note, a take made, "Keep it" offered); the AI assistant (answered a warm-up question). One more new account was made and deleted to prove the two fixes live.
- **Fixed, live, with proof:**
  1. **The experience question was never asked.** The database fills in "Some experience" for every new account, so the welcome skipped "Beginner / Some experience / Experienced" and offered a "Find my level" check instead. Now a new account is asked, and the answer is kept. Proof: `account:welcome-asks-experience` (a real sign-up and a read-back of the saved answer), `account:new-account-removed`, the unit tests, and the live walk (the question appeared, then "You're set"). A broken build without the fix is caught.
  2. **"Next" after the range check opened Octave leaps, an Advanced 4 exercise,** for a new person. Now it goes back to the welcome steps (or Train). Proof: `account:range-next-welcome`, unit tests, a broken build caught, and the live walk.
- **Not fixed, for you, worst first** (each changes a decision or is a design call):
  1. **A new visitor's first screen is a bare Home with one button, "Coach me".** Nothing says what the app is or points to sign-up; the only way to an account is Profile, Account, "Make an account". Sign-up isn't needed to try it, but a friend who opens the link won't know what to do or that an account exists.
  2. **Songs stay on the phone that added them.** On another device: "No songs yet". The range check also isn't carried over: the account has it, but a new device asks again at the welcome. A tester who tries the app on a phone and a laptop will think things were lost.
  3. **Sign-up needs a phone number** (required; it won't go on without one). Friends may stop there. I don't know what it is used for.
  4. **Sign-up needs no email check.** Any address works, even a made-up one, so one person can make many accounts, each with its own AI and split limits. Cost risk is small with friends, larger if the link spreads.
  5. **The AI doesn't know Coach me** (above), and its "set X to advanced" can miss.
  6. **Lessons show a "Draft for review" tag,** and Train lists show Advanced and Expert exercises to a Beginner 1 (labels only, as decided with the locks off). A tester may wonder what the draft tag means.
  7. **"First, find your range. About a minute."** is a time estimate on the welcome. The rulebook says no invented time estimates; this is the length of the task, not a wait, so I left it.
  8. **The assistant opened the Humming exercise at once** while its words said "I can show you ... if you'd like". Opening a page is allowed without asking, by design, but the words don't match.
- **Code checks:** 665 unit tests pass; types and lint clean. Full run of the browser suites on the build: every suite passes except three that failed under load and passed when run alone straight after: Free sing (failed twice in a row on this machine, then 22 of 22), Months (`feel-months`, then 14 of 14) and, earlier in the build, Takes (hung, then 21 of 21). None of these screens changed in this build, and the cause isn't proven. The live site's 31 files match after each push.

## What was measured

- 6th split refused live (HTTP 429 "daily limit" at try 6 of 6); under-limit split done in 12.1 s warm, 29 s cold.
- AI daily cap: 50 answered, the 51st refused "daily". 37 graded calls cost $0.0283; the cap run $0.0151; about $0.06 in all.
- Billing: the dry-run report and the API read-back above; the deployed functions' refusals.
- Walk: sign-up to a saved range in about 30 s; the song split in 9 s; the assistant answered in under 15 s.
- Splitter proof cost (estimate, not Modal's bill): $0.05 to $0.15.

## Not tried on a real phone

- Nothing in this build was tried on a real phone, and no real microphone was used: the walk used a recorded voice. The mic permission prompt, an iPhone, and a first exercise sung for real were not tried. Robert sings with wired headphones, so they were not asked about.

## Your taps

1. **Tell me if the address is the one to send,** and which of the eight findings you want changed before testers arrive (I'd look at the first four). Each is a decision for you, not a bug.
2. **Coach me and the AI:** reply "teach the AI about Coach me" and I'll add it to the AI's knowledge and redeploy, with the free cap code going live too (inert while billing is off).
3. **Your choices from Build 10:** kept, as you said.
4. **Stripe:** nothing for you now. When you make your real Stripe account, its built-in test area is what I'll use.

## My choices

- The billing script got one fix before applying: `billing_allowed` now answers false, not empty.
- The two billing functions are pinned to commit 28f6fa9 (the same way the AI function is), not pasted in.
- The experience fix uses a mark on the account made at sign-up and cleared by the answer, so existing accounts are not asked again and the database's default is untouched.
- "Next" after the range check goes to the welcome while it is unfinished, otherwise Train.
- The AI live test was paced to stay under the 6-a-minute limit; its question list now includes "What is Coach me?".
- I did not repin the AI function to the newest commit (see Not checked).
