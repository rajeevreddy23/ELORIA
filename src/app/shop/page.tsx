import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { ProductArt } from "@/components/ProductArt";
import { products, rupees } from "@/lib/content";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Shop" };
export const dynamic = "force-dynamic";
const grounds = ["bg-rose", "bg-[#f2cf93]", "bg-[#cdbfe0]", "bg-[#b98bb6]", "bg-[#c9d3b8]", "bg-[#f0c6b4]"];
export default async function Page() {
  const inv = new Map((await store().list("inventory")).map((i) => [i.id, i]));
  return <><PageHead title="The shelf">A short list we would use ourselves. Order here and collect at the salon.</PageHead><ul className="wrap grid gap-x-8 gap-y-14 pb-24 sm:grid-cols-2 lg:grid-cols-3">{products.map((p, i) => { const s = inv.get(p.id); return <li key={p.id}><Link href={`/shop/${p.id}`} className="group block"><div className={`petal grid aspect-square place-items-center ${grounds[i]}`}><ProductArt kind={p.kind} hex={p.shades[0].hex} className="h-3/4 transition-transform duration-500 group-hover:-translate-y-2" /></div><div className="mt-4 flex items-baseline justify-between gap-4"><h2 className="!text-2xl group-hover:underline">{p.name}</h2><p className="tabular-nums">{rupees(s?.price ?? p.price)}</p></div></Link><p className="text-dusk">{!s || s.stock === 0 ? "Sold out" : p.shades.length > 1 ? `${p.shades.length} shades` : p.size}</p></li>; })}</ul></>;
}
