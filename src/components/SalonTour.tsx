"use client";
import Link from "next/link";
import { useState } from "react";
import { categories, stations } from "@/lib/content";
import { BloomSvg } from "./BloomSvg";
import { Stage } from "./Stage";
export function SalonTour() {
  const [i, setI] = useState(0), s = stations[i], cat = categories.find((c) => c.id === s.category);
  return <div className="dark"><Stage scene="salon" station={s.id} label={`A 3D model of the salon, showing the ${s.name.toLowerCase()}`} className="h-[62vh] min-h-96 w-full bg-rose" fallback={<svg viewBox="0 0 900 420" className="size-full" role="img" aria-label={`Floor plan with the ${s.name.toLowerCase()} marked`}><rect x="150" y="20" width="600" height="380" rx="18" fill="#fbf7fa" stroke="#2a1022" strokeWidth="5" />{([["hair", 170, 60, 110, 270], ["bridal", 310, 40, 260, 110], ["skin", 600, 40, 130, 170], ["nails", 540, 250, 170, 80], ["entrance", 370, 320, 130, 70]] as const).map(([id, x, y, w, h]) => <g key={id}><rect x={x} y={y} width={w} height={h} rx="14" fill={id === s.id ? "#d6246e" : "#efd3de"} /><text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="15" fill={id === s.id ? "#fff" : "#2a1022"}>{stations.find((z) => z.id === id)!.name}</text></g>)}</svg>} />
    <div className="wrap grid gap-8 py-12 md:grid-cols-[1fr_1fr]"><div role="group" aria-label="Places in the salon" className="flex flex-wrap content-start gap-2">{stations.map((x, k) => <button key={x.id} className="chip" aria-pressed={k === i} onClick={() => setI(k)}>{x.name}</button>)}</div>
      <div aria-live="polite" className="flex gap-6">{cat && <BloomSvg spec={cat.bloom} className="hidden w-24 shrink-0 self-start sm:block" />}<div><h2 className="!text-3xl">{s.name}</h2><p className="mt-2">{s.text}</p><Link className="btn mt-5" href={cat ? `/services#${cat.id}` : "/book"}>{cat ? `See ${cat.name.toLowerCase()} services` : "Book a visit"}</Link></div></div></div></div>;
}
