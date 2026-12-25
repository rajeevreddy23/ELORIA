/** Draws a colour preview of makeup and hair shades onto a photo, on the device. This is tinting, not AI. */
import type { Look } from './makeup-data';
export * from './makeup-data';
export type Point = [number, number];
export type Face = { image: HTMLImageElement | HTMLCanvasElement; points: Point[]; hair: HTMLCanvasElement | null; width: number; height: number };

const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const MOUTH = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const EYES = [
  { up: [33, 246, 161, 160, 159, 158, 157, 173, 133], low: [133, 155, 154, 153, 145, 144, 163, 7], brow: [46, 53, 52, 65, 55], top: [70, 63, 105, 66, 107], cheek: [50, 205] },
  { up: [263, 466, 388, 387, 386, 385, 384, 398, 362], low: [362, 382, 381, 380, 374, 373, 390, 249], brow: [276, 283, 282, 295, 285], top: [300, 293, 334, 296, 336], cheek: [280, 425] },
];

const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function path(x: CanvasRenderingContext2D, pts: Point[]) {
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = mid(pts[pts.length - 1], pts[0]); x.moveTo(s[0], s[1]);
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % pts.length]); x.quadraticCurveTo(p[0], p[1], m[0], m[1]); });
  x.closePath();
}
/** A soft-edged shape filled with one colour. Shadow blur works in every browser, canvas filters do not. */
function layer(w: number, h: number, colour: string, blur: number, draw: (x: CanvasRenderingContext2D) => void, holes: Point[][] = []) {
  const c = canvas(w, h), x = c.getContext('2d')!;
  x.save(); x.shadowColor = colour; x.shadowBlur = blur; x.shadowOffsetX = w * 2; x.translate(-w * 2, 0); x.fillStyle = x.strokeStyle = '#000'; draw(x); x.restore();
  if (holes.length) { x.globalCompositeOperation = 'destination-out'; x.shadowColor = '#000'; x.shadowBlur = blur * 0.4; x.fillStyle = '#000'; for (const h of holes) { x.beginPath(); path(x, h); x.fill(); } }
  return c;
}
/** Turns the grey hair mask into transparency. */
export function hairAlpha(mask: CanvasImageSource, w: number, h: number) {
  const c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(mask, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; }
  x.putImageData(d, 0, 0); return c;
}

export function render(out: HTMLCanvasElement, f: Face, look: Look) {
  const { width: w, height: h } = f; if (out.width !== w) out.width = w; if (out.height !== h) out.height = h;
  const g = out.getContext('2d')!;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(f.image, 0, 0, w, h);
  const P = (i: number): Point => [f.points[i][0] * w, f.points[i][1] * h], all = (ids: number[]) => ids.map(P);
  const faceW = Math.hypot(P(454)[0] - P(234)[0], P(454)[1] - P(234)[1]);
  const put = (c: HTMLCanvasElement, mode: GlobalCompositeOperation, alpha: number) => { g.globalCompositeOperation = mode; g.globalAlpha = Math.max(0, Math.min(1, alpha)); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  const fill = (pts: Point[]) => (x: CanvasRenderingContext2D) => { x.beginPath(); path(x, pts); x.fill(); };
  const eyeHoles = EYES.map(e => all([...e.up, ...e.low]));

  if (look.hair && f.hair) {
    const c = canvas(w, h), x = c.getContext('2d')!; x.fillStyle = look.hair; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(f.hair, 0, 0, w, h);
    const a = look.hairA ?? 0.5; put(c, 'color', a); put(c, 'soft-light', a * 0.9); put(c, 'multiply', a * 0.18);
  }
  if (look.base) {
    const c = layer(w, h, look.base, faceW * 0.07, fill(all(OVAL)), [...eyeHoles, all(LIPS)]), a = look.baseA ?? 0.3;
    put(c, 'soft-light', a * 1.4); put(c, 'source-over', a * 0.22);
  }
  for (const [i, e] of EYES.entries()) {
    const up = all(e.up), brow = all(e.brow), outer = P(e.up[0]), inner = P(e.up[e.up.length - 1]), eyeW = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]), dir = Math.sign(outer[0] - inner[0]) || (i ? 1 : -1);
    if (look.blush) {
      const [a, b] = all(e.cheek), c = canvas(w, h), x = c.getContext('2d')!, cx = (a[0] + b[0]) / 2 + dir * faceW * 0.035, cy = (a[1] + b[1]) / 2 - faceW * 0.01, r = faceW * 0.17;
      const grad = x.createRadialGradient(cx, cy, 0, cx, cy, r); grad.addColorStop(0, look.blush); grad.addColorStop(1, look.blush + '00'); x.fillStyle = grad; x.translate(cx, cy); x.rotate(-dir * 0.35); x.scale(1.15, 0.8); x.translate(-cx, -cy); x.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
      put(c, 'multiply', (look.blushA ?? 0.4) * 0.62); put(c, 'soft-light', (look.blushA ?? 0.4) * 0.6);
    }
    if (look.eye) {
      const at = (k: number) => brow[Math.round((k / (up.length - 1)) * (brow.length - 1))];
      const crease = up.map((p, k): Point => [p[0] + (at(k)[0] - p[0]) * 0.5, p[1] + (at(k)[1] - p[1]) * 0.55]);
      crease[0] = [outer[0] + dir * eyeW * 0.2, outer[1] - eyeW * 0.2];
      const c = layer(w, h, look.eye, eyeW * 0.2, fill([...up, ...crease.slice().reverse()]), [eyeHoles[i]]), a = look.eyeA ?? 0.5;
      put(c, 'multiply', a * 0.75); put(c, 'soft-light', a * 0.7);
    }
    if (look.liner) {
      const c = layer(w, h, '#1c1015', eyeW * 0.015, x => {
        x.lineCap = x.lineJoin = 'round'; x.lineWidth = eyeW * (0.035 + look.liner! * 0.045); x.beginPath();
        x.moveTo(outer[0] + dir * eyeW * 0.2 * look.liner!, outer[1] - eyeW * 0.13 * look.liner!); x.lineTo(outer[0], outer[1]);
        for (const p of up.slice(1)) x.lineTo(p[0], p[1] - eyeW * 0.012); x.stroke();
      });
      put(c, 'multiply', 0.9);
    }
    if (look.brow) {
      const top = all(e.top), low = brow.slice(), lift = faceW * 0.018;
      if (look.brow === 'arched') { top[2] = [top[2][0], top[2][1] - lift]; low[2] = [low[2][0], low[2][1] - lift * 0.8]; }
      if (look.brow === 'bold') top.forEach((p, k) => (top[k] = [p[0], p[1] - lift * 0.45]));
      const c = layer(w, h, '#2e1a12', faceW * 0.012, fill([...top, ...low.reverse()])), a = look.browA ?? 0.4;
      put(c, 'multiply', a * (look.brow === 'bold' ? 0.95 : 0.7));
    }
  }
  if (look.lip) {
    const c = layer(w, h, look.lip, faceW * 0.008, fill(all(LIPS)), [all(MOUTH)]), a = look.lipA ?? 0.65;
    put(c, 'multiply', a * 0.6); put(c, 'color', a * 0.75); put(c, 'soft-light', a * 0.35);
  }
}

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('A picture could not be loaded.')); i.src = src; });
const cache = new Map<string, Promise<Face>>();
/** A prepared demo portrait: photo, landmarks and hair mask were computed ahead of time. */
export function demoFace(id: string) {
  if (!cache.has(id)) cache.set(id, Promise.all([load(`/models/${id}.jpg`), fetch(`/models/${id}.json`).then(r => { if (!r.ok) throw new Error('A demo model could not be loaded.'); return r.json(); }), load(`/models/${id}-hair.png`)])
    .then(([image, points, mask]) => ({ image, points, hair: hairAlpha(mask, image.width, image.height), width: image.width, height: image.height }))
    .catch(e => { cache.delete(id); throw e; }));
  return cache.get(id)!;
}
/** Finds the face in the guest's own photo. Everything runs in this browser; the files come from our own site. */
export async function ownFace(file: File): Promise<Face> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPG, PNG or WebP photo.');
  if (file.size > 15e6) throw new Error('Choose a photo under 15 MB.');
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('That file could not be read as a photo.'); });
  const k = Math.min(1, 1300 / Math.max(bmp.width, bmp.height)), width = Math.round(bmp.width * k), height = Math.round(bmp.height * k);
  const image = canvas(width, height); image.getContext('2d')!.drawImage(bmp, 0, 0, width, height); bmp.close();
  const v = await import('@mediapipe/tasks-vision'), files = await v.FilesetResolver.forVisionTasks('/mediapipe');
  const finder = await v.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: '/mediapipe/face_landmarker.task', delegate: 'CPU' }, numFaces: 1 });
  const found = finder.detect(image).faceLandmarks[0]; finder.close();
  if (!found) throw new Error('We could not find a face. Try a clear, front-facing photo in good light.');
  let hair: HTMLCanvasElement | null = null;
  try {
    const seg = await v.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: '/mediapipe/hair_segmenter.tflite', delegate: 'CPU' }, outputCategoryMask: false, outputConfidenceMasks: true });
    const m = seg.segment(image).confidenceMasks!.at(-1)!, a = m.getAsFloat32Array(), small = canvas(m.width, m.height), x = small.getContext('2d')!, d = x.createImageData(m.width, m.height);
    a.forEach((val, i) => d.data.set([255, 255, 255, Math.round(val * 255)], i * 4)); x.putImageData(d, 0, 0);
    hair = canvas(width, height); hair.getContext('2d')!.drawImage(small, 0, 0, width, height); seg.close();
  } catch { /* hair colour is simply unavailable */ }
  return { image, points: found.map(p => [p.x, p.y] as Point), hair, width, height };
}
