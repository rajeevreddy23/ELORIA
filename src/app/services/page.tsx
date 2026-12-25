import type { Metadata } from "next";
import Link from "next/link";
import { BloomSvg } from "@/components/BloomSvg";
import { PageHead } from "@/components/PageHead";
import { categories, duration, rupees, services } from "@/lib/content";
export const metadata: Metadata = { title: "Services and prices" };
export default function Page() {
  return <><PageHead title="Services and prices">Every price covers the whole appointment, from consultation to finish.</PageHead>
    <nav aria-label="Service types" className="wrap flex flex-wrap gap-2 pb-6">{categories.map((c) => <a key={c.id} href={`#${c.id}`} className="chip">{c.name}</a>)}</nav>
    <div className="wrap pb-24">{categories.map((c) => <section key={c.id} id={c.id} className="grid scroll-mt-6 gap-8 border-t border-aubergine/20 py-12 md:grid-cols-[18rem_1fr]">
      <div><BloomSvg spec={c.bloom} className="w-32" /><h2 className="mt-4 !text-4xl">{c.name}</h2><p className="mt-2 text-dusk">{c.line}</p></div>
      <ul>{services.filter((s) => s.category === c.id).map((s) => <li key={s.id} className="grid items-center gap-x-6 gap-y-2 border-b border-aubergine/15 py-5 sm:grid-cols-[1fr_auto_auto]"><div><h3>{s.name}</h3><p className="text-dusk">{s.about}</p></div><p className="tabular-nums sm:text-right">{rupees(s.price)}<br /><span className="text-sm text-dusk">{duration(s.minutes)}</span></p><Link className="btn btn-quiet justify-self-start" href={`/book?service=${s.id}`} aria-label={`Book ${s.name}`}>Book</Link></li>)}</ul></section>)}</div></>;
}
