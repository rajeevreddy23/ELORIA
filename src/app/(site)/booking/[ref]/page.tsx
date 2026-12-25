import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findBooking } from '@/lib/booking';
import { getUser } from '@/lib/auth';
import { inr, when } from '@/lib/format';
import { ManageBooking } from '@/components/ManageBooking';

export const metadata: Metadata = { title: 'Your appointment', robots: { index: false }, referrer: 'no-referrer' };
const STATUS: Record<string, string> = { confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', no_show: 'Missed' };
export default async function Booking({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, { t }] = await Promise.all([params, searchParams]);
  const a = await findBooking(ref, t ?? null, await getUser()).catch(e => { if (e?.status === 404) notFound(); throw e; });
  return <div className="wrap max-w-[860px] pt-32 pb-24 md:pt-40">
    <h1 className="h2 page-in">Your appointment</h1>
    <div className="soft mt-8 bg-ivory p-7 md:p-10"><p className="font-display text-3xl">{a.service_name}</p><p className="mt-2 text-lg">{when(a.starts_at)}</p><p className="text-mute">with {a.staff_name}</p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-3"><div><dt className="text-mute">Reference</dt><dd className="font-semibold">{a.ref}</dd></div><div><dt className="text-mute">Status</dt><dd className="font-semibold">{STATUS[a.status]}</dd></div><div><dt className="text-mute">To pay at the salon</dt><dd className="font-semibold">{inr(a.price - a.discount)}</dd></div></dl></div>
    {a.status === 'confirmed' && +new Date(a.starts_at) > Date.now() ? <ManageBooking reference={a.ref} token={t ?? null} /> : <p className="mt-8"><Link href={`/book?service=${a.service_id}`} className="btn btn-sm">Book it again</Link></p>}
  </div>;
}
