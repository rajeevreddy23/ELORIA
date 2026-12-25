import { requireAdmin } from "@/lib/auth";
import { body, route } from "@/lib/http";
import { adminSchema } from "@/lib/schemas";
import { Problem, store } from "@/lib/store";
import type { BookingStatus } from "@/lib/types";
const from: Record<string, BookingStatus[]> = { confirmed: ["requested"], completed: ["confirmed"], cancelled: ["requested", "confirmed"] };
export const PATCH = route(async (req) => {
  await requireAdmin();
  const c = await body(req, adminSchema), db = store();
  const stale = new Problem("This has already changed. Reload to see the latest.", 409);
  if (c.type === "booking") {
    for (const status of from[c.status]) if (await db.update("bookings", { id: c.id, status }, { status: c.status })) return;
    throw stale;
  }
  if (c.type === "order") {
    if (c.status === "cancelled") {
      const [o] = await db.list("orders", { id: c.id });
      // An open Stripe page could still be paid, so it is left to expire by itself.
      if (o?.status === "awaiting_payment") throw new Problem("A payment page is still open for this order. It is released automatically if it isn't paid.", 409);
      if (!(await db.cancelOrder(c.id))) throw stale;
      return;
    }
    for (const status of ["reserved", "paid"] as const) if (await db.update("orders", { id: c.id, status }, { status: "collected" })) return;
    throw stale;
  }
  if (c.type === "enquiry") return void (await db.update("enquiries", { id: c.id }, { handled: c.handled }));
  if (!(await db.update("inventory", { id: c.id }, { price: c.price, stock: c.stock }))) throw stale;
});
