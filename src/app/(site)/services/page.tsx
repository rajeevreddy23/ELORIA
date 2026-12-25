import type { Metadata } from 'next';
import Link from 'next/link';
import { getServices } from '@/lib/content';
import { CATEGORIES, inr, mins, type Category } from '@/lib/format';
import { Garden } from '@/components/Garden';
import { Words } from '@/components/Words';

export const metadata: Metadata = { title: 'Services and prices' };
export default async function Services({ searchParams }: { searchParams: Promise<{ category?: string; service?: string }> }) {
  const p = await searchParams, services = await getServices();
  const start = p.category && p.category in CATEGORIES ? p.category as Category : 'makeup';
  return <>
    <header className="wrap pt-32 pb-8 text-center md:pt-40"><h1 className="h1 page-in">The service garden</h1><p className="lede page-in mx-auto mt-5">Every flower is a treatment. Open one to see the price, the time it takes and what it does for you.</p></header>
    <div className="wrap"><h2 className="sr-only">Treatments by category</h2><Garden key={start + (p.service ?? '')} services={services} start={start} initial={p.service} /></div>
    <section className="wrap sect" aria-label="Price list">
      <Words>The whole menu</Words>
      <div className="mt-10 gap-14 md:columns-2">{(Object.entries(CATEGORIES)).map(([c, title]) => <div key={c} className="mb-12 break-inside-avoid" data-reveal><h3 className="h3 border-b border-gold pb-3">{title}</h3>
        <ul>{services.filter(s => s.category === c).map(s => <li key={s.id}><Link href={`/services/${s.id}`} className="group flex items-baseline gap-3 border-b border-line py-3"><span className="group-hover:text-dustydeep">{s.name}<span className="block text-[.95rem] text-mute">{mins(s.duration_min)}</span></span><span className="ml-auto font-semibold">{inr(s.price)}</span></Link></li>)}</ul></div>)}</div>
    </section>
  </>;
}
