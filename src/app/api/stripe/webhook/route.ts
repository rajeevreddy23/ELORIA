import { handleStripeEvent, stripe } from "@/lib/orders";
import { store } from "@/lib/store";
export async function POST(req: Request) {
  const client = stripe(), secret = process.env.STRIPE_WEBHOOK_SECRET, sig = req.headers.get("stripe-signature");
  if (!client || !secret || !sig) return new Response("Not configured", { status: 400 });
  let event;
  try { event = await client.webhooks.constructEventAsync(await req.text(), sig, secret); } catch { return new Response("Bad signature", { status: 400 }); }
  // A thrown error returns 500, and Stripe sends the event again.
  await handleStripeEvent(store(), event);
  return Response.json({ received: true });
}
