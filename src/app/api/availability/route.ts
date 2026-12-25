import { route } from '@/lib/http';
import { findBooking, slots } from '@/lib/booking';
import { day } from '@/lib/schemas';
import { getUser } from '@/lib/auth';
export const GET = route(async req => {
  const p = new URL(req.url).searchParams, date = day.parse(p.get('date') ?? '');
  // While rescheduling, the guest's own appointment does not block its own slot.
  const ref = p.get('ref');
  const own = ref ? await findBooking(ref, p.get('token'), await getUser()) : null;
  return { slots: await slots(own?.service_id ?? p.get('service') ?? '', date, own?.staff_id ?? p.get('staff'), own?.id) };
});
