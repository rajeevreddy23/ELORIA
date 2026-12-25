import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { book } from '@/lib/booking';
import { getUser } from '@/lib/auth';
import { day, email, name, phone, text, time } from '@/lib/schemas';
import { sendMail, siteUrl } from '@/lib/mail';
import { getService } from '@/lib/content';
import { at, when } from '@/lib/format';
export const POST = route(async req => {
  await limit(req, 'book', 12, 30);
  const b = await body(req, z.object({ service: z.string().max(80), staff: z.string().max(80).nullish(), date: day, time, name, email, phone, notes: text(600).default(''), coupon: text(40).optional() }));
  const r = await book(b, await getUser());
  const link = `/booking/${r.ref}?t=${r.manage_token}`;
  const emailed = await sendMail(b.email, `Your ÉLORIA appointment ${r.ref}`, `${(await getService(b.service))?.name}\n${when(at(b.date, b.time))}\n\nChange or cancel: ${siteUrl()}${link}`);
  return { ref: r.ref, link, emailed };
});
