import { stripe } from '@/lib/stripe';
import { q } from '@/lib/db';
import { cancelOrder } from '@/lib/orders';
/** The only place an order becomes paid. Signature-checked, and safe to receive twice. */
export async function POST(req: Request) {
  const s = stripe(), secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return new Response('Stripe is not configured', { status: 503 });
  let ev;
  try { ev = await s.webhooks.constructEventAsync(await req.text(), req.headers.get('stripe-signature') ?? '', secret); } catch { return new Response('Bad signature', { status: 400 }); }
  if (ev.type === 'checkout.session.completed' && ev.data.object.payment_status === 'paid')
    await q(`update orders set status = 'paid' where id = $1 and status = 'awaiting_payment'`, [ev.data.object.metadata?.order_id]);
  if (ev.type === 'checkout.session.expired' && ev.data.object.metadata?.order_id) await cancelOrder(ev.data.object.metadata.order_id);
  return Response.json({ received: true });
}
