'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/client';
import { Alert, Field, useSubmit } from './form';

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next: string }) {
  const [confirm, setConfirm] = useState(false);
  const f = useSubmit(async v => {
    const r = await api(`/api/auth/${mode}`, v);
    if (r?.confirmEmail) setConfirm(true); else window.location.assign(next);
  });
  const q = next === '/account' ? '' : `?next=${encodeURIComponent(next)}`;
  if (confirm) return <p role="status" className="soft bg-ivory p-6">Check your email and follow the link to finish creating your account.</p>;
  return <form onSubmit={f.onSubmit} noValidate className="space-y-4">
    {mode === 'register' && <Field label="Your name" name="name" required autoComplete="name" error={f.err('name')} />}
    <Field label="Email" name="email" type="email" required autoComplete="email" error={f.err('email')} />
    {mode === 'register' && <Field label="Phone" name="phone" type="tel" required autoComplete="tel" error={f.err('phone')} />}
    <Field label="Password" name="password" type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} hint={mode === 'register' ? 'At least 10 characters.' : undefined} error={f.err('password')} />
    <Alert>{f.general}</Alert>
    <button className="btn w-full" disabled={f.busy}>{f.busy ? 'One moment' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    <p>{mode === 'login' ? <>New here? <Link className="link" href={`/register${q}`}>Create an account</Link></> : <>Already with us? <Link className="link" href={`/login${q}`}>Log in</Link></>}</p>
  </form>;
}
