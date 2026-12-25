'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBag } from '@/lib/bag';
import { Cross, Photo, Wordmark } from './ui';
import { scrollHold } from './Motion';

const NAV = [['/services', 'Services', 'mask-brush'], ['/makeover', 'Makeover', 'makeup-lips'], ['/bridal', 'Bridal', 'bride-gold'], ['/shop', 'Shop', 'serum-leaf'], ['/gallery', 'Gallery', 'nails-lilac'], ['/lounge', 'The lounge', 'salon-rose'], ['/experts', 'Experts', 'expert-1']] as const;
const MORE = [['/quiz', 'Find your look'], ['/skincare', 'Skincare guide'], ['/contact', 'Contact and directions']] as const;
/** Pages that open on a dark background need a light header until it turns solid. */
const DARK = ['/bridal', '/shop'];
export function Header({ user }: { user: { name: string; role: string } | null }) {
  const path = usePathname(), [solid, setSolid] = useState(false), [hide, setHide] = useState(false), [open, setOpen] = useState(false), [pic, setPic] = useState(0);
  const count = useBag(s => Object.values(s.items).reduce((a, b) => a + b, 0)), dlg = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { let last = scrollY; const f = () => { setSolid(scrollY > 40); if (Math.abs(scrollY - last) > 6) { setHide(scrollY > last && scrollY > 500); last = scrollY; } }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { if (!open) return; scrollHold(true); dlg.current?.querySelector<HTMLElement>('button')?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
      if (e.key === 'Tab') { const f = [...dlg.current!.querySelectorAll<HTMLElement>('a,button')], a = f[0], z = f.at(-1)!; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); scrollHold(false); }; }, [open]);
  if (path.startsWith('/admin') || path.startsWith('/dev')) return null;
  const light = DARK.includes(path) && !solid, account = user ? (user.role === 'customer' ? ['/account', 'Account'] : ['/admin', 'Dashboard']) : ['/login', 'Log in'];
  return <>
    <header className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow] duration-500 ${hide && !open ? '-translate-y-full focus-within:translate-y-0' : ''} ${solid ? 'bg-pearl/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : ''} ${light ? 'text-ivory' : 'text-ink'}`}>
      <div className="mx-auto flex h-[72px] max-w-[1480px] items-center justify-between gap-6 px-[clamp(18px,3.5vw,48px)]">
        <Link href="/" aria-label="ÉLORIA Beauty Lounge, home" className="shrink-0 py-3"><Wordmark className="text-[1.55rem]" petal={light ? 'text-champagne' : 'text-dusty'} /></Link>
        <nav aria-label="Main" className="hidden items-center gap-[clamp(14px,1.75vw,30px)] lg:flex">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined} className="group relative py-2 text-[1rem]">{t}<span className={`absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-100 ${path.startsWith(h) ? '' : 'scale-x-0'}`} /></Link>)}</nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href={account[0]} className="hidden px-2 py-2 sm:block">{account[1]}</Link>
          <Link href="/bag" className="flex min-h-11 items-center px-2" aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}>Bag{count > 0 && <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="ml-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-dustydeep px-1.5 text-sm font-semibold text-white">{count}</motion.span>}</Link>
          <Link href="/book" className={`btn btn-sm hidden md:inline-flex ${light ? 'btn-light' : ''}`}>Book</Link>
          <button ref={btn} onClick={() => setOpen(true)} aria-expanded={open} className="min-h-11 px-2 font-medium lg:hidden">Menu</button>
        </div>
      </div>
    </header>
    <AnimatePresence>{open && <motion.div ref={dlg} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent className="on-plum fixed inset-0 z-[60] overflow-y-auto" initial={{ clipPath: 'ellipse(0% 0% at 100% 0%)' }} animate={{ clipPath: 'ellipse(160% 160% at 100% 0%)' }} exit={{ clipPath: 'ellipse(0% 0% at 100% 0%)' }} transition={{ duration: 0.75, ease: [0.6, 0, 0.2, 1] }}>
      <div className="absolute inset-0 opacity-25">{<Photo key={pic} src={NAV[pic][2]} alt="" sizes="100vw" className="page-in" />}</div><div className="absolute inset-0 bg-gradient-to-t from-plum via-plum/75 to-plum/60" />
      <div className="relative flex min-h-full flex-col px-[18px] pb-8"><div className="flex h-[72px] items-center justify-between"><Wordmark className="text-[1.55rem]" petal="text-champagne" /><button onClick={() => { setOpen(false); btn.current?.focus(); }} className="grid h-11 w-11 place-items-center" aria-label="Close menu"><Cross /></button></div>
        <nav aria-label="Main" className="mt-4 flex flex-col">{NAV.map(([h, t], i) => <motion.div key={h} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6 }}><Link href={h} onFocus={() => setPic(i)} onPointerEnter={() => setPic(i)} className="font-display block py-2 text-[2.1rem] leading-tight">{t}</Link></motion.div>)}</nav>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1">{MORE.map(([h, t]) => <Link key={h} href={h} className="link py-2">{t}</Link>)}<Link href={account[0]} className="link py-2">{account[1]}</Link></div>
        <Link href="/book" className="btn btn-light mt-8">Book an appointment</Link></div></motion.div>}</AnimatePresence>
  </>;
}
