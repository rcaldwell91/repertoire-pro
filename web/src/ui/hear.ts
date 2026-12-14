import { useEffect, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useConductor, useSnapshot } from '../shell/conductor-context';

/* Hearing a song or a take from a list (Library, Sing's Recent, a playlist): one at a time, tap again to stop.
   Several in a row play back to back (a playlist). Leaving the screen stops it, as everywhere. */
export function useHear(owner: string) {
  const c = useConductor();
  const snap = useSnapshot();
  const [heard, setHeard] = useState<readonly string[]>([]);
  const made = useRef<string[]>([]);
  const byKey = useRef(new Map<string, string>());
  useEffect(() => () => {
    c.forget(made.current);
    made.current.forEach((u) => URL.revokeObjectURL(u));
  }, [c]);
  /* the one sounding now: the mark moves down the list as each ends */
  const playing = c.active() && snap.owner === owner ? heard[Math.min(snap.step, heard.length - 1)] ?? null : null;
  /** an address for a recording kept on the phone, made once */
  const urlOf = (key: string, b: Blob): string => {
    let u = byKey.current.get(key);
    if (!u) {
      u = URL.createObjectURL(b);
      made.current.push(u);
      byKey.current.set(key, u);
    }
    return u;
  };
  function toggle(ev: SyntheticEvent, id: string, from: () => { id: string; url: string }[]) {
    if (playing) {
      c.stop();
      if (playing === id) {
        setHeard([]);
        return;
      }
    }
    const list = from();
    if (!list.length) return;
    setHeard(list.map((x) => x.id));
    c.start(c.tap(ev.nativeEvent), { owner, steps: list.map((x) => ({ kind: 'note' as const, url: x.url, gain: 1 })) });
  }
  const stop = (id?: string) => {
    if (playing && (!id || playing === id)) {
      c.stop();
      setHeard([]);
    }
  };
  return { playing, toggle, urlOf, stop };
}
