import type { Metadata } from 'next';
import Link from 'next/link';
import { q, one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { APPT } from '@/lib/booking';
import { inr, shortDate, when } from '@/lib/format';
import { Logout, Profile, Redeem, Remove, Review } from '@/components/account/AccountActions';
import { Empty, Photo } from '@/components/ui';

export const metadata: Metadata = { title: 'Your account' };
export default async function Account() {
  const u = await requireUser('/account');
  const [appts, looks, favs, ledger, offers, orders, reviewed] = await Promise.all([
    q(`${APPT} where a.customer_id = $1 order by a.starts_at desc limit 100`, [u.id]),
    q('select id, name, model, look from saved_looks where profile_id=$1 order by created_at desc', [u.id]),
    q('select s.id, s.name, s.photo, s.price from favourite_services f join services s on s.id=f.service_id where f.profile_id=$1 and s.active order by s.name', [u.id]),
    q('select points, reason, created_at from loyalty_ledger where profile_id=$1 order by created_at desc', [u.id]),
    q(`select code, title, percent, amount, ends_on::text as ends_on from offers where active and (profile_id is null or profile_id=$1) and (max_uses is null or uses < max_uses) and (ends_on is null or ends_on >= current_date) order by profile_id nulls last, code`, [u.id]),
    q('select ref, view_token, total, status, created_at from orders where customer_id=$1 order by created_at desc limit 20', [u.id]),
    q('select appointment_id from reviews r join appointments a on a.id = r.appointment_id where a.customer_id=$1', [u.id]),
  ]);
  const points = ledger.reduce((s, l) => s + l.points, 0), now = Date.now(), seen = new Set(reviewed.map(r => r.appointment_id));
  const upcoming = appts.filter(a => a.status === 'confirmed' && +new Date(a.ends_at) > now).reverse(), past = appts.filter(a => !upcoming.includes(a));
  const head = (t: string, id: string) => <h2 id={id} className="h3 mb-5 mt-14 border-b border-gold pb-3">{t}</h2>;
  const NAMES: Record<string, string> = { confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', no_show: 'Missed', reserved: 'Reserved', paid: 'Paid', collected: 'Collected', awaiting_payment: 'Awaiting payment' };
  return <div className="wrap pt-28 pb-24 md:pt-36">
    <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="h2 page-in">Hello, {u.name.split(' ')[0] || 'there'}</h1><Logout /></div>
    <nav aria-label="Account sections" className="mt-6 flex flex-wrap gap-2">{[['upcoming', 'Upcoming'], ['history', 'History'], ['looks', 'Looks'], ['favourites', 'Favourites'], ['rewards', 'Rewards'], ['profile', 'Profile']].map(([id, t]) => <a key={id} href={`#${id}`} className="chip">{t}</a>)}</nav>
    {head('Upcoming appointments', 'upcoming')}
    {upcoming.length === 0 ? <Empty title="Nothing booked yet" href="/book" action="Book an appointment" /> : <ul className="grid gap-4 md:grid-cols-2">{upcoming.map(a => <li key={a.id} className="soft bg-ivory p-6"><p className="h3">{a.service_name}</p><p className="mt-1">{when(a.starts_at)}</p><p className="text-mute">with {a.staff_name}, {a.ref}</p><Link href={`/booking/${a.ref}`} className="btn btn-sm mt-4">Change or cancel</Link></li>)}</ul>}
    {head('History', 'history')}
    {past.length === 0 ? <p className="text-mute">Your past visits will appear here.</p> : <ul className="divide-y divide-line">{past.map(a => <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4"><span className="mr-auto">{a.service_name}<span className="block text-mute">{shortDate(a.starts_at)} with {a.staff_name}</span></span><span>{NAMES[a.status]}</span><span className="font-semibold">{inr(a.price - a.discount)}</span>{a.status === 'completed' && (seen.has(a.id) ? <span className="text-mute">Reviewed</span> : <Review appointment={a.id} />)}<Link href={`/book?service=${a.service_id}`} className="link">Book again</Link></li>)}</ul>}
    {orders.length > 0 && <>{head('Shop orders', 'orders')}<ul className="divide-y divide-line">{orders.map(o => <li key={o.ref}><Link href={`/orders/${o.ref}?t=${o.view_token}`} className="flex flex-wrap justify-between gap-3 py-4 hover:text-dustydeep"><span>{o.ref}, {shortDate(o.created_at)}</span><span>{NAMES[o.status]}</span><span className="font-semibold">{inr(o.total)}</span></Link></li>)}</ul></>}
    {head('Saved looks', 'looks')}
    {looks.length === 0 ? <Empty title="No looks saved" href="/makeover" action="Open the makeover studio" /> : <ul className="flex flex-wrap gap-3">{looks.map(l => <li key={l.id} className="flex items-center gap-3 rounded-full bg-ivory py-2 pl-3 pr-2"><span aria-hidden="true" className="h-8 w-8 rounded-full" style={{ background: l.look.lip ?? '#dfbfb1' }} /><Link href={`/makeover?saved=${l.id}`} className="link">{l.name}</Link><Remove url={`/api/account/looks?id=${l.id}`} method="DELETE" label={`Delete look ${l.name}`} /></li>)}</ul>}
    {head('Favourite services', 'favourites')}
    {favs.length === 0 ? <Empty title="No favourites yet" href="/services" action="Explore services">Use the heart on any service page.</Empty> : <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{favs.map(s => <li key={s.id} className="soft overflow-hidden bg-ivory"><div className="relative aspect-[4/3]"><Photo src={s.photo} alt="" sizes="300px" /></div><div className="p-4"><Link href={`/services/${s.id}`} className="link">{s.name}</Link><p className="text-mute">{inr(s.price)}</p><div className="mt-3 flex gap-2"><Link href={`/book?service=${s.id}`} className="chip">Book</Link><Remove url="/api/account/favourites" method="POST" body={{ service: s.id, on: false }} label={`Remove ${s.name} from favourites`} /></div></div></li>)}</ul>}
    {head('Rewards and offers', 'rewards')}
    <div className="grid gap-6 lg:grid-cols-2"><div className="on-plum soft p-7"><p>Loyalty points</p><p className="font-display text-6xl text-champagne">{points}</p><p className="mb-4 text-[#dcc5cc]">One point for every ₹100 on completed appointments.</p><div className="[&_.btn]:bg-ivory [&_.btn]:text-plum [&_.btn:hover]:text-pearl"><Redeem points={points} /></div>
      {ledger.length > 0 && <ul className="mt-4 text-[.95rem] text-[#dcc5cc]">{ledger.slice(0, 5).map((l, i) => <li key={i} className="flex justify-between gap-3"><span>{l.reason}</span><span>{l.points > 0 ? '+' : ''}{l.points}</span></li>)}</ul>}</div>
      <ul className="space-y-3">{offers.map(o => <li key={o.code} className="soft flex flex-wrap justify-between gap-3 border border-dashed border-gold p-5"><span>{o.title}<span className="block text-mute">{o.percent ? `${o.percent}% off` : `${inr(o.amount)} off`}{o.ends_on ? `, until ${shortDate(o.ends_on)}` : ''}</span></span><strong className="tracking-wider">{o.code}</strong></li>)}</ul></div>
    {head('Profile', 'profile')}
    <p className="mb-4 text-mute">You log in as {u.email}.</p><div className="max-w-[640px]"><Profile name={u.name} phone={u.phone} /></div>
  </div>;
}
