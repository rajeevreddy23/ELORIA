'use client';
import { useState } from 'react';
import { api } from '@/lib/client';
import { Alert, Area, Field, useSubmit } from './form';
export function ContactForm({ user }: { user: { name: string; email: string; phone: string } | null }) {
  const [ref, set] = useState('');
  const f = useSubmit(async v => set((await api('/api/enquiries', { kind: 'contact', ...v })).ref));
  if (ref) return <div role="status" className="page-in"><h2 className="h3">Message received</h2><p className="mt-3">Your reference is <strong>{ref}</strong>. We will reply during opening hours.</p><button className="link mt-4" onClick={() => set('')}>Write another</button></div>;
  return <form onSubmit={f.onSubmit} noValidate className="space-y-4"><h2 className="h3">Send us a note</h2>
    <Field label="Your name" name="name" required autoComplete="name" defaultValue={user?.name} error={f.err('name')} /><Field label="Email" name="email" type="email" required autoComplete="email" defaultValue={user?.email} error={f.err('email')} /><Field label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={user?.phone} error={f.err('phone')} />
    <Area label="Message" name="message" required maxLength={2000} error={f.err('message')} /><Alert>{f.general}</Alert><button className="btn" disabled={f.busy}>{f.busy ? 'Sending' : 'Send message'}</button></form>;
}
