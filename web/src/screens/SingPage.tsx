/* Goal: pick how to sing today. */
import { AudioLines, Disc3, ListMusic, Music, Repeat } from 'lucide-react';
import { copy } from '../core/copy';
import { navigate } from '../shell/router';
import { useState } from 'react';
import { LockedNote, useLocked } from '../ui/Locked';

/* Sing: three doors. Learn a song, and Free sing (Robert, 1 Dec: the old
   app's Pitch Tracker, sing anything and see if you're on the note; until
   then two "Coming soon" doors, Pitch Tracker and Free Sing). Karaoke is
   still to come. */
const SOON = [
  { name: copy.sing.karaoke, Icon: ListMusic, kind: 'plain' },
];

export function SingPage() {
  /* a plan feature above the singer's plan stays here; a tap says which plan has it (Build 13; only with the locks on) */
  const partLocked = useLocked('practicePart');
  const [tried, setTried] = useState(false);
  return (
    <>
      <h1>{copy.sing.title}</h1>
      <div className="doors">
        <button type="button" className="door" data-kind="songs" id="door-learn" onClick={() => navigate('/sing/learn', 'screen')}>
          <Music size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.sing.learnSong}</strong>
          <span className="chip">{copy.sing.learnSongLine}</span>
        </button>
        <button type="button" className="door" data-kind="pitch" id="door-free" onClick={() => navigate('/sing/free', 'screen')}>
          <AudioLines size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.sing.freeSing}</strong>
          <span className="chip">{copy.sing.freeSingLine}</span>
        </button>
        {/* Practise a part of a song (Robert, 3 Dec): its own door; Learn a song is unchanged */}
        <button type="button" className="door" data-kind="songs" id="door-part" data-locked={partLocked ? '1' : undefined} onClick={() => (partLocked ? setTried(true) : navigate('/sing/part', 'screen'))}>
          <Repeat size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.part.title}</strong>
          <span className="chip">{copy.part.door}</span>
        </button>
        {tried && <LockedNote feature="practicePart" id="part-locked" />}
        {/* Library, now that it has left the bottom bar (Robert, 13 Dec) */}
        <button type="button" className="door" data-kind="songs" id="door-library" onClick={() => navigate('/library', 'screen')}>
          <Disc3 size={30} strokeWidth={2} aria-hidden="true" />
          <strong>{copy.pages.library}</strong>
        </button>
        {SOON.map(({ name, Icon, kind }) => (
          <div key={name} className="door" data-kind={kind} aria-disabled="true">
            <Icon size={30} strokeWidth={2} aria-hidden="true" />
            <strong>{name}</strong>
            <span className="chip">{copy.sing.soon}</span>
          </div>
        ))}
      </div>
    </>
  );
}
