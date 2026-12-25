import type { Metadata } from "next";
import Link from "next/link";
import { BridalPlanner } from "@/components/BridalPlanner";
import { Portrait } from "@/components/Portrait";
import { gallery, rupees, services } from "@/lib/content";
export const metadata: Metadata = { title: "Bridal" };
export default function Page() {
  const looks = gallery.filter((g) => g.mood === "Bridal");
  return <><section className="bg-mulberry text-white"><div className="wrap grid items-end gap-8 pt-14 md:grid-cols-[1.3fr_1fr]"><div className="pb-16"><h1>A calm plan for a loud day</h1><p className="lede mt-5">Enter your date and we will work backwards: when to try, when to rest, and what time to wake up.</p></div><div className="flex justify-center">{looks.map((g, i) => <Portrait key={g.id} look={g.look} className={`w-1/2 max-w-64 ${i ? "-ml-10" : "z-10"}`} title={`Illustration: ${g.name}`} />)}</div></div></section>
    <div className="wrap flex flex-wrap gap-x-10 gap-y-3 py-10">{services.filter((s) => s.category === "bridal").map((s) => <Link key={s.id} className="link" href={`/book?service=${s.id}`}>{s.name}, {rupees(s.price)}</Link>)}</div><BridalPlanner /></>;
}
