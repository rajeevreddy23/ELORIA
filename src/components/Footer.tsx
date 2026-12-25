import Link from 'next/link';
import { getSettings } from '@/lib/content';
import { Wordmark } from './ui';
export async function Footer() {
  const s = await getSettings();
  const social = (['instagram', 'facebook', 'pinterest'] as const).filter(k => /^https:\/\//.test(s[k] ?? ''));
  const col = (title: string, l: [string, string][]) => <nav aria-label={title}><p className="mb-3 font-semibold text-champagne">{title}</p><ul>{l.map(([h, t]) => <li key={h}><Link href={h} className="inline-block py-1.5 hover:text-champagne">{t}</Link></li>)}</ul></nav>;
  return <footer className="on-plum relative overflow-hidden"><div className="wrap relative grid gap-12 pt-20 pb-10 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
    <div><Wordmark className="text-5xl" petal="text-champagne" /><p className="mt-5 max-w-[32ch] text-[#dcc5cc]">A beauty lounge for quiet mornings, big evenings and the days you will talk about for years.</p></div>
    {col('Visit', [['/services', 'Services'], ['/book', 'Book'], ['/lounge', 'Walk the lounge'], ['/contact', 'Contact']])}
    {col('Explore', [['/makeover', 'Makeover studio'], ['/bridal', 'Bridal'], ['/quiz', 'Find your look'], ['/skincare', 'Skincare guide'], ['/shop', 'Shop']])}
    <address className="not-italic"><p className="mb-3 font-semibold text-champagne">Find us</p><p>{s.address}</p><p className="mt-3 whitespace-pre-line">{s.hours}</p><p className="mt-3"><a className="link" href={`tel:${(s.phone ?? '').replace(/[^+\d]/g, '')}`}>{s.phone}</a><br /><a className="link" href={`mailto:${s.email}`}>{s.email}</a></p>
      {social.length > 0 && <ul className="mt-3 flex gap-4">{social.map(k => <li key={k}><a className="link capitalize" href={s[k]} rel="noopener noreferrer" target="_blank">{k}</a></li>)}</ul>}</address>
  </div><div className="wrap flex flex-wrap items-center justify-between gap-3 border-t border-white/12 py-6 text-[.975rem] text-[#dcc5cc]">
    <p>{s.sample_content === 'yes' ? 'This is a sample site: the team, prices and contact details are placeholders.' : `© ${new Date().getFullYear()} ÉLORIA Beauty Lounge`}</p><Link href="/privacy" className="link">Privacy and photos</Link></div></footer>;
}
