# Report, 6 Dec 2026, commit d4f30cd

Big build 6, Part 1 only (the security hole, and Build 5 live). The full Build 6 report follows at the end of the build.

## Short version

- **The hole is closed.** The fix (the same seven functions, nothing else) was dry-run in a transaction that was undone, then applied with your yes, then read back.
- **Proved closed.** A plain test account is refused by all seven, both in an undone test run and through the app's real connection. You (the owner) still get the look-up and the help requests.
- **No misuse.** Since 3 Dec: no account stopped, closed or given a role by anyone but you. You hold the only role. There are no helper powers. The only actions in the log are four look-ups, all from my own checks.
- **The 4 Dec 00:13 UTC look-up: proven mine.** It was the test outsider, acting as a test helper with "help users" switched on, during the 3 Dec roles check. My own record shows I counted that one logged look-up at 00:13:28. That test account was then removed and made again at 00:14:54, which is why its old id no longer exists.
- **No other function has the flaw.** All 37 were read. Only the seven were open (list below).
- **Build 5 is live.** Merged to main; the live site's 29 files match the build, 0 differ.
- New standing rule added to the rulebook: no raw database deletes in any work.

## What works

- The seven Team functions refuse anyone without the right role, and still work for you.
- Build 5 on the live site: Help, the assistant button, Make me a plan, the weekly AI change, the Team screen's AI use and help requests.
- The AI itself still says "isn't set up yet" until the key is in.

## What was measured

- **Dry run** (undone): for a test singer, the old check came out "unknown" (empty) instead of refusing. That's the cause, proven. The new check refuses the test singer and lets you through. All seven functions built. Afterwards, 0 of 7 had changed.
- **Applied and read back:** all seven use the strict check. Signed-out visitors can't call any of them.
- **The plain test account, through the real API:**
  - look-up, help requests, stop, close, give role and answer help: "You cannot do that." / "You cannot give that role."
  - take role: "They have no role." This comes before the role check, because the other test account has no role to take. Its role check is proven in the undone run, where the other test account was given a helper role first.
  - The other test account afterwards: signs in, no role, not stopped.
- **You, in the undone run:** the look-up worked and help requests opened (0 open).
- **Every other database function**, and why it is safe:
  - Owner-only ones (team, the admin log, set power, AI use, AI limits, set AI limits) use "is distinct from", which never gives "unknown".
  - Coach ones (invite, join with a code, request a coach, answer an invite or request) check "not signed in" first, or use "exists", which can't be unknown. "Request a coach by id" uses two values that are required columns and can never be empty.
  - The three test clean-ups check "not signed in" and "no email" explicitly.
  - Delete my account checks "not signed in".
- **The owner-only check** now also tries stop, close and give role, on an email no account has, so nothing could change even if a check were open. It failed before the fix and passes now.

## Not tried on a real phone

- Nothing in this part (it's all on the server). Team as you wasn't tried: I can't sign in as you.

## Your taps

1. Profile > Team: you should still see everything, now with **AI use** and **Help requests** at the bottom.
2. The AI key, when you're ready (steps in the last report), then reply "key is in".
