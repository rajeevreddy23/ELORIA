import type { Metadata } from 'next';
import Link from 'next/link';
import { q } from '@/lib/db';
import { getGallery, getServices } from '@/lib/content';
import { getUser } from '@/lib/auth';
import { inr } from '@/lib/format';
import type { BridalOption, BridalPackage } from '@/lib/bridal-math';
import { COLLECTIONS } from '@/lib/makeup-data';
import { Builder } from '@/components/bridal/Builder';
import { DemoCompare } from '@/components/BeforeAfter';
import { GalleryRail } from '@/components/GalleryWall';
import { Words } from '@/components/Words';
import { PetalFall, Photo } from '@/components/ui';

export const metadata: Metadata = { title: 'Bridal beauty', description: 'Pre-wedding skincare, engagement, wedding day and reception looks, with a package builder and estimate.' };
const CHAPTERS = [
  { when: 'Six weeks before', title: 'Skin, slowly', text: 'A gentle plan of facials so your skin is calm and rested. We never try anything new in the final week.', photo: 'mask-clay', alt: 'A facial with a white clay mask', link: 'gold-facial', bg: '#efe3ea' },
  { when: 'The engagement', title: 'Soft and bright', text: 'One point of focus, eyes or lips, that still looks like you in daylight and in every photograph.', photo: 'bride-flowers', alt: 'A smiling bride with red hair holding a bouquet', link: 'engagement-makeup', bg: '#f6dfd8' },
  { when: 'The night before', title: 'Mehndi and music', text: 'An artist for your hands and for your closest people, with nails finished the same evening.', photo: 'mehndi', alt: 'Hands decorated with mehndi and gold bangles', link: 'nail-art', bg: '#f0e0c8' },
  { when: 'The wedding', title: 'The look you planned', text: 'Long-wear makeup rehearsed at your trial, draping, jewellery setting and a touch-up kit that stays with you.', photo: 'bride-forest', alt: 'A bride in a pink silk saree in a garden', link: 'bridal-makeup', bg: '#f3d3cf' },
  { when: 'The reception', title: 'Evening glamour', text: 'Deeper eyes and sculpted cheeks that hold under stage lights and long photo lines, with a change of hair if you like.', photo: 'saree-plum', alt: 'A woman in a plum saree against red', link: 'reception-makeup', bg: '#e4d8ee' },
];
const HAIR = [['hair-back', 'Brushed layers', 'Honey-toned layers seen from behind'], ['hair-curls', 'Loose copper curls', 'Long copper curls'], ['hair-iron', 'Glossy waves', 'Hair being curled with an iron'], ['hair-long', 'Long and open', 'Long smooth hair'], ['hair-lavender', 'Lavender lengths', 'Long wavy lavender hair']];
const LOOKS = COLLECTIONS.find(c => c.group === 'Bridal')!.looks, FACES = ['olive', 'ivory', 'honey'];

export default async function Bridal() {
  const [options, packages, gallery, services, user] = await Promise.all([q<BridalOption>('select * from bridal_options where active order by kind, sort'), q<BridalPackage>('select * from bridal_packages where active order by sort'), getGallery(), getServices(), getUser()]);
  const has = new Set(services.map(s => s.id));
  return <>
    <header className="relative flex min-h-[100svh] items-end overflow-hidden bg-plum text-ivory">
      <div className="kenburns absolute -inset-y-[6%] inset-x-0" data-parallax="0.06"><Photo src="bride-gold" alt="A bride in a red veil with gold jewellery, eyes lowered" eager sizes="100vw" position="50% 22%" /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-plum via-plum/35 to-plum/45" /><div aria-hidden="true" className="goldsweep absolute inset-0" /><PetalFall count={26} />
      <div className="wrap relative pb-14 pt-40 md:pb-24">
        <Words as="h1" now className="font-display text-[clamp(3.2rem,10vw,9rem)] leading-[.95]">The bridal salon</Words>
        <p className="page-in mt-6 max-w-[46ch] text-xl text-champagne" style={{ animationDelay: '.45s' }}>From the first facial to the last dance, one team that knows your face, your jewellery and your timings.</p>
        <p className="page-in mt-8 flex flex-wrap gap-4" style={{ animationDelay: '.65s' }}><a href="#builder" className="btn btn-light">Build your package</a><a href="#journey" className="btn btn-ghost">See the journey</a></p>
      </div>
    </header>

    <section id="journey" className="sect wrap" aria-labelledby="journey-h">
      <h2 id="journey-h" className="h2 max-w-[14ch]">Five chapters before happily ever after</h2>
      <ol className="mt-12">{CHAPTERS.map((c, i) => <li key={c.title} className="sticky mb-10" style={{ top: `calc(84px + ${i * 14}px)` }}>
        <article className="soft grid overflow-hidden shadow-soft md:min-h-[540px] md:grid-cols-2" style={{ background: c.bg }}>
          <div className={`zoom relative min-h-[260px] ${i % 2 ? 'md:order-2' : ''}`}><Photo src={c.photo} alt={c.alt} sizes="(max-width: 768px) 100vw, 50vw" /></div>
          <div className="self-center p-7 md:p-14"><p className="text-dustydeep font-semibold">{c.when}</p><h3 className="h2 mt-2">{c.title}</h3><p className="mt-4 max-w-[44ch] text-lg">{c.text}</p>{has.has(c.link) && <p className="mt-6"><Link href={`/services/${c.link}`} className="link">About this treatment</Link></p>}</div>
        </article></li>)}</ol>
    </section>

    <section className="on-plum sect overflow-hidden" aria-labelledby="change-h">
      <div className="wrap"><h2 id="change-h" className="h2">Bare to bridal</h2><p className="lede mt-4">Drag across each face. These are colour previews on stock models to help you choose a direction, not photographs of finished work and not AI.</p>
        <ul className="mt-10 grid gap-8 md:grid-cols-3" data-stagger>{LOOKS.map((l, i) => <li key={l.name} className={i === 1 ? 'md:-mt-8' : ''}><DemoCompare model={FACES[i]} look={l.look} label={l.name} /><p className="h3 mt-4">{l.name}</p><Link href={`/makeover?model=${FACES[i]}`} className="link inline-block py-2">Try shades in the studio</Link></li>)}</ul></div>
    </section>

    <section className="sect overflow-hidden" aria-labelledby="albums"><div className="wrap"><Words>From the bridal albums</Words><p className="lede mt-4" id="albums">Open any photograph to see it full screen.</p></div><div className="mt-8"><GalleryRail items={gallery.filter(g => g.category === 'bridal')} /></div></section>

    <section className="bg-ivory sect overflow-hidden" aria-labelledby="hair-h"><div className="wrap"><h2 id="hair-h" className="h2" data-reveal>Hair to dream about</h2><p className="lede mt-4">Bring a favourite to your trial. We add fresh jasmine, roses or your own pieces.</p></div>
      <ul className="rail wrap mt-8 pb-4" tabIndex={0} aria-label="Hairstyle inspiration, scrolls sideways">{HAIR.map(([p, t, alt], i) => <li key={p} className="w-[min(66vw,280px)]"><figure><span className={`zoom relative block aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[24px] ${i % 2 ? 'md:mt-12' : ''}`}><Photo src={p} alt={alt} sizes="280px" /></span><figcaption className="h3 mt-3 text-center">{t}</figcaption></figure></li>)}</ul></section>

    <section className="sect wrap" aria-labelledby="packs"><h2 id="packs" className="h2">Three ways to be looked after</h2>
      <ul className="mt-10 grid gap-6 lg:grid-cols-3" data-stagger>{packages.map((p, i) => <li key={p.id} className={`soft flex flex-col overflow-hidden ${i === 1 ? 'on-plum lg:-translate-y-4' : 'bg-blush/50'}`}>
        <div className="zoom relative aspect-[4/3]"><Photo src={p.photo} alt="" sizes="(max-width: 1024px) 100vw, 33vw" /></div>
        <div className="flex grow flex-col p-7"><h3 className="h2">{p.name}</h3><p className="mt-1">{p.description}</p><ul className="mt-5 grow space-y-1.5">{p.includes.map(x => <li key={x} className="flex gap-2"><span className="text-gold" aria-hidden="true">✿</span>{x}</li>)}</ul><p className="font-display mt-6 text-4xl">{inr(p.price)}</p></div></li>)}</ul>
    </section>

    <section id="builder" className="wrap pb-28" aria-labelledby="builder-h"><h2 id="builder-h" className="h2">Build your own wedding plan</h2><p className="lede mb-10 mt-4">Choose what you want at each event and watch the estimate change.</p>
      <Builder options={options} packages={packages} user={user && { name: user.name, email: user.email, phone: user.phone }} />
    </section>
  </>;
}
