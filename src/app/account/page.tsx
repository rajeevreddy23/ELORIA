import type { Metadata } from "next";
import { Dashboard, SignIn } from "@/components/Account";
import { PageHead } from "@/components/PageHead";
import { currentUser } from "@/lib/auth";
import { salonNow } from "@/lib/booking";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Your account" };
export default async function Page() {
  const user = await currentUser();
  if (!user) return <><PageHead title="Your account">Keep your looks, see your appointments and track orders.</PageHead><SignIn /></>;
  const [bookings, orders, looks] = await Promise.all([store().list("bookings", { user_id: user.id }), store().list("orders", { user_id: user.id }), store().list("looks", { user_id: user.id })]);
  return <><PageHead title={`Hello, ${user.name}`} /><Dashboard user={user} now={salonNow()} bookings={bookings.sort((a, b) => (b.date + String(b.start_min).padStart(4, "0")).localeCompare(a.date + String(a.start_min).padStart(4, "0")))} orders={orders.sort((a, b) => b.created_at.localeCompare(a.created_at))} looks={looks} /></>;
}
