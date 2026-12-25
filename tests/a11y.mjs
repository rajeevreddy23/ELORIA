// Automated accessibility audit with axe-core. Needs: npm install --no-save axe-core, and the test server.
import { chromium } from 'playwright-core'; import { existsSync, readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const BASE = process.env.BASE || 'http://localhost:3100', axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const creds = JSON.parse(readFileSync(new URL('./output/creds.json', import.meta.url)));
const pages = ['/', '/services', '/services/hair-spa', '/makeover', '/bridal', '/shop', '/shop/rose-absolue', '/bag', '/skincare', '/gallery', '/lounge', '/quiz', '/experts', '/experts/meera-anand', '/book', '/contact', '/privacy', '/login', '/register', '/account', '/admin', '/admin?view=services', '/admin?view=schedule', '/admin?view=appointments'];
const browser = await chromium.launch({ executablePath: [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p)) });
const context = await browser.newContext({ viewport: { width: 1366, height: 850 }, reducedMotion: 'reduce', bypassCSP: true });
await context.request.post(BASE + '/api/auth/login', { data: creds.admin });
let total = 0;
for (const path of pages) {
  const page = await context.newPage(); await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(1500); await page.addScriptTag({ content: axe });
  const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], iframes: false })).violations.map(v => `${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ').slice(0, 200)}`));
  console.log(path, found.length ? '\n   ' + found.join('\n   ') : 'clean'); total += found.length; await page.close();
}
await browser.close(); console.log(`${total} findings`); process.exit(total ? 1 : 0);
