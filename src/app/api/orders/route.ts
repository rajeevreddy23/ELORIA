import { z } from 'zod';
import { body, HttpError, limit, route } from '@/lib/http';
import { q, tx } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { applyOffer } from '@/lib/offers';
import { makeRef, makeToken } from '@/lib/booking';
import { email, name, phone, text } from '@/lib/schemas';
import { stripe } from '@/lib/stripe';
import { cancelOrder } from '@/lib/orders';
import { siteUrl } from '@/lib/mail';
export const POST = route(async req => {
  await limit(req, 'order', 12, 30);
  const b = await body(req, z.object({ name, email, phone, method: z.enum(['card', 'salon']), coupon: text(40).optional(),
    items: z.array(z.object({ id: z.string().max(80), qty: z.int().min(1).max(10) })).min(1, 'Your bag is empty.').max(30) }));
  const pay = stripe();
  if (b.method === 'card' && !pay) throw new HttpError(400, 'Card payment is not switched on yet. Choose to pay at the salon.');
  const user = await getUser();
  const items = [...b.items.reduce((m, i) => m.set(i.id, (m.get(i.id) ?? 0) + i.qty), new Map<string, number>())].sort(([a], [c]) => a < c ? -1 : 1);
  const order = await tx(async t => {
    const lines: { id: string; name: string; price: number; qty: number }[] = [];
    for (const [id, qty] of items) {
      const [p] = await t(`update products set stock = stock - $2 where id = $1 and active and stock >= $2 returning id, name, price`, [id, qty]);
      if (!p) {
        const [n] = await t(`select name, stock from products where id = $1`, [id]);
        throw new HttpError(409, n ? `Only ${n.stock} of ${n.name} left. Change the quantity and try again.` : 'One of these products is no longer sold.');
      }
      lines.push({ ...p, qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const offer = b.coupon ? await applyOffer(t, b.coupon, subtotal, 'products', user) : null, discount = offer?.discount ?? 0;
    const [o] = await t(`insert into orders (ref, view_token, customer_id, name, email, phone, method, status, subtotal, discount, total, coupon) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning *`,
      [makeRef('OR'), makeToken(), user?.id ?? null, b.name, b.email, b.phone, b.method, b.method === 'card' ? 'awaiting_payment' : 'reserved', subtotal, discount, subtotal - discount, offer?.code ?? null]);
    for (const l of lines) await t(`insert into order_items values ($1,$2,$3,$4,$5)`, [o.id, l.id, l.name, l.qty, l.price]);
    return { ...o, lines };
  });
  const link = `/orders/${order.ref}?t=${order.view_token}`;
  if (b.method === 'salon') return { link };
  try {
    const coupon = order.discount ? await pay!.coupons.create({ amount_off: order.discount * 100, currency: 'inr', duration: 'once', max_redemptions: 1 }) : null;
    const s = await pay!.checkout.sessions.create({
      mode: 'payment', customer_email: b.email, client_reference_id: order.id, metadata: { order_id: order.id }, expires_at: Math.floor(Date.now() / 1000) + 1860,
      line_items: order.lines.map((l: any) => ({ quantity: l.qty, price_data: { currency: 'inr', unit_amount: l.price * 100, product_data: { name: l.name } } })),
      discounts: coupon ? [{ coupon: coupon.id }] : undefined, success_url: `${siteUrl()}${link}`, cancel_url: `${siteUrl()}/bag?cancelled=1`,
    });
    await q('update orders set stripe_session_id = $2 where id = $1', [order.id, s.id]);
    return { link: s.url };
  } catch (e) {
    console.error(e); await cancelOrder(order.id);
    throw new HttpError(502, 'The card payment page could not be opened. You have not been charged. Try again, or pay at the salon.');
  }
});
