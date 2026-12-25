import type { Metadata } from 'next';
import { getServices, getStaff } from '@/lib/content';
import { q } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { BookingFlow } from '@/components/BookingFlow';

export const metadata: Metadata = { title: 'Book an appointment' };
export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string; staff?: string }> }) {
  const p = await searchParams;
  const [services, staff, links, u] = await Promise.all([getServices(), getStaff(), q<{ staff_id: string; service_id: string }>('select * from staff_services'), getUser()]);
  return <div className="wrap pt-28 pb-24 md:pt-36"><h1 className="h2 page-in mb-10">Book your appointment</h1>
    <BookingFlow services={services} staff={staff} links={links} initialService={p.service} initialStaff={p.staff} user={u && { name: u.name, email: u.email, phone: u.phone }} /></div>;
}
