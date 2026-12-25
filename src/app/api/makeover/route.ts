import { HttpError, limit, route } from '@/lib/http';
import { provider } from '@/lib/tryon';
import { text } from '@/lib/schemas';
export const GET = route(async () => { const p = provider(); return { available: !!p, label: p?.label ?? null }; });
/** The photo is held in memory for this one request, passed to the provider and dropped. It is never stored or logged. */
export const POST = route(async req => {
  const p = provider();
  if (!p) throw new HttpError(503, 'Photorealistic try-on is not connected yet. The colour preview still works.');
  await limit(req, 'tryon', 8, 60);
  if (Number(req.headers.get('content-length') ?? 0) > 9e6) throw new HttpError(413, 'Choose a photo under 8 MB.');
  const f = await req.formData(), img = f.get('photo');
  if (f.get('consent') !== 'yes' || f.get('adult') !== 'yes') throw new HttpError(400, 'Confirm both consent boxes before sending a photo.');
  if (!(img instanceof File) || !['image/jpeg', 'image/png', 'image/webp'].includes(img.type) || img.size > 8e6) throw new HttpError(400, 'Choose a JPG, PNG or WebP photo under 8 MB.');
  const look = text(500).parse(f.get('look') ?? '');
  try {
    const out = await p.run({ image: Buffer.from(await img.arrayBuffer()), mime: img.type, instructions: `Apply only cosmetic makeup and hair colour to this portrait: ${look}. Keep identity, face shape, skin texture, expression, clothing and background unchanged.` });
    return new Response(new Uint8Array(out.image), { headers: { 'Content-Type': out.mime, 'Cache-Control': 'no-store' } });
  } catch (e) { console.error(e instanceof Error ? e.message : 'try-on failed'); throw new HttpError(502, 'The try-on service did not answer. Your photo was not kept. Try again in a minute.'); }
});
