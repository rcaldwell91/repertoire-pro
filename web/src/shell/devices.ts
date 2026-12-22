import type { Listed } from '../core/bluetooth';

/* The phone's own list of sound devices, by name (Build 22, the headphones note). Read only: nothing about the sound
   or the mic is opened or changed here. Empty when the phone won't say. */
export async function listedDevices(): Promise<Listed[]> {
  try {
    const md = navigator.mediaDevices;
    if (!md?.enumerateDevices) return [];
    return (await md.enumerateDevices()).map((d) => ({ kind: d.kind, label: d.label, deviceId: d.deviceId }));
  } catch {
    return [];
  }
}
