'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { GalleryItem } from '@/lib/types';
import { photo } from '@/lib/format';
import { useViewer } from './Lightbox';

const CATS = [['all', 'Everything'], ['bridal', 'Bridal'], ['party', 'Party makeup'], ['natural', 'Natural makeup'], ['hair', 'Hair'], ['nails', 'Nail art'], ['skincare', 'Skincare'], ['interiors', 'Salon interiors']] as const;
export function GalleryWall({ items }: { items: GalleryItem[] }) {
  const [cat, set] = useState('all'), list = items.filter(i => cat === 'all' || i.category === cat), { show, viewer } = useViewer(list);
  return <>
    <div role="group" aria-label="Gallery categories" className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] md:flex-wrap">{CATS.map(([id, t]) => <button key={id} className="chip shrink-0" aria-pressed={cat === id} onClick={() => set(id)}>{t}</button>)}</div>
    <p className="sr-only" role="status">{list.length} photos</p>
    {list.length === 0 && <p className="soft mt-8 bg-ivory p-8">No photos here yet.</p>}
    <AnimatePresence mode="wait"><motion.ul key={cat} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 columns-2 gap-3 md:columns-3 md:gap-5 xl:columns-4">
      {list.map((g, i) => <motion.li key={g.id} className="mb-3 break-inside-avoid md:mb-5" initial={{ clipPath: 'ellipse(10% 8% at 50% 60%)', opacity: 0 }} whileInView={{ clipPath: 'ellipse(120% 120% at 50% 60%)', opacity: 1 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 1.1, ease: [0.22, 0.8, 0.24, 1], delay: (i % 4) * 0.08 }}>
        <button onClick={() => show(i)} className="zoom group relative block w-full overflow-hidden rounded-[24px_6px_24px_6px]">
          <img src={photo(g.src).startsWith('/api/') ? photo(g.src) : `/_next/image?url=${encodeURIComponent(photo(g.src))}&w=640&q=75`} alt={g.alt} loading={i < 4 ? 'eager' : 'lazy'} className="block h-auto w-full" />
          <span className="absolute inset-x-2 bottom-2 rounded-[14px_4px_14px_4px] bg-plum/80 px-3 py-2 text-left text-[.95rem] text-pearl backdrop-blur transition duration-500 md:translate-y-[140%] md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0">{g.caption}</span>
        </button></motion.li>)}
    </motion.ul></AnimatePresence>
    {viewer}
  </>;
}
/** A sideways strip of photos that opens in the same viewer. */
export function GalleryRail({ items }: { items: GalleryItem[] }) {
  const { show, viewer } = useViewer(items);
  return <>
    <ul className="rail wrap py-4">{items.map((g, i) => <li key={g.id} className="w-[min(74vw,340px)]"><button onClick={() => show(i)} className="block w-full text-left">
      <span className={`zoom relative block aspect-[3/4] overflow-hidden ${i % 2 ? 'petal-b' : 'petal-a'}`}><img src={`/_next/image?url=${encodeURIComponent(photo(g.src))}&w=750&q=75`} alt={g.alt} loading="lazy" className="h-full w-full object-cover" /></span><span className="mt-3 block">{g.caption}</span></button></li>)}</ul>
    {viewer}
  </>;
}
