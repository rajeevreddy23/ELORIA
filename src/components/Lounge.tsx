'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTier } from '@/three/quality';
import type { Area } from '@/three/Salon';
import { Photo, Arrow } from './ui';

const Scene = dynamic(() => import('./LoungeCanvas'), { ssr: false });
const INFO: Record<Area, { title: string; text: string; href: string; go: string; photo: string; alt: string }> = {
  all: { title: 'Welcome in', text: 'Choose a corner of the lounge to walk up to it. Drag sideways to look around.', href: '/book', go: 'Book an appointment', photo: 'salon-bright', alt: 'A bright salon with round lit mirrors' },
  reception: { title: 'Reception', text: 'Tea, a seat and someone who has your booking ready.', href: '/book', go: 'Book at reception', photo: 'garden-room', alt: 'A lounge that opens to a garden' },
  makeup: { title: 'Makeup stations', text: 'Lit mirrors, velvet chairs and an artist who looks before they begin.', href: '/services?category=makeup', go: 'See makeup services', photo: 'salon-rose', alt: 'Rose velvet chairs facing a long mirror' },
  skincare: { title: 'Treatment room', text: 'Behind the curtain: a warm bed, low light and no hurry.', href: '/services?category=skincare', go: 'Explore facials', photo: 'spa-rest', alt: 'A guest resting during a treatment' },
  nails: { title: 'Nail table', text: 'Sketches first, then small paintings on ten fingers.', href: '/services/nail-art', go: 'Explore nail art', photo: 'nails-work', alt: 'Nails being worked on at a table' },
  shelves: { title: 'Product shelves', text: 'What we use at the chair, ready to take home.', href: '/shop', go: 'Visit the shop', photo: 'bottles-copper', alt: 'Copper coloured cosmetic bottles' },
};
export function Lounge() {
  const tier = useTier(), [area, set] = useState<Area>('all'), drag = useRef(0), held = useRef<number | null>(null), info = INFO[area], live = tier && tier !== 'off';
  const pick = (a: Area) => { drag.current = 0; set(a); };
  return <div>
    <div role="group" aria-label="Areas of the lounge" className="wrap flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] md:flex-wrap md:justify-center">{(Object.keys(INFO) as Area[]).map(k => <button key={k} className="chip shrink-0" aria-pressed={k === area} onClick={() => pick(k)}>{k === 'all' ? 'Whole lounge' : INFO[k].title}</button>)}</div>
    <div className="relative mx-auto mt-2 h-[calc(100svh-330px)] min-h-[460px] max-w-[1480px] touch-pan-y overflow-hidden rounded-[32px_8px_32px_8px] bg-blush"
      onPointerDown={e => (held.current = e.clientX)} onPointerMove={e => { if (held.current === null) return; drag.current = Math.max(-0.5, Math.min(0.5, drag.current - (e.clientX - held.current) * 0.004)); held.current = e.clientX; }} onPointerUp={() => (held.current = null)} onPointerLeave={() => (held.current = null)} onPointerCancel={() => (held.current = null)}>
      {live ? <Scene area={area} onPick={pick} drag={drag} /> : tier && <AnimatePresence mode="wait"><motion.div key={area} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} className="absolute inset-0"><Photo src={info.photo} alt={info.alt} sizes="100vw" /></motion.div></AnimatePresence>}
      <AnimatePresence mode="wait"><motion.div key={area} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="soft absolute inset-x-3 bottom-3 bg-pearl/94 p-5 shadow-soft backdrop-blur md:inset-x-auto md:bottom-6 md:left-6 md:max-w-sm md:p-7" aria-live="polite">
        <h2 className="h3">{info.title}</h2><p className="mt-1 text-mute">{info.text}</p><Link href={info.href} className="btn btn-sm mt-4">{info.go} <Arrow /></Link></motion.div></AnimatePresence>
    </div>
    {tier === 'off' && <p className="wrap mt-3 text-center text-mute">Showing photographs, because the 3D lounge is off on this device or because you prefer less motion.</p>}
  </div>;
}
