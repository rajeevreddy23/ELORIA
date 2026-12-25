import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one, q } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { inr } from '@/lib/format';

export const metadata: Metadata = { title: 'Your order', robots: { index: false }, referrer: 'no-referrer' };
const SAY: Record<string, [string, string]> = {
  reserved: ['Your order is reserved', 'Collect it from the lounge and pay there.'], paid: ['Payment received', 'Your order is paid. Collect it from the lounge.'],
  awaiting_payment: ['Waiting for payment', 'We have not had confirmation from the payment service yet. Refresh in a moment. You are not marked as paid until it arrives.'],
  collected: ['Collected', 'Thank you for visiting.'], cancelled: ['Order cancelled', 'Nothing is due.'],
};
export default async function Order({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, { t }, u] = await Promise.all([params, searchParams, getUser()]);
  const o = await one('select * from orders where ref = $1', [ref.toUpperCase()]);
  if (!o || !(o.view_token === t || (u && (o.customer_id === u.id || u.role === 'admin')))) notFound();
  const lines = await q('select name, qty, unit_price from order_items where order_id = $1 order by name', [o.id]);
  return <div className="wrap max-w-[760px] pt-32 pb-24 md:pt-40"><h1 className="h2 page-in">{SAY[o.status][0]}</h1><p className="lede mt-4">{SAY[o.status][1]}</p>
    <div className="soft mt-8 bg-ivory p-7 md:p-10"><p>Order <strong>{o.ref}</strong></p>
      <ul className="mt-4 divide-y divide-line">{lines.map(l => <li key={l.name} className="flex justify-between gap-4 py-3"><span>{l.name} × {l.qty}</span><span>{inr(l.unit_price * l.qty)}</span></li>)}</ul>
      {o.discount > 0 && <p className="flex justify-between border-t border-line pt-3"><span>Discount</span><span>−{inr(o.discount)}</span></p>}<p className="mt-2 flex items-baseline justify-between border-t border-gold pt-3"><span>Total</span><span className="font-display text-3xl">{inr(o.total)}</span></p></div>
    <p className="mt-6 text-mute">Keep this page’s link to see your order again.</p><p className="mt-4"><Link href="/shop" className="btn btn-sm">Back to the shop</Link></p></div>;
}
