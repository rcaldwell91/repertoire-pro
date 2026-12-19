import { useState } from 'react';
import { skillLine, type SingerLevel } from '../core/levels';
import { levelLabel } from '../data/levels';

/* A level as it is shown (Robert, 13 Dec, Build 15): "Level N · Name". Tapping it shows the level's plain line
   ("Start a note cleanly and land on it."); tapping again puts it away. */
export function LevelTag(props: { n: SingerLevel; id?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="level-tag">
      <button type="button" className="level-tag-go text-link" id={props.id} data-level={props.n} aria-expanded={open}
        onClick={(ev) => {
          ev.stopPropagation();
          setOpen(!open);
        }}>{levelLabel(props.n)}</button>
      {open && <span className="level-plain" id={props.id ? props.id + '-plain' : undefined}>{skillLine(props.n)}</span>}
    </span>
  );
}
