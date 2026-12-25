import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { Problem } from "./store";

type Ctx = { params: Promise<Record<string, string>> };
/** Wraps a route: same-origin check for changes, and one shape for every error. */
export const route = (fn: (req: Request, params: Record<string, string>) => Promise<unknown>) => async (req: Request, ctx: Ctx) => {
  try {
    if (req.method !== "GET") {
      const origin = req.headers.get("origin");
      if (origin && new URL(origin).host !== req.headers.get("host")) throw new Problem("This request came from another site.", 403);
    }
    return NextResponse.json(await fn(req, await ctx.params) ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof Problem) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: e.issues[0].message, field: e.issues[0].path.join(".") }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong on our side. Nothing was saved." }, { status: 500 });
  }
};
export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new Problem("The form couldn't be read. Reload the page and try again."); }
  return schema.parse(raw);
}

const hits = new Map<string, number[]>();
/** Small in-memory limiter. Each server instance counts separately. */
export function limit(req: Request, name: string, max: number, minutes = 10) {
  const key = name + (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local");
  const since = Date.now() - minutes * 6e4;
  const recent = (hits.get(key) ?? []).filter((t) => t > since);
  if (recent.length >= max) throw new Problem("Too many tries. Wait a few minutes.", 429);
  hits.set(key, [...recent, Date.now()]);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.at(-1)! < since) hits.delete(k);
}
