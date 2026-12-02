import { describe, expect, it } from 'vitest';
import { shownPercent } from './Slider';

/* Robert, 2 Dec: every volume shows 100% at its top; only the number changes */
describe('the number beside a volume slider', () => {
  it('is its place along the slider, 100% at the top, whatever the top is', () => {
    expect(shownPercent(200, 200)).toBe(100);
    expect(shownPercent(100, 200)).toBe(50);
    expect(shownPercent(150, 200)).toBe(75);
    expect(shownPercent(1, 200)).toBe(1);
    expect(shownPercent(0, 200)).toBe(0);
    expect(shownPercent(100)).toBe(100);
    expect(shownPercent(70)).toBe(70);
  });
});
