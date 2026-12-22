/* Robert, 3 Dec (Part 6): when the headphones' name shows Bluetooth, a plain
   note that wireless headphones add delay. Only a note: how the mic is
   picked is not changed. Names as the phone lists them.

   Build 22 (Robert, 21 Dec): he had wired headphones in, and his phone was
   also joined to his car by Bluetooth, and the note showed. Now it shows only
   when the sound is really going out through Bluetooth: the output the phone
   names as the one in use ("Default - AirPods Pro") is a Bluetooth one. Never
   when a wired one is plugged in, never just because a Bluetooth device is in
   the phone's list, and never when the phone doesn't say which one is in use. */
const WIRELESS = /bluetooth|airpods|\bbuds\b|galaxy buds|beats|\bbt\b|\(bt\)|wireless|hands-?free/i;
const WIRED = /wired|usb|3\.5|jack|line out|analog|headphones?(?!.*(bluetooth|airpods|buds|beats|wireless|\bbt\b))/i;

export function wirelessNamed(names: ReadonlyArray<string | null | undefined>): boolean {
  return names.some((n) => !!n && WIRELESS.test(n));
}

/** a device as the phone lists it (enumerateDevices) */
export interface Listed { readonly kind: string; readonly label: string; readonly deviceId: string }

/** the output the phone says is in use, by name; null when it doesn't say ("Default" alone, no label, nothing listed) */
export function outputInUse(devices: readonly Listed[]): string | null {
  const d = devices.find((x) => x.kind === 'audiooutput' && x.deviceId === 'default');
  if (!d || !d.label) return null;
  const name = d.label.replace(/^default\s*[-–:]\s*/i, '').trim();
  if (!name || /^default$/i.test(name)) return null;
  return name;
}

/** true only when the sound is going out through Bluetooth, as the phone itself says */
export function soundGoesWireless(devices: readonly Listed[]): boolean {
  const used = outputInUse(devices);
  if (!used) return false;
  if (devices.some((x) => x.label && !WIRELESS.test(x.label) && WIRED.test(x.label))) return false;
  return WIRELESS.test(used);
}

/** at most once a day (Build 22): the day it was shown or closed */
export const WIRELESS_KEY = 'rp.wireless.day';
