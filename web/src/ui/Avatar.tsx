import { CircleUser } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { onUnread, refreshUnread, unreadTotal } from '../data/coach';
import { keptPicture, onPicture } from '../data/picture';
import { copy } from '../core/copy';
import type { User } from '../data/auth';
import { useUser } from '../shell/hooks';
import { navigate } from '../shell/router';
import { useSnapshot } from '../shell/conductor-context';
import { isSinging } from './Assistant';

/** up to two letters from a name ("Robert Caldwell" gives RC), else from the username or the email */
export function initials(u: Pick<User, 'name' | 'username' | 'email'> | null): string {
  const from = (u?.name || u?.username || u?.email?.split('@')[0] || '').trim();
  const parts = from.split(/[\s._-]+/).filter(Boolean);
  const two = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '').slice(0, 2);
  return two.toUpperCase();
}

/* Your picture, or your initials (Robert, 13 Dec, Build 15); a plain person when no one is signed in. Build 16,
   Part 6: a picture taken or chosen on the profile shows instead of the initials. */
export function Avatar(props: { size?: number }) {
  const me = useUser();
  const s = props.size ?? 40;
  const letters = initials(me);
  const pic = useSyncExternalStore(onPicture, keptPicture);
  return (
    <span className="avatar" style={{ width: s, height: s, fontSize: Math.round(s * 0.4) }} data-signed={me ? 'in' : 'out'} data-user="" data-picture={me && pic ? 'yes' : 'no'}>
      {me && pic ? <img src={pic} alt={copy.profile.picture} width={s} height={s} /> : letters ? letters : <CircleUser size={Math.round(s * 0.7)} strokeWidth={2} aria-hidden="true" />}
    </span>
  );
}

/* In the top corner of each tab screen: tap it for the profile page. A small blue dot on it when a coach has
   written something not read yet (Build 16, Part 7). */
export function AvatarButton() {
  const unread = useSyncExternalStore(onUnread, unreadTotal);
  useEffect(() => {
    void refreshUnread();
  }, []);
  return (
    <button type="button" className="avatar-btn" id="go-profile" aria-label={unread > 0 ? copy.pages.profile + ', ' + copy.coaches.newMessages : copy.pages.profile}
      data-unread={unread > 0 ? '1' : '0'} onClick={() => navigate('/profile', 'screen')}>
      <Avatar />
      {unread > 0 && <span className="avatar-dot" aria-hidden="true" />}
    </button>
  );
}

/* Build 21, Part 2, item 2 (Robert, 19 Dec: "it disappears on screens like Learn a song"): your picture in the top
   corner of every screen, one tap to the profile. Not while singing (an exercise, a routine or session step, Free sing,
   a song playing: anything sounding or listening), where a stray tap would stop the sound; it's back the moment that
   stops. The profile itself shows the picture large instead. The page says which it is, for the screen tests. */
export function TopPicture(props: { route: string }) {
  const snap = useSnapshot();
  const singing = isSinging(snap);
  useEffect(() => {
    document.documentElement.dataset.singing = singing ? '1' : '0';
  }, [singing]);
  if (singing || props.route === '/profile') return null;
  return <AvatarButton />;
}
