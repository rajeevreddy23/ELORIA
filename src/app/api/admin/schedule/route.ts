import { z } from 'zod';
import { body, route } from '@/lib/http';
import { q, tx } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { time } from '@/lib/schemas';
export const GET = route(async () => {
  await apiUser('admin');
  return { staff: await q('select id, name from staff order by sort'), hours: await q(`select staff_id, weekday, to_char(opens,'HH24:MI') as opens, to_char(closes,'HH24:MI') as closes from staff_hours`),
    services: await q('select id, name, category from services order by category, sort'), links: await q('select * from staff_services') };
});
export const PUT = route(async req => {
  await apiUser('admin');
  const b = await body(req, z.object({ staff: z.string(), hours: z.array(z.object({ weekday: z.int().min(0).max(6), opens: time, closes: time }).refine(h => h.closes > h.opens, 'Closing time must be after opening time.')).max(7), services: z.array(z.string()).max(200) }));
  await tx(async t => {
    await t('delete from staff_hours where staff_id=$1', [b.staff]);
    for (const h of b.hours) await t('insert into staff_hours values ($1,$2,$3,$4)', [b.staff, h.weekday, h.opens, h.closes]);
    await t('delete from staff_services where staff_id=$1', [b.staff]);
    await t('insert into staff_services select $1::text, id from services where id = any($2::text[])', [b.staff, b.services]);
  });
});
