'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { clock, dayOf, inr, longDate, timeOf } from '@/lib/format';
import { SlotPicker } from '../SlotPicker';
import { Alert } from '../form';

const STATUS = [['confirmed', 'Confirmed'], ['completed', 'Completed'], ['no_show', 'Missed'], ['cancelled', 'Cancelled']] as const;
export function Appointments() {
  const [from, setFrom] = useState(() => dayOf(new Date())), [days, setDays] = useState(7), [list, setList] = useState<any[] | null>(null), [error, setError] = useState(''), [moving, setMoving] = useState<string | null>(null), [date, setDate] = useState(''), [time, setTime] = useState('');
  const load = useCallback(() => api(`/api/admin/appointments?from=${from}&days=${days}`).then(setList, e => { setError(e.message); setList([]); }), [from, days]);
  useEffect(() => { setList(null); setError(''); load(); }, [load]);
  const change = async (body: object) => { setError(''); try { await api('/api/admin/appointments', body, 'PATCH'); setMoving(null); } catch (e: any) { setError(e.message); } await load(); };
  return <div>
    <div className="flex flex-wrap items-end gap-3"><label>From<input type="date" className="field !w-auto block" value={from} onChange={e => e.target.value && setFrom(e.target.value)} /></label>
      <div role="group" aria-label="Range" className="flex gap-2">{([[1, 'Day'], [7, 'Week'], [31, 'Month']] as const).map(([n, t]) => <button key={n} className="chip" aria-pressed={days === n} onClick={() => setDays(n)}>{t}</button>)}</div></div>
    <div className="mt-4"><Alert>{error}</Alert></div>
    {!list ? <p role="status" className="mt-6 text-mute">Opening the diary</p> : !list.length ? <p className="soft mt-6 bg-ivory p-8">No appointments in this range.</p> :
      <ul className="mt-6 space-y-3">{list.map(a => <li key={a.id} className={`soft border border-line bg-white p-5 ${a.status === 'cancelled' ? 'opacity-65' : ''}`}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3"><p className="min-w-40"><span className="font-display text-2xl">{clock(timeOf(a.starts_at))}</span><span className="block text-mute">{longDate(a.starts_at)}</span></p>
          <p className="min-w-48 grow">{a.service_name}<span className="block text-mute">{a.staff_name}</span></p>
          <p className="min-w-48">{a.customer_name}<span className="block text-mute"><a className="link" href={`tel:${a.customer_phone}`}>{a.customer_phone}</a></span></p><p className="font-semibold">{inr(a.price - a.discount)}</p>
          <label className="text-sm">Status<select className="field !min-h-11 !w-auto block" value={a.status} onChange={e => change({ id: a.id, status: e.target.value })}>{STATUS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          {a.status === 'confirmed' && <button className="chip" aria-expanded={moving === a.id} onClick={() => { setMoving(moving === a.id ? null : a.id); setDate(''); setTime(''); }}>Move</button>}</div>
        {a.notes && <p className="mt-2 text-mute">Note: {a.notes}</p>}
        {moving === a.id && <div className="page-in mt-5 border-t border-line pt-5"><SlotPicker query={`ref=${a.ref}`} date={date} time={time} onDate={setDate} onTime={setTime} /><button className="btn btn-sm mt-4" disabled={!time} onClick={() => change({ id: a.id, date, time })}>Move appointment</button></div>}
      </li>)}</ul>}
  </div>;
}
