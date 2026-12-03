/* Robert, 3 Dec (Part 6): when the headphones' name shows Bluetooth, a plain
   note that wireless headphones add delay. Only a note: how the mic is
   picked is not changed. Names as the phone lists them. */
const WIRELESS = /bluetooth|airpods|\bbuds\b|galaxy buds|beats|\bbt\b|wireless|hands-?free/i;

export function wirelessNamed(names: ReadonlyArray<string | null | undefined>): boolean {
  return names.some((n) => !!n && WIRELESS.test(n));
}
