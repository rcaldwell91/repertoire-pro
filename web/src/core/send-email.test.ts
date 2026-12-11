import { describe, expect, it } from 'vitest';
import { confirmLink, emailFor, FROM_DOMAIN, fromLine } from '../../supabase/functions/send-email/logic';

/* Build 13 (Robert, 10 Dec): email confirmation at sign-up through Resend, built switched off. */
describe('the sign-up email', () => {
  it('is switched off: no domain is set, so nothing is sent', () => {
    expect(FROM_DOMAIN).toBe('');
    expect(fromLine()).toBe(null);
  });
  it('sends only from Repertoire\'s own domain, never another company\'s', () => {
    expect(fromLine('example.com')).toBe(null);
    expect(fromLine('resend.dev')).toBe(null);
    expect(fromLine('mail.labormoves.com')).toBe(null);
    expect(fromLine('gmail.com')).toBe(null);
    expect(fromLine('not a domain')).toBe(null);
    expect(fromLine('repertoireapp.com')).toBe('Repertoire <hello@repertoireapp.com>');
  });
  it('the link is Supabase\'s own check, then back to the app', () => {
    const l = confirmLink('https://x.supabase.co/', { token_hash: 'abc', email_action_type: 'signup', redirect_to: 'https://a.b/app/#/profile/welcome' });
    expect(l).toBe('https://x.supabase.co/auth/v1/verify?token=abc&type=signup&redirect_to=https%3A%2F%2Fa.b%2Fapp%2F%23%2Fprofile%2Fwelcome');
    const m = emailFor({ token_hash: 'abc', email_action_type: 'signup', redirect_to: '' }, l + '"><script>');
    expect(m.subject).toBe('Confirm your email');
    expect(m.html).not.toContain('<script>');
  });
});
