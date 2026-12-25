"use client";
import Lenis from "lenis";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { clock, dayNames, SAMPLE, salon } from "@/lib/content";
import { useBag, usePrefs } from "@/lib/client";

const main = [["/services", "Services"], ["/studio", "Makeover studio"], ["/bridal", "Bridal"], ["/shop", "Shop"], ["/gallery", "Looks"]];
const more = [["/skin", "Skin and ingredients"], ["/quiz", "Find your visit"], ["/salon", "Walk through the salon"], ["/team", "Artists"], ["/contact", "Contact and hours"], ["/account", "Your account"]];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), [open, setOpen] = useState(false), menuBtn = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const count = useBag((s) => s.lines.reduce((n, l) => n + l.qty, 0)), { flat, setFlat } = usePrefs();
  useEffect(() => { useBag.persist.rehydrate(); usePrefs.persist.rehydrate(); }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector("a")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [open]);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="btn fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <header className="dark relative z-40">
        <div className="wrap flex h-18 items-center gap-6">
          <Link href="/" className="font-display text-2xl" aria-label="ÉLORIA home">ÉLORIA</Link>
          <nav aria-label="Main" className="ml-auto hidden gap-6 lg:flex">{main.map(([h, t]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined} className="link decoration-transparent hover:decoration-current aria-[current]:decoration-marigold aria-[current]:decoration-2">{t}</Link>)}</nav>
          <Link href="/bag" className="link ml-auto decoration-transparent hover:decoration-current lg:ml-0">Bag{count > 0 && ` (${count})`}</Link>
          <button ref={menuBtn} className="link decoration-transparent hover:decoration-current" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
          <Link href="/book" className="btn hidden !min-h-10 !px-5 !py-1.5 sm:inline-flex">Book a visit</Link>
        </div>
        <AnimatePresence>{open && (
          <motion.div id="menu" ref={panel} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="dark absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-auto pb-10 pt-4 shadow-2xl" data-lenis-prevent>
            <nav aria-label="All pages" className="wrap grid gap-x-12 sm:grid-cols-2">{[main, more].map((g, i) => <ul key={i}>{[...g, ...(i ? [] : [["/book", "Book a visit"]])].map(([h, t]) => <li key={h}><Link href={h} onClick={() => setOpen(false)} className="block py-2 font-display text-2xl hover:text-marigold sm:text-3xl">{t}</Link></li>)}</ul>)}</nav>
          </motion.div>)}</AnimatePresence>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <footer className="dark">
        <div className="wrap grid gap-10 py-16 md:grid-cols-3">
          <div><p className="font-display text-3xl">ÉLORIA</p><p className="mt-3 max-w-xs text-rose">Hair, makeup, skin, nails and bridal, by appointment.</p></div>
          <table className="self-start text-sm"><caption className="pb-2 text-left text-base font-semibold">Opening hours</caption><tbody>{salon.hours.map((h, i) => <tr key={i}><th scope="row" className="pr-6 text-left font-normal">{dayNames[i]}</th><td>{h ? `${clock(h[0])} to ${clock(h[1])}` : "Closed"}</td></tr>)}</tbody></table>
          <ul className="space-y-2"><li><Link className="link" href="/contact">Contact the salon</Link></li><li><Link className="link" href="/privacy">Privacy</Link></li><li><Link className="link" href="/account">Your account</Link></li>
            <li><button className="link" aria-pressed={flat} onClick={() => setFlat(!flat)}>{flat ? "Turn 3D scenes on" : "Turn 3D scenes off"}</button></li></ul>
        </div>
        {SAMPLE && <p className="wrap border-t border-white/15 py-5 text-sm text-rose">Preview site. Prices, hours, artists and products are samples until the salon confirms them.</p>}
      </footer>
    </MotionConfig>
  );
}
