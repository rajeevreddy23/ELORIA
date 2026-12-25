import type { Metadata } from "next";
import { Booking } from "@/components/Booking";
import { PageHead } from "@/components/PageHead";
import { currentUser } from "@/lib/auth";
import { addDays, HORIZON, salonNow } from "@/lib/booking";
import { artists, services } from "@/lib/content";
export const metadata: Metadata = { title: "Book a visit" };
export default async function Page({ searchParams }: { searchParams: Promise<{ service?: string; staff?: string }> }) {
  const q = await searchParams, today = salonNow().date;
  return <><PageHead title="Book a visit" /><Booking key={`${q.service}${q.staff}`} days={Array.from({ length: 14 }, (_, i) => addDays(today, i))} lastDay={addDays(today, HORIZON)} user={await currentUser()} service={services.find((s) => s.id === q.service)?.id} staff={artists.find((a) => a.id === q.staff)?.id} /></>;
}
