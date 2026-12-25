import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { HttpError, route } from '@/lib/http';
import { apiUser } from '@/lib/auth';
/** Re-encodes every upload, which also strips location data, then stores it in Supabase Storage or .data/uploads. */
export const POST = route(async req => {
  await apiUser('admin');
  const f = (await req.formData()).get('file');
  if (!(f instanceof File) || f.size > 12e6) throw new HttpError(400, 'Choose an image under 12 MB.');
  let out: Buffer;
  try { out = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 6e7 }).rotate().resize(1800, 2400, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(); } catch { throw new HttpError(400, 'That file is not an image we can read.'); }
  const name = `${randomUUID()}.webp`, url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const { createClient } = await import('@supabase/supabase-js');
    const s = createClient(url, key, { auth: { persistSession: false } }).storage.from('gallery');
    const { error } = await s.upload(name, out, { contentType: 'image/webp' });
    if (error) throw new HttpError(502, 'Storage refused the upload. Check that a public bucket named "gallery" exists.');
    return { url: s.getPublicUrl(name).data.publicUrl };
  }
  const dir = join(process.cwd(), '.data', 'uploads');
  await mkdir(dir, { recursive: true }); await writeFile(join(dir, name), out);
  return { url: `/api/uploads/${name}` };
});
