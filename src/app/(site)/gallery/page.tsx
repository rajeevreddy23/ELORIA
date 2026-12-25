import type { Metadata } from 'next';
import Link from 'next/link';
import { getGallery, getSettings } from '@/lib/content';
import { GalleryWall } from '@/components/GalleryWall';

export const metadata: Metadata = { title: 'The glamour wall' };
export default async function Gallery() {
  const [items, s] = await Promise.all([getGallery(), getSettings()]);
  return <div className="wrap pt-32 pb-24 md:pt-40">
    <h1 className="h1 page-in">The glamour wall</h1>
    <p className="lede page-in mt-5">Brides, evenings out, quiet skin and painted nails. Choose a room of the wall, then open any photo.</p>
    <div className="mt-10"><GalleryWall items={items} /></div>
    <p className="mt-10 max-w-[70ch] text-mute">{s.sample_content === 'yes' && 'These are licensed stock photographs that show the kind of work, not ÉLORIA clients. '}We publish photos of guests, including before and after pictures, only with their written permission. <Link href="/contact" className="link">Ask us to remove a photo</Link>.</p>
  </div>;
}
