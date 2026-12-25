// Screens with 3D forced on. node tests/shot3d.mjs /lounge [button text to press...]
import { chromium } from 'playwright-core'; import { existsSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:3100', [path, ...press] = process.argv.slice(2), phone = process.env.SIZE === 'phone';
const browser = await chromium.launch({ executablePath: [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p)), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 850 }, isMobile: phone }), errors = [];
page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', e => errors.push(e.message));
await page.goto(BASE + path + (path.includes('?') ? '&' : '?') + '3d=high', { waitUntil: 'load' }); await page.waitForTimeout(6000);
const name = path.replace(/[^a-z0-9]+/gi, '-').replace(/^-/, '') || 'home';
await page.screenshot({ path: `tests/output/3d-${name}${phone ? '-phone' : ''}-0.png` });
for (const [i, t] of press.entries()) { await page.getByRole('button', { name: t }).first().click(); await page.waitForTimeout(7000); await page.screenshot({ path: `tests/output/3d-${name}${phone ? '-phone' : ''}-${i + 1}.png` }); }
console.log(errors.length ? errors.slice(0, 6).join('\n') : 'no console errors'); await browser.close();
