import { z } from 'zod';
import { body, route } from '@/lib/http';
import { q } from '@/lib/db';
import { apiUser } from '@/lib/auth';
export const POST = route(async req => {
  const u = await apiUser(), b = await body(req, z.object({ service: z.string().max(80), on: z.boolean() }));
  await q(b.on ? 'insert into favourite_services select $1::uuid, id from services where id = $2 on conflict do nothing' : 'delete from favourite_services where profile_id=$1 and service_id=$2', [u.id, b.service]);
});
