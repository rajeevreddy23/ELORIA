// Quick side-by-side of model states: node tests/look.mjs "flower=rose&open=0.4" ...
import sharp from 'sharp'; import { launch, BASE } from './browser.mjs';
const b = await launch(), p = await b.newPage({ viewport: { width: 460, height: 460 } }), out = [];
for (const q of process.argv.slice(2)) { await p.goto(`${BASE}/dev/render?${q}`, { timeout: 120000 }); await p.waitForSelector('canvas'); await p.waitForTimeout(1500); await p.addStyleTag({ content: 'nextjs-portal{display:none}' }); out.push(await sharp(await p.screenshot({ omitBackground: true })).resize(460, 460).toBuffer()); }
await b.close(); await sharp({ create: { width: 460 * out.length, height: 460, channels: 3, background: '#ead6cc' } }).composite(out.map((input, i) => ({ input, left: i * 460, top: 0 }))).png().toFile('tests/output/look.png');
