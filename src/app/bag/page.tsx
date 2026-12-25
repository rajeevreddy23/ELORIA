import type { Metadata } from "next";
import { Bag } from "@/components/Bag";
import { PageHead } from "@/components/PageHead";
import { currentUser } from "@/lib/auth";
import { canPayOnline } from "@/lib/orders";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Your bag" };
export default async function Page({ searchParams }: { searchParams: Promise<{ payment?: string }> }) { return <><PageHead title="Your bag" /><Bag stopped={(await searchParams).payment === "stopped"} inventory={await store().list("inventory")} online={canPayOnline()} user={await currentUser()} /></>; }
