import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { one, q } from './db';
import { HttpError } from './http';
import type { User } from './types';

const kdf = promisify(scrypt) as (p: string, s: Buffer, l: number) => Promise<Buffer>;
const COOKIE = 'eloria_session';
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export const usesSupabase = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function supabase() {
  const { createServerClient } = await import('@supabase/ssr');
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => jar.getAll(), setAll: list => { try { list.forEach(c => jar.set(c.name, c.value, c.options)); } catch { /* read-only in server components; proxy.ts refreshes */ } } },
  });
}
export async function hashPassword(p: string) { const salt = randomBytes(16); return `${salt.toString('hex')}:${(await kdf(p, salt, 64)).toString('hex')}`; }
async function checkPassword(p: string, stored: string) {
  const [s, h] = stored.split(':'); const b = Buffer.from(h, 'hex');
  return timingSafeEqual(await kdf(p, Buffer.from(s, 'hex'), 64), b);
}
const USER = `select p.id, p.email, p.name, p.phone, p.role, s.id as staff_id from profiles p left join staff s on s.profile_id = p.id`;

export const getUser = cache(async (): Promise<User | null> => {
  if (usesSupabase()) {
    const { data: { user } } = await (await supabase()).auth.getUser();
    if (!user?.email) return null;
    const found = await one<User>(`${USER} where p.auth_id = $1`, [user.id]);
    if (found) return found;
    if (!user.email_confirmed_at) return null;
    await q(`insert into profiles (auth_id, email, name, phone) values ($1, lower($2), $3, $4) on conflict (email) do update set auth_id = excluded.auth_id where profiles.auth_id is null`,
      [user.id, user.email, String(user.user_metadata?.name ?? ''), String(user.user_metadata?.phone ?? '')]);
    return (await one<User>(`${USER} where p.auth_id = $1`, [user.id])) ?? null;
  }
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (await one<User>(`${USER} join sessions x on x.profile_id = p.id where x.token_hash = $1 and x.expires_at > now()`, [sha(token)])) ?? null;
});

async function startSession(profileId: string) {
  const token = randomBytes(32).toString('base64url'); const days = 30;
  await q(`insert into sessions values ($1, $2, now() + interval '30 days')`, [sha(token), profileId]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: (process.env.NEXT_PUBLIC_SITE_URL ?? '').startsWith('https'), path: '/', maxAge: days * 86400 });
}
export async function register(i: { email: string; password: string; name: string; phone: string }) {
  if (usesSupabase()) {
    const { data, error } = await (await supabase()).auth.signUp({ email: i.email, password: i.password, options: { data: { name: i.name, phone: i.phone } } });
    if (error) throw new HttpError(400, error.message);
    return { confirmEmail: !data.session };
  }
  const row = await one(`insert into profiles (email, name, phone, password_hash) values ($1,$2,$3,$4) on conflict (email) do nothing returning id`, [i.email, i.name, i.phone, await hashPassword(i.password)]);
  if (!row) throw new HttpError(409, 'An account already uses this email. Log in instead.');
  await startSession(row.id);
  return { confirmEmail: false };
}
export async function login(email: string, password: string) {
  if (usesSupabase()) {
    const { error } = await (await supabase()).auth.signInWithPassword({ email, password });
    if (error) throw new HttpError(401, 'That email and password do not match.');
    return;
  }
  const row = await one(`select id, password_hash from profiles where email = $1`, [email]);
  const ok = row?.password_hash ? await checkPassword(password, row.password_hash) : (await hashPassword(password), false);
  if (!ok) throw new HttpError(401, 'That email and password do not match.');
  await startSession(row.id);
}
export async function logout() {
  if (usesSupabase()) { await (await supabase()).auth.signOut(); return; }
  const jar = await cookies(); const t = jar.get(COOKIE)?.value;
  if (t) await q('delete from sessions where token_hash = $1', [sha(t)]);
  jar.delete(COOKIE);
}
export async function requireUser(next = '/account') { const u = await getUser(); if (!u) redirect(`/login?next=${encodeURIComponent(next)}`); return u; }
export async function apiUser(...roles: User['role'][]) {
  const u = await getUser();
  if (!u) throw new HttpError(401, 'Please log in first.');
  if (roles.length && !roles.includes(u.role)) throw new HttpError(403, 'Your account does not have access to this.');
  return u;
}
