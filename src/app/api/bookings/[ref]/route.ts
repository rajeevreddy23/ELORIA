import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { cancel, findBooking, reschedule } from '@/lib/booking';
import { getUser } from '@/lib/auth';
import { day, time } from '@/lib/schemas';
export const PATCH = route(async (req, { ref }) => {
  await limit(req, 'change', 20, 30);
  const b = await body(req, z.discriminatedUnion('action', [
    z.object({ action: z.literal('cancel'), token: z.string().nullish() }),
    z.object({ action: z.literal('reschedule'), token: z.string().nullish(), date: day, time })]));
  const a = await findBooking(ref, b.token ?? null, await getUser());
  if (b.action === 'cancel') await cancel(a); else await reschedule(a, b.date, b.time);
});
