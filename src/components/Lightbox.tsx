'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { GalleryItem } from '@/lib/types';
import { Arrow, Cross, Photo } from './ui';
import { scrollHold } from './Motion';

/** Full-screen viewer: arrow keys, swipe and Escape. */
export function useViewer(items: GalleryItem[]) {
  const [at, set] = useState<number | null>(null), box = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null), x = useRef(0);
  const open = at !== null, item = open ? items[at] : null, step = (d: number) => set(i => i === null ? i : (i + d + items.length) % items.length);
  useEffect(() => {
    if (!open) return; scrollHold(true); box.current?.querySelector('button')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') { const f = [...box.current!.querySelectorAll<HTMLElement>('button')], i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); scrollHold(false); from.current?.focus(); };
  }, [open]);
  const viewer = typeof document !== 'undefined' && createPortal(<AnimatePresence>{item && <motion.div ref={box} role="dialog" aria-modal="true" aria-label={item.caption || 'Photo'} data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="on-plum fixed inset-0 z-[80] flex flex-col !bg-plum/97 p-4"
    onTouchStart={e => (x.current = e.touches[0].clientX)} onTouchEnd={e => { const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }}>
    <div className="flex justify-end"><button className="grid h-12 w-12 place-items-center" onClick={() => set(null)} aria-label="Close viewer"><Cross /></button></div>
    <motion.div key={item.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} className="relative min-h-0 flex-1"><Photo src={item.src} alt={item.alt} sizes="100vw" className="!object-contain" /></motion.div>
    <div className="flex items-center justify-between gap-4 pt-4"><button className="chip" onClick={() => step(-1)} aria-label="Previous photo"><Arrow className="rotate-180" /></button><p className="text-center" aria-live="polite">{item.caption}</p><button className="chip" onClick={() => step(1)} aria-label="Next photo"><Arrow /></button></div>
  </motion.div>}</AnimatePresence>, document.body);
  return { show: (i: number) => { from.current = document.activeElement as HTMLElement; set(i); }, viewer };
}
