/* The sign-up email (Robert, 10 Dec, Build 13): the confirmation link, sent through Resend, from Repertoire's own
   domain only. BUILT SWITCHED OFF: nothing is sent until FROM_DOMAIN names the domain Robert verified in Resend, and
   until Supabase's send-email hook is pointed at this function (Robert's steps: REPORTS/latest.md). Pure: no imports,
   so the app's unit tests read it as it is. */

/** the domain Repertoire sends from, once verified in Resend. Empty: switched off, nothing is sent. Placeholder, Robert to set. */
export const FROM_DOMAIN = '';
/** the sender's name and mailbox on that domain (placeholder, Robert to decide) */
export const FROM_NAME = 'Repertoire';
export const FROM_BOX = 'hello';

/** domains that belong to another company: never a sender (Robert: "never send from another company's domain") */
const NOT_OURS = ['resend.dev', 'resend.com', 'supabase.co', 'supabase.io', 'gmail.com', 'example.com', 'labormoves.com'];

/** the From line, or null while switched off or when the domain isn't ours */
export function fromLine(domain: string = FROM_DOMAIN): string | null {
  const d = domain.trim().toLowerCase();
  if (!d || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return null;
  if (NOT_OURS.some((x) => d === x || d.endsWith('.' + x))) return null;
  return `${FROM_NAME} <${FROM_BOX}@${d}>`;
}

export interface EmailData {
  readonly token_hash: string;
  readonly redirect_to: string;
  readonly email_action_type: string;
}

/** the link in the email: Supabase's own check of the code, then back to the app */
export function confirmLink(supabaseUrl: string, e: EmailData): string {
  const q = new URLSearchParams({ token: e.token_hash, type: e.email_action_type, redirect_to: e.redirect_to });
  return `${supabaseUrl.replace(/\/$/, '')}/auth/v1/verify?${q.toString()}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** subject and body, plain words (DRAFT: the real wording is written at screen design) */
export function emailFor(e: EmailData, link: string): { subject: string; html: string } {
  const what: Record<string, [string, string]> = {
    signup: ['Confirm your email', 'Tap the link to finish making your account.'],
    magiclink: ['Your sign-in link', 'Tap the link to sign in.'],
    recovery: ['Reset your password', 'Tap the link to choose a new password.'],
    email_change: ['Confirm your new email', 'Tap the link to confirm it.'],
  };
  const [subject, line] = what[e.email_action_type] ?? ['Your Repertoire link', 'Tap the link to carry on.'];
  return { subject, html: `<p>${esc(line)}</p><p><a href="${esc(link)}">${esc(subject)}</a></p><p>If this wasn't you, ignore this email.</p>` };
}
