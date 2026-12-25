"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, duration, rupees, services } from "@/lib/content";
import { BloomSvg } from "./BloomSvg";
type A = { t: string; cat?: string; time?: number; svc?: string; why?: string };
const qs: { q: string; a: A[] }[] = [
  { q: "What brings you in?", a: [{ t: "An event", cat: "makeup", why: "you have an event coming up" }, { t: "My own wedding", cat: "bridal", why: "you are planning a wedding" }, { t: "I want a change", cat: "hair", why: "you want a change" }, { t: "I need to slow down", cat: "skin", why: "you want to slow down" }, { t: "Just a tidy-up", cat: "brows", why: "you want a quick tidy-up" }] },
  { q: "How long do you have?", a: [{ t: "Under an hour", time: 60 }, { t: "About an hour and a half", time: 90 }, { t: "As long as it takes", time: 999 }] },
  { q: "What do you notice first in the mirror?", a: [{ t: "Hair", cat: "hair" }, { t: "Skin", cat: "skin" }, { t: "Eyes and brows", cat: "brows" }, { t: "Hands", cat: "nails" }, { t: "The whole face", cat: "makeup" }] },
  { q: "How much change feels right?", a: [{ t: "Nobody should notice", svc: "soft" }, { t: "A little", svc: "soft" }, { t: "Everyone should notice", svc: "bold" }] },
  { q: "What would you like to leave with?", a: [{ t: "Something finished", cat: "makeup" }, { t: "Something I can do myself", svc: "makeup-lesson" }, { t: "Soft skin", cat: "skin" }, { t: "Colour on my nails", cat: "nails" }] },
];
const BOLD = ["balayage", "evening-makeup", "lash-lift"];
export function Quiz() {
  const [picks, setPicks] = useState<A[]>([]), done = picks.length === qs.length, head = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } const t = setTimeout(() => head.current?.focus(), 220); return () => clearTimeout(t); }, [picks.length]);
  const score = (s: (typeof services)[number]) => picks.reduce((n, p, i) => n + (p.cat === s.category ? (i ? 2 : 4) : 0) + (p.svc === s.id ? 5 : 0) + (p.svc === "bold" && BOLD.includes(s.id) ? 1.5 : 0) + (p.svc === "soft" && !BOLD.includes(s.id) ? 1.5 : 0), 0);
  const fit = services.filter((s) => s.minutes <= (picks[1]?.time ?? 999)).sort((a, b) => score(b) - score(a)), top = fit[0], cat = categories.find((c) => c.id === top.category)!;
  const wedding = picks[0]?.cat === "bridal", why = [picks[0]?.cat === top.category && picks[0].why, picks[2]?.cat === top.category && `${picks[2].t.toLowerCase()} matters to you`, `it takes ${duration(top.minutes)}, which fits your time`].filter(Boolean).join(", and ");
  return <div className="wrap overflow-x-clip pb-24"><AnimatePresence mode="wait"><motion.div key={picks.length} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
    {!done ? <><p className="text-dusk">Question {picks.length + 1} of {qs.length}</p><h2 ref={head} tabIndex={-1} className="mt-2 outline-none">{qs[picks.length].q}</h2><div className="mt-8 flex max-w-3xl flex-wrap gap-3">{qs[picks.length].a.map((a) => <button key={a.t} className="chip !min-h-14 !px-6 text-lg" onClick={() => setPicks([...picks, a])}>{a.t}</button>)}</div>{picks.length > 0 && <button className="link mt-8" onClick={() => setPicks(picks.slice(0, -1))}>Back</button>}</>
      : <div className="grid items-center gap-10 md:grid-cols-[20rem_1fr]"><BloomSvg spec={cat.bloom} className="w-full max-w-80" /><div><p className="text-dusk">We suggest</p><h2 ref={head} tabIndex={-1} className="mt-1 outline-none">{top.name}</h2><p className="lede mt-3">{top.about} We chose it because {why}.</p><p className="mt-3">{rupees(top.price)}, {duration(top.minutes)}</p><div className="mt-7 flex flex-wrap gap-3"><Link className="btn" href={`/book?service=${top.id}`}>Book {top.name.toLowerCase()}</Link>{wedding && top.category !== "bridal" && <Link className="btn btn-quiet" href="/bridal">Plan the wedding too</Link>}<button className="btn btn-quiet" onClick={() => setPicks([])}>Start again</button></div><p className="mt-6 text-dusk">Also worth a look: <Link className="link" href={`/book?service=${fit[1].id}`}>{fit[1].name}</Link></p></div></div>}
  </motion.div></AnimatePresence></div>;
}
