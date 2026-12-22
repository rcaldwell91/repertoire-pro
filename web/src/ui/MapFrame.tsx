import type { ReactNode } from 'react';

/* One note map, the same everywhere (Robert, 16 Dec, Build 19 Part 2, a standing rule): every map has the same size,
   zoom and position on screen, so a singer only ever judges where they are on it, never a change of look. The
   singing screen (SingLayout, .sing) puts its map at --map-top, --map-h tall, with its controls in the bottom row
   (--bar-h) right above the tab bar. A page with a map (Free sing, Learn a song, a part, a line) is drawn the same way
   with these three pieces: a head of fixed height (the back link and the title), the map in its slot, and the bottom
   row with the page's main button where Pause sits on an exercise. Everything else on the page comes after, below.
   tests/mapsame.test.mjs measures every map against the exercise's. Never shrink a map to fit a button. */

/** what sits above the map: always the same height, so the map always starts at --map-top */
export function MapHead(props: { children?: ReactNode }) {
  return <div className="map-head" id="map-head">{props.children}</div>;
}

/** the map, at the one size; `over` sits in the strip under it (a reading, a problem, a pass, the time bar: Build 22,
    nothing on the map itself), `top` on its upper edge only while the map has nothing to show (a song not split yet) */
export function MapSlot(props: { children: ReactNode; over?: ReactNode; top?: ReactNode }) {
  return (
    <>
      <div className="map-slot" id="map-slot">
        {props.children}
        {props.top && <div className="map-over-top">{props.top}</div>}
      </div>
      <div className="map-under" id="map-under">{props.over}</div>
    </>
  );
}

/** the bottom row, right above the tab bar, where an exercise's Pause sits: the page's main button */
export function MapBar(props: { children: ReactNode }) {
  return <div className="map-bar" id="pin-main" role="toolbar">{props.children}</div>;
}
