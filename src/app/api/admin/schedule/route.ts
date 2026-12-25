import { z } from 'zod';
import { body, route } from '@/lib/http';
import { q, tx } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { time } from '@/lib/schemas';
export const GET = route(async () => {
  await apiUser('admin');
  return { staff: await q('select id, name, profile_id from staff order by sort'), accounts: await q(`select id, email, name from profiles where role = 'staff' order by email`), hours: await q(`select staff_id, weekday, to_char(opens,'HH24:MI') as opens, to_char(closes,'HH24:MI') as closes from staff_hours`),
    services: await q('select id, name, category from services order by category, sort'), links: await q('select * from staff_services') };
});
export const PUT = route(async req => {
  await apiUser('admin');
  const b = await body(req, z.object({ staff: z.string(), hours: z.array(z.object({ weekday: z.int().min(0).max(6), opens: time, closes: time }).refine(h => h.closes > h.opens, 'Closing time must be after opening time.')).max(7), services: z.array(z.string()).max(200), account: z.uuid().nullable().optional() }));
  await tx(async t => {
    if (b.account !== undefined) {
      // One login belongs to one expert.
      await t('update staff set profile_id = null where profile_id = $1::uuid and id <> $2', [b.account, b.staff]);
      await t('update staff set profile_id = $2::uuid where id = $1', [b.staff, b.account]);
    }
    await t('delete from staff_hours where staff_id=$1', [b.staff]);
    for (const h of b.hours) await t('insert into staff_hours values ($1,$2,$3,$4)', [b.staff, h.weekday, h.opens, h.closes]);
    await t('delete from staff_services where staff_id=$1', [b.staff]);
    await t('insert into staff_services select $1::text, id from services where id = any($2::text[])', [b.staff, b.services]);
  });
});
