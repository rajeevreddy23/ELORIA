import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearBag } from "@/components/Bag";
import { PageHead } from "@/components/PageHead";
import { rupees } from "@/lib/content";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };
const say = { reserved: ["Reserved", "Your items are set aside. Pay when you collect them."], paid: ["Paid", "Stripe has confirmed your test payment. Your items are ready to collect."], awaiting_payment: ["Checking your payment", "Stripe hasn't confirmed this payment yet. Reload in a moment. If you closed the payment page, you haven't been charged."], collected: ["Collected", "This order has been collected."], cancelled: ["Cancelled", "This order was cancelled and nothing is owed."] } as const;
export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams, [o] = ref ? await store().list("orders", { ref }) : []; if (!o) notFound();
  const [t, d] = say[o.status];
  return <><PageHead title={t}>{d}</PageHead>{["reserved", "paid"].includes(o.status) && <ClearBag />}<div className="wrap pb-28"><div className="notice max-w-xl"><p>Reference <strong>{o.ref}</strong></p><ul className="mt-3">{o.items.map((i) => <li key={i.product_id + i.shade} className="flex justify-between"><span>{i.qty} × {i.name}, {i.shade}</span><span>{rupees(i.qty * i.unit_price)}</span></li>)}</ul><p className="mt-3 flex justify-between border-t border-aubergine/20 pt-3 font-semibold"><span>Total</span><span>{rupees(o.total)}</span></p></div><Link className="btn mt-7" href="/shop">Back to the shelf</Link></div></>;
}
