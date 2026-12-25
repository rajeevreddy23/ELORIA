'use client';
/** Calls our own API and throws an Error with a message that can be shown to the guest. */
export async function api<T = any>(path: string, data?: unknown, method = data === undefined ? 'GET' : 'POST'): Promise<T> {
  let r: Response;
  const form = data instanceof FormData;
  try { r = await fetch(path, { method, headers: data === undefined || form ? undefined : { 'Content-Type': 'application/json' }, body: data === undefined ? undefined : form ? data : JSON.stringify(data) }); }
  catch { throw new Error('We could not reach the salon. Check your connection and try again.'); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(j?.error ?? 'Something went wrong. Try again in a moment.'), { status: r.status, field: j?.field });
  return j as T;
}
