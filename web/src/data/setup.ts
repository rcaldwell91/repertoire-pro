import { experienceGiven, type Experience, type SetUp, type SignUpForm } from '../core/setup';
import { supabase, user } from './auth';

/* Making an account, and what the set-up asks (Robert, 3 Dec).
   The experience level goes in the profile's own column (profiles.experience,
   the old app's, so both apps agree). The rest of the set-up is the
   singer's own, kept with their account (the account's own details, which
   only they can read or change) and on this phone, so it is there at once
   and when offline. Nothing here is trusted for who someone is or what they
   may do: that is decided on the server. */

const KEY = 'rp.setup';
/* this phone's copy is each account's own (Build 13: on a shared phone, a new account was shown, and then saved, the
   last person's answers); signed out, the phone's own */
const keyFor = (id: string | null | undefined) => (id ? KEY + '.' + id : KEY);

export type SignUpResult = 'signed-in' | 'check-email' | 'taken' | 'offline' | 'refused';

/** Make an account. The name and username go with the account (no phone number: Robert, 10 Dec). */
export async function signUp(f: SignUpForm, backTo: string): Promise<SignUpResult> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: {
        emailRedirectTo: backTo,
        data: { display_name: f.name.trim(), username: f.username.trim(), exp_open: true },
      },
    });
    if (error) {
      /* the sign-up's own codes for an email in use (not a guess from the wording) */
      const code = (error as { code?: string }).code;
      if (code === 'user_already_exists' || code === 'email_exists') return 'taken';
      return error.status && error.status >= 400 && error.status < 500 ? 'refused' : 'offline';
    }
    /* with email confirmation on, a new account has no sign-in until the link is opened;
       an email already in use comes back with no identities */
    if (data.user && data.user.identities && data.user.identities.length === 0) return 'taken';
    return data.session ? 'signed-in' : 'check-email';
  } catch {
    return 'offline';
  }
}

/** A new name and username (Robert, 11 Dec): on the account, and the name on the profile coaches see.
    Saved only when both took; says which. */
export async function saveNames(name: string, username: string): Promise<boolean> {
  try {
    const id = await myId();
    if (!id) return false;
    const a = await supabase.auth.updateUser({ data: { display_name: name.trim(), username: username.trim() } });
    if (a.error) return false;
    const b = await supabase.from('profiles').update({ display_name: name.trim() }).eq('id', id);
    return !b.error;
  } catch {
    return false;
  }
}

async function myId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id ?? null;
  } catch {
    return null;
  }
}

/** The experience level: from the account when signed in, else null. Undefined when the account could not be
    asked (no signal): not known, which is not the same as never answered. */
export async function loadExperience(): Promise<Experience | null | undefined> {
  const id = await myId();
  if (!id) return null;
  try {
    const { data, error } = await supabase.from('profiles').select('experience').eq('id', id).maybeSingle();
    if (error) return undefined;
    const { data: s } = await supabase.auth.getSession();
    return experienceGiven(Number(data?.experience), s.session?.user?.user_metadata?.exp_open === true);
  } catch {
    return undefined;
  }
}

/** Save the experience level; says whether it reached the account. */
export async function saveExperience(v: Experience): Promise<boolean> {
  const id = await myId();
  if (!id) return false;
  const { error } = await supabase.from('profiles').update({ experience: v }).eq('id', id);
  if (!error) await supabase.auth.updateUser({ data: { exp_open: false } }).catch(() => null);
  return !error;
}

export function keptSetUp(): SetUp {
  try {
    const v = JSON.parse(localStorage.getItem(keyFor(user()?.id)) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

/** The set-up from the account, falling back to this phone's copy. */
export async function loadSetUp(): Promise<SetUp> {
  try {
    const { data, error } = await supabase.auth.getUser();
    const s = data.user?.user_metadata?.setup;
    if (s && typeof s === 'object') {
      localStorage.setItem(keyFor(data.user?.id), JSON.stringify(s));
      return s as SetUp;
    }
    /* the account was reached and has none: none, never someone else's on this phone */
    if (!error && data.user) return {};
  } catch {
    /* offline: this phone's copy */
  }
  return keptSetUp();
}

/** Save at once (standard 11): on the phone, and with the account when it
    can be reached. Says where it went. */
export async function saveSetUp(s: SetUp): Promise<'online' | 'phone'> {
  const id = await myId();
  try {
    localStorage.setItem(keyFor(id), JSON.stringify(s));
  } catch {
    /* nothing to keep it in */
  }
  try {
    if (!id) return 'phone';
    const { error } = await supabase.auth.updateUser({ data: { setup: s } });
    return error ? 'phone' : 'online';
  } catch {
    return 'phone';
  }
}

const TIPS = 'rp.tips';
/** the walkthrough's highlight on the next box: on until turned off in Profile */
export function tipsOn(): boolean {
  try {
    return localStorage.getItem(TIPS) !== 'off';
  } catch {
    return true;
  }
}
export function setTips(on: boolean): void {
  try {
    localStorage.setItem(TIPS, on ? 'on' : 'off');
  } catch {
    /* nothing to keep it in */
  }
}
