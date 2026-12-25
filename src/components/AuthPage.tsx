import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { AuthForm } from './AuthForm';
import { PetalFall, Photo } from './ui';
/** Only paths on this site are followed after logging in. */
const safe = (n?: string) => n && /^\/(?![/\\])[\w\-./?=&%]*$/.test(n) ? n : '/account';
export async function AuthPage({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  if (await getUser()) redirect(safe(next));
  return <div className="grid min-h-[100svh] lg:grid-cols-2">
    <div className="relative hidden overflow-hidden bg-plum lg:block"><div className="kenburns absolute inset-0"><Photo src={mode === 'login' ? 'bouquet-dusk' : 'rose-pink'} alt="" eager sizes="50vw" /></div><PetalFall count={14} /></div>
    <div className="page-in mx-auto w-full max-w-[460px] self-center px-5 pt-28 pb-16"><h1 className="h2">{mode === 'login' ? 'Welcome back' : 'Join the lounge'}</h1>
      <p className="lede mb-8 mt-3">{mode === 'login' ? 'Your appointments, looks and points are waiting.' : 'Keep your bookings and looks in one place and earn a point for every ₹100.'}</p>
      <AuthForm mode={mode} next={safe(next)} /></div>
  </div>;
}
