import { describe, expect, it } from 'vitest';
import { outputInUse, soundGoesWireless, wirelessNamed } from './bluetooth';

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

const out = (label: string, deviceId = 'default') => ({ kind: 'audiooutput', label, deviceId });
const inp = (label: string, deviceId = 'x') => ({ kind: 'audioinput', label, deviceId });
describe('the headphones note only when the sound really goes out through Bluetooth (Build 22, 21 Dec)', () => {
  it('the output in use is Bluetooth', () => {
    expect(soundGoesWireless([out('Default - AirPods Pro (Bluetooth)'), out('AirPods Pro (Bluetooth)', 'a1')])).toBe(true);
    expect(soundGoesWireless([out('Default - Galaxy Buds2')])).toBe(true);
  });
  it("Robert's phone: wired headphones in, the car joined by Bluetooth", () => {
    expect(soundGoesWireless([out('Default - Wired headset'), out('Car Bluetooth', 'c1'), inp('Car Bluetooth')])).toBe(false);
    expect(soundGoesWireless([out('Default - Car Bluetooth'), out('USB-C headphones', 'u1')])).toBe(false);
  });
  it('a Bluetooth device in the list is not enough', () => {
    expect(soundGoesWireless([out('Default - Speaker'), out('Bluetooth headset', 'bt')])).toBe(false);
    expect(soundGoesWireless([out('Bluetooth headset', 'bt')])).toBe(false);
  });
  it("the phone doesn't say which one is in use: never", () => {
    expect(soundGoesWireless([out('Default'), out('AirPods', 'a')])).toBe(false);
    expect(soundGoesWireless([out(''), inp('AirPods')])).toBe(false);
    expect(soundGoesWireless([])).toBe(false);
    expect(outputInUse([out('Default - ')])).toBe(null);
  });
});
