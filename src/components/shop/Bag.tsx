'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBag } from '@/lib/bag';
import { api } from '@/lib/client';
import { inr } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Alert, Field, useSubmit } from '../form';
import { Empty } from '../ui';

export function Bag({ products, user, cards, cancelled }: { products: Product[]; user: { name: string; email: string; phone: string } | null; cards: boolean; cancelled: boolean }) {
  const { items, set, clear } = useBag(), [ready, setReady] = useState(false), [code, setCode] = useState(''), [offer, setOffer] = useState<{ code: string; discount: number; title: string } | null>(null), [codeError, setCodeError] = useState(''), [method, setMethod] = useState<'salon' | 'card'>('salon');
  useEffect(() => { Promise.resolve(useBag.persist.rehydrate()).then(() => setReady(true)); }, []);
  const lines = products.filter(p => items[p.id]).map(p => ({ ...p, qty: items[p.id] })), subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  useEffect(() => { setOffer(null); setCodeError(''); }, [subtotal]);
  const apply = async () => { setCodeError(''); try { setOffer(await api('/api/offers/check', { code, total: subtotal, kind: 'products' })); } catch (e: any) { setOffer(null); setCodeError(e.message); } };
  const f = useSubmit(async v => {
    const r = await api('/api/orders', { name: v.name, email: v.email, phone: v.phone, method, coupon: offer?.code, items: lines.map(l => ({ id: l.id, qty: l.qty })) });
    clear(); window.location.assign(r.link);
  });
  if (!ready) return <p role="status" className="text-mute">Opening your bag</p>;
  if (!lines.length) return <Empty title="Your bag is empty" href="/shop" action="Visit the shop">Perfume, skincare and colour are waiting on the shelf.</Empty>;
  return <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
    <div>{cancelled && <p role="status" className="mb-4 rounded-lg bg-ivory p-4">Payment was cancelled. Nothing was charged.</p>}
      <ul className="divide-y divide-line"><AnimatePresence initial={false}>{lines.map(l => <motion.li key={l.id} layout exit={{ opacity: 0, x: -40 }} className="flex gap-4 py-5">
        <Link href={`/shop/${l.id}`} className="shrink-0 rounded-t-full rounded-b-[14px] bg-blush/70 p-2"><img src={`/stills/${l.kind}.webp`} alt="" className="h-24 w-20 object-contain" /></Link>
        <div className="flex min-w-0 grow flex-wrap items-center justify-between gap-3"><div><p className="h3">{l.name}</p><p className="text-mute">{inr(l.price)} each</p>{l.qty > l.stock && <p className="bad">Only {l.stock} left.</p>}</div>
          <div className="flex items-center gap-2" role="group" aria-label={`Quantity of ${l.name}`}><button className="chip !min-w-11" onClick={() => set(l.id, l.qty - 1)} aria-label={`One fewer ${l.name}`}>−</button><output className="w-6 text-center">{l.qty}</output><button className="chip !min-w-11" disabled={l.qty >= Math.min(10, l.stock)} onClick={() => set(l.id, l.qty + 1)} aria-label={`One more ${l.name}`}>+</button></div>
          <p className="w-24 text-right font-semibold">{inr(l.price * l.qty)}</p><button className="link py-2" onClick={() => set(l.id, 0)} aria-label={`Remove ${l.name}`}>Remove</button></div></motion.li>)}</AnimatePresence></ul></div>
    <form onSubmit={f.onSubmit} noValidate className="soft h-fit space-y-4 bg-ivory p-6 md:p-8">
      <h2 className="h3">Checkout</h2>
      <Field label="Your name" name="name" required autoComplete="name" defaultValue={user?.name} error={f.err('name')} /><Field label="Email" name="email" type="email" required autoComplete="email" defaultValue={user?.email} error={f.err('email')} /><Field label="Phone" name="phone" type="tel" required autoComplete="tel" defaultValue={user?.phone} error={f.err('phone')} />
      <div className="flex items-end gap-2"><Field label="Offer code" value={code} onChange={e => setCode(e.target.value)} className="grow" error={codeError || undefined} autoCapitalize="characters" /><button type="button" className="chip !min-h-[52px]" disabled={!code.trim()} onClick={apply}>Apply</button></div>
      <fieldset><legend className="mb-2 font-medium">How will you pay?</legend><div className="grid gap-2">
        <label className="chip !justify-start"><input type="radio" className="sr-only" name="method" checked={method === 'salon'} onChange={() => setMethod('salon')} />Reserve and pay at the salon</label>
        {cards ? <label className="chip !justify-start"><input type="radio" className="sr-only" name="method" checked={method === 'card'} onChange={() => setMethod('card')} />Pay now by card</label> : <p className="text-[.95rem] text-mute">Card payment is not switched on for this site yet.</p>}</div></fieldset>
      <dl className="space-y-1 border-t border-line pt-4"><div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>{offer && <div className="flex justify-between text-dustydeep"><dt>{offer.title}</dt><dd>−{inr(offer.discount)}</dd></div>}<div className="flex items-baseline justify-between"><dt>Total</dt><dd className="font-display text-3xl">{inr(subtotal - (offer?.discount ?? 0))}</dd></div></dl>
      <Alert>{f.general}</Alert><button className="btn w-full" disabled={f.busy}>{f.busy ? 'One moment' : method === 'card' ? 'Continue to payment' : 'Reserve my order'}</button>
    </form>
  </div>;
}
