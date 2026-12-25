import Link from "next/link";
import { Garden } from "@/components/Garden";
import { HeroStage, LipTeaser, ProductWorld } from "@/components/HomeBits";
import { Portrait } from "@/components/Portrait";
import { gallery } from "@/lib/content";
export default function Home() {
  return <>
    <section id="hero" className="dark relative h-[calc(100svh-4.5rem)] min-h-[36rem] overflow-hidden">
      <HeroStage />
      <div className="wrap pointer-events-none relative flex h-full flex-col justify-between py-10 md:justify-end md:pb-16">
        <h1 className="max-w-[11ch] !text-[clamp(3rem,8.5vw,7.2rem)]">Beauty that takes its time</h1>
        <div className="pointer-events-auto max-w-md max-md:-mx-5 max-md:rounded-[1.6rem_1.6rem_1.6rem_.25rem] max-md:bg-aubergine/80 max-md:p-5 md:mt-8"><p className="text-lg">ÉLORIA is a beauty lounge for hair, makeup, skin, nails and brides. One appointment, one artist, no rushing.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link className="btn" href="/book">Book a visit</Link><Link className="btn btn-quiet" href="/studio">Try a look</Link></div></div>
      </div>
    </section>
    <section className="dark pb-24 pt-16"><div className="wrap mb-4"><h2>Choose what you came for</h2></div><Garden /></section>
    <section className="wrap py-24"><LipTeaser /></section>
    <section className="bg-mulberry text-white"><div className="wrap grid items-end gap-10 pt-20 md:grid-cols-[1.2fr_1fr]"><div className="pb-20"><h2>The morning of your wedding should be quiet</h2><p className="lede mt-5">A trial, a written plan and a timetable that works back from the hour you need to be ready.</p><Link href="/bridal" className="btn mt-8 !bg-white !text-mulberry">Plan your bridal timeline</Link></div><Portrait look={gallery[1].look} className="mx-auto w-full max-w-sm" title="Illustration of a bridal look with a high bun and gold jewellery" /></div></section>
    <section className="wrap py-20"><ProductWorld /></section>
    <section className="bg-paper"><div className="wrap flex flex-col items-start gap-6 py-20 md:flex-row md:items-center md:justify-between"><div><h2>Not sure what to book?</h2><p className="lede mt-3">Five questions, one suggestion, and the reason for it.</p></div><Link href="/quiz" className="btn">Find your visit</Link></div></section>
  </>;
}
