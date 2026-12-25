import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getService, getServices, getStaff } from '@/lib/content';
import { q, one } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { CATEGORIES, inr, mins } from '@/lib/format';
import { Arrow, Photo } from '@/components/ui';
import { Favourite } from '@/components/Favourite';

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = await getService((await params).id); return s ? { title: s.name, description: s.summary } : {}; }
export default async function ServicePage({ params }: P) {
  const s = await getService((await params).id); if (!s) notFound();
  const [all, staff, links, u] = await Promise.all([getServices(), getStaff(), q<{ staff_id: string }>('select staff_id from staff_services where service_id = $1', [s.id]), getUser()]);
  const fav = u ? !!(await one('select 1 from favourite_services where profile_id=$1 and service_id=$2', [u.id, s.id])) : false;
  const who = staff.filter(x => links.some(l => l.staff_id === x.id)), more = all.filter(x => x.category === s.category && x.id !== s.id).slice(0, 3);
  return <>
    <article className="wrap grid gap-10 pt-28 md:pt-36 lg:grid-cols-2 lg:gap-16">
      <div className="petal-b relative aspect-[4/5] overflow-hidden max-lg:aspect-[4/3]" style={{ animation: 'bloomin 1.4s var(--ease-silk) backwards' }}><Photo src={s.photo} alt={s.name} eager /></div>
      <div className="page-in self-center">
        <p><Link className="link" href={`/services?category=${s.category}`}>{CATEGORIES[s.category]}</Link></p>
        <h1 className="h2 mt-3">{s.name}</h1><p className="lede mt-4">{s.summary}</p>
        <p className="mt-6 flex flex-wrap items-baseline gap-x-5"><span className="font-display text-4xl">{inr(s.price)}</span><span className="text-mute">{mins(s.duration_min)}</span></p>
        <p className="mt-6 max-w-[60ch]">{s.description}</p>
        <h2 className="h3 mt-8">What you get</h2><ul className="mt-3 space-y-1.5">{s.benefits.map(b => <li key={b} className="flex gap-2"><span className="text-gold" aria-hidden="true">✿</span>{b}</li>)}</ul>
        <div className="mt-8 flex flex-wrap items-center gap-3"><Link href={`/book?service=${s.id}`} className="btn">Book this service <Arrow /></Link><Favourite service={s.id} on={fav} signedIn={!!u} /></div>
      </div>
    </article>
    {who.length > 0 && <section className="wrap sect pb-0"><h2 className="h3">Who you can book it with</h2><ul className="mt-6 flex flex-wrap gap-5">{who.map(x => <li key={x.id}><Link href={`/experts/${x.id}`} className="flex items-center gap-4 rounded-full bg-ivory py-2 pl-2 pr-6 hover:bg-blush"><span className="relative h-16 w-16 overflow-hidden rounded-full"><Photo src={x.photo} alt="" sizes="64px" /></span><span>{x.name}<span className="block text-[.95rem] text-mute">{x.title}</span></span></Link></li>)}</ul></section>}
    <section className="wrap sect"><h2 className="h3">You may also like</h2><ul className="mt-6 grid gap-6 sm:grid-cols-3" data-stagger>{more.map(m => <li key={m.id}><Link href={`/services/${m.id}`} className="group block"><span className="zoom petal-a relative block aspect-[4/3]"><Photo src={m.photo} alt="" sizes="33vw" /></span><span className="mt-3 flex justify-between gap-3"><span>{m.name}</span><span className="font-semibold">{inr(m.price)}</span></span></Link></li>)}</ul></section>
  </>;
}
