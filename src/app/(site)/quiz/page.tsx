import type { Metadata } from 'next';
import { getGallery, getServices } from '@/lib/content';
import { Quiz } from '@/components/Quiz';

export const metadata: Metadata = { title: 'Find your glam look' };
export default async function QuizPage() {
  const [services, gallery] = await Promise.all([getServices(), getGallery()]);
  return <div className="bg-[linear-gradient(180deg,#f4e4ec,#fcf8f5_55%)]"><div className="wrap max-w-[1080px] pt-28 pb-24 md:pt-36"><h1 className="h3 page-in mb-6 text-center">Find your glam look</h1><Quiz services={services} gallery={gallery} /></div></div>;
}
