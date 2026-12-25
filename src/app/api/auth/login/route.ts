import { z } from 'zod';
import { body, limit, route } from '@/lib/http';
import { login } from '@/lib/auth';
import { email } from '@/lib/schemas';
export const POST = route(async req => {
  await limit(req, 'login', 10, 15);
  const b = await body(req, z.object({ email, password: z.string().min(1, 'Enter your password.').max(200) }));
  await login(b.email, b.password);
});
