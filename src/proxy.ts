import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
/** Keeps Supabase sessions fresh. Does nothing while the built-in local login is in use. */
export async function proxy(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (!url || !key) return res;
  const s = createServerClient(url, key, { cookies: { getAll: () => req.cookies.getAll(), setAll: l => {
    l.forEach(c => req.cookies.set(c.name, c.value)); res = NextResponse.next({ request: req }); l.forEach(c => res.cookies.set(c.name, c.value, c.options)); } } });
  await s.auth.getUser();
  return res;
}
export const config = { matcher: ['/((?!_next|photos|mediapipe|models|favicon|icon).*)'] };
