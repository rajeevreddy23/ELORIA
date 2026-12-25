// Contact sheet of photos for a quick look: node tests/sheet.mjs
import sharp from 'sharp'; import { readdirSync } from 'node:fs';
const f = readdirSync('public/photos'); const W=190,H=230,C=10;
const tiles = await Promise.all(f.map(async (n,i)=>({ input: await sharp('public/photos/'+n).resize(W-4,H-24,{fit:'contain',background:'#222'}).extend({bottom:20,background:'#fff'}).composite([{input:Buffer.from(`<svg width="${W-4}" height="${H-4}"><text x="4" y="${H-10}" font-size="13" font-family="Arial">${n.replace('.jpg','')}</text></svg>`),top:0,left:0}]).png().toBuffer(), left:(i%C)*W, top:Math.floor(i/C)*H })));
await sharp({create:{width:W*C,height:H*Math.ceil(f.length/C),channels:3,background:'#fff'}}).composite(tiles).jpeg({quality:80}).toFile('tests/output/photos.jpg');
for (const n of f) { const m = await sharp('public/photos/'+n).metadata(); process.stdout.write(`${n.replace('.jpg','')} ${m.width}x${m.height}; `); }
