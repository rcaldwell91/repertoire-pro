# Report, 8 Dec 2026, commit 559ba80

Big build 8, Part 1 only: deploying the song splitter from GitHub. The full report comes at the end of the build.

## Your taps

1. **Make a Modal key.** In your phone's browser:
   - open modal.com/settings/tokens and sign in;
   - tap **New Token**.
   It shows a **Token ID** and a **Token Secret**. Keep that page open: the secret is shown only once.
2. **Put both into GitHub.** In the browser, not the GitHub app (the app can't do this):
   - open github.com/rcaldwell91/repertoire-pro/settings/secrets/actions;
   - tap **New repository secret**. Name: `MODAL_TOKEN_ID`. Secret: paste the Token ID. Tap **Add secret**;
   - tap **New repository secret** again. Name: `MODAL_TOKEN_SECRET`. Secret: paste the Token Secret. Tap **Add secret**.
3. Reply **Modal key is in**.

## What works

- A GitHub workflow, "Deploy separator", deploys the song splitter whenever its code reaches main. It also has a **Run workflow** button on GitHub's Actions page.
- It reads the Modal key only from the two GitHub secrets above. The key is never in the code, a log or a report.
- Until the key is in, the workflow stops at once and says which secrets are missing.
- When you reply, I'll:
  1. run it;
  2. check the splitter is live with the daily limit;
  3. prove the 6th split of a day is refused, using a test account and a 1.5-second clip.
  Each split it starts is cancelled at once. It's a few seconds of GPU time each, a few cents in all.

## What was measured

- Nothing yet. The deploy and the live proof wait for the key.

## Not tried on a real phone

- Nothing in this part runs on the phone.
