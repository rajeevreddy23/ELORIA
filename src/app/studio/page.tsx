import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Studio } from "@/components/Studio";
import { currentUser } from "@/lib/auth";
import { defaultLook, gallery } from "@/lib/content";
import { lookSchema } from "@/lib/schemas";
import { store } from "@/lib/store";
export const metadata: Metadata = { title: "Makeover studio" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { look: id, saved } = await searchParams;
  let start = gallery.find((g) => g.id === id)?.look ?? defaultLook;
  if (saved) { const u = await currentUser(); const [l] = u ? await store().list("looks", { id: saved, user_id: u.id }) : []; const p = lookSchema.shape.look.safeParse(l?.look); if (p.success) start = p.data; }
  return <><PageHead title="Makeover studio">Change lips, eyes, cheeks and hair, then keep the look for your appointment.</PageHead><Studio key={id ?? saved ?? ""} start={start} /></>;
}
