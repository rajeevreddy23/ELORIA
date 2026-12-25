"use client";
import type { FaceLandmarker, ImageSegmenter } from "@mediapipe/tasks-vision";
import type { Look } from "./content";

type Pt = { x: number; y: number };
export type PhotoReading = { base: HTMLCanvasElement; pts: Pt[]; hair: HTMLCanvasElement | null };
let models: Promise<{ face: FaceLandmarker; hair: ImageSegmenter }> | undefined;
/** Loads from this site only. Photos are read in the page and never sent anywhere. */
const load = () => (models ??= (async () => {
  const { FaceLandmarker, FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks("/mediapipe");
  const [face, hair] = await Promise.all([
    FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "/models/face_landmarker.task" }, runningMode: "IMAGE", numFaces: 2 }),
    ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: "/models/hair_segmenter.tflite" }, runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false }),
  ]);
  return { face, hair };
})().catch((e) => { models = undefined; throw e; }));

const canvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });
export class PhotoProblem extends Error {}

export async function readPhoto(file: Blob): Promise<PhotoReading> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new PhotoProblem("That file couldn't be opened as a photo. Use a JPG, PNG or WebP."); }
  const k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)), base = canvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
  base.getContext("2d")!.drawImage(bmp, 0, 0, base.width, base.height); bmp.close();
  let m: Awaited<ReturnType<typeof load>>;
  try { m = await load(); } catch (e) { console.error(e); throw new PhotoProblem("Face tracking couldn't start in this browser. The illustrated model still works."); }
  const { faceLandmarks: f } = m.face.detect(base);
  if (!f.length) throw new PhotoProblem("No face was found. Use a clear, front-facing photo with even light.");
  if (f.length > 1) throw new PhotoProblem("There is more than one face in this photo. Use one with only you in it.");
  let hair: HTMLCanvasElement | null = null;
  try {
    const r = m.hair.segment(base), mask = r.confidenceMasks?.at(-1);
    if (mask) {
      const a = mask.getAsFloat32Array(), small = canvas(mask.width, mask.height), c = small.getContext("2d")!, img = c.createImageData(mask.width, mask.height);
      a.forEach((v, i) => { img.data[i * 4 + 3] = v * 255; }); c.putImageData(img, 0, 0);
      hair = canvas(base.width, base.height); hair.getContext("2d")!.drawImage(small, 0, 0, base.width, base.height);
    }
    r.close();
  } catch (e) { console.warn("hair colour unavailable", e); }
  return { base, pts: f[0].map((p) => ({ x: p.x * base.width, y: p.y * base.height })), hair };
}

const LIP_OUT = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const LIP_IN = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const EYES = [
  { lash: [33, 246, 161, 160, 159, 158, 157, 173, 133], crease: [130, 247, 30, 29, 27, 28, 56, 190, 243], brow: [46, 46, 53, 53, 52, 52, 65, 65, 55] },
  { lash: [263, 466, 388, 387, 386, 385, 384, 398, 362], crease: [359, 467, 260, 259, 257, 258, 286, 414, 463], brow: [276, 276, 283, 283, 282, 282, 295, 295, 285] },
];
const lerp = (a: Pt, b: Pt, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function paintLook(out: HTMLCanvasElement, { base, pts, hair }: PhotoReading, l: Look, useHair: boolean) {
  out.width = base.width; out.height = base.height;
  const c = out.getContext("2d")!; c.drawImage(base, 0, 0);
  const at = (i: number[]) => i.map((n) => pts[n]), face = Math.hypot(pts[234].x - pts[454].x, pts[234].y - pts[454].y);
  const trace = (g: CanvasRenderingContext2D, p: Pt[]) => { g.moveTo((p[0].x + p.at(-1)!.x) / 2, (p[0].y + p.at(-1)!.y) / 2); p.forEach((q, i) => { const n = p[(i + 1) % p.length]; g.quadraticCurveTo(q.x, q.y, (q.x + n.x) / 2, (q.y + n.y) / 2); }); g.closePath(); };
  /** Draws a soft-edged colour layer, then blends it so skin texture stays visible. */
  const layer = (blur: number, draw: (g: CanvasRenderingContext2D) => void, blends: [GlobalCompositeOperation, number][]) => {
    const t = canvas(out.width, out.height), g = t.getContext("2d")!; draw(g);
    c.save(); c.filter = blur > 0.3 ? `blur(${blur}px)` : "none";
    for (const [mode, alpha] of blends) { c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.drawImage(t, 0, 0); }
    c.restore();
  };
  if (useHair && hair) layer(1, (g) => { g.drawImage(hair, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = l.hair; g.fillRect(0, 0, out.width, out.height); }, [["color", 0.65], ["soft-light", 0.55], ["screen", 0.18]]);
  if (l.cheekAmount) layer(face * 0.045, (g) => { for (const i of [50, 280]) { const p = lerp(pts[i], pts[i === 50 ? 117 : 346], 0.35), r = face * 0.15, f = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); f.addColorStop(0, l.cheek); f.addColorStop(1, l.cheek + "00"); g.fillStyle = f; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); } }, [["multiply", l.cheekAmount * 0.45], ["soft-light", l.cheekAmount * 0.5]]);
  if (l.eyeAmount) layer(face * 0.012, (g) => { for (const e of EYES) { const lash = at(e.lash), top = at(e.crease).map((p, i) => lerp(p, pts[e.brow[i]], i < 2 ? 0.35 : 0.28)); g.fillStyle = l.eye; g.beginPath(); trace(g, [...lash, ...top.reverse()]); g.fill(); } }, [["multiply", l.eyeAmount * 0.6], ["color", l.eyeAmount * 0.4]]);
  if (l.liner) layer(face * 0.002, (g) => { g.strokeStyle = "#1a0d10"; g.lineCap = g.lineJoin = "round"; for (const e of EYES) { const p = at(e.lash), wing = lerp(p[0], pts[e.brow[0]], 0.22); wing.x += (p[0].x - p[8].x) * 0.12; const all = [wing, ...p.slice(0, 8)]; for (let i = 1; i < all.length; i++) { g.lineWidth = face * (i === 1 ? 0.008 : 0.011 - i * 0.0007); g.beginPath(); g.moveTo(all[i - 1].x, all[i - 1].y); g.lineTo(all[i].x, all[i].y); g.stroke(); } } }, [["multiply", 0.85]]);
  if (l.lipAmount) layer(face * 0.004, (g) => { g.fillStyle = l.lip; g.beginPath(); trace(g, at(LIP_OUT)); trace(g, at(LIP_IN)); g.fill("evenodd"); }, [["color", l.lipAmount * 0.75], ["multiply", l.lipAmount * 0.5]]);
  if (l.bindi) { const p = lerp(pts[9], pts[8], 0.55); c.fillStyle = "#b3123f"; c.beginPath(); c.arc(p.x, p.y, face * 0.018, 0, 7); c.fill(); }
}
