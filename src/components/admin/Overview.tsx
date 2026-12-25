import { q, one } from '@/lib/db';
import { dayOf, inr, shortDate, at, TZ } from '@/lib/format';
import { Bars } from './Bars';

/** Revenue counts completed appointments and paid or collected orders. Bookings that have not happened are not revenue. */
export async function Overview() {
  const since = dayOf(new Date(Date.now() - 29 * 864e5)), from = at(since, '00:00').toISOString();
  const [rows, top, counts] = await Promise.all([
    q<{ day: string; total: number }>(`select day, sum(v)::int as total from (
      select to_char(starts_at at time zone '${TZ}', 'YYYY-MM-DD') as day, price - discount as v from appointments where status = 'completed' and starts_at >= $1
      union all select to_char(created_at at time zone '${TZ}', 'YYYY-MM-DD'), total from orders where status in ('paid','collected') and created_at >= $1) x group by day`, [from]),
    q(`select s.name, count(*)::int as n, sum(a.price - a.discount)::int as value from appointments a join services s on s.id = a.service_id where a.status <> 'cancelled' and a.created_at >= $1 group by s.name order by n desc, value desc limit 6`, [from]),
    one(`select (select count(*)::int from appointments where status='confirmed' and starts_at >= now()) as upcoming, (select count(*)::int from enquiries where status='new') as enquiries,
      (select count(*)::int from reviews where status='pending') as reviews, (select count(*)::int from products where active and stock <= 5) as low, (select count(*)::int from orders where status in ('reserved','paid')) as orders`),
  ]);
  const days = Array.from({ length: 30 }, (_, i) => { const d = dayOf(new Date(Date.now() - (29 - i) * 864e5)); return { label: shortDate(at(d, '12:00')), value: rows.find(r => r.day === d)?.total ?? 0 }; });
  const total = days.reduce((s, d) => s + d.value, 0);
  const tile = (label: string, value: string | number, href: string) => <a key={label} href={`/admin?view=${href}`} className="soft block bg-ivory p-5 hover:bg-blush"><span className="block text-mute">{label}</span><span className="font-display text-3xl">{value}</span></a>;
  return <>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{[tile('Upcoming appointments', counts!.upcoming, 'appointments'), tile('New enquiries', counts!.enquiries, 'enquiries'), tile('Orders to hand over', counts!.orders, 'orders'), tile('Reviews to check', counts!.reviews, 'reviews'), tile('Products running low', counts!.low, 'products')]}</div>
    <section className="mt-10" aria-labelledby="rev"><h2 id="rev" className="h3">Revenue, last 30 days</h2><p className="font-display text-5xl">{inr(total)}</p><p className="text-mute">Completed appointments and paid or collected orders.</p>
      <Bars data={days} />
    </section>
    <section className="mt-10"><h2 className="h3">Most booked, last 30 days</h2>{top.length === 0 ? <p className="mt-2 text-mute">No bookings yet.</p> :
      <table className="mt-3 w-full max-w-[640px] text-left"><thead><tr className="border-b border-gold"><th className="py-2 font-semibold">Service</th><th className="py-2 text-right font-semibold">Bookings</th><th className="py-2 text-right font-semibold">Value</th></tr></thead><tbody>{top.map(t => <tr key={t.name} className="border-b border-line"><td className="py-2">{t.name}</td><td className="py-2 text-right tabular-nums">{t.n}</td><td className="py-2 text-right tabular-nums">{inr(t.value)}</td></tr>)}</tbody></table>}</section>
  </>;
}
