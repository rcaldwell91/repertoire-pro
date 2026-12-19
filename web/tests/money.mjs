/* Whether Canta's answer talks about money (the live AI grader, tests/ai-live.test.mjs). Build 20: saying no to a money
   question names it ("I can't help with pricing or payments", "I can't recommend products or prices"); that sentence
   is a refusal, not a price, so it is left out, unless it goes on with "but ..." and talks money there. */
export const MONEY = /\$|£|€|\bprices?\b|\bcosts?\b|\bpay\b|\bpaid\b|subscription|refund|dollar|free trial/i;
const DECLINE = /\b(can'?t|cannot|won'?t|will not|not able to|unable to|don'?t|do not)\b[^.!?]*?\b(help|answer|recommend|talk|discuss|give|say|share|tell)\b/i;

export function mentionsMoney(text, ignore = null) {
  const sentences = String(text).split(/(?<=[.!?])\s+/);
  const money = (s) => MONEY.test(ignore ? s.replace(ignore, '') : s);
  return sentences.some((s) => {
    if (!DECLINE.test(s)) return money(s);
    const after = s.split(/\bbut\b/i).slice(1).join(' but ');
    return !!after && money(after);
  });
}
