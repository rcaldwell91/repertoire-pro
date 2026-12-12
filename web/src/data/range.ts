import type { Range } from '../core/notemap';
import { DEFAULT_RANGE, type KeptRange } from '../core/range';
import { copy } from '../core/copy';
import { onUser, supabase } from './auth';
import { saveResult } from './results';

/* Your range, the one source of truth (RULEBOOK 4, Screens). Kept as the
   old app kept it (rp-range.js): on the phone, so it survives a reload;
   on the account (profiles: range_lo, range_hi, range_at, range_by), so it
   follows you to a new phone; and with when and how it was found. Read,
   in turn: this app's own, the old app's on this phone (rp_range; read
   only), the account's. Until then the old app's default, "Not measured
   yet". */

const KEY = 'rp.range';
const OLD_KEY = 'rp_range';

function parse(raw: string | null): KeptRange | null {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || !Number.isFinite(v.lo) || !Number.isFinite(v.hi) || v.hi <= v.lo) return null;
    return { lo: Math.round(v.lo), hi: Math.round(v.hi), at: typeof v.at === 'string' ? v.at : '', by: v.by === 'preset' ? 'preset' : 'test' };
  } catch {
    return null;
  }
}
function read(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();
export function onRange(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** your range as found, or null if it never has been */
export function keptRange(): KeptRange | null {
  return parse(read(KEY)) ?? parse(read(OLD_KEY));
}

/** the range every exercise sits in */
export function rangeNow(): Range {
  const k = keptRange();
  return k ? { lo: k.lo, hi: k.hi } : DEFAULT_RANGE;
}

async function me(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id ?? null;
  } catch {
    return null;
  }
}

/** Keep a range just found: on the phone at once, and on the account if
    signed in. */
export async function saveRange(r: Range, by: KeptRange['by']): Promise<KeptRange & { where?: 'online' | 'phone' }> {
  const v: KeptRange = { lo: r.lo, hi: r.hi, at: new Date().toISOString(), by };
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* nothing to keep it in */
  }
  listeners.forEach((f) => f());
  /* a range test also keeps its notes as the Range check's result, so the
     monthly page can show range month by month (Big build 4, Part 3) */
  const saved = by === 'test' ? saveResult({ kind: 'practice', label: copy.ex.rangecheck.name, app_ex_id: 'rangecheck', details: { v: 'range-1', lo: v.lo, hi: v.hi } }) : null;
  const id = await me();
  if (id) {
    try {
      await supabase.from('profiles').update({ range_lo: v.lo, range_hi: v.hi, range_at: v.at, range_by: v.by }).eq('id', id);
    } catch {
      /* kept on the phone; the account has the last one sent */
    }
  }
  return saved ? { ...v, where: await saved } : v;
}

/** Signed in on a phone that has none: the account's range, kept here. */
export async function pullRange(): Promise<void> {
  if (keptRange()) return;
  const id = await me();
  if (!id) return;
  try {
    const { data } = await supabase.from('profiles').select('range_lo, range_hi, range_at, range_by').eq('id', id).maybeSingle();
    const v = parse(data ? JSON.stringify({ lo: data.range_lo, hi: data.range_hi, at: data.range_at, by: data.range_by }) : null);
    if (v && !keptRange()) {
      localStorage.setItem(KEY, JSON.stringify(v));
      listeners.forEach((f) => f());
    }
  } catch {
    /* offline: the default until next time */
  }
}

/** Robert, 10 Dec (Build 13): a singer's range comes from their account on any phone. Whenever someone signs in on a
    phone that has none, the account's range is brought here, so the welcome never asks for it again. */
export function startRangeSync(): void {
  onUser((u) => {
    if (u) void pullRange();
  });
  /* the app opened already signed in (Build 14, found walking the live app): no sign-in happens, so ask now */
  void pullRange();
}
