# Billing: the money plan (Big builds 10 and 12), test mode only, switched off

Nobody pays yet. Everything here uses Stripe's sandbox (test mode). No live key is used, stored or accepted:
both server functions refuse any key that does not start `sk_test_` or `rk_test_`. Robert has no Stripe account yet,
so nothing here has been run against Stripe.

## The switches and the settings (one file)

- `web/src/core/billing.ts` is the only place the numbers live. `BILLING_ON` is off; `LOCKS_ON` (core/settings.ts) is off.
  Every name, price and number Robert has not fixed is marked **placeholder, Robert to decide**.
- With `BILLING_ON` off no singer sees a price, a limit, a lock or an upgrade line. The owner and the test accounts
  (rp-test, rp-test2, rp-coach) can open **Profile, Plan (test)**; the server decides who (`billing_allowed()`).
  There they can show any plan on their own phone ("Try a plan on this phone": Off, Free, Plan A, Plan B, Plan C).
- The database keeps its own copy of the flag (`billing_settings.billing_on`, off) and of the limits it enforces
  (`plan_limits`). A unit test holds the database's numbers and the settings file together.

## What each plan gives (Robert, 9 Dec)

| | Free | Plan A | Plan B | Plan C |
|---|---|---|---|---|
| Price a month / a year | | $9.99 / $59.99 | $19.99 / $119.99 | $29.99 / $179.99 |
| Levels | placed at Beginner 1 or Intermediate 1; no leveling up | Beginner and Intermediate by checks; Advanced 1, 2 and Expert 1, 2 if tested into | all 16 by checks | all open, no checks |
| What is open | a weekly set (2 exercises, 2 warm-ups, 2 lessons from the band), plus the daily warm-up, range test, Voice care | | | |
| Scores, saved takes, wrap-ups, monthly measures | scores show, not kept; streak kept | kept | kept | kept |
| Coach me | once a week, from what is open | every day | every day | every day |
| Programs | first 3 days of the 30-day program | the preset programs | the preset programs | the preset programs |
| AI lesson plan, changes a day | none | 1 | 3 | 5 |
| AI messages a day | 2 | 20 | 50 | 50 |
| Practice a part of a song | | | yes | yes |
| Prepare for a performance | | | | yes |
| Free sing | works; takes not saved, loaded or sung over | sing over saved takes | same | same |
| Songs on the list / new a month / saved takes | 2 / 2 / none | 5 / 5 / 25 | 10 / 10 / 50 | 25 / 25 / no limit |

- **The weekly set** (`core/weekly.ts`): the same for every free singer in a band. The pools are the band's exercises,
  warm-ups and lessons (not Voice care) in ladder order; week N takes items 2N and 2N+1 of each pool, wrapping round.
  Weeks count from Monday 4 Jan 2021. No randomness, nothing per person.
- **A plan change** is any change the singer asks the AI to make to their lesson plan. Asking questions is not one.
- **New songs a month** are counted on the server, per account, by the separator (the monthly count from Build 10):
  `split_allowance()` gives the plan's number (a running trial: `TRIAL_SPLITS`) plus the packs bought that month.
  A song moved off the list stays on the phone; putting it back splits nothing and uses no credit.
- **Song packs**: extra new songs, sold in packs (5, 15, 40 songs at $4.99, $12.99, $29.99: placeholders).
  One payment on Stripe's page; the webhook adds the songs once it is paid, once per order. How many songs a pack
  holds comes from the settings file, never from the payment.
- **Downloads**: a take can be saved to the phone. A song's split voice and music never can (a unit test checks the
  app has one download path, and it saves takes only).

## Where a song lives today (nothing about this changed in Build 12)

| What | Where | How long |
|---|---|---|
| The song file the singer picks | their phone only (the browser's own storage, `songs`) | until they delete the song or the account |
| The split voice and music | their phone only, beside the song | the same |
| While splitting | the separator on Modal (a job's upload and its voice and music files on a Modal volume) | deleted 45 minutes after the job, swept every 10 minutes: under an hour |
| Our database (Supabase) | no song audio at all (the separator keeps each person's split counts on Modal, not the songs) | |
| Takes the singer saves | the phone, and their account (the `takes` table and the private `takes` storage) | until they delete them |

## The trial (settings; Robert chose them on 10 Dec)

`TRIAL_DAYS` 14, `TRIAL_NEEDS_CARD` off, `TRIAL_AT_SIGNUP` on, `TRIAL_SPLITS` 5 (Robert, 10 Dec; on the server since
11 Dec, `scripts/db/2026-12-11-trial-decided.sql`). Still off with billing: the server starts no trial while
`billing_on` is false, and `signup_trial_from` is empty until the day billing is switched on. A trial gives
Plan C. One trial per account, and per card when a card is used (the `trials` table: one row per account, a card's
fingerprint unique). Our trial is the server's own record, never a Stripe trial, so nothing is ever charged when it
ends: the singer is asked once on Home, pick a plan or stay on free, and no answer means free.

- **No card** (both off): a tester starts it from the Plan screen (`start_trial`); later, a button wherever Robert wants one.
- **At sign-up** (`TRIAL_AT_SIGNUP` on, with `signup_trial_from` set on the server): the app asks the server
  (`ensure_signup_trial`) when a singer signs in; an account made after that date gets the trial once. No Stripe at all.
- **Needs a card** (`TRIAL_NEEDS_CARD` on): Stripe Checkout in setup mode saves a card and buys nothing. The webhook
  reads the card's fingerprint from Stripe and starts the trial once per account and once per card
  (`start_trial_with_card`). Stripe never holds a subscription for it, so it can't charge by itself.
- The settings live twice, in `core/billing.ts` and the server's `billing_settings` row; a unit test holds them together.
  The server's copy decides.

## Cancelling and stopping (Robert, 9 Dec; built in Build 13)

- **Cancel screen** (Profile, Plan (test), Pause or cancel): one screen. A pause of 1, 2 or 3 months first (Stripe voids
  the bills until then; the plan and everything are kept), then a discount that depends on how long they have paid
  (placeholder amounts in the settings file), and the **Cancel my plan** button on the same screen, in view, at least 44
  tall. Tapping it cancels at once: no second screen. The plan runs to the end of what was paid for; nothing is refunded.
- **When someone stops paying** (cancelled, a failed card after the 7-day grace, or a trial that ended without paying):
  free plan; their paid data (scores, saved takes and Befores, weekly wrap-ups, check-ins, levels above the free
  placement) is hidden, not deleted. Home tells them, says until when, warns in the last week, and offers
  **Download my records** (one file) and **Download my takes** (each take). Paying again within 30 days brings it all
  back. After 30 days the daily sweep removes their recordings through Storage, then the rest through
  `purge_paid_data()`, the one logged function (admin_log). Never a raw delete.
- **Kept when paid data goes:** the account, songs (on their phone), range, set-up answers, program runs, AI lesson
  plans, coach links, messages, the level checks up to Intermediate 1 (the free placement) and the days they practised
  (`practice_days`, dates only, so the streak is kept).
- **A free singer's scores** stay on their phone only and are never sent to the account, not even later; only the day
  goes up (`mark_practised`).
- The sweep (`supabase/functions/billing-sweep`) does nothing while the server's billing flag is off, and no schedule is
  set. The warning is in the app only: an email warning needs email sending (Resend), which Repertoire doesn't have yet.

## Who has which plan

Only Stripe's signed webhook (`supabase/functions/stripe-webhook`) writes a plan or a pack. It checks the
`Stripe-Signature` (HMAC-SHA256 of `timestamp.body`, no more than 5 minutes old), refuses live-mode events, and handles
each event once. The phone only asks (`my_plan()`) and shows. The server's one answer to "what does this person have"
is `access_of()`: a paid plan, else a running trial (Plan C), else free. A paused account keeps its plan.

- Subscribe: Stripe Checkout (Stripe's own page; the app never sees a card). No card at sign-up.
- Failed card: the plan stays for 7 days from the first failure, then free.
- Renewal reminders: Stripe's own "Send emails about upcoming renewals" (a switch in Stripe's settings, live mode;
  Stripe does not send customer emails from a sandbox).

## What each role can read and change

No billing table (`subscriptions`, `billing_customers`, `stripe_events`, `billing_settings`, `plan_limits`, `trials`,
`song_credits`, `paid_data`, `practice_days`) has a grant to a signed-out or signed-in person; every door is a function. Read back live on 10 Dec
(`scripts/billing-readback.mjs`): every direct read and write is refused for all three test accounts.

| Role | Can read | Can change |
|---|---|---|
| Signed out | nothing | nothing |
| Singer | their own plan, trial and data state (`my_plan`), their own split allowance, their own practice days | starts their own trial once, only where the server allows it (`start_trial`); chooses pay or free at a card trial's end (`trial_choose`); marks today as practised (`mark_practised`); pauses, takes the discount, cancels or resumes their own plan (the billing function, test mode) |
| Content designer | the same as a singer | the same as a singer |
| Admin (any powers) | the same as a singer | the same (no billing power exists) |
| Owner | their own plan, and counts by plan, in grace and on trial (`billing_overview`) | the same as a singer; nothing by hand to anyone's plan |
| Test account | the same as a singer; may open the billing screens and start a trial while billing is off | the same as a singer |
| The server's own key (webhook, billing function, sweep) | everything | plans, card trials (`start_trial_with_card`), song packs (`add_song_credits`), who stopped (`billing_sweep`), removing a stopped singer's paid data after 30 days (`purge_paid_data`, logged) |

## Duo and family (Robert, 9 Dec; built in Build 13, switched off)

- Prices, as multiples of the one-singer price, in the one settings file (`src/core/billing.ts`): a duo at sign-up
  1.5 times, adding a singer to a paid account later 1.8 times, a family of four 2.5 times.
- A group has one payer and up to 2 (duo) or 4 (family) singers. Every member keeps their own account, levels, scores
  and songs. A member has the group's plan while the payer has it; leaving puts them back on their own plan.
- Two existing accounts link by both choosing it: the payer makes a one-time code (it lasts 2 days), the other enters it.
- Sharing: a singer can share an exercise, or one of their own takes, with one member, each time they choose. A take is
  shared as a link to their own recording that lasts a week. Song splits are never shared: the server only accepts the
  kinds "exercise" and "take". The sender can take a share back (it is marked removed, never wiped).
- While billing is off, only the owner and test accounts can make a group (`billing_allowed`). The screen is Profile >
  "Duo or family (test)", seen only by them.

| Role | Can read | Can change |
|---|---|---|
| Signed out | nothing | nothing |
| Singer, no group | nothing about groups | makes a group (only where billing allows it); joins one with a code |
| Group payer | their group, its members' names, the codes they made | makes a code; removes a member; ends the group by leaving it |
| Group member | their group and its members' names (never emails or data) | leaves; shares an exercise or their own take with a member |
| A share's receiver | the shares sent to them | marks one seen |
| A share's sender | the shares they sent | takes one back |
| Owner, admin, content designer | the same as a singer; the owner also sees counts (`billing_overview`) | the same as a singer |
| The server's key | everything | everything above |

No group table is reachable directly; every door is a function (`scripts/db/2026-12-11-groups-sale.sql`).

## The sale (Robert, 9 Dec; built in Build 13, switched off)

- The first 1,000 paying singers get half off for a year (`SALE_FIRST`, `SALE_OFF`, `SALE_MONTHS` in the settings file; the server holds the same
  numbers, checked by a unit test).
- The count is the real number of rows in `sale_slots`, never padded. A slot is made by Stripe's signed webhook on a
  singer's first paid bill that carried the sale's discount, while the count is under 1,000.
- Each slot keeps when it ends. A month before (30 days, a setting), the singer sees one line on Home saying when their
  half price ends, and the server lists who is due (`sale_tell_due`) and marks them told (`sale_mark_told`). Sending an
  email for it needs an email sender (see "For later").
- The owner sees "{n} of 1000 sale places taken" on Team, and the full list in order (`sale_roster`, owner only).

## Locked things stay visible, and when a plan is offered

- With `LOCKS_ON` on, a feature above the singer's plan still shows. Tapping it says which plan has it ("On {plan}.",
  draft) and never hides it or opens it.
- With `BILLING_ON` on, a plan is offered at three moments, each its own setting (`OFFER` in the settings file): after
  the range test, after a first passed level check, and on tapping a locked thing. Never while singing.
- With both switches off, nothing here shows to anyone.

## For later: what to switch on in Stripe when it goes live (Build 12, Part 9; list only)

Not checked against Stripe's documentation: this machine can't reach Stripe's website. The names below are from memory
and must be checked on Stripe's own settings pages before going live.

1. Automatic retries of failed payments ("Smart Retries", in Stripe's billing settings for failed payments).
2. Emails to the customer when a card payment fails (the same settings page).
3. Renewal reminders: "Send emails about upcoming renewals" (Stripe's customer email settings). Stripe sends no
   customer emails from a sandbox, so this can only be seen working in live mode.
4. Trial abuse: the app already keeps one trial per account, and one per card (the card's fingerprint) when a card is
   used. In Stripe, Radar's rules can add a block on cards seen too often. Whether that is wanted is Robert's call.
5. Apple Pay and Google Pay: turned on in Stripe's payment methods settings. Stripe Checkout (Stripe's own page) shows
   them by itself on phones that have them.

## Email confirmation at sign-up (email only; built switched off in Build 13)

- The server function `send-email` (`supabase/functions/send-email`) is Supabase's "send email" hook: it writes the
  confirmation email and sends it through Resend, from Repertoire's own domain only. Another company's domain is refused
  by the code (`fromLine`), and nothing is sent while `FROM_DOMAIN` is empty, the Resend key isn't set, or the hook
  isn't pointed at it. Words are drafts.
- Today, sign-up asks for no email check; turning this on is a setting in Supabase plus the steps below.
- Robert's steps (only he can: it's his name on the Resend account, and only the domain's owner can change its DNS):
  1. Buy a domain for Repertoire, if there isn't one yet.
  2. Make a free Resend account for Repertoire at resend.com, signed up with Repertoire's own email.
  3. In Resend: Domains, Add domain, type the domain, then copy the records it shows into the domain's DNS settings,
     and wait until Resend says "Verified".
  4. In Resend: API Keys, Create API key, "Sending access". Copy it.
  5. In Supabase: Edge Functions, Secrets, Add new secret: name `RESEND_API_KEY`, paste the key, Save. (The key goes
     only there: never in the repo, a report or a chat.)
  6. In Supabase: Authentication, Hooks, Add hook, "Send Email hook", type HTTPS, choose the `send-email` function,
     then Generate secret. Copy that secret into Edge Functions, Secrets as `SEND_EMAIL_HOOK_SECRET`, then Save the hook.
  7. Tell Claude the domain's name. Claude sets `FROM_DOMAIN`, redeploys, and tests with a test account; then turns on
     Authentication, Sign In / Providers, Email, "Confirm email" with Robert's yes.

## Where the code is

- `scripts/db/2026-12-09-billing.sql` and `scripts/db/2026-12-10-money-plan.sql` (each with a `.dryrun.sql`): applied
  after dry runs that rolled back.
- `supabase/functions/stripe-webhook`, `supabase/functions/billing`: the two server functions.
- `src/core/billing.ts`, `src/core/weekly.ts`, `src/data/billing.ts`, `src/screens/Billing.tsx`: the app side.
- Secrets: `STRIPE_SECRET_KEY` (a Supabase secret). The webhook's signing secret is made by Stripe when the billing
  function's setup creates the endpoint, and goes straight into Supabase's Vault (`store_webhook_secret`).
  Neither is in the app, the repo, a report or a chat.
