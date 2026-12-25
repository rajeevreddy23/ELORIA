import { z } from 'zod';
import { body, HttpError, route } from '@/lib/http';
import { one, q } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { text } from '@/lib/schemas';
export const GET = route(async () => q('select id, name, model, look, created_at from saved_looks where profile_id = $1 order by created_at desc', [(await apiUser()).id]));
export const POST = route(async req => {
  const u = await apiUser();
  const b = await body(req, z.object({ name: text(60).min(1, 'Name this look.'), model: text(40).default(''), look: z.record(z.string().max(20), z.union([z.string().max(40), z.number(), z.null()])) }));
  if ((await one('select count(*)::int as n from saved_looks where profile_id=$1', [u.id]))!.n >= 60) throw new HttpError(400, 'You have 60 saved looks. Remove one to save another.');
  return one('insert into saved_looks (profile_id, name, model, look) values ($1,$2,$3,$4) returning id', [u.id, b.name, b.model, JSON.stringify(b.look)]);
});
export const DELETE = route(async req => { await q('delete from saved_looks where id = $1 and profile_id = $2', [z.uuid().parse(new URL(req.url).searchParams.get('id')), (await apiUser()).id]); });
