// Runs the Supabase adapter against a real PostgREST + Postgres loaded with supabase/schema.sql.
// Skipped unless TEST_POSTGREST_URL and TEST_JWT_SECRET are set. Use a throwaway database.
import { createHmac, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { createBooking, openSlots } from "@/lib/booking";
import { createOrder, handleStripeEvent } from "@/lib/orders";
import { supabaseStore } from "@/lib/store";
const { TEST_POSTGREST_URL: url, TEST_JWT_SECRET: secret } = process.env;
const b64 = (o: object | Buffer) => (Buffer.isBuffer(o) ? o : Buffer.from(JSON.stringify(o))).toString("base64url");
const jwt = (role: string) => { const h = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role })}`; return `${h}.${b64(createHmac("sha256", secret!).update(h).digest())}`; };
const client = (role: string) => createClient("http://db.local", jwt(role), { auth: { persistSession: false }, global: { fetch: (u, o) => fetch(String(u).replace("http://db.local/rest/v1", url!), o) } });
describe.skipIf(!url || !secret)("supabase", () => {
  const db = url ? supabaseStore(client("service_role")) : (null as never), who = { name: "Test Guest", email: "guest@example.com", phone: "9000000000" };
  const user = (email: string) => ({ id: randomUUID(), email, name: "T", role: "customer" as const, password_hash: "x:y", created_at: new Date().toISOString() });
  it("books once under a race and offers the rest", async () => {
    const now = new Date("2026-12-25T03:00:00Z"), ask = { service: "gel-manicure", staff: "artist-nails", date: "2026-12-26", start: 600, notes: "", ...who };
    const r = await Promise.allSettled(Array.from({ length: 8 }, () => createBooking(db, ask, null, now)));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    for (const x of r) if (x.status === "rejected") expect(x.reason).toMatchObject({ status: 409 });
    expect((await openSlots(db, "gel-manicure", "any", "2026-12-26", now)).map((s) => s.start)).not.toContain(600);
  });
  it("sells, restocks and never oversells", async () => {
    const stock = async () => (await db.list("inventory", { id: "velvet-lip" }))[0].stock, before = await stock();
    const buy = (qty: number, pay: "salon" | "online" = "salon") => createOrder(db, { ...who, pay, items: [{ id: "velvet-lip", shade: "Rani", qty }] }, null);
    const r = await Promise.allSettled(Array.from({ length: 6 }, () => buy(10))), ok = r.flatMap((x) => (x.status === "fulfilled" ? [x.value] : []));
    expect(ok).toHaveLength(Math.floor(before / 10));
    for (const o of ok) { expect((await db.cancelOrder(o.id))?.status).toBe("cancelled"); expect(await db.cancelOrder(o.id)).toBeNull(); }
    expect(await stock()).toBe(before);
    const o = await buy(1, "online"); await handleStripeEvent(db, { type: "checkout.session.completed", data: { object: { metadata: { order_id: o.id }, payment_status: "paid" } } });
    expect((await db.list("orders", { id: o.id }))[0].status).toBe("paid");
  });
  it("keeps emails unique", async () => { const m = randomUUID() + "@example.com"; await db.insert("users", user(m)); await expect(db.insert("users", user(m))).rejects.toMatchObject({ status: 409 }); });
  it("shows nothing to the public key", async () => {
    const anon = client("anon");
    for (const t of ["users", "bookings", "orders", "inventory"]) expect((await anon.from(t).select("*")).data ?? []).toEqual([]);
    expect((await anon.rpc("cancel_order", { order_id: randomUUID() })).error).toBeTruthy();
  });
});
