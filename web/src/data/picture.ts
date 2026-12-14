import { onUser, supabase, user } from './auth';

/* Your picture (Build 16, Part 6): taken or chosen on the profile, kept on the account (profiles.picture, a small
   picture of at most 200 kB that only its owner can change), so it shows on every phone. This phone keeps a copy
   so the corner shows it at once, before the account answers. Remove picture sets it back to none: the initials. */
const key = (id: string) => 'rp.picture.' + id;
const EVENT = 'rp-picture';
export const PICTURE_PX = 160;

export function keptPicture(): string | null {
  const me = user();
  if (!me) return null;
  try {
    return localStorage.getItem(key(me.id));
  } catch {
    return null;
  }
}
function keep(id: string, v: string | null): void {
  try {
    if (v) localStorage.setItem(key(id), v);
    else localStorage.removeItem(key(id));
  } catch {
    /* not kept on this phone: the account still has it */
  }
  window.dispatchEvent(new Event(EVENT));
}
export function onPicture(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  const off = onUser(() => fn());
  return () => {
    window.removeEventListener(EVENT, fn);
    off();
  };
}

/** the account's picture, brought to this phone (on start, and on signing in) */
export async function pullPicture(): Promise<void> {
  const me = user();
  if (!me) return;
  const r = await supabase.from('profiles').select('picture').eq('id', me.id).maybeSingle();
  if (r.error || !r.data) return;
  if (user()?.id !== me.id) return;
  const v = (r.data.picture as string | null) || null;
  if (v !== keptPicture()) keep(me.id, v);
}

/** set (a data address) or remove (null) the picture: true once the account has it, false if it couldn't be sent */
export async function setPicture(v: string | null): Promise<boolean> {
  const me = user();
  if (!me) return false;
  try {
    const r = await supabase.from('profiles').update({ picture: v }).eq('id', me.id).select('id');
    if (r.error || !r.data?.length) return false;
  } catch {
    return false;
  }
  keep(me.id, v);
  return true;
}

/** a photo, made small and square (the middle of it), as a data address the account can keep */
export async function smallPicture(file: Blob): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(file);
    const side = Math.min(bmp.width, bmp.height);
    const c = document.createElement('canvas');
    c.width = c.height = PICTURE_PX;
    const g = c.getContext('2d');
    if (!g || !side) return null;
    g.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, PICTURE_PX, PICTURE_PX);
    bmp.close();
    const v = c.toDataURL('image/jpeg', 0.85);
    return v.startsWith('data:image/') && v.length <= 200000 ? v : null;
  } catch {
    return null;
  }
}

let started = false;
/** once at start: bring the picture over now and on each sign-in */
export function startPicture(): void {
  if (started) return;
  started = true;
  void pullPicture();
  onUser(() => void pullPicture());
}
