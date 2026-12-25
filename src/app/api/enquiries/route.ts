import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { one, q } from '@/lib/db';
import { makeRef } from '@/lib/booking';
import { email, name, phone, text } from '@/lib/schemas';
import { total, type BridalOption } from '@/lib/bridal-math';
import { sendMail } from '@/lib/mail';
import { getSettings } from '@/lib/content';
const pick = z.object({ events: z.int().min(1).max(8), options: z.array(z.string().max(40)).max(30), package: z.string().max(40).nullish() });
export const POST = route(async req => {
  await limit(req, 'enquiry', 6, 30);
  const b = await body(req, z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('contact'), name, email, phone: phone.or(z.literal('')).default(''), message: text(2000).min(5, 'Write a short message.') }),
    z.object({ kind: z.literal('bridal'), name, email, phone, message: text(2000).default(''), event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose your wedding date.'), selection: pick })]));
  const ref = makeRef(b.kind === 'bridal' ? 'BR' : 'MS');
  if (b.kind === 'bridal') {
    const opts = await q<BridalOption>('select * from bridal_options where active');
    const pk = b.selection.package ? await one('select name, price from bridal_packages where id = $1 and active', [b.selection.package]) : null;
    const chosen = { ...b.selection, package: pk?.name ?? null, names: opts.filter(o => b.selection.options.includes(o.id)).map(o => o.name) };
    await q(`insert into enquiries (ref, kind, name, email, phone, message, event_date, selection, estimate) values ($1,'bridal',$2,$3,$4,$5,$6,$7,$8)`,
      [ref, b.name, b.email, b.phone, b.message, b.event_date, JSON.stringify(chosen), total(b.selection, opts, pk?.price ?? 0)]);
  } else await q(`insert into enquiries (ref, kind, name, email, phone, message) values ($1,'contact',$2,$3,$4,$5)`, [ref, b.name, b.email, b.phone, b.message]);
  const to = (await getSettings()).email;
  if (to && !to.endsWith('example.com')) await sendMail(to, `New ${b.kind} enquiry ${ref}`, `${b.name}\n${b.email}\n${b.phone}\n\n${b.message}`);
  return { ref };
});
