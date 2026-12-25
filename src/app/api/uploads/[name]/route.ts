import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { HttpError, route } from '@/lib/http';
export const GET = route(async (_, { name }) => {
  if (!/^[0-9a-f-]{36}\.webp$/.test(name)) throw new HttpError(404, 'Not found.');
  try { return new Response(new Uint8Array(await readFile(join(process.cwd(), '.data', 'uploads', name))), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } }); } catch { throw new HttpError(404, 'Not found.'); }
});
