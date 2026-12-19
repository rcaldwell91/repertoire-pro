import { createClient, type Session } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config';

/* Signing in to the existing Repertoire accounts (the same Supabase project
   as the old app, so the same email and password work). Only signing in:
   a magic link is sent only to an account that already exists. */

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
});

export interface User {
  readonly email: string;
  /** the account's id: whose songs these are (3 Dec) */
  readonly id: string;
  /** when the account was made: the weeks count from it with no program (Big build 4) */
  readonly since?: string;
  /** the name and username given at sign-up, or changed since (Robert, 11 Dec) */
  readonly name?: string;
  readonly username?: string;
}

let current: User | null = null;
let known = false;
const listeners = new Set<(u: User | null) => void>();

function set(session: Session | null): void {
  const meta = (session?.user?.user_metadata ?? {}) as { display_name?: unknown; username?: unknown };
  const next = session?.user?.email ? { email: session.user.email, id: session.user.id, since: session.user.created_at,
    name: typeof meta.display_name === 'string' ? meta.display_name : '', username: typeof meta.username === 'string' ? meta.username : '' } : null;
  known = true;
  if (next?.id === current?.id && next?.email === current?.email && next?.name === current?.name && next?.username === current?.username) return;
  current = next;
  listeners.forEach((f) => f(current));
}

/** Once at start: picks up a saved sign-in, or the one in a magic link. */
export async function startAuth(): Promise<void> {
  supabase.auth.onAuthStateChange((_e, session) => set(session));
  const { data } = await supabase.auth.getSession();
  set(data.session);
}

export function user(): User | null {
  return current;
}

export function userKnown(): boolean {
  return known;
}

export function onUser(fn: (u: User | null) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export type SignInResult = 'ok' | 'wrong' | 'offline';

export async function signIn(email: string, password: string): Promise<SignInResult> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return error.status && error.status < 500 ? 'wrong' : 'offline';
    set(data.session);
    return 'ok';
  } catch {
    return 'offline';
  }
}

export type LinkResult = 'sent' | 'no-account' | 'offline';

export async function sendLink(email: string, backTo: string): Promise<LinkResult> {
  try {
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false, emailRedirectTo: backTo },
    });
    if (!error) return 'sent';
    return error.status && error.status < 500 ? 'no-account' : 'offline';
  } catch {
    return 'offline';
  }
}

export async function signOut(): Promise<void> {
  /* this phone only: the library's default signs the person out on every device (Build 21) */
  await supabase.auth.signOut({ scope: 'local' });
  set(null);
}

/** The sign-in token the separator checks; null if signed out. */
export async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
