'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/client';
import { inr, dayOf } from '@/lib/format';
import { total, type BridalOption, type BridalPackage } from '@/lib/bridal-math';
import { Alert, Area, Field, useSubmit } from '../form';
import { scrollTo } from '../Motion';

export function Builder({ options, packages, user }: { options: BridalOption[]; packages: BridalPackage[]; user: { name: string; email: string; phone: string } | null }) {
  const [events, setEvents] = useState(2), [pack, setPack] = useState<string | null>(null), [picked, setPicked] = useState<string[]>(['mk-soft', 'hr-waves'].filter(id => options.some(o => o.id === id))), [ref, setRef] = useState('');
  const pk = packages.find(p => p.id === pack), of = (k: BridalOption['kind']) => options.filter(o => o.kind === k);
  // A package already covers makeup and hair, so only treatments and extras can be added to it.
  const chosen = picked.filter(id => { const o = options.find(x => x.id === id); return o && (!pk || o.kind === 'skin' || o.kind === 'extra'); });
  const lines = options.filter(o => chosen.includes(o.id) && o.price > 0), sum = total({ events, options: chosen }, options, pk?.price ?? 0);
  const one = (o: BridalOption) => setPicked(p => [...p.filter(id => options.find(x => x.id === id)?.kind !== o.kind), o.id]);
  const many = (o: BridalOption) => setPicked(p => p.includes(o.id) ? p.filter(x => x !== o.id) : [...p, o.id]);
  const f = useSubmit(async v => {
    const r = await api('/api/enquiries', { kind: 'bridal', name: v.name, email: v.email, phone: v.phone, message: v.message, event_date: v.event_date, selection: { events, options: chosen, package: pack } });
    setRef(r.ref);
  });
  const group = (title: string, kind: BridalOption['kind'], single: boolean) => <fieldset className="mt-10"><legend className="h3">{title}</legend>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">{of(kind).map(o => <label key={o.id} className="chip !justify-start !gap-3 !py-3 text-left">
      <input type={single ? 'radio' : 'checkbox'} name={kind} className="sr-only" checked={picked.includes(o.id)} onChange={() => single ? one(o) : many(o)} />
      <span className="mr-auto"><span className="block font-medium">{o.name}</span>{o.detail && <span className="block text-[.92rem] opacity-75">{o.detail}</span>}</span><span className="shrink-0 text-right text-[.95rem]">{o.price ? inr(o.price) : 'No charge'}{o.per_event && o.price > 0 && <span className="block opacity-75">per event</span>}</span></label>)}</div></fieldset>;

  return <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
    <div>
      <fieldset><legend className="h3">Start from</legend><div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="chip" aria-pressed={!pack} onClick={() => setPack(null)}>My own mix</button>{packages.map(p => <button type="button" key={p.id} className="chip" aria-pressed={pack === p.id} onClick={() => setPack(p.id)}>{p.name} package</button>)}</div></fieldset>
      <div className="mt-8"><p className="h3" id="events-label">Number of events</p><div className="mt-4 flex items-center gap-4" role="group" aria-labelledby="events-label">
        <button type="button" className="chip !min-w-12" onClick={() => setEvents(n => Math.max(1, n - 1))} disabled={events === 1} aria-label="One event fewer">−</button><output className="font-display w-10 text-center text-4xl" aria-live="polite">{events}</output><button type="button" className="chip !min-w-12" onClick={() => setEvents(n => Math.min(8, n + 1))} disabled={events === 8} aria-label="One event more">+</button><span className="text-mute">engagement, mehndi, wedding, reception</span></div></div>
      {!pk && <>{group('Makeup style', 'makeup', true)}{group('Hair styling', 'hair', true)}</>}
      {group('Skin preparation', 'skin', false)}{group('Anything else', 'extra', false)}
    </div>
    <div className="lg:sticky lg:top-24 lg:self-start">
      <div className="on-plum soft p-6 shadow-soft md:p-8" aria-labelledby="summary">
        <h3 className="h3" id="summary">Your wedding plan</h3>
        <p className="mt-1 text-[#dcc5cc]">{events} {events === 1 ? 'event' : 'events'}</p>
        <ul className="mt-4 divide-y divide-white/15">
          {pk && <motion.li layout className="flex justify-between gap-4 py-2"><span>{pk.name} package<span className="block text-[.92rem] text-[#dcc5cc]">{pk.includes.join(', ')}</span></span><span>{inr(pk.price)}</span></motion.li>}
          <AnimatePresence initial={false}>{lines.map(o => <motion.li key={o.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex justify-between gap-4 py-2"><span>{o.name}{o.per_event && events > 1 ? ` × ${events}` : ''}</span><span>{inr(o.price * (o.per_event ? events : 1))}</span></motion.li>)}</AnimatePresence>
        </ul>
        <p className="mt-4 flex items-baseline justify-between border-t border-gold pt-4"><span>Estimated total</span><output className="font-display text-4xl text-champagne" aria-live="polite">{inr(sum)}</output></p>
        <p className="mt-2 text-[.92rem] text-[#dcc5cc]">An estimate, not a bill. We confirm the price after your consultation. Nothing is charged now.</p>
        <button type="button" className="btn btn-light mt-5 w-full" onClick={() => scrollTo(document.getElementById('enquire')!)}>Send this to our bridal team</button>
      </div>
      <div id="enquire" className="soft mt-6 bg-white p-6 shadow-soft md:p-8">
        {ref ? <div role="status"><h3 className="h3">Your enquiry is with us</h3><p className="mt-3">Your reference is <strong>{ref}</strong>. Our bridal specialist will call to talk about your dates. This is not yet a booking.</p><p className="mt-4 flex flex-wrap gap-4"><Link href="/book?service=bridal-makeup" className="btn btn-sm">Book a trial</Link><button className="link" onClick={() => setRef('')}>Send another</button></p></div>
          : <form onSubmit={f.onSubmit} noValidate className="space-y-4"><h3 className="h3">Ask about your date</h3>
            <Field label="Your name" name="name" required autoComplete="name" defaultValue={user?.name} error={f.err('name')} />
            <Field label="Email" name="email" type="email" required autoComplete="email" defaultValue={user?.email} error={f.err('email')} />
            <Field label="Phone" name="phone" type="tel" required autoComplete="tel" defaultValue={user?.phone} error={f.err('phone')} />
            <Field label="Wedding date" name="event_date" type="date" required min={dayOf(new Date())} error={f.err('event_date')} />
            <Area label="Tell us about the day" name="message" maxLength={2000} error={f.err('message')} />
            <Alert>{f.general}</Alert><button className="btn w-full" disabled={f.busy}>{f.busy ? 'Sending' : 'Send enquiry'}</button></form>}
      </div>
    </div>
  </div>;
}
