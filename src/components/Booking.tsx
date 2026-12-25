"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { artists, categories, clock, duration, niceDate, rupees, salon, services } from "@/lib/content";
import type { PublicUser } from "@/lib/types";
type Done = { ref: string; staff_id: string; date: string; start_min: number; service_id: string };
export function Booking({ days, lastDay, user, service: s0, staff: a0 }: { days: string[]; lastDay: string; user: PublicUser | null; service?: string; staff?: string }) {
  const [service, setService] = useState(s0 ?? ""), [staff, setStaff] = useState(a0 ?? "any"), [date, setDate] = useState(days[0]), [start, setStart] = useState<number | null>(null);
  const [step, setStep] = useState(s0 ? 1 : 0), [slots, setSlots] = useState<number[] | null>(null), [slotErr, setSlotErr] = useState(""), [tick, setTick] = useState(0);
  const [form, setForm] = useState({ name: user?.name ?? "", phone: "", email: user?.email ?? "", notes: "" }), [err, setErr] = useState<{ text: string; field?: string }>(), [busy, setBusy] = useState(false), [done, setDone] = useState<Done | null>(null);
  const head = useRef<HTMLHeadingElement>(null), first = useRef(true);
  const svc = services.find((s) => s.id === service), team = artists.filter((a) => !svc || a.does.includes(svc.category)), who = artists.find((a) => a.id === staff);
  useEffect(() => { if (first.current) { first.current = false; return; } const t = setTimeout(() => head.current?.focus(), 200); return () => clearTimeout(t); }, [step, done]);
  useEffect(() => {
    if (step !== 1 || !service) return;
    let live = true; setSlots(null); setSlotErr("");
    api<{ slots: number[] }>(`availability?${new URLSearchParams({ service, staff, date })}`).then((r) => { if (live) { setSlots(r.slots); setStart((x) => (x !== null && r.slots.includes(x) ? x : null)); } }, (e) => live && setSlotErr(e.message));
    return () => { live = false; };
  }, [step, service, staff, date, tick]);
  const pick = (id: string) => { const s = services.find((x) => x.id === id)!; setService(id); if (staff !== "any" && !who?.does.includes(s.category)) setStaff("any"); setStart(null); setStep(1); };
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr(undefined);
    try { setDone((await api<{ booking: Done }>("bookings", "POST", { service, staff, date, start, ...form })).booking); }
    catch (x) { const a = x as ApiError; setErr({ text: a.message, field: a.field }); if (a.status === 409) { setStart(null); setStep(1); setTick((t) => t + 1); } }
    finally { setBusy(false); }
  }
  if (done) return <div className="wrap max-w-3xl pb-28"><h2 ref={head} tabIndex={-1} className="outline-none">Request sent</h2><p className="lede mt-4">The time is held for you. The salon will confirm it by phone or email.</p>
    <dl className="notice mt-7 grid grid-cols-[7rem_1fr] gap-y-2"><dt>Reference</dt><dd className="font-semibold">{done.ref}</dd><dt>Service</dt><dd>{services.find((s) => s.id === done.service_id)?.name}</dd><dt>When</dt><dd>{niceDate(done.date)}, {clock(done.start_min)}</dd><dt>With</dt><dd>{artists.find((a) => a.id === done.staff_id)?.name}</dd></dl>
    <p className="mt-6">{user ? <>You can cancel it from <Link className="link" href="/account">your account</Link>.</> : <>Keep the reference. To change or cancel, <Link className="link" href="/contact">write to the salon</Link> and quote it.</>}</p></div>;
  const steps = ["Service", "Time", "Your details"], can = [true, !!svc, !!svc && start !== null];
  return <div className="wrap pb-28"><ol className="flex flex-wrap gap-2">{steps.map((s, i) => <li key={s}><button className="chip" aria-current={i === step ? "true" : undefined} disabled={!can[i]} onClick={() => setStep(i)}>{i + 1}. {s}</button></li>)}</ol>
    <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_20rem]"><AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
      <h2 ref={head} tabIndex={-1} className="outline-none">{["What would you like?", "When suits you?", "Who is coming?"][step]}</h2>
      {step < 2 && err && <p role="alert" className="error mt-3">{err.text}</p>}
      {step === 0 && categories.map((c) => { const list = services.filter((s) => s.category === c.id && (staff === "any" || who!.does.includes(s.category))); return list.length > 0 && <section key={c.id} className="mt-8"><h3>{c.name}</h3><ul className="mt-2">{list.map((s) => <li key={s.id}><button onClick={() => pick(s.id)} aria-pressed={s.id === service} className="flex w-full items-baseline justify-between gap-4 rounded-lg border-b border-aubergine/15 px-2 py-3 text-left hover:bg-paper aria-pressed:bg-paper aria-pressed:font-semibold"><span>{s.name} <span className="text-sm text-dusk">{duration(s.minutes)}</span></span><span className="tabular-nums">{rupees(s.price)}</span></button></li>)}</ul></section>; })}
      {step === 0 && who && <button className="link mt-6" onClick={() => setStaff("any")}>Show services from every artist</button>}
      {step === 1 && <><label className="field mt-7 max-w-sm"><span>Artist</span><select className="input" value={staff} onChange={(e) => setStaff(e.target.value)}><option value="any">Whoever is free</option>{team.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
        <p className="mt-7 font-semibold" id="day">Day</p><div role="group" aria-labelledby="day" className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-2">{days.map((d) => { const x = new Date(d + "T12:00:00Z"), shut = !salon.hours[x.getUTCDay()]; return <button key={d} disabled={shut} aria-pressed={d === date} onClick={() => setDate(d)} className="chip !px-2 text-center leading-tight"><span className="block text-sm">{shut ? "Closed" : x.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })}</span>{x.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}</button>; })}</div>
        <label className="field mt-4 max-w-sm"><span>Or a later date</span><input type="date" className="input" min={days[0]} max={lastDay} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
        <p className="mt-7 font-semibold" id="time">Time on {niceDate(date)}</p><div aria-live="polite" className="mt-2 min-h-24">{slotErr ? <p className="error">{slotErr} <button className="link" onClick={() => setTick(tick + 1)}>Try again</button></p> : slots === null ? <p className="text-dusk">Checking the diary…</p> : slots.length === 0 ? <p>Nothing is free that day. Try another day{staff !== "any" && ", or choose whoever is free"}.</p> : <div role="group" aria-labelledby="time" className="flex flex-wrap gap-2">{slots.map((s) => <button key={s} className="chip tabular-nums" aria-pressed={s === start} onClick={() => setStart(s)}>{clock(s)}</button>)}</div>}</div>
        <button className="btn mt-7" disabled={start === null} onClick={() => { setErr(undefined); setStep(2); }}>Continue to your details</button></>}
      {step === 2 && <form onSubmit={submit} className="mt-7 grid max-w-xl gap-4">{([["name", "Name", "text", "name"], ["phone", "Phone", "tel", "tel"], ["email", "Email", "email", "email"]] as const).map(([k, t, type, auto]) => <label key={k} className="field"><span>{t}</span><input className="input" name={k} type={type} autoComplete={auto} required value={form[k]} aria-invalid={err?.field === k || undefined} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>)}
        <label className="field"><span>Allergies, sensitivities or anything else (optional)</span><textarea className="input min-h-28" maxLength={600} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        {err && <p role="alert" className="error">{err.text}</p>}<button className="btn justify-self-start" disabled={busy}>{busy ? "Sending…" : "Request appointment"}</button><p className="text-sm text-dusk">You pay at the salon. See how we handle your details on the <Link className="link" href="/privacy">privacy page</Link>.</p></form>}
    </motion.div></AnimatePresence>
      <aside aria-label="Your visit" className="self-start rounded-[2rem_2rem_2rem_.3rem] bg-paper p-6"><h3>Your visit</h3>{svc ? <div className="mt-3 space-y-1"><p className="font-semibold">{svc.name}</p><p className="text-dusk">{svc.about}</p><p>{duration(svc.minutes)}, {rupees(svc.price)}</p><p>{who?.name ?? "Whoever is free"}</p>{start !== null && <p>{niceDate(date)}, {clock(start)}</p>}</div> : <p className="mt-3 text-dusk">Choose a service to begin.</p>}</aside></div></div>;
}
