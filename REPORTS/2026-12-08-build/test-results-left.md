# Made-up results left on the test account (8 Dec 2026)

**What happened:**
- Part 2 made the app send results the phone hadn't sent yet, with the time they were sung.
- Four older checks (programs, weeks, months, streak) put made-up results on the phone for the signed-in test singer. Their runs this morning sent them to rp-test@example.com.
- They're dated 5 Oct to 7 Dec. The clean-up function removes only the last six hours, so it can't reach them.
- Nothing reached any other account.
- The checks now keep made-up results on the phone, and count only what each run saves (`resultsKeptOnPhone` in `web/tests/harness.mjs`).

**Counted 8 Dec, read only: 37 results on rp-test, older than six hours.**

| Exercise | Difficulty | Score | Day | Count |
|---|---|---|---|---|
| rangecheck | - | - | 5 Oct | 1 |
| hiss | - | - | 6 Oct | 1 |
| match | 1 | 60% | 10, 11, 12 Oct | 3 |
| threestep | 1 | 99% | 1, 2 Nov | 2 |
| rangecheck | - | - | 5 Nov | 1 |
| hiss | - | - | 6, 7 Nov | 2 |
| lesson-notenames | - | 100% | 8 Nov | 1 |
| lesson-steps | - | 50% | 9 Nov | 1 |
| match | 1 | 70%, 75%, 80% | 10, 11, 12 Nov | 3 |
| match | 2 | 90% | 14, 15, 16 Nov | 3 |
| rangecheck | - | - | 20 Nov | 1 |
| lesson-major | - | 75% | 21 Nov | 1 |
| lesson-howsound | - | 0% | 22 Nov | 1 |
| practise-line | - | 50%, 60%, 70% | 23, 24, 25 Nov | 3 |
| match | 1 | 60% | 26 Nov | 2 |
| match | 2 | 95% | 27 Nov | 1 |
| lesson-notenames | - | 100% | 1 Dec | 1 |
| match | 1 | 40%, 85% | 1 Dec | 2 |
| program-day | - | - | 1 Dec | 1 |
| match | 1, 2 | 50%, 70% | 2 Dec | 2 |
| mum | 1 | 80%, 45% | 2, 3 Dec | 2 |
| hiss | - | - | 4 Dec | 1 |
| sustain | 1 | 95% | 7 Dec | 1 |

**Not removed.** Removing old test results needs Robert's yes, as on 3 Dec. If he says yes: a dry run in a rolled-back transaction first, the count compared with 37, then removal, then a read-back.
