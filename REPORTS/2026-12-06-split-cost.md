# What one song split costs (Big build 6, Part 3), 6 Dec 2026

## Measured today: three songs of different lengths

Each run on the live separator, as the test singer, each from a cold start (2.5 minutes apart, so the GPU copy had shut down each time, as for a singer's first split of the day). Every job was cancelled through the separator's own delete afterwards, so nothing was left. Script: web/scripts/split-cost.mjs.

| Song (All of Me, cut) | Length | Upload accepted | First 30 s ready | All done |
|---|---|---|---|---|
| 1:00 | 60 s | 6.4 s | 30.8 s | 39.5 s |
| 2:15 | 135 s | 6.4 s | 26.7 s | 48.4 s |
| 4:30 | 270 s | 6.1 s | 26.2 s | 65.9 s |

## Cost

The GPU service's billing report can't be read from this machine (its tool needs a kind of connection the network here doesn't carry), so today's cost is worked out from its published prices, read from modal.com/pricing on 6 Dec: A10 GPU $0.000275 a second, CPU $0.0000131 per core a second, memory $0.00000222 per GiB a second. The separator uses an A10 with 4 cores and 8 GiB: $0.000345 a second while it runs.

| Length | GPU time (from accepted to done) | Cost of that time | With the 60 s the GPU copy waits before shutting down |
|---|---|---|---|
| 1:00 | 33 s | $0.011 | $0.032 |
| 2:15 | 42 s | $0.015 | $0.035 |
| 4:30 | 60 s | $0.021 | $0.041 |

Whether that 60-second wait is billed couldn't be confirmed from the pricing page's text (one line says idle isn't billed; a summary of a later part says the wait is). The real billing from 4 Oct (Modal's own usage report, services/separator/README.md) sits between the two: on the A10, $0.018 to $0.032 a split for three songs of 3:51 to 4:39.

**So: about 2 to 4 cents a split.** Length matters less than starting the GPU: a song four and a half times longer cost under twice as much.

## Proposed daily cap (not switched on)

5 splits per person per day. At the worst (4 cents each, every one from a cold start), that's 20 cents per person per day. A singer splits a song once and practises it for weeks, so 5 a day leaves room without being a way to run up the bill. The setting already exists on the separator (RP_DAILY_JOBS, 0 = no limit, as it ships); it stays off until Robert says yes.
