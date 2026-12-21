import { useEffect, useState, useSyncExternalStore } from 'react';
import { onUser, user, type User } from '../data/auth';
import { getSong, listSongs, onSongs, visibleTo, type Song } from '../data/songs';
import { onSplit, recheckCaps, splitPhase } from '../data/split';
import type { SplitPhase } from '../core/song';
import { onTheme, themeChoice, type ThemeChoice } from './theme';
import { onSingerLine, singerLine, type SingerLine } from './singer-line';
import { onTakes, takesFor, type StoredTake } from '../data/takes';
import { chosenBefore, onBefore } from '../data/before';

/* What screens watch: the signed-in person, the songs on the phone, and
   splits under way. */

export function useUser(): User | null {
  return useSyncExternalStore(onUser, user);
}

export function useTheme(): ThemeChoice {
  return useSyncExternalStore(onTheme, themeChoice);
}

/** null while loading; false if this phone will not keep songs */
export function useSongs(): Song[] | null | false {
  const [songs, setSongs] = useState<Song[] | null | false>(null);
  useEffect(() => {
    let live = true;
    const load = () => void listSongs().then((s) => live && setSongs(s), () => live && setSongs(false));
    load();
    const off = onSongs(load);
    const offUser = onUser(load);          // the library is the signed-in person's (3 Dec)
    return () => {
      live = false;
      off();
      offUser();
    };
  }, []);
  return songs;
}

/** undefined while loading; null if there is no such song */
export function useSong(id: string): Song | null | undefined {
  const [song, setSong] = useState<Song | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    /* someone else's song on this phone looks like no song (3 Dec) */
    const load = () => void getSong(id).then((s) => live && setSong(s && visibleTo([s], user()?.id).length ? s : null), () => live && setSong(null));
    load();
    /* Build 22: a song turned down under an older cap is weighed again whenever it is opened */
    void recheckCaps(id).catch(() => false);
    const off = onSongs(load);
    return () => {
      live = false;
      off();
    };
  }, [id]);
  return song;
}

export function useSplit(id: string): SplitPhase | null {
  return useSyncExternalStore(
    (fn) => onSplit((changed) => changed === id && fn()),
    () => splitPhase(id),
  );
}

/** The singer's line for a song, as far as it has been read. */
export function useSingerLine(id: string): SingerLine | null {
  return useSyncExternalStore(
    (fn) => onSingerLine((changed) => changed === id && fn()),
    () => singerLine(id),
  );
}

/** The takes kept for a song, newest first; null while loading. */
export function useTakes(songId: string | null, title?: string): StoredTake[] | null {
  const [takes, setTakes] = useState<StoredTake[] | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => void takesFor(songId, title).then((t) => live && setTakes(t), () => live && setTakes([]));
    load();
    const off = onTakes(load);
    return () => {
      live = false;
      off();
    };
  }, [songId, title]);
  return takes;
}

/** The take chosen as a song's Before (data/before); null if none was, so
    the first take saved is; undefined while loading. */
export function useChosenBefore(title: string | undefined): string | null | undefined {
  const [id, setId] = useState<string | null | undefined>(undefined);
  const who = useUser();
  useEffect(() => {
    if (!title) return;
    let live = true;
    let asked = 0; /* only the latest answer counts, as answers can come back out of order */
    const load = () => {
      const n = ++asked;
      void chosenBefore(title).then((v) => live && n === asked && setId(v), () => live && n === asked && setId(null));
    };
    load();
    const off = onBefore(load);
    return () => {
      live = false;
      off();
    };
  }, [title, who?.email]);
  return id;
}
