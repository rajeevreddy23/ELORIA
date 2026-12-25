'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORIES, inr, mins, type Category } from '@/lib/format';
import type { Service } from '@/lib/types';
import { useTier } from '@/three/quality';
import type { Species } from '@/three/flower';
import { Arrow, Photo } from './ui';

const Bed = dynamic(() => import('./GardenBed'), { ssr: false });
export const BLOOM: Record<Category, Species> = { skincare: 'lotus', makeup: 'rose', hair: 'dahlia', nails: 'tulip', grooming: 'cosmos' };
const WORDS: Record<Category, string> = { skincare: 'Lotus, for facials and rest.', makeup: 'Roses, for faces and occasions.', hair: 'Dahlias, full and layered, for hair.', nails: 'Tulips, neat and glossy, for hands and feet.', grooming: 'Cosmos, light and simple, for the finishing details.' };

/** One flower per service. Picking a flower opens it and shows what it is, what it costs and how to book. */
export function Garden({ services, start = 'makeup', initial }: { services: Service[]; start?: Category; initial?: string }) {
  const [cat, setCat] = useState<Category>(initial ? services.find(s => s.id === initial)?.category ?? start : start);
  const list = services.filter(s => s.category === cat), [picked, setPicked] = useState(initial ?? ''), [hover, setHover] = useState('');
  const s = list.find(x => x.id === picked) ?? list[0], tier = useTier(), slots = useRef<Record<string, HTMLElement | null>>({}), panel = useRef<HTMLDivElement>(null);
  const species = BLOOM[cat], live = tier && tier !== 'off';
  const pick = (id: string) => { setPicked(id); if (innerWidth < 1024) setTimeout(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80); };
  return <div>
    <div role="group" aria-label="Service categories" className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] md:flex-wrap md:justify-center">
      {(Object.keys(CATEGORIES) as Category[]).map(c => <button key={c} className="chip shrink-0" aria-pressed={c === cat} onClick={() => { setCat(c); setPicked(''); }}><img src={`/stills/${BLOOM[c]}.webp`} alt="" className="h-7 w-7 object-contain" />{CATEGORIES[c]}</button>)}
    </div>
    <p className="mt-4 text-center text-mute" aria-live="polite">{WORDS[cat]} Choose a flower.</p>
    <div className="mt-6 grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start">
      <div className="relative self-stretch overflow-hidden rounded-t-[46%] rounded-b-[28px] bg-[linear-gradient(180deg,#f7e6df,#efe1ea_55%,#dfe0d2)] px-2 pt-16 pb-8 lg:rounded-t-[240px]">
        {live && <Bed species={species} ids={list.map(x => x.id)} slots={slots} open={s?.id ?? ''} hover={hover} />}
        <ul key={cat} className="relative z-10 flex flex-wrap items-start justify-center gap-y-4">{list.map((x, i) => <li key={x.id} className={`page-in w-1/2 sm:w-1/3 ${i % 2 ? 'sm:pt-10' : ''}`} style={{ animationDelay: `${i * 0.07}s` }}>
          <button onClick={() => pick(x.id)} onPointerEnter={() => setHover(x.id)} onPointerLeave={() => setHover('')} onFocus={() => setHover(x.id)} onBlur={() => setHover('')} aria-pressed={x.id === s?.id} className="group flex w-full flex-col items-center gap-2 px-1 text-center">
            <span ref={el => { slots.current[x.id] = el; }} className="relative block aspect-square w-[min(100%,170px)]">
              {!live && <><img src={`/stills/${species}-bud.webp`} alt="" className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition duration-700 ${x.id === s?.id || x.id === hover ? 'scale-125 opacity-0' : ''}`} />
                <img src={`/stills/${species}.webp`} alt="" className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition duration-700 ${x.id === s?.id || x.id === hover ? 'scale-105' : 'scale-50 rotate-[-30deg] opacity-0'}`} /></>}
            </span>
            <span className={`rounded-[16px_4px_16px_4px] px-3 py-1.5 leading-snug transition-colors ${x.id === s?.id ? 'bg-plum text-pearl' : 'bg-pearl/80 group-hover:bg-pearl'}`}>{x.name}</span>
          </button></li>)}</ul>
      </div>
      <div ref={panel} className="scroll-mt-24 lg:sticky lg:top-24" aria-live="polite">
        <AnimatePresence mode="wait">{s && <motion.article key={s.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4 }} className="soft overflow-hidden bg-white shadow-soft">
          <div className="relative aspect-[16/11]"><Photo src={s.photo} alt={s.name} sizes="(max-width: 1024px) 100vw, 40vw" className="page-in" /></div>
          <div className="p-6 md:p-8"><h3 className="h3">{s.name}</h3><p className="mt-1 text-mute">{s.summary}</p>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-4"><span className="text-2xl font-semibold">{inr(s.price)}</span><span className="text-mute">{mins(s.duration_min)}</span></p>
            <p className="mt-4">{s.description}</p>
            <ul className="mt-4 space-y-1">{s.benefits.map(b => <li key={b} className="flex gap-2"><span className="text-gold" aria-hidden="true">✿</span>{b}</li>)}</ul>
            <div className="mt-6 flex flex-wrap items-center gap-4"><Link href={`/book?service=${s.id}`} className="btn">Book this <Arrow /></Link><Link href={`/services/${s.id}`} className="link">Full details</Link></div>
          </div></motion.article>}</AnimatePresence>
      </div>
    </div>
  </div>;
}
