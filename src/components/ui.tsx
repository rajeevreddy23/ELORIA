import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { photo } from '@/lib/format';

/** The petal that stands in for the accent on the É. */
export const PetalMark = ({ className = '' }: { className?: string }) => <svg viewBox="0 0 20 20" className={className} aria-hidden="true"><path d="M2 18C2 8 8 2 18 2c0 10-6 16-16 16Z" fill="currentColor" /></svg>;
export function Wordmark({ className = '', petal = 'text-dusty' }: { className?: string; petal?: string }) {
  return <span className={`font-display inline-block leading-none tracking-[0.09em] ${className}`} role="img" aria-label="ÉLORIA">
    <span aria-hidden="true"><span className="relative inline-block">E<PetalMark className={`absolute left-[34%] -top-[.13em] h-[.27em] w-[.27em] ${petal}`} /></span>LORIA</span></span>;
}
export function Photo({ src, alt, sizes = '(max-width: 768px) 100vw, 50vw', className = '', eager = false, position }: { src: string; alt: string; sizes?: string; className?: string; eager?: boolean; position?: string }) {
  const url = photo(src);
  return <Image src={url} alt={alt} fill sizes={sizes} preload={eager} fetchPriority={eager ? 'high' : undefined} unoptimized={url.startsWith('/api/')} className={`object-cover ${className}`} style={position ? { objectPosition: position } : undefined} />;
}
export const Arrow = ({ className = '' }: { className?: string }) => <svg viewBox="0 0 24 24" className={`h-[1.1em] w-[1.1em] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
export const Cross = () => <svg viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>;
/** Opening block for inner pages. */
export function PageHead({ title, children, image, alt = '', position }: { title: string; children?: ReactNode; image?: string; alt?: string; position?: string }) {
  return <header className="wrap grid items-end gap-8 pt-32 pb-12 md:pt-44 md:pb-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
    <div className="page-in"><h1 className="h1">{title}</h1>{children && <div className="lede mt-6">{children}</div>}</div>
    {image && <div className="petal-b relative aspect-[4/3] overflow-hidden lg:aspect-[5/4]" style={{ animation: 'bloomin 1.5s var(--ease-silk) backwards' }}><Photo src={image} alt={alt} eager sizes="(max-width: 1024px) 100vw, 40vw" position={position} /></div>}
  </header>;
}
export function Empty({ title, children, href, action }: { title: string; children?: ReactNode; href?: string; action?: string }) {
  return <div className="soft flex flex-col items-start gap-4 bg-ivory p-8 md:p-12"><p className="h3">{title}</p>{children && <p className="text-mute max-w-[52ch]">{children}</p>}{href && <Link href={href} className="btn btn-sm">{action}</Link>}</div>;
}
/** A few petals drifting across a section. Positions are fixed so server and browser agree. */
export const PetalFall = ({ count = 14 }: { count?: number }) => <div className="petalfall" aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 97}%`, '--s': `${10 + ((i * 7) % 14)}px`, '--d': `${11 + ((i * 5) % 9)}s`, '--w': `${-((i * 23) % 17)}s` } as React.CSSProperties} />)}</div>;
