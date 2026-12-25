import 'server-only';
import type { Query } from './db';
import { HttpError } from './http';
import { inr } from './format';
import type { User } from './types';

/** Checks an offer and returns the discount. With `use`, also counts it, atomically. */
export async function applyOffer(run: Query, raw: string, total: number, kind: 'appointments' | 'products', user: User | null, use = true) {
  const code = raw.trim().toUpperCase();
  const [o] = await run(`select *, (ends_on is not null and ends_on < current_date) as ended from offers where code = $1 and active`, [code]);
  if (!o || (o.profile_id && o.profile_id !== user?.id)) throw new HttpError(400, 'We do not recognise that code.');
  if (o.ended) throw new HttpError(400, 'That offer has ended.');
  if (o.applies_to !== 'all' && o.applies_to !== kind) throw new HttpError(400, `That code is for ${o.applies_to} only.`);
  if (total < o.min_total) throw new HttpError(400, `That code needs a total of ${inr(o.min_total)} or more.`);
  if (code === 'FIRSTBLOOM') {
    if (!user) throw new HttpError(400, 'Log in or create an account to use this code.');
    const [seen] = await run(`select 1 from appointments where customer_id = $1 and status <> 'cancelled' limit 1`, [user.id]);
    if (seen) throw new HttpError(400, 'That code is for a first visit.');
  }
  if (use) {
    const r = await run(`update offers set uses = uses + 1 where code = $1 and (max_uses is null or uses < max_uses) returning code`, [code]);
    if (!r.length) throw new HttpError(400, 'That code has been used up.');
  } else if (o.max_uses !== null && o.uses >= o.max_uses) throw new HttpError(400, 'That code has been used up.');
  return { code, title: o.title as string, discount: Math.min(total, o.percent ? Math.round(total * o.percent / 100) : o.amount) };
}
export const releaseOffer = (run: Query, code: string) => run(`update offers set uses = greatest(uses - 1, 0) where code = $1`, [code]);
