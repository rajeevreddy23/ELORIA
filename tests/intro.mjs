// Frames of the opening shot and the 3D pages: node tests/intro.mjs [desktop|phone]
import { chromium } from 'playwright-core'; import { existsSync } from 'node:fs'; import sharp from 'sharp';
const BASE = process.env.BASE || 'http://localhost:3100', phone = process.argv[2] === 'phone';
const browser = await chromium.launch({ executablePath: [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p)), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 850 } }), errors = [], shots = [];
page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', e => errors.push(e.message));
await page.goto(BASE + '/?3d=high', { waitUntil: 'load' }); await page.waitForSelector('canvas', { timeout: 30000 });
const start = Date.now();
for (let i = 0; i < 40 && shots.length < 6; i++) {
  shots.push(await page.screenshot()); const gone = !(await page.$('.intro-live'));
  console.log(`frame ${shots.length} at ${((Date.now() - start) / 1000).toFixed(1)}s${gone ? ' (intro over)' : ''}`); if (gone) break; await page.waitForTimeout(1800);
}
await page.waitForSelector('.intro-live', { state: 'detached', timeout: 120000 }).catch(() => errors.push('intro never ended'));
await page.waitForTimeout(4000); shots.push(await page.screenshot());
const w = phone ? 390 : 683, h = phone ? 844 : 425, cols = phone ? 4 : 2;
await sharp({ create: { width: w * cols, height: h * Math.ceil(shots.length / cols), channels: 3, background: '#000' } }).composite(await Promise.all(shots.map(async (s, i) => ({ input: await sharp(s).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })))).png().toFile(`tests/output/intro-${phone ? 'phone' : 'desktop'}.png`);
console.log(errors.length ? errors.slice(0, 5).join('\n') : 'no console errors'); await browser.close();
