import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServices, getStaff } from '@/lib/content';
import { q } from '@/lib/db';
import { nextOpen } from '@/lib/booking';
import { at, clock, inr, longDate, shortDate } from '@/lib/format';
import { Arrow, Photo } from '@/components/ui';
import { GalleryRail } from '@/components/GalleryWall';

type P = { params: Promise<{ id: string }> };
const find = async (params: P['params']) => { const { id } = await params; return (await getStaff()).find(s => s.id === id); };
export async function generateMetadata({ params }: P): Promise<Metadata> { const x = await find(params); return x ? { title: `${x.name}, ${x.title}` } : {}; }
export default async function Expert({ params }: P) {
  const x = await find(params); if (!x) notFound();
  const [services, links, reviews] = await Promise.all([getServices(), q<{ service_id: string }>('select service_id from staff_services where staff_id=$1', [x.id]),
    q(`select r.id, r.author, r.rating, r.body, r.created_at, s.name as service from reviews r join services s on s.id=r.service_id where r.staff_id=$1 and r.status='approved' order by r.created_at desc limit 20`, [x.id])]);
  const mine = services.filter(s => links.some(l => l.service_id === s.id)), open = mine[0] ? await nextOpen(x.id, mine[0].id) : [];
  const work = x.portfolio.map((p, i) => ({ id: `${x.id}-${i}`, src: p, alt: `Example of work, ${x.title.toLowerCase()}`, caption: '', category: '' }));
  return <>
    <header className="wrap grid gap-10 pt-28 md:pt-36 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-16">
      <div className="petal-a relative aspect-[4/5] overflow-hidden" style={{ animation: 'bloomin 1.4s var(--ease-silk) backwards' }}><Photo src={x.photo} alt={`Portrait of ${x.name}`} eager sizes="(max-width: 1024px) 100vw, 460px" /></div>
      <div className="page-in self-center"><p><Link href="/experts" className="link">Our experts</Link></p><h1 className="h1 mt-3">{x.name}</h1><p className="mt-3 text-xl text-dustydeep">{x.title}</p><p className="text-mute">{x.years} years of experience{x.is_sample ? ', sample profile' : ''}</p><p className="lede mt-6">{x.bio}</p><p className="mt-8"><Link href={`/book?staff=${x.id}`} className="btn">Book with {x.name.split(' ')[0]} <Arrow /></Link></p></div>
    </header>
    <section className="pt-24" aria-labelledby="work"><h2 id="work" className="h2 wrap">Portfolio</h2><div className="mt-6"><GalleryRail items={work} /></div></section>
    <section className="wrap mt-20 grid gap-12 lg:grid-cols-2">
      <div><h2 className="h3">Next free times</h2>{mine[0] && <p className="text-mute">Shown for {mine[0].name.toLowerCase()}.</p>}
        {open.length === 0 ? <p className="mt-4">No free times in the next two weeks. <Link href="/contact" className="link">Ask us</Link>.</p> : <ul className="mt-4 space-y-4">{open.map(d => <li key={d.date}><p className="font-medium">{longDate(at(d.date, '12:00'))}</p><p className="mt-2 flex flex-wrap gap-2">{d.times.map(t => <Link key={t} href={`/book?staff=${x.id}&service=${mine[0].id}`} className="chip">{clock(t)}</Link>)}</p></li>)}</ul>}
        <h2 className="h3 mt-12">Treatments</h2><ul className="mt-3">{mine.map(s => <li key={s.id}><Link href={`/book?service=${s.id}&staff=${x.id}`} className="flex justify-between gap-4 border-b border-line py-3 hover:text-dustydeep"><span>{s.name}</span><span className="font-semibold">{inr(s.price)}</span></Link></li>)}</ul></div>
      <div><h2 className="h3">Guest reviews</h2>{reviews.length === 0 ? <p className="soft mt-4 bg-ivory p-6">No reviews yet. Guests can write one after a completed appointment.</p> : <ul className="mt-4 space-y-4">{reviews.map(r => <li key={r.id} className="soft bg-ivory p-6"><p className="text-gold text-xl" role="img" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>{r.body && <p className="mt-2">{r.body}</p>}<p className="mt-2 text-mute">{r.author}, {r.service.toLowerCase()}, {shortDate(r.created_at)}</p></li>)}</ul>}</div>
    </section>
    <div className="h-24" />
  </>;
}
