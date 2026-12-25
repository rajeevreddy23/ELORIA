// Clicks through the main journeys in a real browser, desktop and phone. Needs a fresh test server.
import { chromium } from 'playwright-core'; import { existsSync, mkdirSync, readFileSync } from 'node:fs'; import { join } from 'node:path'; import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://localhost:3100', out = join(import.meta.dirname, 'output', 'ui'); mkdirSync(out, { recursive: true });
const creds = JSON.parse(readFileSync(join(import.meta.dirname, 'output', 'creds.json')));
const browser = await chromium.launch({ executablePath: [process.env.CHROME, '/opt/pw-browsers/chromium', chromium.executablePath()].find(p => p && existsSync(p)), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let n = 0, bad = 0;
async function run(size, name, fn) {
  const context = await browser.newContext({ viewport: size === 'phone' ? { width: 390, height: 844 } : { width: 1366, height: 850 }, isMobile: size === 'phone', hasTouch: size === 'phone' });
  await context.addInitScript(() => { try { if (!location.search.includes('intro')) sessionStorage.setItem('eloria-intro', '1'); } catch {} });
  const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.setDefaultTimeout(20000); n++;
  const shot = s => page.screenshot({ path: join(out, `${size}-${s}.png`) });
  const login = who => context.request.post(BASE + '/api/auth/login', { data: creds[who] });
  try { await fn(page, shot, login); assert.deepEqual(errors, []); console.log('ok   ', size, name); }
  catch (e) { bad++; await shot('fail-' + name.replace(/\W+/g, '-')).catch(() => {}); console.log('FAIL ', size, name, '\n      ', e.message.split('\n').slice(0, 14).join('\n       ')); }
  await context.close();
}
const go = (page, path) => page.goto(BASE + path, { waitUntil: 'load' }).then(() => page.waitForTimeout(900));
const see = (page, text) => page.getByText(text).first().waitFor();
const button = (page, name, exact = false) => page.getByRole('button', { name, exact });
/** A small fingerprint of the made-up face, to prove a shade really changes pixels. */
const paint = page => page.evaluate(() => { const c = document.querySelector('canvas[aria-label$="with the look"]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) % 1000000007; return s; });

for (const size of ['desktop', 'phone']) {
  const id = `${size}${Date.now() % 100000}`;
  await run(size, 'menu and navigation', async (page, shot) => {
    await go(page, '/');
    if (size === 'phone') { await button(page, 'Menu').click(); await shot('menu'); await page.getByRole('dialog').getByRole('link', { name: 'Bridal', exact: true }).click(); }
    else await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Bridal' }).click();
    await page.waitForURL('**/bridal'); await see(page, 'The bridal salon');
  });
  await run(size, 'service garden opens a flower', async page => {
    await go(page, '/services'); await button(page, 'Hair').first().click(); await button(page, 'Hair spa').click(); await page.getByRole('heading', { name: 'Hair spa' }).waitFor();
    await page.getByRole('link', { name: 'Book this' }).click(); await page.waitForURL('**/book?service=hair-spa'); await see(page, 'Who would you like?');
  });
  await run(size, 'book, reschedule and cancel as a guest', async (page, shot) => {
    await go(page, '/book'); await button(page, /Natural makeup/).click(); await button(page, /No preference/).click();
    await page.locator('fieldset button[aria-label]').nth(size === 'phone' ? 6 : 5).click(); const times = page.locator('button.chip', { hasText: /^\d{1,2}(:\d\d)? (am|pm)$/ }); await times.first().click(); await button(page, 'Continue').click();
    await page.getByLabel('Your name').waitFor(); await button(page, 'Review booking').click(); await see(page, 'Enter your name.');
    await page.getByLabel('Your name').fill('Uma Guest'); await page.getByLabel('Email').fill(`${id}@test.local`); await page.getByLabel('Phone').fill('9876501234'); await button(page, 'Review booking').click();
    await see(page, 'Check and confirm'); await button(page, 'Confirm appointment').click(); await see(page, 'You are booked'); await shot('booked');
    await page.getByRole('link', { name: 'View, change or cancel' }).click(); await see(page, 'Confirmed');
    await button(page, 'Change date or time').click(); await page.locator('fieldset button[aria-label]').nth(9).click(); await times.nth(2).click(); await button(page, 'Move to this time').click(); await see(page, 'Your appointment has moved.');
    await button(page, 'Cancel appointment').click(); await button(page, 'Yes, cancel it').click(); await see(page, 'Cancelled');
  });
  await run(size, 'makeover shades, compare, save and own photo', async (page, shot) => {
    await go(page, '/makeover'); await page.locator('canvas').first().waitFor(); await page.waitForTimeout(600);
    const a = await paint(page); await button(page, 'Velvet plum').click(); await page.waitForTimeout(500); const b = await paint(page); assert.notEqual(a, b, 'look changes pixels'); await shot('velvet-plum');
    await page.getByRole('tab', { name: 'Lips' }).click(); await button(page, 'Coral', true).click(); await page.waitForTimeout(400); assert.notEqual(await paint(page), b, 'lipstick changes pixels');
    await page.getByRole('tab', { name: 'Hair' }).click(); await button(page, 'Lavender', true).click(); await page.waitForTimeout(500); await shot('lavender-hair');
    await page.getByRole('tab', { name: 'Light' }).click(); await button(page, 'Candlelight').click();
    await button(page, 'Side by side').click(); await see(page, 'Before'); await shot('side-by-side'); await button(page, 'Slider').click();
    for (const m of ['Lena', 'Amara', 'Sana']) { await button(page, m).click(); await page.waitForTimeout(900); await shot('model-' + m); }
    await button(page, 'Save this look').click(); await see(page, 'Saved on this device.'); await page.getByRole('button', { name: /^Delete / }).first().click(); await see(page, 'Nothing saved yet.');
    await button(page, 'Use your photo').click(); assert(await button(page, 'Choose a photo').isDisabled(), 'no upload without consent');
    for (const box of await page.getByRole('checkbox').all()) await box.check();
    const uploads = []; page.on('requestfinished', r => (r.method() !== 'GET' || !/^(https?:\/\/localhost|blob:|data:)/.test(r.url())) && uploads.push(r.url()));
    await page.locator('#photo').setInputFiles('public/photos/face-freckles.jpg'); await button(page, 'Delete my photo').waitFor({ timeout: 60000 }); await page.waitForTimeout(900); await shot('own-photo');
    assert.deepEqual(uploads, [], 'the photo is not sent anywhere'); await button(page, 'Delete my photo').click(); await see(page, 'Your photo has been removed');
  });
  await run(size, 'bridal builder totals and enquiry', async (page, shot) => {
    await go(page, '/bridal'); await page.locator('#builder').scrollIntoViewIfNeeded();
    const total = () => page.locator('#builder output').last().innerText();
    await see(page, 'Your wedding plan'); assert.equal(await total(), '₹39,600'); await button(page, 'One event more').click(); assert.equal(await total(), '₹59,400');
    await page.getByText('Mehndi evening', { exact: true }).last().click(); await page.locator('#builder label', { hasText: 'Mehndi evening' }).click().catch(() => {});
    await button(page, 'Garland package').click(); assert.match(await total(), /₹/);
    await page.getByLabel('Your name').fill('Bride Test'); await page.getByLabel('Email').fill(`b${id}@test.local`); await page.getByLabel('Phone').fill('9876509999');
    await page.getByLabel('Wedding date').fill('2027-03-14'); await button(page, 'Send enquiry').click(); await see(page, 'Your enquiry is with us'); await shot('enquiry');
  });
  await run(size, 'shop, bag and reserve an order', async (page, shot) => {
    await go(page, '/shop/rose-absolue'); await button(page, 'Turn right').click(); await button(page, 'Add to bag').click(); await page.getByRole('link', { name: /View bag/ }).click(); await page.waitForURL('**/bag');
    await button(page, 'One more Rose Absolue').click(); await page.getByLabel('Offer code').fill('petal250'); await button(page, 'Apply').click(); await see(page, '−₹250');
    await page.getByLabel('Your name').fill('Shop Test'); await page.getByLabel('Email').fill(`s${id}@test.local`); await page.getByLabel('Phone').fill('9876508888'); await shot('bag');
    await button(page, 'Reserve my order').click(); await page.waitForURL('**/orders/**'); await see(page, 'Your order is reserved'); await see(page, '₹8,150');
  });
  await run(size, 'gallery viewer with keyboard', async page => {
    await go(page, '/gallery'); await button(page, 'Nail art').click(); await page.waitForTimeout(800); await page.locator('main ul li button').first().click();
    await page.getByRole('dialog').waitFor(); await page.keyboard.press('ArrowRight'); await see(page, 'Tortoise and gold'); await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'detached' });
  });
  await run(size, 'quiz to result, and skip', async (page, shot) => {
    await go(page, '/quiz'); await button(page, 'A wedding of my own').click(); await button(page, 'Soft glam').click(); await button(page, 'Hair').click(); await button(page, 'Next').click(); await button(page, 'In the morning').click(); await button(page, 'Keep it subtle').click();
    await see(page, 'Rose light'); await see(page, 'Made for you'); await page.waitForTimeout(1800); await shot('quiz-result'); await button(page, 'Start again').click(); await button(page, 'Skip the quiz').click(); await see(page, 'Made for you');
  });
  await run(size, 'skincare guide and contact form', async page => {
    await go(page, '/skincare'); await button(page, 'Sensitive').click(); await button(page, 'Relaxation').click(); await page.getByRole('heading', { name: 'Relaxation ritual' }).waitFor();
    await go(page, '/contact'); await page.getByLabel('Your name').fill('Note Test'); await page.getByLabel('Email').fill(`c${id}@test.local`); await page.getByLabel('Message').fill('Hello, a question about timings.'); await button(page, 'Send message').click(); await see(page, 'Message received');
  });
  await run(size, 'register, favourite, account, log out', async (page, shot) => {
    await go(page, '/register'); await page.getByLabel('Your name').fill('Acc Test'); await page.getByLabel('Email').fill(`a${id}@test.local`); await page.getByLabel('Phone').fill('9876507777'); await page.getByLabel('Password').fill('a-long-test-password'); await button(page, 'Create account').click();
    await page.waitForURL('**/account'); await see(page, 'Hello, Acc'); await go(page, '/services/hair-spa'); await button(page, /Add to favourites/).click(); await see(page, 'In your favourites');
    await go(page, '/account'); await see(page, 'Hair spa'); await shot('account'); await button(page, 'Log out').click(); await page.waitForURL(BASE + '/');
  });
  await run(size, 'admin screens', async (page, shot, login) => {
    await login('admin'); await go(page, '/admin'); await see(page, 'Revenue, last 30 days'); await shot('admin-overview');
    for (const [view, text] of [['appointments', 'Week'], ['timeoff', 'Add new'], ['schedule', 'Working hours'], ['services', 'Gold facial'], ['staff', 'Meera Anand'], ['products', 'Pearl Cream'], ['gallery', 'Add new'], ['orders', 'Status'], ['enquiries', 'Status'], ['customers', 'Name'], ['offers', 'FIRSTBLOOM'], ['reviews', 'Reviews'], ['packages', 'Garland'], ['options', 'Soft glam'], ['settings', 'whatsapp']]) { await go(page, '/admin?view=' + view); await see(page, text); }
    await go(page, '/admin?view=services'); await page.getByRole('button', { name: 'Edit Gold facial' }).click(); await page.getByLabel('Price (₹)').fill('3900'); await button(page, 'Save', true).click(); await see(page, 'Saved.'); await see(page, '₹3,900');
    await page.getByRole('button', { name: 'Edit Gold facial' }).click(); await page.getByLabel('Price (₹)').fill('3800'); await button(page, 'Save', true).click(); await see(page, 'Saved.');
    await go(page, '/admin?view=schedule'); await button(page, 'Save hours and services').click(); await see(page, 'Saved.'); await shot('admin-schedule');
    await go(page, '/admin?view=appointments'); await shot('admin-appointments');
  });
  await run(size, 'staff see only their screens', async (page, shot, login) => {
    await login('staff'); await go(page, '/admin?view=customers'); await see(page, 'Appointments'); assert.equal(await page.getByRole('link', { name: 'Customers' }).count(), 0); assert.equal(await page.getByRole('link', { name: 'Overview' }).count(), 0); await shot('staff');
  });
  await run(size, 'skip intro, and reduced motion has none', async page => {
    await go(page, '/?intro=1'); await button(page, 'Skip intro').click(); await page.locator('.intro-live').waitFor({ state: 'detached' }); await see(page, 'Feel beautiful.');
    await page.evaluate(() => sessionStorage.clear()); await page.emulateMedia({ reducedMotion: 'reduce' }); await go(page, '/?intro=2'); assert.equal(await page.locator('.intro-live').count(), 0); await page.getByRole('link', { name: 'Book your appointment' }).first().waitFor();
  });
}
await browser.close(); console.log(`\n${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
