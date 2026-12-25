import type { Metadata } from 'next';
import { Lounge } from '@/components/Lounge';

export const metadata: Metadata = { title: 'Walk the beauty lounge' };
export default function LoungePage() {
  return <div className="pt-24 pb-20 md:pt-28"><header className="wrap mb-4 text-center"><h1 className="h2 page-in">Step into the lounge</h1><p className="lede page-in mx-auto mt-3">A small 3D walk through the rooms, so your first visit already feels familiar.</p></header><Lounge /></div>;
}
