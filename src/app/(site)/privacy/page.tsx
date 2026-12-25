import type { Metadata } from 'next';
import Link from 'next/link';
import { provider } from '@/lib/tryon';

export const metadata: Metadata = { title: 'Privacy and photos' };
export default function Privacy() {
  const p = provider();
  const S = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="mt-12"><h2 className="h3">{t}</h2><div className="mt-3 space-y-3">{children}</div></section>;
  return <div className="wrap max-w-[820px] pt-32 pb-24 md:pt-40"><h1 className="h2 page-in">Privacy and photos</h1><p className="lede mt-4">What happens to your details and your face.</p>
    <S t="Your photo in the makeover studio"><p>The colour preview runs inside your browser. The photo you choose is not sent to us or to anyone else, and it is not saved. It is gone when you press “Delete my photo”, leave the page or close the tab. We ask you to confirm that you are over 18 and that you may use the photo.</p><p>A saved look stores only the shade choices, never a picture.</p></S>
    <S t="Photorealistic try-on">{p ? <p>If you choose it and give a second consent, your photo is sent to {p.label} to create a new image. Our server passes it on and does not store or log it. Their own retention terms apply.</p> : <p>This is not connected on this site. No photos are sent to any image service.</p>}</S>
    <S t="Bookings, orders and accounts"><p>We keep the name, email, phone number and notes you give so we can run your appointment or order. Passwords are stored only in a one-way scrambled form. Card details are entered on the payment company’s own page and never reach this site.</p></S>
    <S t="Cookies and browser storage"><p>One cookie keeps you logged in. Your bag, and looks saved without an account, stay in your browser. We do not use advertising trackers. The map on the contact page is provided by Google, which may set its own cookies.</p></S>
    <S t="Guest photos in our gallery"><p>Client photos, including before and after pictures, are published only with written permission, and can be withdrawn at any time.</p></S>
    <S t="Seeing or removing your data"><p><Link href="/contact" className="link">Write to us</Link> and we will send you a copy or delete it.</p></S>
  </div>;
}
