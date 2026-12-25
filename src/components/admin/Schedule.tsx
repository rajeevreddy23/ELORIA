'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { CATEGORIES } from '@/lib/format';
import { Alert } from '../form';

const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function Schedule() {
  const [data, setData] = useState<any>(null), [who, setWho] = useState(''), [hours, setHours] = useState<Record<number, [string, string]>>({}), [can, setCan] = useState<string[]>([]), [account, setAccount] = useState(''), [error, setError] = useState(''), [note, setNote] = useState('');
  const load = useCallback(() => api('/api/admin/schedule').then(d => { setData(d); setWho(w => w || d.staff[0]?.id || ''); }, e => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!data || !who) return; setHours(Object.fromEntries(data.hours.filter((h: any) => h.staff_id === who).map((h: any) => [h.weekday, [h.opens, h.closes]]))); setCan(data.links.filter((l: any) => l.staff_id === who).map((l: any) => l.service_id)); setAccount(data.staff.find((s: any) => s.id === who)?.profile_id ?? ''); setNote(''); setError(''); }, [data, who]);
  if (!data) return <p role="status" className="text-mute">{error || 'Loading'}</p>;
  const save = async () => {
    setError(''); setNote('');
    try { await api('/api/admin/schedule', { staff: who, hours: Object.entries(hours).map(([d, [opens, closes]]) => ({ weekday: +d, opens, closes })), services: can, account: account || null }, 'PUT'); await load(); setTimeout(() => setNote('Saved.'), 50); } catch (e: any) { setError(e.message); }
  };
  return <div className="max-w-[760px]">
    <label className="block font-medium">Expert<select className="field mt-1 block !w-72" value={who} onChange={e => setWho(e.target.value)}>{data.staff.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
    <fieldset className="mt-8"><legend className="h3">Working hours</legend><ul className="mt-3 divide-y divide-line">{WEEK.map((d, i) => <li key={d} className="flex flex-wrap items-center gap-4 py-2">
      <label className="flex min-h-11 w-40 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-dustydeep" checked={!!hours[i]} onChange={e => setHours(h => { const n = { ...h }; if (e.target.checked) n[i] = ['10:00', '20:00']; else delete n[i]; return n; })} />{d}</label>
      {hours[i] ? <><input type="time" className="field !min-h-11 !w-32" aria-label={`${d} opens`} value={hours[i][0]} onChange={e => setHours(h => ({ ...h, [i]: [e.target.value, h[i][1]] }))} /><span>to</span><input type="time" className="field !min-h-11 !w-32" aria-label={`${d} closes`} value={hours[i][1]} onChange={e => setHours(h => ({ ...h, [i]: [h[i][0], e.target.value] }))} /></> : <span className="text-mute">Day off</span>}</li>)}</ul></fieldset>
    <fieldset className="mt-8"><legend className="h3">Services they offer</legend>{Object.entries(CATEGORIES).map(([c, t]) => <div key={c} className="mt-4"><p className="mb-2 font-medium">{t}</p><div className="flex flex-wrap gap-2">{data.services.filter((s: any) => s.category === c).map((s: any) => <label key={s.id} className="chip"><input type="checkbox" className="sr-only" checked={can.includes(s.id)} onChange={() => setCan(x => x.includes(s.id) ? x.filter(y => y !== s.id) : [...x, s.id])} />{s.name}</label>)}</div></div>)}</fieldset>
    <label className="mt-8 block font-medium">Login account<select className="field mt-1 block !w-full max-w-md" value={account} onChange={e => setAccount(e.target.value)}><option value="">No login</option>{data.accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name} ({a.email})</option>)}</select></label>
    <p className="mt-1 text-mute">To give someone a login, ask them to register, then set their role to staff under Customers.</p>
    <div className="mt-6"><Alert>{error}</Alert></div><button className="btn mt-2" onClick={save}>Save hours and services</button><span role="status" className="ml-3 text-dustydeep">{note}</span>
  </div>;
}
