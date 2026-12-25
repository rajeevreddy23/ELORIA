import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { applyOffer } from '@/lib/offers';
import { q } from '@/lib/db';
import { getUser } from '@/lib/auth';
export const POST = route(async req => {
  await limit(req, 'offer', 30, 15);
  const b = await body(req, z.object({ code: z.string().min(1, 'Enter a code.').max(40), total: z.int().min(0), kind: z.enum(['appointments', 'products']) }));
  return applyOffer(q, b.code, b.total, b.kind, await getUser(), false);
});
