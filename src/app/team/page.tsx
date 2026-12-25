import type { Metadata } from "next";
import Link from "next/link";
import { BloomSvg } from "@/components/BloomSvg";
import { PageHead } from "@/components/PageHead";
import { artists, categories, SAMPLE, services } from "@/lib/content";
export const metadata: Metadata = { title: "Artists" };
export default function Page() {
  return <><PageHead title="The people doing the work">You stay with one artist for the whole appointment.{SAMPLE && " Names and portraits will be added when the salon confirms its team."}</PageHead><div className="wrap pb-24">{artists.map((a, i) => <article key={a.id} className="grid items-center gap-8 border-t border-aubergine/20 py-10 sm:grid-cols-[12rem_1fr]"><BloomSvg spec={categories.find((c) => c.id === a.bloom)!.bloom} className={`w-40 sm:w-full ${i % 2 ? "sm:order-2 sm:col-start-2 sm:w-48 sm:justify-self-end" : ""}`} /><div><h2 className="!text-3xl">{a.name}</h2><p className="text-mulberry">{a.role}</p><p className="mt-3 max-w-xl">{a.about}</p><p className="mt-3 max-w-xl text-dusk">{services.filter((s) => a.does.includes(s.category)).map((s) => s.name).join(", ")}</p><Link className="btn mt-5" href={`/book?staff=${a.id}`}>Book the {a.name.toLowerCase()}</Link></div></article>)}</div></>;
}
