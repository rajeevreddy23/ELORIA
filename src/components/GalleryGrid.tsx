"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { gallery } from "@/lib/content";
import { Portrait } from "./Portrait";
const grounds = ["bg-rose", "bg-mulberry", "bg-[#cdbfe0]", "bg-[#c9d3b8]", "bg-aubergine", "bg-[#f2cf93]"];
export function GalleryGrid() {
  const [mood, setMood] = useState("All"), [bare, setBare] = useState<string | null>(null);
  return <div className="wrap pb-24"><div role="group" aria-label="Filter looks" className="flex flex-wrap gap-2">{["All", "Day", "Evening", "Bridal"].map((m) => <button key={m} className="chip" aria-pressed={m === mood} onClick={() => setMood(m)}>{m}</button>)}</div>
    <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"><AnimatePresence mode="popLayout">{gallery.filter((g) => mood === "All" || g.mood === mood).map((g) => <motion.li layout key={g.id} exit={{ opacity: 0 }} initial={false} animate={{ opacity: 1 }}>
      <div className={`petal ${grounds[gallery.indexOf(g)]}`}><Portrait look={g.look} bare={bare === g.id} title={`Illustration of ${g.name}${bare === g.id ? ", without makeup" : ""}`} className="block w-full" /></div>
      <h2 className="mt-5 !text-3xl">{g.name}</h2><p className="mt-1 text-dusk">{g.note}</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-1"><Link className="link" href={`/studio?look=${g.id}`} aria-label={`Try this look: ${g.name}`}>Try this look</Link><Link className="link" href={`/book?service=${g.service}`} aria-label={`Book it: ${g.name}`}>Book it</Link><button className="link" aria-pressed={bare === g.id} onClick={() => setBare(bare === g.id ? null : g.id)}>{bare === g.id ? "Show with makeup" : "Show without makeup"}</button></div></motion.li>)}</AnimatePresence></ul></div>;
}
