import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { wirelessNamed } from '../core/bluetooth';
import { useConductor } from '../shell/conductor-context';

/* A plain note when the phone names wireless headphones (Robert, 3 Dec):
   they add delay. Read from the phone's own list; nothing is changed. */
export function WirelessNote() {
  const c = useConductor();
  const [wireless, setWireless] = useState(false);
  useEffect(() => {
    let live = true;
    void c.report().then((r) => live && setWireless(wirelessNamed([...r.headphones, r.output, r.mic?.label])), () => undefined);
    return () => {
      live = false;
    };
  }, [c]);
  return wireless ? <p className="hint" id="wireless-note">{copy.sound.wireless}</p> : null;
}
