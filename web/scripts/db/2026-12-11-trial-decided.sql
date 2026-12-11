-- APPLIED 11 Dec 2026 as migration trial_decided, after a dry run that rolled back and matched (one row; billing still off). Build 13, Part 3 (Robert's decisions, 10 Dec): the trial is 14 days, needs no card, starts at sign-up, allows 5 new songs.
-- The server's copy of the settings (billing_settings), to match core/billing.ts (a unit test holds the two together).
-- Still switched off: ensure_signup_trial gives nothing while billing_on is false, and only accounts made on or after
-- signup_trial_from get it. signup_trial_from is left empty here: it is set on the day billing is switched on, so the
-- testers' accounts made before then don't each start a trial that day (see REPORTS/latest.md, "My choices").
-- Nothing is removed; one settings row is changed.
alter table public.billing_settings alter column trial_at_signup set default true;
update public.billing_settings set trial_days = 14, trial_needs_card = false, trial_at_signup = true, trial_splits = 5 where id = 1;
