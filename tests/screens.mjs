// Screenshots at desktop and phone width, with console errors. Needs the test server.
// node tests/screens.mjs [paths...]   VIEW=1 keeps one screen only, Q="3d=high" adds a query, WAIT=ms waits longer.
import { chromium } from 'playwright-core'; import { existsSync, mkdirSync, readFileSync } from 'node:fs'; import { join } from 'node:path';
const BASE = process.env.BASE || 'http://localhost:3100', dir = join(import.meta.dirname, 'output', 'screens'); mkdirSync(dir, { recursive: true });
const ALL = ['/', '/services', '/services/bridal-makeup', '/makeover', '/bridal', '/shop', '/shop/rose-absolue', '/bag', '/skincare', '/gallery', '/lounge', '/quiz', '/experts', '/experts/meera-anand', '/book', '/contact', '/privacy', '/login', '/register'];
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const executablePath = [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p));
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let problems = 0;
for (const [size, viewport] of [['desktop', { width: 1366, height: 850 }], ['phone', { width: 390, height: 844 }]].filter(v => !process.env.SIZE || v[0] === process.env.SIZE)) {
  const context = await browser.newContext({ viewport, hasTouch: size === 'phone', isMobile: size === 'phone' });
  await context.addInitScript(() => { try { if (!location.search.includes('intro')) sessionStorage.setItem('eloria-intro', '1'); } catch {} });
  if (process.env.LOGIN) { const c = JSON.parse(readFileSync(join(import.meta.dirname, 'output', 'creds.json')))[process.env.LOGIN]; await context.request.post(BASE + '/api/auth/login', { data: c }); }
  for (const path of pages) {
    const page = await context.newPage(), errors = [];
    page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); }); page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400 && !r.url().includes('_rsc')) errors.push(r.status() + ' ' + r.url()); });
    const url = BASE + path + (process.env.Q ? (path.includes('?') ? '&' : '?') + process.env.Q : '');
    await page.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(e => errors.push(e.message));
    const view = !!process.env.VIEW;
    if (!view) for (let y = 0, h = await page.evaluate(() => document.body.scrollHeight); y < h; y += viewport.height * 0.6) { await page.mouse.wheel(0, viewport.height * 0.6); await page.waitForTimeout(160); }
    await page.waitForTimeout(Number(process.env.WAIT || 1800));
    if (!view) { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(700); }
    const wide = await page.evaluate(w => document.documentElement.scrollWidth - w, viewport.width);
    if (wide > 1) errors.push(`page is ${wide}px wider than the screen`);
    const name = `${size}${path.replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '') || '-home'}.png`;
    await page.screenshot({ path: join(dir, name), fullPage: !view });
    console.log(name, errors.length ? '\n   ' + [...new Set(errors)].slice(0, 6).join('\n   ') : 'clean'); problems += errors.length;
    await page.close();
  }
  await context.close();
}
await browser.close(); console.log(problems ? `${problems} problems` : 'no console errors');
