"use client";
import Link from "next/link";
import { useState } from "react";
import { useBag } from "@/lib/client";
import { rupees, type Product } from "@/lib/content";
import { ProductArt } from "./ProductArt";
import { Stage } from "./Stage";
export function ProductView({ p, price, stock }: { p: Product; price: number; stock: number }) {
  const [shade, setShade] = useState(p.shades[0]), [msg, setMsg] = useState(""), { lines, add } = useBag();
  const inBag = lines.filter((l) => l.id === p.id).reduce((n, l) => n + l.qty, 0);
  return <div className="wrap grid items-center gap-10 pb-24 pt-10 lg:grid-cols-[1.2fr_1fr]"><div><div className="petal bg-rose"><Stage scene="product" kind={p.kind} hex={shade.hex} label={`${p.name} in ${shade.name}. Drag to turn it.`} className="aspect-square w-full" fallback={<div className="grid h-full place-items-center"><ProductArt kind={p.kind} hex={shade.hex} className="h-4/5" /></div>} /></div></div>
    <div><Link className="link" href="/shop">Back to the shelf</Link><h1 className="mt-4 !text-5xl">{p.name}</h1><p className="mt-3 text-xl">{rupees(price)} <span className="text-base text-dusk">{p.size}</span></p><p className="lede mt-5">{p.about}</p><p className="mt-3"><strong>To use:</strong> {p.use}</p>
      {p.shades.length > 1 && <div role="group" aria-label="Shade" className="mt-7"><p className="font-semibold">Shade <span className="font-normal text-dusk">{shade.name}</span></p><div className="mt-2 flex gap-3">{p.shades.map((s) => <button key={s.name} className="swatch" style={{ background: s.hex }} aria-label={s.name} aria-pressed={s === shade} onClick={() => setShade(s)} />)}</div></div>}
      <div className="mt-8 flex flex-wrap items-center gap-4"><button className="btn" disabled={stock === 0 || inBag >= stock} onClick={() => { add(p.id, shade.name, stock - inBag + (lines.find((l) => l.id === p.id && l.shade === shade.name)?.qty ?? 0)); setMsg(`${p.name} in ${shade.name} is in your bag.`); }}>{stock === 0 ? "Sold out" : inBag >= stock ? "All of our stock is in your bag" : "Add to bag"}</button>{stock > 0 && stock <= 5 && <span>{stock} left</span>}</div><p role="status" className="mt-4 min-h-7">{msg && <>{msg} <Link className="link" href="/bag">Go to bag</Link></>}</p></div></div>;
}
