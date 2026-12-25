'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useBag } from '@/lib/bag';

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;
export const scrollHold = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };
export const scrollTo = (el: HTMLElement | number) => { if (lenis) lenis.scrollTo(el, { offset: -96 }); else if (typeof el === 'number') window.scrollTo(0, el); else el.scrollIntoView(); };

/** Site-wide motion. Markup opts in with data attributes, and everything is readable if this never runs:
 *  data-reveal (rise), data-words (line mask), data-parallax="0.15", data-bloom (petal-shaped image reveal), data-stagger (children). */
export function Motion({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  useEffect(() => {
    useBag.persist.rehydrate();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = lenis = new Lenis({ lerp: 0.11, anchors: { offset: -96 } }); l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null; };
  }, []);
  useEffect(() => {
    const mm = gsap.matchMedia();
    const timer = setTimeout(() => mm.add('(prefers-reduced-motion: no-preference)', () => {
      const below = (e: Element) => e.getBoundingClientRect().top > innerHeight * 0.9, all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
      const st = (trigger: Element, start = 'top 86%') => ({ trigger, start, once: true });
      all('[data-reveal]').filter(below).forEach(e => gsap.from(e, { y: 46, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: st(e) }));
      all('[data-stagger]').filter(below).forEach(e => gsap.from(e.children, { y: 54, autoAlpha: 0, duration: 1.05, ease: 'power3.out', stagger: 0.09, scrollTrigger: st(e) }));
      all('[data-bloom]').filter(below).forEach(e => { gsap.fromTo(e, { clipPath: 'ellipse(14% 9% at 50% 70%)' }, { clipPath: 'ellipse(122% 122% at 50% 70%)', duration: 1.7, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: st(e, 'top 80%') }); });
      all('[data-words]').filter(below).forEach(e => gsap.from(e.querySelectorAll('.w > span'), { yPercent: 112, rotate: 4, duration: 1.15, ease: 'power4.out', stagger: 0.055, scrollTrigger: st(e) }));
      all('[data-parallax]').forEach(e => { const d = Number(e.dataset.parallax) * 100; gsap.fromTo(e, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: e.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });
      all('[data-draw] path').forEach(e => gsap.fromTo(e, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: e.closest('[data-draw]'), start: 'top 85%', end: 'bottom 45%', scrub: 0.6 } }));
    }), 60);
    const late = setTimeout(() => ScrollTrigger.refresh(), 1200);
    return () => { clearTimeout(timer); clearTimeout(late); mm.revert(); };
  }, [path]);
  return <MotionConfig reducedMotion="user">{children}<Cursor /></MotionConfig>;
}
/** A gold petal that trails the pointer on desktop and opens over anything interactive. The normal cursor stays. */
function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const e = ref.current!, x = gsap.quickTo(e, 'x', { duration: 0.55, ease: 'power3' }), y = gsap.quickTo(e, 'y', { duration: 0.55, ease: 'power3' }), r = gsap.quickTo(e, 'rotation', { duration: 0.8, ease: 'power3' });
    let hot: HTMLElement | null = null, lx = 0;
    const move = (m: PointerEvent) => {
      x(m.clientX + 14); y(m.clientY + 16); r(gsap.utils.clamp(-60, 60, (m.clientX - lx) * 4)); lx = m.clientX; e.style.opacity = '1';
      const t = (m.target as Element).closest?.<HTMLElement>('a, button, label, summary'); e.dataset.on = t ? '1' : '';
      const b = (m.target as Element).closest?.<HTMLElement>('.btn:not(:disabled)');
      if (hot && hot !== b) gsap.to(hot, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .45)', clearProps: 'transform' });
      if (b) { const q = b.getBoundingClientRect(); gsap.to(b, { x: (m.clientX - q.left - q.width / 2) * 0.16, y: (m.clientY - q.top - q.height / 2) * 0.26, duration: 0.4 }); }
      hot = b ?? null;
    };
    const out = () => { e.style.opacity = '0'; };
    addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out);
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); };
  }, []);
  return <div ref={ref} aria-hidden="true" className="group pointer-events-none fixed left-0 top-0 z-[150] opacity-0 transition-opacity duration-300 max-md:hidden"><svg viewBox="0 0 20 20" className="h-3.5 w-3.5 transition-transform duration-500 group-data-[on=1]:scale-[1.9]"><path d="M2 2c10 0 16 6 16 16C8 18 2 12 2 2Z" fill="#d6a95f" fillOpacity=".55" stroke="#9c7136" /></svg></div>;
}
