/* Goal: pick a song to practice one part of it. */
/* A song's parts, and practicing one, are in SongParts (Build 16: by sections). */
import { copy } from '../core/copy';
import { useSongs } from '../shell/hooks';
import { back, navigate, partRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';

/** the songs that can be practised: Sing > Practise a part */
export function PartSongs() {
  const songs = useSongs();
  const ready = songs ? songs.filter((s) => (s.voice && s.music) || (s.voice30 && s.music30)) : [];
  return (
    <>
      <BackButton label={copy.part.backSing} onBack={() => back('/sing')} />
      <h1>{copy.part.title}</h1>
      {songs && !ready.length && <>
        <p className="line" id="part-none">{copy.part.none}</p>
        {/* the way there, on the screen that needs it (Build 16, Part 9: screen tests 3 and 9) */}
        <button type="button" className="btn" id="part-to-learn" onClick={() => navigate('/sing/learn', 'screen')}>{copy.sing.learnSong}</button>
      </>}
      {ready.map((s) => (
        <button key={s.id} type="button" className="btn btn-quiet btn-row part-song" onClick={() => navigate(partRoute(s.id), 'screen')}>
          <span data-user="title">{s.title}</span>
        </button>
      ))}
    </>
  );
}
