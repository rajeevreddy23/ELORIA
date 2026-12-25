import { z } from 'zod';
import { HttpError, route } from '@/lib/http';
import { q, one } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { RESOURCES, type Field, type Resource } from '@/lib/admin-resources';
import { cancelOrder } from '@/lib/orders';
import { OFFSET } from '@/lib/format';

const find = (n: string): Resource => { if (!Object.hasOwn(RESOURCES, n)) throw new HttpError(404, 'There is no such screen.'); return RESOURCES[n]; };
/** Admins open everything. Staff open only screens marked staffCan, and only their own rows. */
async function access(r: Resource) {
  const u = await apiUser('admin', 'staff');
  if (u.role !== 'admin' && !r.staffCan) throw new HttpError(403, 'Only an admin can open this.');
  if (u.role === 'staff' && !u.staff_id) throw new HttpError(403, 'Ask an admin to link your account to your staff profile.');
  return { u, own: u.role === 'staff' ? u.staff_id : null };
}
function clean(f: Field, v: unknown): unknown {
  const empty = v === '' || v === null || v === undefined;
  if (empty && f.required) throw new HttpError(400, `Fill in "${f.label}".`);
  switch (f.type) {
    case 'number': {
      if (empty) return ['percent', 'amount', 'max_uses'].includes(f.key) ? null : 0;
      const n = Number(v);
      if (!Number.isInteger(n) || n < 0) throw new HttpError(400, `"${f.label}" must be a whole number.`);
      return n;
    }
    case 'bool': return v === true;
    case 'list': return Array.isArray(v) ? v.map(String).map(s => s.trim()).filter(Boolean).slice(0, 40) : [];
    case 'select': if (!f.options!.includes(String(v))) throw new HttpError(400, `Choose "${f.label}" from the list.`); return v;
    case 'date': return empty ? null : z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(v);
    case 'datetime': return z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, `Choose "${f.label}".`).parse(v) + ':00' + OFFSET;
    default: {
      const s = empty ? '' : String(v).trim().slice(0, 4000);
      if (f.key === 'id' && !/^[a-z0-9-]{2,60}$/.test(s)) throw new HttpError(400, 'The web address name can use small letters, numbers and hyphens.');
      if (f.key === 'colour' && !/^#[0-9a-f]{6}$/i.test(s)) throw new HttpError(400, 'Write the colour like #d9a7a0.');
      return f.key === 'code' ? s.toUpperCase() : s;
    }
  }
}
const friendly = (e: any): never => {
  if (e?.code === '23503') throw new HttpError(409, 'Other records use this. Hide it instead of deleting it.');
  if (e?.code === '23505') throw new HttpError(409, 'Something already uses that name or code.');
  if (e?.code === '23514') throw new HttpError(400, 'Those values do not fit together. Check the note at the top.');
  throw e;
};
const columns = (r: Resource) => [...new Set([r.pk, ...(r.readonly ?? []), ...r.fields.map(f => f.key)])].map(c => ['event_date', 'ends_on'].includes(c) ? `${c}::text as ${c}` : c).join(', ');

export const GET = route(async (_, { resource }) => {
  const r = find(resource), { own } = await access(r);
  return q(`select ${columns(r)} from ${r.table} ${own ? 'where staff_id = $1' : ''} order by ${r.order} limit 500`, own ? [own] : []);
});
export const POST = route(async (req, { resource }) => {
  const r = find(resource), { own } = await access(r);
  if (!r.create) throw new HttpError(405, 'These records are created by guests.');
  const b = await req.json(); if (own) b.staff_id = own;
  const vals = r.fields.map(f => clean(f, b[f.key]));
  return one(`insert into ${r.table} (${r.fields.map(f => f.key).join(',')}) values (${vals.map((_, i) => '$' + (i + 1)).join(',')}) returning ${r.pk}`, vals).catch(friendly);
});
export const PATCH = route(async (req, { resource }) => {
  const r = find(resource), { u, own } = await access(r);
  const { _pk, ...b } = await req.json(); if (own && 'staff_id' in b) b.staff_id = own;
  const f = r.fields.filter(x => !x.onCreate && x.key in b);
  if (!f.length || typeof _pk !== 'string') throw new HttpError(400, 'Nothing to save.');
  if (resource === 'customers' && _pk === u.id && b.role !== 'admin') throw new HttpError(400, 'You cannot remove your own admin access.');
  if (resource === 'orders') {
    const now = (await one('select status from orders where id = $1', [_pk]))?.status;
    if (now === b.status) return;
    if (b.status === 'cancelled') { if (!(await cancelOrder(_pk))) throw new HttpError(409, 'Paid orders must be refunded in Stripe first.'); return; }
    if (now === 'cancelled') throw new HttpError(409, 'A cancelled order cannot be reopened.');
    if (b.status === 'paid') throw new HttpError(409, 'Only Stripe can mark an order paid. Use "collected" when a guest pays at the salon.');
  }
  const vals = f.map(x => clean(x, b[x.key]));
  const row = await one(`update ${r.table} set ${f.map((x, i) => `${x.key} = $${i + 2}`).join(', ')} where ${r.pk}::text = $1 ${own ? `and staff_id = $${f.length + 2}` : ''} returning ${r.pk}`, [_pk, ...vals, ...(own ? [own] : [])]).catch(friendly);
  if (!row) throw new HttpError(404, 'That record no longer exists.');
});
export const DELETE = route(async (req, { resource }) => {
  const r = find(resource), { own } = await access(r);
  if (!r.remove) throw new HttpError(405, 'These records cannot be deleted.');
  await q(`delete from ${r.table} where ${r.pk}::text = $1 ${own ? 'and staff_id = $2' : ''}`, [new URL(req.url).searchParams.get('id'), ...(own ? [own] : [])]).catch(friendly);
});
