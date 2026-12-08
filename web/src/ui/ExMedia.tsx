import { useEffect, useRef, useState } from 'react';
import { copy } from '../core/copy';
import { mediaFor, type Media } from '../data/exmedia';

/* An exercise's demo video and sung guide note, when a teacher has added
   them (Big build 8, Part 6). Nothing at all when it has neither; the piano
   note plays as always. Nothing plays until tapped, and it stops when the
   screen is left (standard 7). */
export function ExMedia(props: { id: string }) {
  const [m, setM] = useState<Media | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    let live = true;
    void mediaFor(props.id).then((v) => live && setM(v));
    return () => {
      live = false;
      audio.current?.pause();
    };
  }, [props.id]);
  if (!m) return null;
  return (
    <div className="card ex-media" id="ex-media">
      {m.demo_url && (
        <>
          <p className="ex-label">{copy.media.watch}</p>
          <video id="ex-demo" src={m.demo_url} controls preload="none" playsInline style={{ width: '100%' }} />
        </>
      )}
      {m.guide_url && (
        <button type="button" className="btn btn-quiet" id="ex-guide" onClick={() => {
          audio.current?.pause();
          audio.current = new Audio(m.guide_url as string);
          void audio.current.play().catch(() => undefined);
        }}>{copy.media.hear}</button>
      )}
    </div>
  );
}
