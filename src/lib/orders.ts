import "server-only";
import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import type { z } from "zod";
import { makeRef } from "./booking";
import { products } from "./content";
import type { orderSchema } from "./schemas";
import { Problem, type Store } from "./store";
import type { Order, OrderItem } from "./types";

/** Test keys only. A live key is refused so this build can never take real money by accident. */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!/^(sk|rk)_test_/.test(key)) throw new Error("STRIPE_SECRET_KEY must be a test key.");
  return new Stripe(key);
}
export const canPayOnline = () => Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);

export async function createOrder(db: Store, input: z.output<typeof orderSchema>, userId: string | null): Promise<Order> {
  const stock = new Map((await db.list("inventory")).map((i) => [i.id, i]));
  // Prices always come from the server, never from the browser.
  const items: OrderItem[] = input.items.map((i) => {
    const p = products.find((x) => x.id === i.id), inv = stock.get(i.id);
    if (!p || !inv || !p.shades.some((s) => s.name === i.shade)) throw new Problem("Something in your bag is no longer sold. Remove it and try again.");
    return { product_id: p.id, shade: i.shade, qty: i.qty, unit_price: inv.price, name: p.name };
  });
  return db.placeOrder({ id: randomUUID(), ref: makeRef("O"), user_id: userId, name: input.name, phone: input.phone, email: input.email, items, total: items.reduce((s, i) => s + i.qty * i.unit_price, 0), status: input.pay === "online" ? "awaiting_payment" : "reserved", stripe_session: null, created_at: new Date().toISOString() });
}

export async function startPayment(db: Store, order: Order): Promise<string> {
  const site = process.env.SITE_URL ?? "http://localhost:3000";
  try {
    const s = await stripe()!.checkout.sessions.create({
      mode: "payment", customer_email: order.email, client_reference_id: order.id, metadata: { order_id: order.id },
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      line_items: order.items.map((i) => ({ quantity: i.qty, price_data: { currency: "inr", unit_amount: i.unit_price * 100, product_data: { name: `${i.name}, ${i.shade}` } } })),
      success_url: `${site}/bag/done?ref=${order.ref}&via=stripe`, cancel_url: `${site}/bag?payment=stopped`,
    });
    await db.update("orders", { id: order.id }, { stripe_session: s.id });
    return s.url!;
  } catch (e) {
    console.error("stripe", e);
    await db.cancelOrder(order.id);
    throw new Problem("The payment page couldn't be opened, so nothing was ordered. Try again, or pay at the salon.", 502);
  }
}

/** Only Stripe's signed message marks an order as paid. Returning to the site does not. */
export async function handleStripeEvent(db: Store, event: { type: string; data: { object: unknown } }) {
  const s = event.data.object as { metadata?: Record<string, string>; payment_status?: string };
  const id = s.metadata?.order_id;
  if (!id) return;
  if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type) && s.payment_status === "paid") await db.update("orders", { id, status: "awaiting_payment" }, { status: "paid" });
  if (["checkout.session.expired", "checkout.session.async_payment_failed"].includes(event.type)) {
    const [o] = await db.list("orders", { id });
    if (o?.status === "awaiting_payment") await db.cancelOrder(id);
  }
}
