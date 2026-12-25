import { HttpError, route } from '@/lib/http';
import { q } from '@/lib/db';
import { mailReady, sendMail, siteUrl } from '@/lib/mail';
import { APPT } from '@/lib/booking';
import { when } from '@/lib/format';
/** Call hourly with "Authorization: Bearer CRON_SECRET". Emails guests whose appointment starts within 24 hours. */
export const GET = route(async req => {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) throw new HttpError(401, 'Not allowed.');
  if (!mailReady()) return { sent: 0, note: 'Email is not configured.' };
  const due = await q(`${APPT} where a.status='confirmed' and a.reminder_sent_at is null and a.starts_at between now() and now() + interval '24 hours' limit 50`);
  let sent = 0;
  for (const a of due) if (await sendMail(a.customer_email, 'A reminder of your ÉLORIA appointment', `${a.service_name} with ${a.staff_name}\n${when(a.starts_at)}\n\nChange or cancel: ${siteUrl()}/booking/${a.ref}?t=${a.manage_token}`)) {
    await q('update appointments set reminder_sent_at = now() where id = $1', [a.id]); sent++;
  }
  return { sent };
});
