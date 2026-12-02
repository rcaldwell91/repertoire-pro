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
