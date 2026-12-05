/* Library's "Your takes" (Robert, 2 Dec) offers a take's own choices where
   they live: "Sing over" opens Free sing ready to sing over that take, and
   "Next to your Before" opens the song with the two side by side. The
   choice is handed to the page it opens, once, and nothing else changes on
   that page. */
export type Handoff = { readonly kind: 'over' | 'compare'; readonly takeId: string };

let next: Handoff | null = null;

export function handOff(h: Handoff): void {
  next = h;
}

/** the choice handed to this page, if it is one of this kind; taken, so it happens once */
export function takeHandoff(kind: Handoff['kind']): Handoff | null {
  if (!next || next.kind !== kind) return null;
  const h = next;
  next = null;
  return h;
}

/* The assistant (Big build 5, Part D): Practice a part opened with a speed,
   key or loop the singer said yes to, once, for that song only. */
export interface PartHandoff {
  readonly song: string;
  readonly speed: number | null;
  readonly key: number | null;
  readonly from: number | null;
  readonly to: number | null;
}
let part: PartHandoff | null = null;
export function handPart(p: PartHandoff): void {
  part = p;
}
export function takePart(song: string): PartHandoff | null {
  if (!part || part.song !== song) return null;
  const p = part;
  part = null;
  return p;
}
