/* Supabase's send-email hook (Build 13), switched off: see logic.ts. Built from Supabase's own example
   (docs: "Custom Auth Emails with React Email and Resend"), with plain HTML. The Resend key is only the Supabase
   secret RESEND_API_KEY and the hook's secret only SEND_EMAIL_HOOK_SECRET; neither is ever in the repo. */
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';
import { Resend } from 'npm:resend@4.0.0';
import { confirmLink, emailFor, fromLine, type EmailData } from './logic.ts';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(400, { error: { http_code: 400, message: 'not allowed' } });
  const from = fromLine();
  const key = Deno.env.get('RESEND_API_KEY');
  const secret = Deno.env.get('SEND_EMAIL_HOOK_SECRET');
  /* switched off: no verified domain, no key or no hook secret */
  if (!from || !key || !secret) return json(503, { error: { http_code: 503, message: 'email is switched off' } });
  try {
    const wh = new Webhook(secret.replace('v1,whsec_', ''));
    const { user, email_data } = wh.verify(await req.text(), Object.fromEntries(req.headers)) as { user: { email: string }; email_data: EmailData };
    const { subject, html } = emailFor(email_data, confirmLink(Deno.env.get('SUPABASE_URL') ?? '', email_data));
    const { error } = await new Resend(key).emails.send({ from, to: [user.email], subject, html });
    if (error) throw error;
  } catch (e) {
    return json(401, { error: { http_code: 401, message: e instanceof Error ? e.message : 'not sent' } });
  }
  return json(200, {});
});
