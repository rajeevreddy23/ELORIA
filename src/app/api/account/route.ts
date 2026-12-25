import { z } from 'zod';
import { body, route } from '@/lib/http';
import { q } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { name, phone } from '@/lib/schemas';
export const PATCH = route(async req => { const u = await apiUser(); const b = await body(req, z.object({ name, phone })); await q('update profiles set name=$2, phone=$3 where id=$1', [u.id, b.name, b.phone]); });
