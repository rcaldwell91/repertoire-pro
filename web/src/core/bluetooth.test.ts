import { describe, expect, it } from 'vitest';
import { wirelessNamed } from './bluetooth';

describe('wireless headphones are noticed by name (3 Dec)', () => {
  it('Bluetooth names', () => {
    expect(wirelessNamed(['Bluetooth headset'])).toBe(true);
    expect(wirelessNamed(['AirPods Pro'])).toBe(true);
    expect(wirelessNamed(['Galaxy Buds2'])).toBe(true);
    expect(wirelessNamed([null, 'Headset (BT)'])).toBe(true);
    expect(wirelessNamed(['Hands-Free AG Audio'])).toBe(true);
  });
  it('wired and the phone itself are not', () => {
    expect(wirelessNamed(['Wired headset', 'USB-C headphones', 'Speakerphone', 'Built-in microphone', null])).toBe(false);
    expect(wirelessNamed([])).toBe(false);
  });
});
