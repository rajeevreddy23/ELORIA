import { z } from 'zod';
import { body, HttpError, route } from '@/lib/http';
import { q, tx } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { APPT, slots } from '@/lib/booking';
import { at } from '@/lib/format';
import { day, time } from '@/lib/schemas';
async function access() {
  const u = await apiUser('admin', 'staff');
  if (u.role === 'staff' && !u.staff_id) throw new HttpError(403, 'Ask an admin to link your account to your staff profile.');
  return u;
}
export const GET = route(async req => {
  const u = await access(), p = new URL(req.url).searchParams, s = at(day.parse(p.get('from')), '00:00'), days = Math.min(31, Number(p.get('days')) || 7);
  const rows = await q(`${APPT} where a.starts_at >= $1 and a.starts_at < $2 and ($3::text is null or a.staff_id = $3) order by a.starts_at`, [s.toISOString(), new Date(+s + days * 864e5).toISOString(), u.role === 'staff' ? u.staff_id : null]);
  return rows.map(({ manage_token, ...r }) => r);
});
export const PATCH = route(async req => {
  const u = await access(), b = await body(req, z.object({ id: z.uuid(), status: z.enum(['confirmed', 'completed', 'cancelled', 'no_show']).optional(), date: day.optional(), time: time.optional() }));
  try {
    await tx(async t => {
      const [a] = await t('select * from appointments where id=$1 for update', [b.id]);
      if (!a || (u.role === 'staff' && a.staff_id !== u.staff_id)) throw new HttpError(404, 'That appointment was not found.');
      if (b.date && b.time) {
        if (!(await slots(a.service_id, b.date, a.staff_id, a.id, t)).some(s => s.time === b.time)) throw new HttpError(409, 'That time is not free.');
        const s = at(b.date, b.time);
        await t('update appointments set starts_at=$2, ends_at=$3 where id=$1', [a.id, s.toISOString(), new Date(+s + (+new Date(a.ends_at) - +new Date(a.starts_at))).toISOString()]);
      }
      if (!b.status) return;
      await t('update appointments set status=$2 where id=$1', [a.id, b.status]);
      // One point for every ₹100 spent, once per completed appointment.
      if (b.status === 'completed' && a.customer_id) await t(`insert into loyalty_ledger (profile_id, points, reason, appointment_id) values ($1,$2,$3,$4) on conflict (appointment_id) do nothing`, [a.customer_id, Math.floor((a.price - a.discount) / 100), 'Appointment ' + a.ref, a.id]);
      if (b.status !== 'completed') await t('delete from loyalty_ledger where appointment_id=$1', [a.id]);
    });
  } catch (e: any) { if (e?.code === '23P01') throw new HttpError(409, 'Another appointment now fills that time.'); throw e; }
});
