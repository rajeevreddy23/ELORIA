'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/client';
import { CATEGORIES, at, clock, inr, longDate, mins, type Category } from '@/lib/format';
import type { Service, Staff } from '@/lib/types';
import { Alert, Area, Field, useSubmit } from './form';
import { SlotPicker } from './SlotPicker';
import { PetalFall, Photo, Arrow } from './ui';
import { scrollTo } from './Motion';

const STEPS = ['Service', 'Expert', 'Date and time', 'Your details', 'Confirm'];
type Who = { name: string; email: string; phone: string; notes: string; coupon: string };
export function BookingFlow({ services, staff, links, user, initialService, initialStaff }: { services: Service[]; staff: Staff[]; links: { staff_id: string; service_id: string }[]; user: { name: string; email: string; phone: string } | null; initialService?: string; initialStaff?: string }) {
  const first = services.find(s => s.id === initialService);
  const [step, setStep] = useState(first ? 1 : 0), [service, setService] = useState(first?.id ?? ''), [expert, setExpert] = useState(initialStaff && links.some(l => l.staff_id === initialStaff && (!first || l.service_id === first.id)) ? initialStaff : '');
  const [cat, setCat] = useState<Category>(first?.category ?? (services.find(s => links.some(l => l.staff_id === initialStaff && l.service_id === s.id))?.category ?? 'makeup'));
  const [date, setDate] = useState(''), [time, setTime] = useState(''), [who, setWho] = useState<Who>({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', notes: '', coupon: '' });
  const [done, setDone] = useState<{ ref: string; link: string; emailed: boolean } | null>(null), [version, setVersion] = useState(0), [offer, setOffer] = useState<{ discount: number; title: string } | null>(null);
  const top = useRef<HTMLDivElement>(null), moved = useRef(false);
  const s = services.find(x => x.id === service), e = staff.find(x => x.id === expert), able = staff.filter(x => links.some(l => l.staff_id === x.id && l.service_id === service));
  const go = (n: number) => { moved.current = true; setStep(n); };
  useEffect(() => { if (!moved.current) return; scrollTo(top.current!); top.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); }, [step, done]);

  const details = useSubmit(async v => {
    const errors: [string, boolean, string][] = [['name', v.name.trim().length < 2, 'Enter your name.'], ['email', !/^\S+@\S+\.\S+$/.test(v.email), 'Enter an email address like name@example.com.'], ['phone', !/^\+?[\d\s()-]{8,18}$/.test(v.phone.trim()), 'Enter a phone number with at least 8 digits.']];
    const bad = errors.find(x => x[1]); if (bad) throw Object.assign(new Error(bad[2]), { field: bad[0] });
    setWho(v as Who); setOffer(null);
    if (v.coupon.trim()) { try { setOffer(await api('/api/offers/check', { code: v.coupon, total: s!.price, kind: 'appointments' })); } catch (x: any) { throw Object.assign(x, { field: 'coupon' }); } }
    go(4);
  });
  const confirm = useSubmit(async () => {
    try { setDone(await api('/api/bookings', { service, staff: expert || null, date, time, ...who, coupon: who.coupon.trim() || undefined })); moved.current = true; }
    catch (x: any) { if (x.status === 409) { setTime(''); setVersion(n => n + 1); go(2); details.setError({ message: x.message }); } throw x; }
  });

  if (done) return <div ref={top} className="on-plum soft relative overflow-hidden p-8 text-center md:p-16" role="status">
    <PetalFall count={22} />
    <div className="page-in relative"><img src="/stills/rose.webp" alt="" className="intro-bloom mx-auto h-40 w-40 object-contain" />
      <h2 tabIndex={-1} className="h2 mt-4 outline-none">You are booked</h2>
      <p className="mt-4 text-lg">{s!.name} on {longDate(at(date, time))} at {clock(time)}{e ? ` with ${e.name}` : ''}.</p>
      <p className="mt-6">Your booking reference</p><p className="font-display text-5xl tracking-wide text-champagne">{done.ref}</p>
      <p className="mx-auto mt-6 max-w-[52ch] text-[#dcc5cc]">{done.emailed ? `We have emailed the details to ${who.email}.` : 'Email is not switched on for this site, so please keep the link below. It is how you change or cancel.'}</p>
      <p className="mt-8 flex flex-wrap justify-center gap-4"><Link href={done.link} className="btn btn-light">View, change or cancel</Link><Link href="/" className="btn btn-ghost">Back to the lounge</Link></p></div></div>;

  const can = [!!service, !!service, !!(date && time), true];
  return <div ref={top} className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_340px] lg:gap-12">
    <div className="min-w-0">
      <ol className="flex gap-1.5" aria-label="Booking steps">{STEPS.map((t, i) => <li key={t} className="flex-1" aria-current={i === step ? 'step' : undefined}><button type="button" disabled={i > step} onClick={() => go(i)} className="block w-full text-left"><span className={`block h-1.5 rounded-full transition-colors duration-500 ${i <= step ? 'bg-dustydeep' : 'bg-line'}`} /><span className={`mt-2 block text-[.9rem] ${i === step ? 'font-semibold' : 'text-mute max-sm:sr-only'}`}>{t}</span></button></li>)}</ol>
      <AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -36 }} transition={{ duration: 0.35 }} className="mt-8">
        {step === 0 && <><h2 tabIndex={-1} className="h3 outline-none">What would you like?</h2>
          <div role="group" aria-label="Categories" className="mt-4 flex gap-2 overflow-x-auto pb-2">{(Object.keys(CATEGORIES) as Category[]).map(c => <button key={c} type="button" className="chip shrink-0" aria-pressed={c === cat} onClick={() => setCat(c)}>{CATEGORIES[c]}</button>)}</div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">{services.filter(x => x.category === cat).map(x => <li key={x.id}><button type="button" aria-pressed={x.id === service} onClick={() => { setService(x.id); setTime(''); if (!links.some(l => l.staff_id === expert && l.service_id === x.id)) setExpert(''); go(1); }} className="chip !flex w-full !justify-start !gap-3 !p-2.5 text-left">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px_4px_14px_4px]"><Photo src={x.photo} alt="" sizes="64px" /></span><span><span className="block font-medium">{x.name}</span><span className="block text-[.95rem] opacity-75">{mins(x.duration_min)}, {inr(x.price)}</span></span></button></li>)}</ul></>}
        {step === 1 && <><h2 tabIndex={-1} className="h3 outline-none">Who would you like?</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2"><li><button type="button" className="chip !flex h-full min-h-[88px] w-full !justify-start !p-3 text-left" aria-pressed={!expert} onClick={() => { setExpert(''); setTime(''); go(2); }}><span><span className="block font-medium">No preference</span><span className="block text-[.95rem] opacity-75">The widest choice of times</span></span></button></li>
            {able.map(x => <li key={x.id}><button type="button" className="chip !flex w-full !justify-start !gap-3 !p-3 text-left" aria-pressed={expert === x.id} onClick={() => { setExpert(x.id); setTime(''); go(2); }}><span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full"><Photo src={x.photo} alt="" sizes="64px" /></span><span><span className="block font-medium">{x.name}</span><span className="block text-[.95rem] opacity-75">{x.title}, {x.years} years</span></span></button></li>)}</ul></>}
        {step === 2 && <><h2 tabIndex={-1} className="h3 outline-none">When suits you?</h2><div className="mt-4"><Alert>{details.general}</Alert><SlotPicker query={`service=${service}${expert ? `&staff=${expert}` : ''}`} date={date} time={time} onDate={setDate} onTime={t => { setTime(t); details.setError(null); }} version={version} /></div></>}
        {step === 3 && <form id="details" onSubmit={details.onSubmit} noValidate><h2 tabIndex={-1} className="h3 outline-none">Your details</h2>
          {!user && <p className="mt-2 text-mute"><Link className="link" href={`/login?next=${encodeURIComponent(`/book?service=${service}`)}`}>Log in</Link> to keep your history and earn points, or carry on as a guest.</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2"><Field label="Your name" name="name" required autoComplete="name" defaultValue={who.name} error={details.err('name')} className="sm:col-span-2" />
            <Field label="Email" name="email" type="email" required autoComplete="email" defaultValue={who.email} error={details.err('email')} /><Field label="Phone" name="phone" type="tel" required autoComplete="tel" defaultValue={who.phone} error={details.err('phone')} />
            <Area label="Anything we should know?" name="notes" maxLength={600} defaultValue={who.notes} hint="Allergies, sensitivities or what the occasion is." className="sm:col-span-2" />
            <Field label="Offer code" name="coupon" defaultValue={who.coupon} error={details.err('coupon')} autoCapitalize="characters" /></div></form>}
        {step === 4 && <form onSubmit={confirm.onSubmit}><h2 tabIndex={-1} className="h3 outline-none">Check and confirm</h2>
          <dl className="mt-4 divide-y divide-line">{([['Service', s!.name], ['Expert', e?.name ?? 'Any available expert'], ['When', `${longDate(at(date, time))} at ${clock(time)}`], ['Name', who.name], ['Email', who.email], ['Phone', who.phone], ...(who.notes ? [['Notes', who.notes]] : [])] as [string, string][]).map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-mute">{k}</dt><dd className="break-words text-right">{v}</dd></div>)}</dl>
          <p className="mt-4 text-mute">You pay at the salon. You can change or cancel until 4 hours before.</p><Alert>{confirm.general}</Alert><button className="btn mt-4 w-full sm:w-auto" disabled={confirm.busy}>{confirm.busy ? 'Booking' : 'Confirm appointment'}</button></form>}
      </motion.div></AnimatePresence>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        {step > 0 ? <button type="button" className="chip" onClick={() => go(step - 1)}><Arrow className="rotate-180" />Back</button> : <span />}
        {step === 3 ? <button form="details" className="btn" disabled={details.busy}>Review booking <Arrow /></button> : step < 3 && <button type="button" className="btn" disabled={!can[step]} onClick={() => go(step + 1)}>Continue <Arrow /></button>}
      </div>
    </div>
    <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Your appointment">
      <div className="soft overflow-hidden bg-ivory">{s && <div className="relative aspect-[16/9] max-lg:hidden"><Photo key={s.id} src={s.photo} alt="" sizes="340px" className="page-in" /></div>}
        <div className="p-6"><h2 className="h3">Your appointment</h2>{!s ? <p className="mt-2 text-mute">Nothing chosen yet.</p> : <><p className="mt-3 font-medium">{s.name}</p><p className="text-mute">{mins(s.duration_min)}{e ? ` with ${e.name}` : ''}</p>{date && time && <p className="mt-2">{longDate(at(date, time))}, {clock(time)}</p>}
          <p className="mt-4 flex justify-between border-t border-line pt-3"><span>Price</span><span className={offer ? 'line-through opacity-60' : 'font-semibold'}>{inr(s.price)}</span></p>{offer && step === 4 && <p className="flex justify-between"><span>{offer.title}</span><span className="font-semibold">{inr(s.price - offer.discount)}</span></p>}</>}</div></div>
    </aside>
  </div>;
}
