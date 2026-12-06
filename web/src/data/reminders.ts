import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { supabase, user } from './auth';

/* Reminders (Big build 6, Part 4; decided by Robert 4 Dec): free web push,
   the browser's own Push API. The permission ask comes only from a tap
   (turnOn). On iPhone, web push works only once the app is added to the
   home screen and opened from there, so set-up shows those steps instead.
   The server (supabase/functions/reminders) sends at the singer's own time;
   this phone's sign-up is kept on the account (push_subs, own rows only). */

const FN = SUPABASE_URL + '/functions/v1/reminders';

export type Support = 'yes' | 'ios-home' | 'no';

/** whether this phone can get reminders now, or needs the app added to the home screen first (iPhone) */
export function pushSupport(): Support {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return 'ios-home';
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window ? 'yes' : 'no';
}

const b64u = (b: ArrayBuffer | null) => (b ? btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '');
const fromB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const tz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

async function registration(): Promise<ServiceWorkerRegistration> {
  return (await navigator.serviceWorker.getRegistration('./')) ?? navigator.serviceWorker.register('./sw.js', { scope: './' });
}

export type ReminderState = 'off' | 'on' | 'blocked';

/** whether this phone gets reminders: signed up here, on the account, and still allowed */
export async function reminderState(): Promise<ReminderState> {
  if (pushSupport() !== 'yes') return 'off';
  if (Notification.permission === 'denied') return 'blocked';
  const me = user()?.id;
  if (!me) return 'off';
  try {
    const reg = await navigator.serviceWorker.getRegistration('./');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return 'off';
    const { data } = await supabase.from('push_subs').select('enabled').eq('student_id', me).eq('endpoint', sub.endpoint).maybeSingle();
    return data?.enabled ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

export type TurnOn = 'on' | 'blocked' | 'signed_out' | 'failed';

/** turn reminders on for this phone: only ever from a tap (the browser asks for permission then) */
export async function turnOn(times: readonly string[]): Promise<TurnOn> {
  const me = user()?.id;
  if (!me) return 'signed_out';
  if (pushSupport() !== 'yes') return 'failed';
  try {
    const asked = await Notification.requestPermission();
    if (asked !== 'granted') return asked === 'denied' ? 'blocked' : 'failed';
    const reg = await registration();
    await navigator.serviceWorker.ready;
    const { key } = (await (await fetch(FN, { headers: { apikey: SUPABASE_KEY } })).json()) as { key: string };
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(key) }));
    const row = { endpoint: sub.endpoint, p256dh: b64u(sub.getKey('p256dh')), auth: b64u(sub.getKey('auth')), times: times.slice(0, 2), tz: tz() };
    const had = await supabase.from('push_subs').select('id').eq('student_id', me).eq('endpoint', sub.endpoint).maybeSingle();
    const { error } = had.data
      ? await supabase.from('push_subs').update({ p256dh: row.p256dh, auth: row.auth, times: row.times, tz: row.tz, enabled: true, updated_at: new Date().toISOString() }).eq('id', had.data.id)
      : await supabase.from('push_subs').insert(row);
    return error ? 'failed' : 'on';
  } catch {
    return 'failed';
  }
}

/** turn reminders off for this phone: switched off on the account, and the browser lets go */
export async function turnOff(): Promise<boolean> {
  const me = user()?.id;
  try {
    const reg = await navigator.serviceWorker.getRegistration('./');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return true;
    if (me) await supabase.from('push_subs').update({ enabled: false, updated_at: new Date().toISOString() }).eq('student_id', me).eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
    return true;
  } catch {
    return false;
  }
}

/** the singer changed their times in set-up: every phone of theirs follows */
export async function reminderTimes(times: readonly string[]): Promise<void> {
  const me = user()?.id;
  if (!me) return;
  await supabase.from('push_subs').update({ times: times.slice(0, 2), tz: tz(), updated_at: new Date().toISOString() }).eq('student_id', me);
}
