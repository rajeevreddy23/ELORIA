import Link from 'next/link';
import { getProducts, getServices, getSettings, getStaff } from '@/lib/content';
import { COLLECTIONS } from '@/lib/makeup-data';
import { Hero } from '@/components/home/Hero';
import { ProductRail } from '@/components/home/ProductRail';
import { Garden } from '@/components/Garden';
import { DemoCompare } from '@/components/BeforeAfter';
import { Words } from '@/components/Words';
import { Arrow, PetalFall, Photo } from '@/components/ui';

/** Marks a first visit before the page is drawn, so the opening shot never flashes the page behind it. */
const INTRO = `try{if(location.pathname==='/'&&!sessionStorage.getItem('eloria-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.dataset.intro='1';setTimeout(function(){delete d.dataset.intro},15000)}}catch(e){}`;
const Vine = () => <svg viewBox="0 0 1200 120" className="w-full text-gold" data-draw aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
  <path pathLength={1} strokeDasharray="1" d="M0 70C140 10 260 110 420 70s250-70 400-20 240 40 380-20" /><path pathLength={1} strokeDasharray="1" d="M160 52c-6-24 8-38 30-40 0 24-10 36-30 40ZM520 56c4 24 22 34 44 30-6-22-22-32-44-30ZM900 57c-2-26 14-40 36-42-2 24-14 38-36 42Z" /></svg>;

export default async function Home() {
  const [services, products, staff, settings] = await Promise.all([getServices(), getProducts(), getStaff(), getSettings()]);
  return <>
    <script dangerouslySetInnerHTML={{ __html: INTRO }} />
    <Hero />
    <section className="sect wrap" aria-labelledby="garden">
      <div className="mb-10 text-center"><Words>Wander the service garden</Words><p className="lede mx-auto mt-4" data-reveal>Twenty-eight treatments, grown as flowers. Open one to see what it is, how long it takes and what it costs.</p></div>
      <span id="garden" className="sr-only">Our services</span>
      <Garden services={services} />
      <p className="mt-8 text-center"><Link href="/services" className="link">See every service and price</Link></p>
    </section>
    <Vine />
    <section className="sect wrap grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,480px)] lg:gap-20">
      <div><Words>Try the look before the chair</Words><p className="lede mt-5" data-reveal>Drag across the face to compare. In the studio you can change lips, eyes, brows, blush and hair on our models, or on your own photo, which never leaves your device.</p>
        <p className="mt-8 flex flex-wrap gap-4" data-reveal><Link href="/makeover" className="btn">Open the makeover studio <Arrow /></Link><Link href="/quiz" className="btn btn-line">Find your look</Link></p></div>
      <div data-reveal><DemoCompare model="ivory" look={COLLECTIONS[2].looks[0].look} label="Velvet plum look" /><p className="mt-3 text-center text-[.95rem] text-mute">Velvet plum, previewed on a stock model. A colour preview, not AI.</p></div>
    </section>
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-plum text-ivory">
      <div className="absolute -inset-y-[8%] inset-x-0" data-parallax="0.07"><Photo src="bride-gold" alt="A bride in a red veil with gold jewellery" sizes="100vw" position="50% 25%" /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-plum via-plum/45 to-plum/5" /><PetalFall count={16} />
      <div className="on-plum wrap relative !bg-transparent pb-16 md:pb-24"><Words className="h1">For the day you will remember</Words><p className="lede mt-5" data-reveal>Trials, skin preparation, hair with fresh flowers and an artist who keeps the room calm. Build your wedding package and see the estimate as you go.</p><p className="mt-8 flex flex-wrap gap-4" data-reveal><Link href="/bridal" className="btn btn-light">Enter the bridal salon</Link><Link href="/bridal#builder" className="btn btn-ghost">Build a package</Link></p></div>
    </section>
    <section className="on-plum sect overflow-hidden !pt-24"><div className="wrap"><Words>The product shelf</Words><p className="lede mt-4" data-reveal>Perfume, skincare and colour our artists use. Take a little of the lounge home.</p></div><ProductRail products={products} /></section>
    <section className="sect wrap grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <Link href="/lounge" className="group block"><span className="zoom relative block aspect-[16/11] rounded-t-[240px] rounded-b-[28px]" data-bloom><Photo src="salon-rose" alt="Rose velvet chairs facing a long mirror in the salon" sizes="(max-width: 1024px) 100vw, 55vw" /></span></Link>
      <div><Words>Walk through the lounge</Words><p className="lede mt-5" data-reveal>Reception, mirrors, the quiet treatment room and the nail table. Look around in 3D before you arrive.</p><p className="mt-8" data-reveal><Link href="/lounge" className="btn">Step inside <Arrow /></Link></p></div>
    </section>
    <section className="pb-24" aria-label="Our experts"><div className="wrap flex flex-wrap items-end justify-between gap-4"><Words>The people at the mirrors</Words><Link href="/experts" className="link py-2">Meet the whole team</Link></div>
      <ul className="rail wrap mt-10 pb-4" data-stagger>{staff.map((s, i) => <li key={s.id} className="w-[min(70vw,270px)]"><Link href={`/experts/${s.id}`} className="group block"><span className={`zoom relative block aspect-[3/4] ${i % 2 ? 'petal-b' : 'petal-a'}`}><Photo src={s.photo} alt="" sizes="270px" /></span><span className="h3 mt-4 block">{s.name}</span><span className="text-mute">{s.title}</span></Link></li>)}</ul></section>
    <section className="bg-blush/60"><div className="wrap sect text-center"><Words className="h1">Your chair is waiting</Words><p className="lede mx-auto mt-5 whitespace-pre-line" data-reveal>{settings.hours}</p><p className="mt-8 flex flex-wrap justify-center gap-4" data-reveal><Link href="/book" className="btn">Book your appointment</Link><Link href="/contact" className="btn btn-line">Find us</Link></p></div></section>
  </>;
}
