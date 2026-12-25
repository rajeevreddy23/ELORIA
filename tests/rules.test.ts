import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
import { checkPassword, hashPassword } from "@/lib/auth";
import { createBooking, openSlots, salonNow } from "@/lib/booking";
import { createOrder, handleStripeEvent } from "@/lib/orders";
import { bookingSchema } from "@/lib/schemas";
import { localStore, type Store } from "@/lib/store";

let db: Store;
beforeEach(() => { db = localStore(path.join(mkdtempSync(path.join(tmpdir(), "eloria-")), "db.json")); });
const now = new Date("2026-12-25T03:00:00Z"); // Friday 8:30 am in the salon
const who = { name: "Test Guest", email: "guest@example.com", phone: "9000000000" };
const ask = (o = {}) => ({ service: "gel-manicure", staff: "artist-nails", date: "2026-12-26", start: 600, notes: "", ...who, ...o });

describe("booking", () => {
  it("uses the salon's clock", () => expect(salonNow(new Date("2026-12-25T20:00:00Z"))).toEqual({ date: "2026-12-26", minute: 90 }));
  it("is closed on Mondays, in the past and beyond the horizon", async () => {
    for (const d of ["2026-12-28", "2026-12-24", "2027-06-01"]) expect(await openSlots(db, "gel-manicure", "any", d, now)).toEqual([]);
  });
  it("gives two hours' notice and ends by closing time", async () => {
    const s = await openSlots(db, "gel-manicure", "any", "2026-12-25", now);
    expect(s[0].start).toBe(630); expect(s.at(-1)!.start).toBe(1140);
  });
  it("blocks overlapping times, not adjacent ones", async () => {
    await createBooking(db, ask(), null, now);
    await expect(createBooking(db, ask({ start: 630 }), null, now)).rejects.toMatchObject({ status: 409 });
    await expect(createBooking(db, ask({ start: 660 }), null, now)).resolves.toBeTruthy();
  });
  it("lets only one of ten simultaneous requests through", async () => {
    const r = await Promise.allSettled(Array.from({ length: 10 }, () => createBooking(db, ask(), null, now)));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  });
  it("frees a cancelled time", async () => {
    const b = await createBooking(db, ask(), null, now);
    await db.update("bookings", { id: b.id }, { status: "cancelled" });
    await expect(createBooking(db, ask(), null, now)).resolves.toBeTruthy();
  });
  it("falls back to a second artist when any will do", async () => {
    const a = await createBooking(db, ask({ service: "threading", staff: "any" }), null, now);
    const b = await createBooking(db, ask({ service: "threading", staff: "any" }), null, now);
    expect(a.staff_id).not.toBe(b.staff_id);
  });
  it("refuses an artist who doesn't offer the service", () => expect(createBooking(db, ask({ staff: "artist-hair" }), null, now)).rejects.toThrow(/doesn't offer/));
  it("refuses impossible dates", () => expect(bookingSchema.safeParse(ask({ date: "2026-02-31" })).success).toBe(false));
});

describe("orders", () => {
  const order = (qty: number, pay: "salon" | "online" = "salon") => createOrder(db, { ...who, pay, items: [{ id: "velvet-lip", shade: "Rani", qty }] }, null);
  const stock = async () => (await db.list("inventory", { id: "velvet-lip" }))[0].stock;
  it("prices on the server and reduces stock", async () => { const o = await order(2); expect(o.total).toBe(2300); expect(await stock()).toBe(22); });
  it("never oversells", async () => {
    const r = await Promise.allSettled(Array.from({ length: 5 }, () => order(10)));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(2); expect(await stock()).toBe(4);
  });
  it("restocks a cancelled order once", async () => { const o = await order(3); await db.cancelOrder(o.id); expect(await db.cancelOrder(o.id)).toBeNull(); expect(await stock()).toBe(24); });
  it("is paid only by a paid Stripe event, and expiry can't undo it", async () => {
    const o = await order(1, "online");
    const ev = (type: string, payment_status: string) => handleStripeEvent(db, { type, data: { object: { metadata: { order_id: o.id }, payment_status } } });
    const status = async () => (await db.list("orders", { id: o.id }))[0].status;
    await ev("checkout.session.completed", "unpaid"); expect(await status()).toBe("awaiting_payment");
    await ev("checkout.session.completed", "paid"); expect(await status()).toBe("paid");
    await ev("checkout.session.expired", "unpaid"); expect(await status()).toBe("paid"); expect(await stock()).toBe(23);
  });
});

it("hashes passwords", async () => {
  const h = await hashPassword("correct horse"); expect(h).not.toContain("correct");
  expect(await checkPassword("correct horse", h)).toBe(true); expect(await checkPassword("wrong", h)).toBe(false);
});
