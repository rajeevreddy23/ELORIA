import type { Metadata } from 'next';
import { getServices } from '@/lib/content';
import { SkinGuide } from '@/components/SkinGuide';
import { PageHead } from '@/components/ui';

export const metadata: Metadata = { title: 'Skincare guide' };
export default async function Skincare() {
  const services = await getServices();
  return <><PageHead title="Listen to your skin" image="serum-leaf" alt="A serum bottle resting on wood beside eucalyptus">Tell us how it feels and what you would like, and we will point you to treatments at the lounge.</PageHead>
    <div className="wrap pb-24"><SkinGuide services={services} />
      <p className="mt-10 max-w-[70ch] border-l-2 border-gold pl-4 text-mute">This is general beauty information, not medical advice or a diagnosis, and no treatment here promises a medical result. For a rash, persistent acne, pain or any skin condition, please see a dermatologist first.</p></div></>;
}
