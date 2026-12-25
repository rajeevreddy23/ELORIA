// Drives the running site like a visitor.  BASE=http://localhost:3100 node tests/browser/flows.cjs
// Needs Playwright, and a site using the local store in .data/ (it creates test records).
const { chromium } = require("playwright"), { execFileSync } = require("node:child_process"), assert = require("node:assert/strict");
const B = process.env.BASE ?? "http://localhost:3000", id = Date.now().toString(36), mail = `t${id}@example.com`, pw = "long test password";
const only = process.argv[2];
(async () => {
  const browser = await chromium.launch(); let bad = 0;
  const run = async (name, fn) => { if (only && !name.includes(only)) return; const c = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 }, acceptDownloads: true }), p = await c.newPage(), errs = []; p.setDefaultTimeout(12000); p.on("pageerror", (e) => errs.push(e.message)); try { await fn(p); assert.deepEqual(errs, []); console.log("ok  ", name); } catch (e) { bad++; console.log("FAIL", name, "\n    ", String(e.message).split("\n").slice(0, 6).join("\n     ")); await p.screenshot({ path: `test-results/${name.replace(/\W+/g, "-")}.png`, fullPage: true }).catch(() => {}); } await c.close(); };
  const signUp = async (p, m = mail) => { await p.goto(B + "/account"); await p.getByRole("button", { name: "Create account" }).first().click(); await p.getByLabel("Name").fill("Test Guest"); await p.getByLabel("Email").fill(m); await p.getByLabel(/Password/).fill(pw); await p.locator("form button").click(); await p.getByRole("heading", { name: "Hello, Test Guest" }).waitFor(); };
  const details = async (p) => { await p.getByLabel("Phone").fill("90000 00000"); };
  await run("account, booking, saved look, order, admin", async (p) => {
    await signUp(p);
    await p.goto(B + "/services"); await p.getByRole("link", { name: "Book Gel manicure" }).click();
    const day = p.locator('[aria-labelledby="day"] button:not([disabled])'); await day.nth(3 + Math.floor(Math.random() * 7)).click();
    const slot = p.locator('[aria-labelledby="time"] button').first(); await slot.waitFor(); const time = await slot.innerText(); await slot.click();
    await p.getByRole("button", { name: "Continue to your details" }).click(); await details(p); await p.getByRole("button", { name: "Request appointment" }).click();
    await p.getByRole("heading", { name: "Request sent" }).waitFor(); assert.match(await p.locator("dl").innerText(), new RegExp(time));
    const ref = (await p.locator("dl dd").first().innerText()).trim();
    await p.goto(B + "/studio?look=mandap"); await p.getByRole("button", { name: "Plum" }).click(); await p.getByLabel("Name this look").fill("My plum"); await p.getByRole("button", { name: "Save look" }).click(); await p.getByText("Look saved to your account.").waitFor();
    await p.goto(B + "/shop/velvet-lip"); await p.getByRole("button", { name: "Mulberry" }).click(); await p.getByRole("button", { name: "Add to bag" }).click(); await p.getByRole("link", { name: "Go to bag" }).click();
    await p.getByRole("button", { name: /One more/ }).click(); await details(p); await p.getByRole("button", { name: "Reserve these items" }).click(); await p.getByRole("heading", { name: "Reserved" }).waitFor(); const order = await p.locator("main strong").innerText();
    await p.goto(B + "/bag"); await p.getByText("Your bag is empty.").waitFor();
    await p.goto(B + "/account"); for (const t of [ref, order, "My plum"]) await p.getByText(t).first().waitFor();
    await p.goto(B + "/admin"); await p.getByText("This page is for salon staff.").waitFor(); assert.equal((await p.request.patch(B + "/api/admin", { data: { type: "enquiry", id: "x", handled: true } })).status(), 403);
    execFileSync("node", ["scripts/make-admin.mjs", mail]);
    await p.goto(B + "/admin"); const row = p.locator("li", { hasText: ref }); await row.getByRole("button", { name: "Confirm" }).click(); await row.getByText(/Confirmed\./).waitFor();
    await p.getByRole("button", { name: /^Orders/ }).click(); await p.locator("li", { hasText: order }).getByRole("button", { name: "Cancel" }).click(); await p.getByText(`${order} cancelled and restocked.`).waitFor();
    await p.getByRole("button", { name: /^Stock/ }).click(); await p.getByRole("button", { name: "Save Dew serum" }).click(); await p.getByText("Dew serum saved.").waitFor();
    await p.goto(B + "/account"); await p.getByRole("button", { name: "Cancel appointment" }).click(); await p.getByRole("button", { name: "Yes, cancel it" }).click(); await p.getByText(`Cancelled. Reference ${ref}`).waitFor();
    await p.getByRole("button", { name: "Sign out" }).click(); await p.getByRole("button", { name: "Create account" }).first().waitFor(); assert.equal((await (await p.request.get(B + "/api/me")).json()).user, null);
  });
  await run("other people's records stay private", async (p) => {
    const db = JSON.parse(require("node:fs").readFileSync(".data/db.json", "utf8")); await signUp(p, "x" + mail);
    for (const b of db.bookings.slice(0, 1)) assert.equal((await p.request.delete(`${B}/api/bookings/${b.id}`)).status(), 404);
    assert.equal((await p.request.post(B + "/api/enquiries", { headers: { origin: "https://evil.example" }, data: {} })).status(), 403);
  });
  await run("enquiry with bridal timeline", async (p) => { await p.goto(B + "/bridal"); await p.getByLabel("Wedding date").first().fill("2027-11-20"); await p.getByText(/23 July,? 2027/).waitFor(); await p.getByLabel("Your name").fill("Test Bride"); await details(p); await p.getByLabel("Email").fill(mail); await p.getByRole("button", { name: "Send bridal enquiry" }).click(); await p.getByRole("heading", { name: "Message sent" }).waitFor(); });
  await run("quiz reaches a suggestion", async (p) => { await p.goto(B + "/quiz"); for (const a of ["I want a change", "As long as it takes", "Hair", "Everyone should notice", "Something finished"]) await p.getByRole("button", { name: a, exact: true }).click(); await p.getByRole("heading", { name: "Balayage" }).waitFor(); });
  await run("skin, salon and gallery controls", async (p) => { await p.goto(B + "/skin"); await p.getByRole("button", { name: "Reacts easily" }).click(); await p.getByRole("button", { name: /Colloidal oat/ }).click(); await p.getByText("Avoid it if you have an oat allergy.").waitFor(); await p.goto(B + "/salon"); await p.getByRole("button", { name: "Bridal suite" }).click(); await p.getByRole("heading", { name: "Bridal suite" }).waitFor(); await p.goto(B + "/gallery"); await p.getByRole("button", { name: "Bridal", exact: true }).click(); await p.getByRole("heading", { name: "Monsoon" }).waitFor({ state: "detached" }); });
  await run("photo try-on stays on the device", async (p) => {
    const sent = []; p.on("request", (r) => { if (r.method() !== "GET" || !r.url().startsWith(B) && !/^(blob|data):/.test(r.url())) sent.push(r.method() + " " + r.url()); });
    await p.goto(B + "/studio?look=first-light"); const d = p.waitForEvent("download"); await p.getByRole("button", { name: "Download picture" }).click(); const file = "test-results/model.png"; await (await d).saveAs(file);
    await p.getByRole("button", { name: "Your photo" }).click(); await p.locator('input[type="file"]').setInputFiles({ name: "note.png", mimeType: "image/png", buffer: Buffer.from("not a picture") }); await p.getByText("couldn't be opened as a photo").waitFor();
    await p.locator('input[type="file"]').setInputFiles(file); await p.locator("canvas").first().waitFor({ timeout: 45000 }); await p.getByRole("button", { name: "Violet" }).click(); await p.getByRole("button", { name: "Plum" }).click(); await p.getByRole("button", { name: "Honey" }).click(); await p.waitForTimeout(800); await p.locator("canvas").nth(1).screenshot({ path: "test-results/tryon.png" }); await p.goto(B + "/privacy"); await p.waitForTimeout(3000); await p.goBack();
    const csp = (await p.request.get(B + "/studio")).headers()["content-security-policy"]; assert.match(csp, /connect-src 'self' blob: data:;/);
    assert.deepEqual(sent, []);
  });
  await run("every internal link works", async (p) => { const seen = new Set(["/"]), todo = ["/"]; while (todo.length) { const u = todo.shift(), r = await p.request.get(B + u); assert.equal(r.status(), 200, u); for (const [, h] of (await r.text()).matchAll(/<a[^>]*href="(\/[^"#]*)/g)) { const l = h.replaceAll("&amp;", "&"); if (!seen.has(l)) { seen.add(l); todo.push(l); } } } console.log("     links checked:", seen.size); });
  await run("phone width never scrolls sideways", async (p) => { await p.setViewportSize({ width: 360, height: 780 }); for (const u of ["/", "/services", "/studio", "/bridal", "/shop", "/shop/dew-serum", "/skin", "/gallery", "/salon", "/quiz", "/team", "/book", "/account", "/contact", "/privacy", "/bag"]) { await p.goto(B + u); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), u); assert.equal(await p.locator("h1").count(), 1, u + " h1"); } });
  await browser.close(); process.exit(bad ? 1 : 0);
})();
