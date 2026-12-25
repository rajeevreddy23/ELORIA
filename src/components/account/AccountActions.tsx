'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import { Alert, Area, Field, useSubmit } from '../form';

export function Logout() {
  const [busy, set] = useState(false);
  return <button className="btn btn-sm btn-line" disabled={busy} onClick={async () => { set(true); try { await api('/api/auth/logout', {}); window.location.assign('/'); } catch { set(false); } }}>Log out</button>;
}
export function Profile({ name, phone }: { name: string; phone: string }) {
  const [saved, set] = useState(false), router = useRouter();
  const f = useSubmit(async v => { set(false); await api('/api/account', v, 'PATCH'); set(true); router.refresh(); });
  return <form onSubmit={f.onSubmit} noValidate className="grid gap-4 sm:grid-cols-2"><Field label="Your name" name="name" required defaultValue={name} autoComplete="name" error={f.err('name')} /><Field label="Phone" name="phone" type="tel" required defaultValue={phone} autoComplete="tel" error={f.err('phone')} />
    <div className="sm:col-span-2"><Alert>{f.general}</Alert><button className="btn btn-sm" disabled={f.busy}>Save details</button><span role="status" className="ml-3 text-mute">{saved ? 'Saved.' : ''}</span></div></form>;
}
export function Redeem({ points }: { points: number }) {
  const [busy, set] = useState(false), [code, setCode] = useState(''), [error, setError] = useState(''), router = useRouter();
  return <div><button className="btn btn-sm" disabled={busy || points < 200} onClick={async () => { set(true); setError(''); try { setCode((await api('/api/account/redeem', {})).code); router.refresh(); } catch (e: any) { setError(e.message); } finally { set(false); } }}>Exchange 200 points for ₹200</button>
    <p role="status" className="mt-2">{code && <>Your code is <strong>{code}</strong>.</>}</p><Alert>{error}</Alert></div>;
}
export function Review({ appointment }: { appointment: string }) {
  const [open, set] = useState(false), [rating, setRating] = useState(0), router = useRouter();
  const f = useSubmit(async v => { if (!rating) throw new Error('Choose a rating.'); await api('/api/reviews', { appointment, rating, body: v.body }); router.refresh(); });
  if (!open) return <button className="chip" onClick={() => set(true)}>Write a review</button>;
  return <form onSubmit={f.onSubmit} className="page-in mt-3 w-full"><fieldset><legend className="font-medium">Your rating</legend><div className="mt-1 flex gap-1">{[1, 2, 3, 4, 5].map(n => <label key={n} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full text-3xl text-gold has-focus-visible:outline-2"><input type="radio" name="rating" className="sr-only" checked={rating === n} onChange={() => setRating(n)} /><span aria-hidden="true">{n <= rating ? '★' : '☆'}</span><span className="sr-only">{n} out of 5</span></label>)}</div></fieldset>
    <Area label="Your words" name="body" maxLength={800} className="mt-2" /><Alert>{f.general}</Alert><button className="btn btn-sm mt-3" disabled={f.busy}>Send review</button></form>;
}
export function Remove({ url, body, method, label }: { url: string; body?: object; method: 'DELETE' | 'POST'; label: string }) {
  const [busy, set] = useState(false), router = useRouter();
  return <button className="chip" disabled={busy} aria-label={label} onClick={async () => { set(true); try { await api(url, body, method); router.refresh(); } finally { set(false); } }}>Remove</button>;
}
