import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { RESOURCES } from '@/lib/admin-resources';
import { Appointments } from '@/components/admin/Appointments';
import { Records } from '@/components/admin/Records';
import { Schedule } from '@/components/admin/Schedule';
import { Overview } from '@/components/admin/Overview';
import { Logout } from '@/components/account/AccountActions';
import { Wordmark } from '@/components/ui';

export const metadata: Metadata = { title: 'Salon dashboard', robots: { index: false } };
export default async function Admin({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const u = await requireUser('/admin');
  if (u.role === 'customer') redirect('/account');
  const admin = u.role === 'admin';
  // The menu only hides screens. Every API behind them checks the role again.
  const menu: [string, string][] = [...(admin ? [['overview', 'Overview']] : []), ['appointments', 'Appointments'], ['timeoff', 'Time off'], ...(admin ? [['schedule', 'Hours and services'], ...Object.entries(RESOURCES).filter(([k]) => k !== 'timeoff').map(([k, r]) => [k, r.title])] : [])] as [string, string][];
  const asked = (await searchParams).view, view = menu.some(m => m[0] === asked) ? asked! : menu[0][0];
  const staff = await q<{ id: string; name: string }>(admin ? 'select id, name from staff order by sort' : 'select id, name from staff where id = $1', admin ? [] : [u.staff_id]);
  return <div className="min-h-[100svh] lg:grid lg:grid-cols-[250px_1fr]">
    <aside className="on-plum p-5 lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-y-auto">
      <div className="flex items-center justify-between lg:block"><Link href="/" aria-label="ÉLORIA, back to the site"><Wordmark className="text-2xl" petal="text-champagne" /></Link><p className="text-[.95rem] text-[#dcc5cc] lg:mt-2">{u.name}, {u.role}</p></div>
      <nav aria-label="Dashboard" className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:block">{menu.map(([k, t]) => <Link key={k} href={`/admin?view=${k}`} aria-current={k === view ? 'page' : undefined} className={`block shrink-0 whitespace-nowrap rounded-[14px_4px_14px_4px] px-3 py-2.5 ${k === view ? 'bg-ivory text-plum' : 'hover:bg-white/10'}`}>{t}</Link>)}</nav>
      <div className="mt-4 [&_.btn]:text-ivory [&_.btn]:shadow-[inset_0_0_0_1.5px_rgb(247_238_230/.5)]"><Logout /></div>
    </aside>
    <main id="main" tabIndex={-1} className="min-w-0 p-5 outline-none md:p-10">
      <h1 className="h2 page-in !text-4xl">{menu.find(m => m[0] === view)![1]}</h1>
      <div className="mt-6">
        {view === 'overview' ? <Overview /> : view === 'appointments' ? <Appointments /> : view === 'schedule' ? <Schedule /> : <Records key={view} name={view} staff={staff} />}
      </div>
    </main>
  </div>;
}
