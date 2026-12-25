'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { inr, mins, type Category } from '@/lib/format';
import type { GalleryItem, Service } from '@/lib/types';
import { COLLECTIONS } from '@/lib/makeup-data';
import { DemoCompare } from './BeforeAfter';
import { Arrow, PetalFall, Photo } from './ui';

type Q = { id: string; title: string; many?: boolean; options: [string, string, string?][] };
const QUESTIONS: Q[] = [
  { id: 'occasion', title: 'What are you getting ready for?', options: [['wedding', 'A wedding of my own', 'bride-gold'], ['party', 'A party or celebration', 'makeup-lips'], ['work', 'Work and everyday', 'face-freckles'], ['me', 'Time for myself', 'spa-rest']] },
  { id: 'style', title: 'Which makeup style feels like you?', options: [['natural', 'Barely there', 'model-ivory'], ['soft', 'Soft glam', 'bride-flowers'], ['bold', 'Full glamour', 'saree-plum'], ['classic', 'Classic bridal', 'bride-forest']] },
  { id: 'services', title: 'What would you like to book?', many: true, options: [['skincare', 'Skincare', 'mask-clay'], ['makeup', 'Makeup', 'palette-hand'], ['hair', 'Hair', 'hair-curls'], ['nails', 'Nails', 'nails-lilac'], ['grooming', 'Threading and waxing', 'brow-care']] },
  { id: 'time', title: 'When do you like to visit?', options: [['morning', 'In the morning'], ['afternoon', 'In the afternoon'], ['evening', 'After work']] },
  { id: 'finish', title: 'Subtle or glamorous?', options: [['subtle', 'Keep it subtle'], ['glam', 'Make it glamorous'], ['both', 'A bit of both']] },
];
const PICKS: Record<Category, Record<string, string>> = {
  skincare: { wedding: 'gold-facial', party: 'vitamin-c-facial', work: 'hydrating-facial', me: 'relaxation-ritual' },
  makeup: { wedding: 'bridal-makeup', party: 'party-makeup', work: 'natural-makeup', me: 'natural-makeup' },
  hair: { wedding: 'hair-spa', party: 'hair-styling', work: 'haircut', me: 'hair-spa' },
  nails: { wedding: 'nail-art', party: 'gel-nails', work: 'manicure', me: 'pedicure' },
  grooming: { wedding: 'full-body-grooming', party: 'eyebrow-shaping', work: 'threading', me: 'waxing' },
};
export function Quiz({ services, gallery }: { services: Service[]; gallery: GalleryItem[] }) {
  const [i, setI] = useState(0), [a, setA] = useState<Record<string, string[]>>({}), head = useRef<HTMLHeadingElement>(null), moved = useRef(false), done = i >= QUESTIONS.length, q = QUESTIONS[i];
  useEffect(() => { if (moved.current) head.current?.focus(); }, [i]);
  const go = (n: number) => { moved.current = true; setI(n); };
  const choose = (v: string) => { if (q.many) setA(x => ({ ...x, [q.id]: x[q.id]?.includes(v) ? x[q.id].filter(y => y !== v) : [...(x[q.id] ?? []), v] })); else { setA(x => ({ ...x, [q.id]: [v] })); go(i + 1); } };

  if (done) {
    const occ = a.occasion?.[0] ?? 'party', style = a.style?.[0] ?? (a.finish?.[0] === 'glam' ? 'bold' : a.finish?.[0] === 'subtle' ? 'natural' : 'soft');
    const cats = (a.services?.length ? a.services : ['makeup', 'skincare', 'hair']) as Category[];
    const picks = cats.map(c => services.find(s => s.id === PICKS[c][occ])).filter(Boolean) as Service[];
    const [group, n] = ({ natural: ['Natural', 1], soft: ['Bridal', 1], bold: ['Glamorous', 0], classic: ['Bridal', 0] } as const)[style as 'natural'];
    const look = COLLECTIONS.find(c => c.group === group)!.looks[n];
    const cat = occ === 'wedding' ? 'bridal' : style === 'natural' || occ === 'work' ? 'natural' : occ === 'me' ? 'skincare' : 'party';
    const names: Record<string, string> = { natural: 'Morning petal', soft: 'Rose light', bold: 'Velvet evening', classic: 'Garnet and gold' };
    return <div className="relative"><PetalFall count={14} />
      <motion.div initial={{ clipPath: 'ellipse(0% 0% at 50% 20%)' }} animate={{ clipPath: 'ellipse(150% 150% at 50% 20%)' }} transition={{ duration: 1.4, ease: [0.22, 0.8, 0.24, 1] }} className="relative">
        <p className="text-center text-mute">Your look is</p><h2 ref={head} tabIndex={-1} className="h1 mt-2 text-center outline-none">{names[style]}</h2>
        {a.time && <p className="lede mx-auto mt-3 text-center">We will suggest {a.time[0] === 'evening' ? 'after-work' : a.time[0]} times when you book.</p>}
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
          <div><DemoCompare model={occ === 'wedding' ? 'olive' : 'ivory'} look={look.look} label={look.name} /><p className="mt-3 text-center text-mute">{look.name}, a colour preview on a stock model. <Link href="/makeover" className="link">Try it on yourself</Link></p></div>
          <div><h3 className="h3">Made for you</h3><ul className="mt-4 space-y-3">{picks.map((s, k) => <motion.li key={s.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + k * 0.1 }} className="soft flex items-center gap-4 bg-white p-3 shadow-soft"><span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[18px_4px_18px_4px]"><Photo src={s.photo} alt="" sizes="80px" /></span><span className="mr-auto"><Link href={`/services/${s.id}`} className="font-medium">{s.name}</Link><span className="block text-mute">{mins(s.duration_min)}, {inr(s.price)}</span></span><Link href={`/book?service=${s.id}`} className="chip">Book</Link></motion.li>)}</ul>
            <h3 className="h3 mt-10">For inspiration</h3><ul className="mt-4 grid grid-cols-3 gap-3">{gallery.filter(g => g.category === cat).slice(0, 3).map(g => <li key={g.id} className="petal-a relative aspect-[3/4] overflow-hidden"><Photo src={g.src} alt={g.alt} sizes="200px" /></li>)}</ul></div></div>
        <p className="mt-12 flex flex-wrap justify-center gap-4"><button className="btn btn-line" onClick={() => { setA({}); go(0); }}>Start again</button><Link href="/gallery" className="btn">See the glamour wall</Link></p>
      </motion.div></div>;
  }
  return <div>
    <div className="flex items-center gap-4"><div className="h-1.5 grow overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-valuenow={i + 1} aria-label="Question"><div className="h-full rounded-full bg-dustydeep transition-[width] duration-700" style={{ width: `${((i + 1) / QUESTIONS.length) * 100}%` }} /></div><button className="link py-2" onClick={() => go(QUESTIONS.length)}>Skip the quiz</button></div>
    <AnimatePresence mode="wait"><motion.div key={q.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.4 }}>
      <h2 ref={head} tabIndex={-1} className="h2 mt-10 text-center outline-none">{q.title}</h2>{q.many && <p className="mt-3 text-center text-mute">Choose as many as you like.</p>}
      <div role="group" aria-label={q.title} className={`mt-10 flex flex-wrap justify-center gap-4`}>{q.options.map(([v, t, img]) => <button key={v} aria-pressed={!!a[q.id]?.includes(v)} onClick={() => choose(v)} className={img ? 'group w-[calc(50%-.5rem)] text-center sm:w-52' : 'chip !min-h-16 !px-8 text-lg'}>
        {img ? <><span className={`zoom relative block aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[20px] ${a[q.id]?.includes(v) ? 'ring-4 ring-plum ring-offset-2' : ''}`}><Photo src={img} alt="" sizes="210px" /></span><span className="mt-3 block">{t}</span></> : t}</button>)}</div>
    </motion.div></AnimatePresence>
    <div className="mt-10 flex justify-between gap-4">{i > 0 ? <button className="chip" onClick={() => go(i - 1)}><Arrow className="rotate-180" />Back</button> : <span />}<button className="chip" onClick={() => go(i + 1)}>{a[q.id]?.length ? 'Next' : 'Skip this question'}<Arrow /></button></div>
  </div>;
}
