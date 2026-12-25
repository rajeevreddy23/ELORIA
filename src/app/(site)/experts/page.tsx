import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings, getStaff } from '@/lib/content';
import { Photo } from '@/components/ui';

export const metadata: Metadata = { title: 'Our beauty experts' };
export default async function Experts() {
  const [staff, s] = await Promise.all([getStaff(), getSettings()]);
  return <div className="wrap pt-32 pb-24 md:pt-40"><h1 className="h1 page-in">The people at the mirrors</h1><p className="lede page-in mt-5">Choose the person as well as the treatment. Every profile shows their work and their next free times.</p>
    <ul className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" data-stagger>{staff.map((x, i) => <li key={x.id} className={i % 3 === 1 ? 'lg:mt-14' : ''}><Link href={`/experts/${x.id}`} className="group block">
      <span className={`zoom relative block aspect-[4/5] transition-[border-radius] duration-700 group-hover:rounded-[24px] ${i % 2 ? 'petal-b' : 'petal-a'}`}><Photo src={x.photo} alt={`Portrait of ${x.name}`} eager={i < 3} sizes="(max-width: 640px) 100vw, 33vw" /></span>
      <span className="h2 mt-5 block !text-4xl group-hover:text-dustydeep">{x.name}</span><span className="block">{x.title}</span><span className="block text-mute">{x.years} years of experience</span></Link></li>)}</ul>
    {s.sample_content === 'yes' && <p className="mt-14 text-mute">These are sample profiles with stock portraits, ready to be replaced with your team.</p>}
  </div>;
}
