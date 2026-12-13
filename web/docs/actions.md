# What the app makes, and what you can do with each (Build 13, Part 5)

Robert, 11 Dec: "List every thing the app creates, stores or shows that a singer owns or acts on ... every action ...
marked there, built tonight, missing (with the reason), or not wanted (with whose decision)." Claude reads this to walk
the app. Made from a read of the code, the database rules and the docs on 11 Dec, and the fixes built that night.

Build 14 (11 Dec, Robert's yes to five of them): rows marked **built (Build 14)**, each with its check.

Marks: **there** (it works today) · **built tonight** (Build 13, with its check) · **built (Build 14)** · **missing** (not built; the reason,
and it is listed for Robert in REPORTS/latest.md) · **not wanted** (left out on purpose; whose decision).

Roles: singer, test account (a singer, plus clean-up and the plan previews), owner, admin (by power), content designer.
Unless a row says otherwise, only the singer reads or changes their own things; the owner, admins and content
designers have no access to a singer's things (database rules: `scripts/db`).

## Songs (Learn a song)

| Action | Mark | Note |
|---|---|---|
| Add | there | signed in; "I own this copy"; splitting starts at once |
| Name from the file | built tonight | "YTDown.com YouTube Media … 009 128k (1)" becomes the song's name (`songlist:add-clean-name`) |
| Find (search, sort, filter) | missing | newest first, or the singer's own order; no search. Lists are short (2 to 25 by plan); a search is a design call |
| Open | there | |
| Rename | built tonight | `songlist:list-rename` |
| Reorder | built tonight | Move up / Move down (`songlist:list-reorder`) |
| Delete, with Undo | built tonight | removed at once, Undo for 8 seconds, then gone from the phone (`songlist:list-remove-undo`, `list-remove-gone`) |
| Move off the list | there | where limits apply (Robert, 9 Dec); putting it back is free |
| Share, download | not wanted | Robert, 8–9 Dec: a song's split voice and music are never downloadable or shared |
| On another phone, after sign-out | not wanted | Robert, 10 Dec: songs stay on the phone that added them; said in Help, under Good to know (Build 14; Build 13 put it on the empty song list) |
| A split that stopped partway | built tonight | carries on by itself when the app opens; if the separator lost the job, starts again with no new song used; the song's screen always shows a way to finish (`songlist:resume-first30`, `resume-gone`, `finish-shown`) |
| Cancel a split under way | built (Build 14) | Stop on the song while it splits: the job is ended on the splitter (told later with no signal), the song is kept, and Split now starts it again with no new song (this month or last); never carried on by itself (`songlist:split-stop`; splitter: `test_a_stopped_split_splits_again_with_no_new_song`) |
| Who else | — | nobody: no song audio is kept online |

## Takes (Learn a song, Free sing, exercises)

| Action | Mark | Note |
|---|---|---|
| Make | there | kept on the phone at once, then sent to the account |
| Find | there | folder per kind in Library, newest first; no search (design call) |
| Open, hear | there | |
| Rename | built (Build 14) | from the take's menu, on its song and in Library; kept on the phone at once (`songlist:take-rename`). Build 15: the name holds on every phone: the account keeps it as the take's title, a second phone shows it, another account can't change it, and a rename with no signal goes up later (`songlist:take-rename-everywhere`; database rule in `scripts/db/2026-12-13-take-rename.sql`) |
| Delete, with Undo | there | 6 seconds of Undo |
| Deleted with no signal | built tonight | the account's copy goes once the phone is back, and the next sync never brings it back (`songlist:take-delete-later`) |
| Hide, archive | missing | design call |
| Download | there | one at a time in Library; all at once on the plan-ended card, now with progress and Stop (built tonight: `billing:plan-ended-stop`) |
| Send to a coach | there | song takes only; Free sing and exercise takes have none (design call) |
| Share in a duo or family | there | each time, as a link that lasts a week |
| Another account on the same phone | built tonight | a take belongs to whoever sang it: another account's take is neither listed nor sent up to this account (`songlist:takes-own`); takes sent before 11 Dec belong to the account their recording went up to. Build 14 (Robert, 11 Dec): a take with no owner (made signed out, or before 11 Dec and never sent) is hidden while anyone is signed in, shows again signed out, and is never sent to an account (`songlist:ownerless-hidden`) |
| On another phone | there | the account's takes come back down |
| Who else | — | a coach, only for takes sent to them; a group member, only for a take shared with them |

## Befores

| Action | Mark | Note |
|---|---|---|
| Make, choose another, compare | there | the first take is the Before until another is chosen |
| Clear the choice | missing | deleting the chosen take falls back to the first; a "clear" is a design call |
| On another phone | there | on the account |

## Scores and results

| Action | Mark | Note |
|---|---|---|
| Make | there | phone first, then the account; free plan: phone only, never sent (Robert, 9 and 11 Dec) |
| Find | there | Month by month, the week, each exercise's "last time"; no full list or search (design call) |
| Edit | not wanted | a score is what was measured |
| Delete | not wanted | Robert, 2 Dec: no one can delete a result; test accounts clear their own last six hours only |
| Hidden when a plan stops | there | Build 13 Part 1 |
| Download | there | on the plan-ended card ("Download my records") |
| On another phone | there | on the account |
| Who else | — | a linked coach reads them |

## Singer levels and level checks

| Action | Mark | Note |
|---|---|---|
| Take a check, see levels | there | |
| Placement checks | there | Build 13 Part 2 |
| Delete | not wanted | made from results, which are never deleted |
| On another phone | there | worked out again from the account's results |
| A check under way, app closed | built (Build 14) | kept on the phone for each account until it is finished or tried again; Home offers to carry on, and it opens at the same step with the takes already sung (`wayout:check-resume`) |

## Programs and AI plans

| Action | Mark | Note |
|---|---|---|
| Start a preset or an AI plan | there | |
| Started with no signal | built tonight | reaches the account once the phone is back (`tracking:run-later`); it used to stay on the phone for good |
| Change the plan (AI, 1 to 5 a day by plan) | there | |
| Change "by itself / asks first" after starting | missing | design call |
| End | there | asks first; no Undo |
| Past programs | missing | not listed anywhere (design call) |
| Delete an AI plan | missing | none; only the newest is shown |
| Download | there | the run, on the plan-ended card; AI plans are not in it (missing) |
| Who else | — | nobody, a coach included |

## Daily check-ins

| Action | Mark | Note |
|---|---|---|
| Make | there | optional, with Skip |
| Saved with no signal | built tonight | sent once the phone is back, never twice for a day (`tracking:checkin-later`) |
| Edit, delete | not wanted | Robert, Big build 3: a check-in can't be changed |
| See past ones | missing | design call |
| Who else | — | nobody |

## Weekly wrap-ups

| Action | Mark | Note |
|---|---|---|
| Rate a week, rate again | there | |
| Re-rated with no signal, a week already on the account | missing | the newer rating stays on the phone; rare; listed |
| Past weeks | missing | only the latest; Month by month covers trends |
| Who else | — | nobody |

## Reminders

| Action | Mark | Note |
|---|---|---|
| Turn on, change times, turn off | there | |
| Delete | not wanted | turning off is the off switch (Big build 6) |
| Signing out | built tonight | this phone stops getting the account's reminders (`songlist:signout-reminders`) |

## Set-up answers

| Action | Mark | Note |
|---|---|---|
| Answer, change, skip | there | saved at once |
| Another account on the same phone | built tonight | each account's answers are its own; a new account is never shown, or saves, the last person's (`songlist:setup-own`) |
| On another phone | there | on the account |
| The range, on another phone | built (Build 14) | the account's range comes down whenever the app opens signed in, not only at sign-in, and Home moves past "Finish setting up" when it arrives (found walking the live app; `tracking:home-range-later`) |

## The account

| Action | Mark | Note |
|---|---|---|
| Make | there | no phone number (Robert, 10 Dec) |
| Change password | built tonight | signed in (`songlist:change-password`); with "Email me a link" it is also the way back in after a forgotten password |
| Change name, username | built (Build 14) | in Profile, checked as at sign-up; on the account and the profile coaches see; two quick taps save once; no signal says so and keeps what was typed (`songlist:change-names`) |
| Change email | missing | needs the email sender (Resend), not set up yet |
| Sign out | there | |
| Delete | there | asks first; can't be undone (said) |
| Who else | — | the owner can stop or close an account; the Team screen can't let a stopped account back in (missing, listed) |

## The plan and the trial (billing off)

| Action | Mark | Note |
|---|---|---|
| Subscribe, trial, pause, discount, cancel | there | test accounts only while billing is off |
| Cancel | there | one screen, cancel button always in view (Robert, 9 Dec) |
| Who else | — | only Stripe's signed webhook writes a plan |

## Duo and family (billing off)

| Action | Mark | Note |
|---|---|---|
| Make, join, code | there | test accounts only while billing is off |
| Leave, end, remove someone | built tonight | asks first (`billing:group-asks`) |
| Share an exercise or a take; take it back | there | |

## AI chats (the assistant, Help)

| Action | Mark | Note |
|---|---|---|
| Ask | there | |
| An answer that never comes | built tonight | after 45 seconds (a plan: 150) the singer is told and can ask again (`ai:assistant-no-answer`) |
| It only offered to open something | built tonight | asks first, "Open it" (`ai:assistant-offers`) |
| Keep, find, delete | not wanted | Big build 5: chats are kept nowhere |

## Coach me

| Action | Mark | Note |
|---|---|---|
| Start, stop | there | |
| Skip any step | built tonight | an exercise step too (`wayout:coach-skip`) |
| A session after the app is closed | built (Build 14) | kept on the phone for each account, for the day it began; reopening Coach me opens the same step with the takes already sung; another day's session is not carried on (`wayout:coach-resume`) |

## Daily warm-up and sessions

| Action | Mark | Note |
|---|---|---|
| Skip a step, before it starts or while it runs | built tonight | `wayout:skip-before`, `skip-running`, `skip-last` |
| End the session | there | |

## Exercises

| Action | Mark | Note |
|---|---|---|
| Stop at any moment | there | Close, Pause, Restart, always shown |
| The app hidden part way | built tonight | the rounds already sung give their result, as Close does (`wayout:hidden-keeps`) |
| The breath hiss in a noisy room | built tonight | never counts the room (`unit:core/exercises.test.ts`) |

## Speak it, then sing it

| Action | Mark | Note |
|---|---|---|
| Make, hear, delete | there | asks first |
| Download, on another phone | not wanted | Robert, 16 Nov: kept on the phone, not online |
| Another account on the same phone | built (Build 14) | each pair is kept for the account that made it, so a new one never replaces someone else's; pairs from before 11 Dec or made signed out show only while no one is signed in (`songlist:ownerless-hidden`) |

## Help requests to a person

| Action | Mark | Note |
|---|---|---|
| Ask, see the answer | there | |
| Withdraw | missing | listed |
| Close (staff) | missing | the status exists, nothing sets it; listed |
