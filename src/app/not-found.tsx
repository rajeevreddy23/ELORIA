import Link from 'next/link';
export default function NotFound() {
  return <main id="main" className="grid min-h-[100svh] place-items-center px-6 pt-24 pb-16 text-center"><div className="page-in"><img src="/stills/rose-bud.webp" alt="" className="mx-auto h-48 w-48 object-contain" /><h1 className="h2 mt-4">This flower has not opened</h1><p className="lede mx-auto mt-4">The page you asked for is not here. It may have moved, or the link may be incomplete.</p><p className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/" className="btn">Back to the lounge</Link><Link href="/services" className="btn btn-line">See services</Link></p></div></main>;
}
