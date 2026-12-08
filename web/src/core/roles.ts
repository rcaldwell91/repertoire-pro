/* Roles (Robert, 3 Dec, Part 9), as the app shows them. Who has which role
   and power is decided on the server (scripts/db/2026-12-03-roles.sql);
   this only decides what to show for what the server said. */

export type Role = 'owner' | 'content_designer' | 'admin';
export const POWERS = ['help_users', 'remove_users', 'close_accounts', 'manage_helpers'] as const;
export type Power = (typeof POWERS)[number];

export interface MyRole {
  readonly role: Role | null;
  readonly powers: readonly Power[];
}

/** the tools this person sees: the owner all of them; an admin only the powers switched on */
export function toolsFor(me: MyRole | null): readonly Power[] {
  if (!me?.role) return [];
  if (me.role === 'owner') return POWERS;
  if (me.role === 'admin') return POWERS.filter((p) => me.powers.includes(p));
  return [];
}

/** whether Profile shows the Team entry */
export function showsTeam(me: MyRole | null): boolean {
  return me?.role === 'owner' || me?.role === 'admin';
}

/** the exercises' demo and guide-note links (Big build 8, Part 6): the owner and content designers; the server decides */
export function editsContent(me: MyRole | null): boolean {
  return me?.role === 'owner' || me?.role === 'content_designer';
}
