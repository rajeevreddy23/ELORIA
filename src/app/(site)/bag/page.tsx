import type { Metadata } from 'next';
import { getProducts } from '@/lib/content';
import { getUser } from '@/lib/auth';
import { stripe } from '@/lib/stripe';
import { Bag } from '@/components/shop/Bag';

export const metadata: Metadata = { title: 'Your bag' };
export default async function BagPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const [products, u, p] = await Promise.all([getProducts(), getUser(), searchParams]);
  return <div className="wrap pt-28 pb-24 md:pt-36"><h1 className="h2 page-in mb-10">Your bag</h1><Bag products={products} cards={!!stripe()} cancelled={!!p.cancelled} user={u && { name: u.name, email: u.email, phone: u.phone }} /></div>;
}
