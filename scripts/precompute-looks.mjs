// Crops the demo portraits and saves their face landmarks and hair masks, so demo looks work at once.
// Run after changing a model photo: node scripts/precompute-looks.mjs
import { createServer } from 'node:http'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { chromium } from 'playwright-core'; import sharp from 'sharp';
const crops = { ivory: { left: 0, top: 0, width: 1600, height: 2000 }, honey: { left: 385, top: 0, width: 830, height: 1038 }, deep: { left: 272, top: 0, width: 1280, height: 1600 }, olive: { left: 236, top: 440, width: 1200, height: 1500 } };
mkdirSync('public/models', { recursive: true });
for (const [id, c] of Object.entries(crops)) await sharp(`public/photos/model-${id}.jpg`).extract(c).resize(960, 1200).jpeg({ quality: 86 }).toFile(`public/models/${id}.jpg`);
const server = createServer((req, res) => {
  const u = req.url.split('?')[0], file = u.startsWith('/lib/') ? 'node_modules/@mediapipe/tasks-vision/' + u.slice(5) : 'public' + u;
  if (u === '/') return res.setHeader('content-type', 'text/html').end('<!doctype html>');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.setHeader('content-type', /\.m?js$/.test(file) ? 'text/javascript' : file.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream').end(readFileSync(file));
}).listen(4599);
const executablePath = [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p));
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); await page.goto('http://localhost:4599/');
for (const id of Object.keys(crops)) {
  const out = await page.evaluate(async id => {
    const v = await import('/lib/vision_bundle.mjs'), files = await v.FilesetResolver.forVisionTasks('/mediapipe');
    const img = new Image(); img.src = `/models/${id}.jpg`; await img.decode();
    const face = await v.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: '/mediapipe/face_landmarker.task', delegate: 'CPU' }, numFaces: 1 });
    const seg = await v.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: '/mediapipe/hair_segmenter.tflite', delegate: 'CPU' }, outputCategoryMask: false, outputConfidenceMasks: true });
    const points = face.detect(img).faceLandmarks[0]?.map(p => [+p.x.toFixed(4), +p.y.toFixed(4)]);
    const r = seg.segment(img), m = r.confidenceMasks.at(-1), a = m.getAsFloat32Array();
    const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const x = c.getContext('2d'), d = x.createImageData(m.width, m.height);
    a.forEach((val, i) => { const k = Math.round(val * 255); d.data.set([k, k, k, 255], i * 4); }); x.putImageData(d, 0, 0);
    return { points, mask: c.toDataURL('image/png').split(',')[1], w: m.width, h: m.height };
  }, id);
  if (!out.points) throw new Error('No face found in ' + id);
  writeFileSync(`public/models/${id}.json`, JSON.stringify(out.points));
  await sharp(Buffer.from(out.mask, 'base64')).resize(480, 600, { fit: 'fill' }).greyscale().png().toFile(`public/models/${id}-hair.png`);
  console.log(id, out.points.length, out.w, out.h);
}
await browser.close(); server.close();
