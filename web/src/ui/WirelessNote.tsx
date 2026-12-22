import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { copy } from '../core/copy';
import { soundGoesWireless, WIRELESS_KEY } from '../core/bluetooth';
import { listedDevices } from '../shell/devices';

/* A quiet line when the sound really goes out through Bluetooth (Robert, 3 Dec; Build 22, 21 Dec): they add delay.
   Read from the phone's own list; nothing is changed. Never drawn on the note map: it sits above it, at most once a
   day, and closes with a tap. When the phone doesn't say which output is in use, it never shows. */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function WirelessNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let live = true;
    if (localStorage.getItem(WIRELESS_KEY) === today()) return;
    void listedDevices().then((list) => {
      if (!live) return;
      if (!soundGoesWireless(list)) return;
      localStorage.setItem(WIRELESS_KEY, today());
      setShow(true);
    }, () => undefined);
    return () => { live = false; };
  }, []);
  if (!show) return null;
  return (
    <p className="hint wireless-note" id="wireless-note">
      <span>{copy.sound.wireless}</span>
      <button type="button" className="wireless-close" id="wireless-close" aria-label={copy.sound.wirelessClose} onClick={() => setShow(false)}>
        <X size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </p>
  );
}
