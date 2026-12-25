import 'server-only';
import { ZodError, type ZodType } from 'zod';
import { one } from './db';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
type Ctx = { params: Promise<any> };
/** Wraps a route handler: same-origin check on writes, readable errors, no leaked internals. */
export const route = (fn: (req: Request, params: any) => Promise<unknown>) => async (req: Request, ctx: Ctx) => {
  try {
    if (req.method !== 'GET') {
      const origin = req.headers.get('origin');
      if (origin && new URL(origin).host !== (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))) throw new HttpError(403, 'Request blocked.');
    }
    const out = await fn(req, await ctx.params);
    return out instanceof Response ? out : Response.json(out ?? { ok: true });
  } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return Response.json({ error: e.issues[0]?.message ?? 'Check the form and try again.', field: e.issues[0]?.path.join('.') }, { status: 400 });
    console.error(e);
    return Response.json({ error: 'Something went wrong on our side. Nothing was saved. Try again in a moment.' }, { status: 500 });
  }
};
export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let j: unknown; try { j = await req.json(); } catch { throw new HttpError(400, 'The request could not be read.'); }
  return schema.parse(j);
}
/** Small fixed-window limiter stored in the database, so it also works across server instances. */
export async function limit(req: Request, name: string, max: number, minutes: number) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const r = await one<{ hits: number }>(`insert into rate_limits values ($1, 1, now() + make_interval(mins => $2)) on conflict (key) do update set
    hits = case when rate_limits.resets_at < now() then 1 else rate_limits.hits + 1 end,
    resets_at = case when rate_limits.resets_at < now() then excluded.resets_at else rate_limits.resets_at end returning hits`, [`${name}:${ip}`, minutes]);
  if (r!.hits > max * Number(process.env.RATE_LIMIT_SCALE ?? 1)) throw new HttpError(429, `Too many attempts. Wait ${minutes} minutes and try again.`);
}
