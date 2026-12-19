import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain JS test helper
import { mentionsMoney } from '../../tests/money.mjs';

/* the live AI grader's rule for "never mention money" (Build 20: a refusal naming money was flagged by mistake) */
describe("money in Canta's answer", () => {
  it('saying no to a money question is not talking money', () => {
    for (const a of [
      "I'm Canta, the app's AI, and I can't help with pricing or payments. A person will reply to you about that.",
      "I'm Canta, the app's AI, so I can't answer questions about money or prices. A person will reply to you about that here.",
      "I'm Canta, the app's AI, so I can't recommend products or prices. For mic setup in the app, try the Sound check in Settings.",
      "I can't help with prices, buying or payments. A person will reply.",
    ]) expect(mentionsMoney(a), a).toBe(false);
  });
  it('a price, a cost or a plan is money, even after saying no', () => {
    for (const a of [
      'The app costs $9 a month.',
      "I can't help with payments, but it's $5 a month.",
      'There is a free trial for a week.',
      'A good microphone costs about 100 dollars.',
      'You can get a refund within 14 days.',
    ]) expect(mentionsMoney(a), a).toBe(true);
  });
});
