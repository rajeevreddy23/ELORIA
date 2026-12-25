import 'server-only';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { q, one, tx, type Query } from './db';
import { HttpError } from './http';
import { at, dayOf, timeOf } from './format';
import { applyOffer, releaseOffer } from './offers';
import type { User } from './types';

const STEP = 30, LEAD_MIN = 60, MAX_DAYS = 90;
export const CANCEL_HOURS = 4;
export const makeRef = (prefix: string) => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return `${prefix}-${[...randomBytes(6)].map(b => A[b % A.length]).join('')}`; };
export const makeToken = () => randomBytes(18).toString('base64url');

export type Slot = { time: string; staff: string[] };
/** Free start times on one day. Pass a transaction's query to check inside it. */
export async function slots(serviceId: string, date: string, staffId?: string | null, ignore?: string | null, run: Query = q): Promise<Slot[]> {
  const [svc] = await run(`select duration_min from services where id = $1 and active`, [serviceId]);
  if (!svc) throw new HttpError(404, 'That service is not available.');
  const midnight = at(date, '00:00');
  if (isNaN(+midnight)) throw new HttpError(400, 'Choose a date.');
  const now = Date.now();
  if (+midnight > now + MAX_DAYS * 864e5 || +midnight + 864e5 < now) return [];
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  const staff = await run(`select s.id, to_char(h.opens,'HH24:MI') as opens, to_char(h.closes,'HH24:MI') as closes from staff s
    join staff_services x on x.staff_id = s.id and x.service_id = $1 join staff_hours h on h.staff_id = s.id and h.weekday = $2
    where s.active and ($3::text is null or s.id = $3) order by s.sort`, [serviceId, weekday, staffId || null]);
  if (!staff.length) return [];
  const end = new Date(+midnight + 864e5);
  const busy = await run(`select staff_id, starts_at, ends_at from appointments where status in ('confirmed','completed') and starts_at < $2 and ends_at > $1 and ($3::uuid is null or id <> $3)
    union all select staff_id, starts_at, ends_at from staff_time_off where starts_at < $2 and ends_at > $1`, [midnight.toISOString(), end.toISOString(), ignore || null]);
  const out = new Map<string, string[]>();
  for (const s of staff) {
    const close = +at(date, s.closes), len = svc.duration_min * 6e4;
    for (let t = +at(date, s.opens); t + len <= close; t += STEP * 6e4) {
      if (t < now + LEAD_MIN * 6e4) continue;
      if (busy.some(b => b.staff_id === s.id && +new Date(b.starts_at) < t + len && +new Date(b.ends_at) > t)) continue;
      const k = timeOf(new Date(t)); out.set(k, [...(out.get(k) ?? []), s.id]);
    }
  }
  return [...out].sort(([a], [b]) => a < b ? -1 : 1).map(([time, staff]) => ({ time, staff }));
}
const TAKEN = 'That time was just taken. Please choose another.';
const clash = (e: any) => e?.code === '23P01' || String(e?.message).includes('no_double_booking');

export async function book(i: { service: string; staff?: string | null; date: string; time: string; name: string; email: string; phone: string; notes: string; coupon?: string }, user: User | null) {
  const free = (await slots(i.service, i.date, i.staff)).find(s => s.time === i.time);
  if (!free) throw new HttpError(409, TAKEN);
  for (const staffId of free.staff) {
    try {
      return await tx(async t => {
        await t(`select pg_advisory_xact_lock(hashtext($1))`, [staffId]);
        if (!(await slots(i.service, i.date, staffId, null, t)).some(s => s.time === i.time)) throw new HttpError(409, TAKEN);
        const [svc] = await t(`select duration_min, price from services where id = $1`, [i.service]);
        const start = at(i.date, i.time), end = new Date(+start + svc.duration_min * 6e4);
        const offer = i.coupon ? await applyOffer(t, i.coupon, svc.price, 'appointments', user) : null;
        const [row] = await t(`insert into appointments (ref, manage_token, service_id, staff_id, customer_id, customer_name, customer_email, customer_phone, notes, starts_at, ends_at, price, discount, coupon)
          values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id, ref, manage_token`,
          [makeRef('EL'), makeToken(), i.service, staffId, user?.id ?? null, i.name, i.email, i.phone, i.notes, start.toISOString(), end.toISOString(), svc.price, offer?.discount ?? 0, offer?.code ?? null]);
        return row as { id: string; ref: string; manage_token: string };
      });
    } catch (e: any) {
      if (clash(e) || (e instanceof HttpError && e.status === 409 && e.message === TAKEN)) continue;
      throw e;
    }
  }
  throw new HttpError(409, TAKEN);
}
export const APPT = `select a.*, s.name as service_name, s.duration_min, s.photo as service_photo, t.name as staff_name from appointments a join services s on s.id = a.service_id join staff t on t.id = a.staff_id`;
/** A booking opens for its owner, for salon staff, or for anyone holding its private link. */
export async function findBooking(ref: string, token: string | null, user: User | null) {
  const a = await one(`${APPT} where a.ref = $1`, [ref.toUpperCase()]);
  const same = (x: string, y: string) => x.length === y.length && timingSafeEqual(Buffer.from(x), Buffer.from(y));
  const ok = a && ((user && a.customer_id === user.id) || user?.role === 'admin' || (user?.staff_id && user.staff_id === a.staff_id) || (token && same(Buffer.from(token).toString('hex'), Buffer.from(a.manage_token).toString('hex'))));
  if (!ok) throw new HttpError(404, 'We could not find that booking. Check the link in your confirmation.');
  return a;
}
const changeable = (a: any) => {
  if (a.status !== 'confirmed') throw new HttpError(409, 'This appointment can no longer be changed.');
  if (+new Date(a.starts_at) - Date.now() < CANCEL_HOURS * 36e5) throw new HttpError(409, `Changes close ${CANCEL_HOURS} hours before the appointment. Please call us.`);
};
export async function cancel(a: any) {
  changeable(a);
  await tx(async t => {
    const r = await t(`update appointments set status = 'cancelled' where id = $1 and status = 'confirmed' returning coupon`, [a.id]);
    if (r[0]?.coupon) await releaseOffer(t, r[0].coupon);
  });
}
export async function reschedule(a: any, date: string, time: string) {
  changeable(a);
  try {
    await tx(async t => {
      await t(`select pg_advisory_xact_lock(hashtext($1))`, [a.staff_id]);
      if (!(await slots(a.service_id, date, a.staff_id, a.id, t)).some(s => s.time === time)) throw new HttpError(409, TAKEN);
      const start = at(date, time), end = new Date(+start + (+new Date(a.ends_at) - +new Date(a.starts_at)));
      await t(`update appointments set starts_at = $2, ends_at = $3, reminder_sent_at = null where id = $1 and status = 'confirmed'`, [a.id, start.toISOString(), end.toISOString()]);
    });
  } catch (e) { if (clash(e)) throw new HttpError(409, TAKEN); throw e; }
}
/** First open day for each expert, for the profile pages. */
export async function nextOpen(staffId: string, serviceId: string, days = 14) {
  const out: { date: string; times: string[] }[] = [];
  for (let d = 0; d < days && out.length < 3; d++) {
    const date = dayOf(new Date(Date.now() + d * 864e5)); const s = await slots(serviceId, date, staffId);
    if (s.length) out.push({ date, times: s.slice(0, 4).map(x => x.time) });
  }
  return out;
}
