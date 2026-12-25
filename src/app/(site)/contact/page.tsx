import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/content';
import { getUser } from '@/lib/auth';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = { title: 'Contact and directions' };
export default async function Contact() {
  const [s, u] = await Promise.all([getSettings(), getUser()]);
  const tel = (s.phone ?? '').replace(/[^+\d]/g, ''), wa = (s.whatsapp ?? '').replace(/\D/g, ''), place = encodeURIComponent(s.map_query || s.address || '');
  const social = (['instagram', 'facebook', 'pinterest'] as const).filter(k => /^https:\/\//.test(s[k] ?? ''));
  return <div className="wrap pt-32 pb-24 md:pt-40"><h1 className="h1 page-in">Come and see us</h1><p className="lede page-in mt-5">Call, write, or simply book a chair.</p>
    <p className="mt-8 flex flex-wrap gap-3"><Link href="/book" className="btn">Book an appointment</Link><a href={`tel:${tel}`} className="btn btn-line">Call {s.phone}</a>{wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent('Hello ÉLORIA, I would like to ask about an appointment.')}`} target="_blank" rel="noopener noreferrer" className="btn btn-line">Ask on WhatsApp</a>}</p>
    {!wa && <p className="mt-3 text-mute">WhatsApp appears here once a number is added in the salon settings.</p>}
    <div className="mt-14 grid gap-10 lg:grid-cols-2">
      <div className="soft bg-ivory p-7 md:p-10"><ContactForm user={u && { name: u.name, email: u.email, phone: u.phone }} /></div>
      <div><address className="not-italic"><h2 className="h3">Address</h2><p className="mt-2">{s.address}</p><h2 className="h3 mt-6">Opening hours</h2><p className="mt-2 whitespace-pre-line">{s.hours}</p><h2 className="h3 mt-6">Reach us</h2><p className="mt-2"><a className="link" href={`tel:${tel}`}>{s.phone}</a><br /><a className="link" href={`mailto:${s.email}`}>{s.email}</a></p>
        {social.length > 0 && <p className="mt-3 flex gap-4">{social.map(k => <a key={k} className="link capitalize" href={s[k]} target="_blank" rel="noopener noreferrer">{k}</a>)}</p>}</address>
        <div className="soft mt-8 overflow-hidden bg-blush"><iframe title="Map to the salon" src={`https://www.google.com/maps?q=${place}&output=embed`} className="block h-[320px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
        <p className="mt-4"><a className="btn btn-sm" href={`https://www.google.com/maps/dir/?api=1&destination=${place}`} target="_blank" rel="noopener noreferrer">Get directions</a></p></div>
    </div></div>;
}
