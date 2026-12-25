import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/ProductView";
import { products } from "@/lib/content";
import { store } from "@/lib/store";
type P = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; const p = products.find((x) => x.id === id); return { title: p?.name ?? "Not found", description: p?.about }; }
export default async function Page({ params }: P) {
  const { id } = await params, p = products.find((x) => x.id === id); if (!p) notFound();
  const [s] = await store().list("inventory", { id });
  return <ProductView p={p} price={s?.price ?? p.price} stock={s?.stock ?? 0} />;
}
