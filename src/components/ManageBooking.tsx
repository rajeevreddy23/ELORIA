'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import { SlotPicker } from './SlotPicker';
import { Alert } from './form';

export function ManageBooking({ reference, token }: { reference: string; token: string | null }) {
  const [view, setView] = useState<'' | 'move' | 'cancel'>(''), [date, setDate] = useState(''), [time, setTime] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [note, setNote] = useState(''), router = useRouter();
  const send = async (body: object, done: string) => {
    setBusy(true); setError('');
    try { await api(`/api/bookings/${reference}`, { ...body, token }, 'PATCH'); setNote(done); setView(''); router.refresh(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  return <div className="mt-8">
    <p role="status" className="font-medium text-dustydeep">{note}</p>
    <div className="flex flex-wrap gap-3"><button className="btn btn-sm" aria-expanded={view === 'move'} onClick={() => { setView(view === 'move' ? '' : 'move'); setNote(''); }}>Change date or time</button><button className="btn btn-sm btn-line" aria-expanded={view === 'cancel'} onClick={() => { setView(view === 'cancel' ? '' : 'cancel'); setNote(''); }}>Cancel appointment</button></div>
    <Alert>{error}</Alert>
    {view === 'move' && <div className="page-in mt-6"><SlotPicker query={`ref=${reference}${token ? `&token=${encodeURIComponent(token)}` : ''}`} date={date} time={time} onDate={setDate} onTime={setTime} />
      <button className="btn mt-6" disabled={!time || busy} onClick={() => send({ action: 'reschedule', date, time }, 'Your appointment has moved.')}>Move to this time</button></div>}
    {view === 'cancel' && <div className="page-in soft mt-6 bg-blush/60 p-6"><p>Cancel this appointment? The time will be offered to someone else.</p><div className="mt-4 flex flex-wrap gap-3"><button className="btn btn-sm" disabled={busy} onClick={() => send({ action: 'cancel' }, 'Your appointment is cancelled.')}>Yes, cancel it</button><button className="chip" onClick={() => setView('')}>Keep it</button></div></div>}
  </div>;
}
