'use client';
import Link from 'next/link';
import { useEffect } from 'react';
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main id="main" className="grid min-h-[100svh] place-items-center px-6 text-center"><div><h1 className="h2">Something went wrong on our side</h1><p className="lede mx-auto mt-4">Please try again. If it keeps happening, call the salon and we will help.</p><p className="mt-8 flex flex-wrap justify-center gap-4"><button className="btn" onClick={() => retry()}>Try again</button><Link href="/" className="btn btn-line">Back to the lounge</Link></p></div></main>;
}
