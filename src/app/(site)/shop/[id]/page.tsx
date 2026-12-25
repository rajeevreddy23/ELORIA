import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProducts } from '@/lib/content';
import { inr } from '@/lib/format';
import { ProductViewer } from '@/components/shop/ProductViewer';
import { AddToBag } from '@/components/shop/AddToBag';

type P = { params: Promise<{ id: string }> };
const find = async (params: P['params']) => { const { id } = await params; return (await getProducts()).find(p => p.id === id); };
export async function generateMetadata({ params }: P): Promise<Metadata> { const p = await find(params); return p ? { title: p.name, description: p.tagline } : {}; }
export default async function ProductPage({ params }: P) {
  const p = await find(params); if (!p) notFound();
  const others = (await getProducts()).filter(x => x.id !== p.id).slice(0, 4);
  return <div className="wrap pt-28 pb-24 md:pt-36">
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16"><div className="page-in lg:sticky lg:top-24 lg:self-start"><ProductViewer key={p.id} kind={p.kind} colour={p.colour} name={p.name} /></div>
      <div className="page-in self-center"><p><Link href="/shop" className="link">Shop</Link></p><h1 className="h2 mt-3">{p.name}</h1><p className="lede mt-3">{p.tagline}</p>
        <p className="mt-5 flex items-baseline gap-4"><span className="font-display text-4xl">{inr(p.price)}</span><span className="text-mute">{p.size}</span></p>
        <div className="mt-6"><AddToBag id={p.id} name={p.name} stock={p.stock} /></div>{p.stock > 0 && p.stock <= 5 && <p className="mt-2 text-dustydeep">Only {p.stock} left.</p>}
        <p className="mt-8 max-w-[58ch]">{p.description}</p>
        <div className="mt-8 divide-y divide-line border-y border-line">{([['What it does', p.benefits], ['Ingredients', p.ingredients]] as const).map(([t, l], i) => <details key={t} open={!i} className="group py-4"><summary className="h3 flex list-none items-center justify-between">{t}<span aria-hidden="true" className="text-gold transition-transform group-open:rotate-45">+</span></summary><ul className="page-in mt-3 space-y-1.5">{l.map(x => <li key={x} className="flex gap-2"><span className="text-gold" aria-hidden="true">✿</span>{x}</li>)}</ul></details>)}</div>
        <p className="mt-4 text-[.95rem] text-mute">A short ingredient list is shown. Check the label and patch test if your skin reacts easily.</p></div></div>
    <h2 className="h3 mt-24">Also on the shelf</h2><ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{others.map(o => <li key={o.id}><Link href={`/shop/${o.id}`} className="group block text-center"><span className="block rounded-t-full rounded-b-[20px] bg-blush/60 p-4"><img src={`/stills/${o.kind}.webp`} alt="" className="mx-auto aspect-square w-full object-contain transition duration-700 group-hover:-translate-y-2" /></span><span className="mt-3 block">{o.name}</span><span className="font-semibold">{inr(o.price)}</span></Link></li>)}</ul>
  </div>;
}
