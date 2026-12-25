import 'server-only';
/**
 * Integration layer for a photorealistic try-on or image-editing service.
 * Add a provider by implementing TryOnProvider and listing it in `providers`.
 * With no provider configured the studio only offers its on-device colour preview, and never calls it AI.
 */
export type TryOnRequest = { image: Buffer; mime: string; instructions: string };
export interface TryOnProvider { id: string; label: string; ready(): boolean; run(r: TryOnRequest): Promise<{ image: Buffer; mime: string }> }

/** Any OpenAI-compatible /images/edits endpoint. */
const imageEdits: TryOnProvider = {
  id: 'image-edits', label: process.env.TRYON_LABEL || 'our image-editing partner',
  ready: () => !!(process.env.TRYON_API_KEY && process.env.TRYON_API_URL && process.env.TRYON_MODEL),
  async run({ image, mime, instructions }) {
    const f = new FormData();
    f.append('model', process.env.TRYON_MODEL!); f.append('prompt', instructions);
    f.append('image', new Blob([new Uint8Array(image)], { type: mime }), 'photo');
    const r = await fetch(process.env.TRYON_API_URL!, { method: 'POST', headers: { Authorization: `Bearer ${process.env.TRYON_API_KEY}` }, body: f, signal: AbortSignal.timeout(90_000) });
    if (!r.ok) throw new Error(`try-on provider ${r.status}`);
    const b64 = (await r.json())?.data?.[0]?.b64_json;
    if (!b64) throw new Error('try-on provider returned no image');
    return { image: Buffer.from(b64, 'base64'), mime: 'image/png' };
  },
};
const providers = [imageEdits];
export const provider = () => providers.find(p => p.ready()) ?? null;
