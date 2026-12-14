/* Goal: pick how to sing today. */
import { recentSongs } from '../data/songused';
import { AudioLines, Disc3, Lock, Music, Repeat } from 'lucide-react';
import { useState } from 'react';
import { copy } from '../core/copy';
import { onList } from '../data/songs';
import { useSongs } from '../shell/hooks';
import { navigate } from '../shell/router';
import { useHear } from '../ui/hear';
import { LockedNote, useLocked } from '../ui/Locked';
import { SongRow } from './LibraryHome';

/* Sing (Robert, 13 Dec, Build 15, Part 7): four buttons, Free sing, Learn a song, Practice a part of a song,
   Library. Under them, "Recent": the songs last played or practiced (Build 16), each with play and "Learn" (opens it in Learn a song).
   Practice a line stays inside a song. */
export const RECENT = 3;

export function SingPage() {
  /* a plan feature above the singer's plan stays here; a tap says which plan has it (Build 13; only with the locks on) */
  const partLocked = useLocked('practicePart');
  const [tried, setTried] = useState(false);
  const songs = useSongs();
  const hear = useHear('sing:recent');
  /* the songs last played or practiced (Robert, 14 Dec, Build 16), not the last added */
  const recent = songs ? recentSongs(onList(songs), RECENT) : [];
  return (
    <>
      <h1>{copy.sing.title}</h1>
      <div className="doors" id="sing-doors">
        <button type="button" className="door" data-kind="pitch" id="door-free" onClick={() => navigate('/sing/free', 'screen')}>
          <AudioLines size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.sing.freeSing}</strong>
        </button>
        <button type="button" className="door" data-kind="songs" id="door-learn" onClick={() => navigate('/sing/learn', 'screen')}>
          <Music size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.sing.learnSong}</strong>
        </button>
        {/* Practice a part of a song (Robert, 3 Dec): its own door; Learn a song is unchanged */}
        <button type="button" className="door" data-kind="songs" id="door-part" data-locked={partLocked ? '1' : undefined} onClick={() => (partLocked ? setTried(true) : navigate('/sing/part', 'screen'))}>
          <Repeat size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.part.title}</strong>
          {/* above the singer's plan: a lock (Robert, 13 Dec); the tap says which plan has it */}
          {partLocked && <Lock size={18} className="door-lock" aria-hidden="true" />}
        </button>
        <button type="button" className="door" data-kind="songs" id="door-library" onClick={() => navigate('/library', 'screen')}>
          <Disc3 size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.pages.library}</strong>
        </button>
      </div>
      {tried && <LockedNote feature="practicePart" id="part-locked" />}
      {recent.length > 0 && (
        <section id="sing-recent" aria-label={copy.library.recent}>
          <h2 className="ex-label">{copy.library.recent}</h2>
          <ul className="lib-list">
            {recent.map((s) => (
              <SongRow key={s.id} song={s} playing={hear.playing === s.id} onPlay={(ev) => hear.toggle(ev, s.id, () => [{ id: s.id, url: hear.urlOf(s.id, s.file) }])} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
