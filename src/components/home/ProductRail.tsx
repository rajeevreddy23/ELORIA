'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { inr } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Arrow } from '../ui';

/** A swipeable shelf of products floating over their reflections. */
export function ProductRail({ products }: { products: Product[] }) {
  const rail = useRef<HTMLUListElement>(null), move = (d: number) => rail.current?.scrollBy({ left: d * Math.min(700, rail.current.clientWidth * 0.8), behavior: 'smooth' });
  return <div>
    <ul ref={rail} className="rail px-[clamp(18px,4.5vw,64px)] py-8">{products.map((p, i) => <li key={p.id} className="w-[min(68vw,300px)]"><Link href={`/shop/${p.id}`} className="group block text-center">
      <span className="relative block h-[320px]">
        <span aria-hidden="true" className="absolute inset-x-6 bottom-0 top-10 rounded-t-full bg-gradient-to-b from-white/10 to-white/[.03] ring-1 ring-champagne/25 transition duration-700 group-hover:from-champagne/25" />
        <img src={`/stills/${p.kind}.webp`} alt="" loading="lazy" className="absolute left-1/2 top-4 h-[230px] w-[230px] -translate-x-1/2 object-contain drop-shadow-2xl transition duration-700 group-hover:-translate-y-3 group-hover:rotate-6" style={{ animation: `breathe ${6 + (i % 3)}s ${i * 0.4}s ease-in-out infinite` }} />
        <img src={`/stills/${p.kind}.webp`} alt="" loading="lazy" aria-hidden="true" className="absolute left-1/2 top-[238px] h-[120px] w-[230px] -translate-x-1/2 -scale-y-100 object-contain object-bottom opacity-20 [mask-image:linear-gradient(to_top,black,transparent_70%)]" />
      </span>
      <span className="h3 mt-4 block">{p.name}</span><span className="block text-[#dcc5cc]">{p.tagline}</span><span className="mt-1 block font-semibold text-champagne">{inr(p.price)}</span></Link></li>)}</ul>
    <div className="wrap flex items-center gap-3"><button className="chip !border-white/40" onClick={() => move(-1)} aria-label="Previous products"><Arrow className="rotate-180" /></button><button className="chip !border-white/40" onClick={() => move(1)} aria-label="Next products"><Arrow /></button><Link href="/shop" className="btn btn-light btn-sm ml-auto">Visit the shop</Link></div>
  </div>;
}
