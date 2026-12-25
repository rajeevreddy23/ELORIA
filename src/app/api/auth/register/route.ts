import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { register } from '@/lib/auth';
import { email, name, phone } from '@/lib/schemas';
export const POST = route(async req => {
  await limit(req, 'register', 6, 60);
  return register(await body(req, z.object({ name, email, phone, password: z.string().min(10, 'Use at least 10 characters for your password.').max(200) })));
});
