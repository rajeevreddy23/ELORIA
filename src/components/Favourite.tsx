'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/client';
export function Favourite({ service, on: initial, signedIn }: { service: string; on: boolean; signedIn: boolean }) {
  const [on, set] = useState(initial), [error, setError] = useState(''), router = useRouter();
  const toggle = async () => {
    if (!signedIn) return router.push(`/login?next=/services/${service}`);
    set(!on); setError('');
    try { await api('/api/account/favourites', { service, on: !on }); router.refresh(); } catch (e: any) { set(on); setError(e.message); }
  };
  return <><button className="chip" aria-pressed={on} onClick={toggle}><span aria-hidden="true">{on ? '♥' : '♡'}</span>{on ? 'In your favourites' : 'Add to favourites'}</button><span role="alert" className="bad">{error}</span></>;
}
