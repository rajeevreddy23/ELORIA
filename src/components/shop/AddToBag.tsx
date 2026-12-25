'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBag } from '@/lib/bag';

export function AddToBag({ id, name, stock, compact = false }: { id: string; name: string; stock: number; compact?: boolean }) {
  const add = useBag(s => s.add), have = useBag(s => s.items[id] ?? 0), [said, set] = useState(0), max = Math.min(10, stock), full = have >= max;
  if (stock < 1) return <p className="font-semibold text-dustydeep">Sold out for now</p>;
  return <div className="flex flex-wrap items-center gap-3">
    <button className={compact ? 'btn btn-sm' : 'btn'} disabled={full} onClick={() => { add(id); set(n => n + 1); }} aria-label={compact ? `Add ${name} to bag` : undefined}>{full ? 'All in your bag' : 'Add to bag'}</button>
    <span role="status"><AnimatePresence mode="wait">{said > 0 && <motion.span key={said} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>Added. <Link href="/bag" className="link">View bag ({have})</Link></motion.span>}</AnimatePresence></span>
  </div>;
}
