import type { Metadata } from "next";
import Link from "next/link";
import { Admin } from "@/components/Admin";
import { PageHead } from "@/components/PageHead";
import { currentUser } from "@/lib/auth";
import { salonNow } from "@/lib/booking";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Salon desk", robots: { index: false } };
export default async function Page() {
  const u = await currentUser();
  if (u?.role !== "admin") return <><PageHead title="Salon desk">This page is for salon staff.</PageHead><div className="wrap pb-28"><Link className="btn" href="/account">{u ? "Go to your account" : "Sign in"}</Link></div></>;
  const db = store(), [b, o, e, inventory] = await Promise.all([db.list("bookings"), db.list("orders"), db.list("enquiries"), db.list("inventory")]);
  return <><PageHead title="Salon desk" /><Admin today={salonNow().date} bookings={b.sort((x, y) => x.date.localeCompare(y.date) || x.start_min - y.start_min)} orders={o.sort((x, y) => y.created_at.localeCompare(x.created_at))} enquiries={e.sort((x, y) => Number(x.handled) - Number(y.handled) || y.created_at.localeCompare(x.created_at))} inventory={inventory} /></>;
}
