// Saves the 2D fallback pictures from the live 3D models. Needs: npm run test:server -- dev
import sharp from 'sharp'; import { mkdirSync } from 'node:fs'; import { launch, BASE } from './browser.mjs';
mkdirSync('public/stills', { recursive: true }); const b = await launch(), jobs = [];
for (const f of ['rose', 'lotus', 'dahlia', 'tulip', 'cosmos']) { const t = f === 'tulip' ? 0.25 : f === 'rose' ? 0.8 : 0.9; jobs.push([f, `flower=${f}&tilt=${t}`], [f + '-bud', `flower=${f}&open=0.12&tilt=0.3`]); }
for (const [k, c] of Object.entries({ perfume: 'e9b9ae', jar: 'f1e2da', serum: 'd99a4e', lipstick: 'b5525c', brush: 'd8a48f', palette: 'c98d8a', haircare: 'c79a5b' })) jobs.push([k, `product=${k}&colour=${c}`]);
const only = process.argv.slice(2), todo = jobs.filter(j => !only.length || only.includes(j[0]));
await Promise.all([0].map(async w => { const p = await b.newPage({ viewport: { width: 500, height: 500 } }); for (let i = w; i < todo.length; i++) { const [n, q] = todo[i]; await p.goto(`${BASE}/dev/render?${q}`, { timeout: 120000 }); await p.waitForSelector('canvas'); await p.waitForTimeout(1500); await p.addStyleTag({ content: 'nextjs-portal{display:none}' }); await sharp(await p.screenshot({ omitBackground: true })).webp({ quality: 86 }).toFile(`public/stills/${n}.webp`); } }));
await b.close();
await sharp({ create: { width: 1500, height: 900, channels: 3, background: '#ead6cc' } }).composite(await Promise.all(todo.map(async ([n], i) => ({ input: await sharp(`public/stills/${n}.webp`).resize(290, 290).toBuffer(), left: (i % 5) * 300, top: Math.floor(i / 5) * 225 })).slice(0, 20))).png().toFile('tests/output/stills.png').catch(e => console.log(e.message));
