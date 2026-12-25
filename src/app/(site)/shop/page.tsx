import type { Metadata } from 'next';
import Link from 'next/link';
import { getProducts } from '@/lib/content';
import { inr } from '@/lib/format';
import { AddToBag } from '@/components/shop/AddToBag';
import { PetalFall } from '@/components/ui';

export const metadata: Metadata = { title: 'Shop' };
const KINDS: Record<string, string> = { all: 'Everything', perfume: 'Perfume', skin: 'Skincare', colour: 'Colour and tools', haircare: 'Hair care' };
const GROUP: Record<string, string> = { perfume: 'perfume', jar: 'skin', serum: 'skin', lipstick: 'colour', brush: 'colour', palette: 'colour', haircare: 'haircare' };
export default async function Shop({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const t = (await searchParams).type, type = t && t in KINDS ? t : 'all', list = (await getProducts()).filter(p => type === 'all' || GROUP[p.kind] === type);
  return <div className="on-plum relative overflow-hidden"><PetalFall count={12} />
    <div className="wrap relative pt-32 pb-28 md:pt-40"><h1 className="h1 page-in">The beauty shelf</h1><p className="lede page-in mt-5">The perfume, skincare and colour we use at the chair. Collect at the salon or pay online.</p>
      <nav aria-label="Product types" className="mt-8 flex gap-2 overflow-x-auto pb-2">{Object.entries(KINDS).map(([k, v]) => <Link key={k} href={k === 'all' ? '/shop' : `/shop?type=${k}`} scroll={false} aria-current={k === type ? 'page' : undefined} className={`chip shrink-0 !border-white/35 ${k === type ? '!bg-ivory !text-plum' : ''}`}>{v}</Link>)}</nav>
      <ul key={type} className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{list.map((p, i) => <li key={p.id} className="page-in flex flex-col" style={{ animationDelay: `${i * 0.06}s` }}>
        <Link href={`/shop/${p.id}`} className="group relative block aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[24px] bg-gradient-to-b from-[#f7e4dd] to-[#d9b9c4] text-plum">
          <img src={`/stills/${p.kind}.webp`} alt="" className="absolute inset-[8%] h-[76%] w-[84%] object-contain drop-shadow-2xl transition duration-700 group-hover:-translate-y-4 group-hover:rotate-6" style={{ animation: `breathe ${6 + (i % 3)}s ${i * 0.3}s ease-in-out infinite` }} />
          <span className="absolute inset-x-0 bottom-0 bg-plum/85 p-4 text-center text-[.95rem] text-ivory transition duration-500 md:translate-y-full md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0">{p.benefits.join(', ')}</span></Link>
        <h2 className="h3 mt-4"><Link href={`/shop/${p.id}`}>{p.name}</Link></h2><p className="grow text-[#dcc5cc]">{p.tagline}</p><p className="my-3 font-semibold text-champagne">{inr(p.price)}<span className="ml-2 font-normal text-[#dcc5cc]">{p.size}</span></p>
        <div className="[&_.btn]:bg-ivory [&_.btn]:text-plum [&_.btn:hover]:text-pearl [&_p]:text-champagne"><AddToBag id={p.id} name={p.name} stock={p.stock} compact /></div></li>)}</ul>
    </div>
  </div>;
}
