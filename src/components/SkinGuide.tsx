'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { inr, mins } from '@/lib/format';
import type { Service } from '@/lib/types';
import { Photo } from './ui';

const SKIN = { dry: ['Dry', 'Skin that often feels tight. Treatments focus on gentle cleansing and layers of moisture.'], oily: ['Oily', 'Skin that shines through the day. Light textures and unhurried cleansing tend to feel best.'], combination: ['Combination', 'Shine in the middle, comfort elsewhere. We treat each area in its own way.'], normal: ['Normal', 'Mostly comfortable and even. Choose by mood or by what is coming up.'], sensitive: ['Sensitive', 'Skin that reacts easily. Tell us what has bothered it before, and ask for a patch test.'] } as const;
const GOALS = { hydration: ['Hydration', ['hydrating-facial', 'skin-rejuvenation']], glow: ['Glow', ['vitamin-c-facial', 'gold-facial']], relaxation: ['Relaxation', ['relaxation-ritual', 'hydrating-facial']], general: ['General skincare', ['deep-cleansing-facial', 'hydrating-facial']], event: ['Getting ready for an event', ['gold-facial', 'vitamin-c-facial', 'skin-rejuvenation']] } as const;
export function SkinGuide({ services }: { services: Service[] }) {
  const [skin, setSkin] = useState<keyof typeof SKIN>('normal'), [goal, setGoal] = useState<keyof typeof GOALS>('glow');
  let ids: readonly string[] = GOALS[goal][1];
  if (skin === 'oily' && goal !== 'relaxation') ids = ['deep-cleansing-facial', ...ids.filter(x => x !== 'deep-cleansing-facial' && x !== 'gold-facial')];
  if (skin === 'sensitive') ids = ['hydrating-facial', 'relaxation-ritual', ...ids.filter(x => !['hydrating-facial', 'relaxation-ritual', 'vitamin-c-facial', 'deep-cleansing-facial'].includes(x))];
  const list = ids.map(id => services.find(s => s.id === id)).filter(Boolean) as Service[];
  return <div>
    <fieldset><legend className="h3">How does your skin usually feel?</legend><div className="mt-4 flex flex-wrap gap-2">{Object.entries(SKIN).map(([k, v]) => <button type="button" key={k} className="chip" aria-pressed={k === skin} onClick={() => setSkin(k as keyof typeof SKIN)}>{v[0]}</button>)}</div></fieldset>
    <fieldset className="mt-8"><legend className="h3">What would you like from your visit?</legend><div className="mt-4 flex flex-wrap gap-2">{Object.entries(GOALS).map(([k, v]) => <button type="button" key={k} className="chip" aria-pressed={k === goal} onClick={() => setGoal(k as keyof typeof GOALS)}>{v[0]}</button>)}</div></fieldset>
    <div aria-live="polite"><p className="soft mt-10 bg-ivory p-6 text-lg">{SKIN[skin][1]}{skin === 'sensitive' && goal === 'glow' ? ' For a glow, we would start gently with moisture before anything brightening.' : ''}</p>
      <h2 className="h3 mt-10">Treatments to consider</h2>
      <AnimatePresence mode="wait"><motion.ul key={skin + goal} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 grid gap-6 md:grid-cols-3">{list.slice(0, 3).map(s => <li key={s.id} className="soft flex flex-col overflow-hidden bg-white shadow-soft"><span className="relative aspect-[4/3]"><Photo src={s.photo} alt="" sizes="360px" /></span><div className="flex grow flex-col p-5"><h3 className="h3">{s.name}</h3><p className="mt-1 grow text-mute">{s.summary}</p><p className="my-3">{mins(s.duration_min)}, <strong>{inr(s.price)}</strong></p><div className="flex items-center gap-4"><Link href={`/book?service=${s.id}`} className="btn btn-sm">Book</Link><Link href={`/services/${s.id}`} className="link">Details</Link></div></div></li>)}</motion.ul></AnimatePresence></div>
  </div>;
}
