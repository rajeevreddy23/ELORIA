import { z } from 'zod';
import { body, HttpError, route } from '@/lib/http';
import { one } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { text } from '@/lib/schemas';
export const POST = route(async req => {
  const u = await apiUser(), b = await body(req, z.object({ appointment: z.uuid(), rating: z.int().min(1, 'Choose a rating.').max(5), body: text(800).default('') }));
  const r = await one(`insert into reviews (appointment_id, staff_id, service_id, author, rating, body) select id, staff_id, service_id, $2, $3::int, $4 from appointments
    where id=$1 and customer_id=$5 and status='completed' on conflict (appointment_id) do nothing returning id`, [b.appointment, (u.name || 'Guest').split(' ')[0], b.rating, b.body, u.id]);
  if (!r) throw new HttpError(409, 'You can review each completed appointment once.');
});
