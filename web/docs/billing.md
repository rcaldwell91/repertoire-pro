# Billing (Big build 10, Part 4): test mode only

Nobody pays yet. Everything here uses Stripe's sandbox (test mode). No live key is used, stored or accepted:
both server functions refuse any key that does not start `sk_test_` or `rk_test_`.

## The switches and the settings (one file)

- `web/src/core/billing.ts` is the only place the numbers live. `BILLING_ON` is off.
  Plan names (Plan 1, Plan 2), prices ($1, $2 a month; $10, $20 a year), the 7 days of grace and every free limit
  are placeholders: **placeholder, Robert to decide**.
- With `BILLING_ON` off no singer sees a pay screen or a limit. The owner and the test accounts
  (rp-test, rp-test2, rp-coach) can open **Profile, Plan (test)**; the server decides who (`billing_allowed()`).
  On that screen an owner or test account can switch "Try the free limits on this phone" on, to test the limits on themselves.
- The database keeps its own copy of the flag (`billing_settings.billing_on`, off). Limits that are enforced on the server
  (AI messages, song splits) apply only when it is on.

## What a plan gives

| | Free | Plan 1 | Plan 2 |
|---|---|---|---|
| Coach me | 1 session a week | no limit | no limit |
| The 30-day program | first 7 days | all | all |
| Song splits | 1 a month (and the owner's daily number) | the owner's daily number | the owner's daily number |
| AI messages | 10 a day (or the owner's number if lower) | the owner's number | the owner's number |
| Voice care | free | free | free |
| Free sing | usable; takes can't be saved, loaded or sung over | full | full |
| Streak and singer level | remembered | remembered | remembered |
| Skill wall (only with LOCKS_ON) | yes | yes | no: everything open |

## Who has which plan

Only Stripe's signed webhook (`supabase/functions/stripe-webhook`) writes a plan. It checks the `Stripe-Signature`
(HMAC-SHA256 of `timestamp.body`, no more than 5 minutes old), refuses live-mode events, and handles each event once.
The phone only asks (`my_plan()`) and shows. Nothing is ever deleted: a lapsed plan changes the row's status.

- Subscribe: Stripe Checkout (Stripe's own page; the app never sees a card). No card at sign-up.
- Cancel: Stripe's customer portal, in one tap, at the period's end. No refunds on our own product.
- Failed card: the plan stays for 7 days from the first failure, then the free limits. Paying again brings it back.
- Renewal reminders: Stripe's own "Send emails about upcoming renewals" (a switch in Stripe's settings, live mode;
  Stripe does not send customer emails from a sandbox). We send none of our own.

## What each role can change (the billing tables)

No billing table has a grant to a signed-out or signed-in person; every door is a function.

| Role | Can read | Can change |
|---|---|---|
| Signed out | nothing | nothing |
| Singer | their own plan (`my_plan`) | nothing |
| Content designer | their own plan | nothing |
| Admin (any powers) | their own plan | nothing (no billing power exists) |
| Owner | their own plan, counts by plan (`billing_overview`) | nothing by hand |
| Test account | their own plan; may open the billing screens | nothing by hand |
| The server's own key (webhook, billing function) | everything | the only writer |

## Where the code is

- `scripts/db/2026-12-09-billing.sql` (and `.dryrun.sql`): the tables and functions. **Not applied**: the database
  tool asked for Robert's yes and none came.
- `supabase/functions/stripe-webhook`, `supabase/functions/billing`: the two server functions (not deployed yet).
- `src/core/billing.ts`, `src/data/billing.ts`, `src/screens/Billing.tsx`: the app side.
- Secrets: `STRIPE_SECRET_KEY` (a Supabase secret). The webhook's signing secret is made by Stripe when the billing
  function's setup creates the endpoint, and goes straight into Supabase's Vault (`store_webhook_secret`).
  Neither is in the app, the repo, a report or a chat.
