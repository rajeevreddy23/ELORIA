"use client";
import Link from "next/link";
import { useState } from "react";
import { defaultLook, lipShades, products } from "@/lib/content";
import { BloomSvg } from "./BloomSvg";
import { Portrait } from "./Portrait";
import { ProductArt } from "./ProductArt";
import { Stage } from "./Stage";
export const HeroStage = () => <Stage scene="hero" label="A deep pink flower opening slowly, with a golden centre" className="absolute inset-0" fallback={<div className="absolute inset-0 overflow-hidden"><BloomSvg spec={{ petals: 44, inner: "#F0A63A", outer: "#C4175F", length: 1.2, width: 0.75, curl: 1, open: 1 }} className="absolute right-[-22%] top-[24%] w-[95%] max-w-3xl md:right-[-4%] md:top-[8%] md:w-[56%]" /></div>} />;
export function LipTeaser() {
  const [lip, setLip] = useState<string>(lipShades[1][1]);
  return <div className="grid items-center gap-10 md:grid-cols-2"><div className="petal mx-auto w-full max-w-md bg-rose"><Portrait look={{ ...defaultLook, lip, lipAmount: 1 }} title="Illustrated model wearing the chosen lip colour" className="block w-full" /></div>
    <div><h2>Try the colour before the chair</h2><p className="lede mt-4">Pick a lip shade here, then open the studio to change eyes, cheeks and hair, on the illustrated model or on your own photo. Photos never leave your device.</p>
      <div role="group" aria-label="Lip shade" className="mt-7 flex flex-wrap gap-3">{lipShades.map(([n, h]) => <button key={h} className="swatch" style={{ background: h }} aria-label={n} aria-pressed={h === lip} onClick={() => setLip(h)} />)}</div>
      <Link className="btn mt-8" href="/studio">Open the makeover studio</Link></div></div>;
}
export function ProductWorld() {
  const [i, setI] = useState(0), p = products[i];
  return <div className="grid items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
    <Stage scene="products" active={i} onPick={setI} items={products.map((x) => ({ kind: x.kind, hex: x.shades[0].hex }))} label={`Products on a turning display. ${p.name} is at the front.`} className="h-[26rem] w-full md:h-[32rem]" fallback={<div className="grid h-full place-items-center"><ProductArt kind={p.kind} hex={p.shades[0].hex} className="h-full max-w-full" /></div>} />
    <div><h2>The shelf</h2><div role="group" aria-label="Products" className="mt-5 flex flex-wrap gap-2">{products.map((x, k) => <button key={x.id} className="chip" aria-pressed={k === i} onClick={() => setI(k)}>{x.name}</button>)}</div>
      <div aria-live="polite" className="mt-7 min-h-32"><p className="lede">{p.about}</p><p className="mt-2 text-dusk">{p.use}</p></div><Link className="btn mt-5" href={`/shop/${p.id}`}>See {p.name}</Link></div></div>;
}
