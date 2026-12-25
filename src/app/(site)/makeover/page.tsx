import type { Metadata } from 'next';
import { z } from 'zod';
import { getUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { Studio } from '@/components/Studio';
import { PetalFall } from '@/components/ui';

export const metadata: Metadata = { title: 'Virtual makeover studio', description: 'Try lipstick, eyes, blush and hair shades on a model or your own photo, without it leaving your device.' };
export default async function Makeover({ searchParams }: { searchParams: Promise<{ saved?: string; model?: string }> }) {
  const p = await searchParams, u = await getUser();
  const saved = u && z.uuid().safeParse(p.saved).success ? await one('select look, model from saved_looks where id=$1 and profile_id=$2', [p.saved, u.id]) : undefined;
  return <div className="relative overflow-clip bg-[linear-gradient(180deg,#f6e3da,#fcf8f5_45%)]">
    <PetalFall count={10} />
    <header className="wrap relative pt-32 pb-8 md:pt-40"><h1 className="h1 page-in">The makeover studio</h1><p className="lede page-in mt-5">Try a whole look or mix your own, on one of our models or your own photo. Drag the mirror to compare.</p></header>
    <div className="wrap relative pb-24"><Studio signedIn={!!u} initialLook={saved?.look} initialModel={saved?.model || (['ivory', 'honey', 'deep', 'olive'].includes(p.model ?? '') ? p.model : 'ivory')} /></div>
  </div>;
}
