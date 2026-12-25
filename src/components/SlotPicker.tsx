'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { at, clock, dayOf } from '@/lib/format';
export type Slot = { time: string; staff: string[] };
const days = () => Array.from({ length: 28 }, (_, i) => dayOf(new Date(Date.now() + i * 864e5)));
const part = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(at(d, '12:00'));

/** A strip of days and the free times on the chosen one, asked from the server each time. */
export function SlotPicker({ query, date, time, onDate, onTime, version = 0 }: { query: string; date: string; time: string; onDate: (d: string) => void; onTime: (t: string) => void; version?: number }) {
  const [list, set] = useState<Slot[] | null>(null), [error, setError] = useState(''), [retry, again] = useState(0), [all] = useState(days);
  useEffect(() => {
    if (!date) return; let live = true; set(null); setError('');
    api(`/api/availability?${query}&date=${date}`).then(r => live && set(r.slots), e => live && setError(e.message));
    return () => { live = false; };
  }, [query, date, version, retry]);
  return <div>
    <fieldset><legend className="mb-3 font-medium">Date</legend>
      <div className="flex gap-2 overflow-x-auto pb-3">{all.map(d => <button type="button" key={d} aria-pressed={d === date} onClick={() => { onDate(d); onTime(''); }} className="chip shrink-0 !flex-col !gap-0 !px-4 !py-2" aria-label={part(d, { weekday: 'long', day: 'numeric', month: 'long' })}><span className="text-sm">{part(d, { weekday: 'short' })}</span><span className="font-display text-2xl">{part(d, { day: 'numeric' })}</span><span className="text-sm">{part(d, { month: 'short' })}</span></button>)}</div>
      <label className="mt-1 flex flex-wrap items-center gap-2 text-mute">Or pick a later date<input type="date" className="field !w-auto !min-h-11" min={all[0]} max={dayOf(new Date(Date.now() + 90 * 864e5))} value={date} onChange={e => { onDate(e.target.value); onTime(''); }} /></label></fieldset>
    <fieldset className="mt-6"><legend className="mb-3 font-medium">Time</legend>
      {!date ? <p className="text-mute">Choose a date to see the free times.</p>
        : error ? <p className="bad" role="alert">{error} <button type="button" className="link" onClick={() => again(n => n + 1)}>Try again</button></p>
        : !list ? <p role="status" className="text-mute">Checking the diary</p>
        : !list.length ? <p role="status">No free times on this day. Please try another.</p>
        : <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">{list.map(s => <button type="button" key={s.time} className="chip !px-2" aria-pressed={s.time === time} onClick={() => onTime(s.time)}>{clock(s.time)}</button>)}</div>}</fieldset>
  </div>;
}
