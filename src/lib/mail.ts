import 'server-only';
export const mailReady = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
/** Sends through Resend when configured. Returns false (never throws) when no email went out. */
export async function sendMail(to: string, subject: string, text: string) {
  if (!mailReady()) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) console.error('mail failed', r.status);
    return r.ok;
  } catch (e) { console.error('mail failed', e); return false; }
}
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
