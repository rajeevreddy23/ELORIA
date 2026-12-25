"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { categories, duration, rupees, services } from "@/lib/content";
import { BloomSvg } from "./BloomSvg";
import { Stage } from "./Stage";
export function Garden() {
  const [id, setId] = useState("makeup"), c = categories.find((x) => x.id === id)!;
  return (
    <div>
      <Stage scene="garden" active={id} onPick={setId} label={`A garden of six flowers, one for each service. ${c.flower}, for ${c.name}, is open.`} className="h-[46vh] min-h-80 w-full"
        fallback={<div className="wrap flex h-full items-center justify-center gap-1 overflow-hidden">{categories.map((x) => <button key={x.id} tabIndex={-1} aria-hidden="true" onClick={() => setId(x.id)} className={`min-w-0 flex-1 transition-transform duration-500 ${x.id === id ? "scale-110" : "scale-75 opacity-70"}`}><BloomSvg spec={x.bloom} className="w-full" /></button>)}</div>} />
      <div className="wrap pt-8">
        <div role="group" aria-label="Services" className="flex flex-wrap gap-2">{categories.map((x) => <button key={x.id} aria-pressed={x.id === id} className="chip" onClick={() => setId(x.id)}>{x.name}</button>)}</div>
        <AnimatePresence mode="wait"><motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-8 grid gap-8 md:grid-cols-[1fr_1.3fr]" aria-live="polite">
          <div><h3 className="!text-3xl">{c.name}</h3><p className="mt-3 max-w-md">{c.line}</p></div>
          <ul>{services.filter((s) => s.category === id).map((s) => <li key={s.id}><Link href={`/book?service=${s.id}`} className="group flex items-baseline justify-between gap-4 border-b border-current/20 py-3 hover:border-current"><span><span className="group-hover:underline">{s.name}</span> <span className="text-sm opacity-75">{duration(s.minutes)}</span></span><span className="tabular-nums">{rupees(s.price)}</span></Link></li>)}</ul>
        </motion.div></AnimatePresence>
      </div>
    </div>
  );
}
