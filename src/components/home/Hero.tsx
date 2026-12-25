'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Wordmark } from '../ui';
import { scrollHold } from '../Motion';
import { useTier } from '@/three/quality';
import { INTRO_SECONDS } from '@/three/timing';

const Scene3D = dynamic(() => import('./HeroCanvas'), { ssr: false });
/** 2D picture of the set, for devices without 3D and for reduced motion. */
function Still() {
  const piece = (src: string, cls: string, delay = 0) => <img src={`/stills/${src}.webp`} alt="" className={`absolute object-contain ${cls}`} style={{ animation: `breathe ${7 + delay}s ${delay}s ease-in-out infinite` }} />;
  return <div className="absolute inset-x-0 top-[74px] h-[44svh] lg:inset-y-0 lg:left-[42%] lg:right-0 lg:top-0 lg:h-auto">
    <div className="absolute left-1/2 top-[10%] h-[88%] w-[64%] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-rosebeige to-blush/30" />
    <div className="absolute left-1/2 top-[6%] h-[92%] w-[70%] -translate-x-1/2 rounded-t-full border border-gold/60" />
    {piece('rose', 'left-[22%] top-[16%] h-[52%] w-[56%] drop-shadow-2xl')}{piece('perfume', 'bottom-[4%] left-[6%] h-[46%] w-[30%]', 1)}{piece('serum', 'bottom-[8%] right-[6%] h-[50%] w-[26%]', 2)}{piece('jar', 'bottom-0 left-[44%] h-[26%] w-[24%]', 0.5)}{piece('dahlia', 'right-[10%] top-[10%] h-[18%] w-[18%]', 1.5)}
  </div>;
}
export function Hero() {
  const tier = useTier(), time = useRef(INTRO_SECONDS + 1), [intro, setIntro] = useState<'wait' | 'play' | 'done'>('wait'), [name, setName] = useState(false), [ready, setReady] = useState(false);
  const finish = useCallback(() => {
    time.current = Math.max(time.current, INTRO_SECONDS); setIntro('done'); scrollHold(false);
    delete document.documentElement.dataset.intro; try { sessionStorage.setItem('eloria-intro', '1'); } catch {}
  }, []);
  useEffect(() => {
    if (!tier) return;
    // The inline script on the page marks a first visit before anything is drawn.
    if (!document.documentElement.dataset.intro || scrollY > 40) { finish(); return; }
    time.current = 0; setIntro('play'); scrollHold(true);
    return () => scrollHold(false);
  }, [tier, finish]);
  const running = intro === 'play' && (ready || tier === 'off');
  useEffect(() => {
    if (intro !== 'play') return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && finish(); addEventListener('keydown', esc);
    const stuck = setTimeout(() => { if (!running) finish(); }, 7000);
    return () => { removeEventListener('keydown', esc); clearTimeout(stuck); };
  }, [intro, running, finish]);
  useEffect(() => {
    if (!running) return;
    const short = tier === 'off', a = setTimeout(() => setName(true), short ? 700 : 1900), b = setTimeout(finish, short ? 2800 : INTRO_SECONDS * 1000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [running, tier, finish]);
  const playing = intro !== 'done';
  return <section className="relative h-[100svh] min-h-[640px]" aria-label="Welcome">
    <div className="intro-cover" aria-hidden="true" />
    <div className={`hero-stage overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#fbf1e6_0%,#f3e0cf_45%,#ead0c4_100%)] ${playing ? 'intro-live' : 'absolute inset-0'}`}>
      {tier === 'off' ? (intro === 'play'
        ? <div className="absolute inset-0 grid place-items-center" aria-hidden="true"><img src="/stills/rose-bud.webp" alt="" className="intro-bud col-start-1 row-start-1 w-[min(70vw,420px)]" /><img src="/stills/rose.webp" alt="" className="intro-bloom col-start-1 row-start-1 w-[min(80vw,500px)]" /></div>
        : <Still />) : tier && <Scene3D time={time} onReady={() => setReady(true)} />}
      {playing && <>
        <div className={`pointer-events-none absolute inset-x-0 bottom-[12%] text-center transition-opacity duration-700 ${name ? 'opacity-100' : 'opacity-0'}`}>{name && <><Wordmark className="intro-name text-[clamp(3.4rem,11vw,8rem)] text-plum" /><p className="page-in mt-3 text-lg text-plumlit" style={{ animationDelay: '.6s' }}>Beauty lounge</p></>}</div>
        {intro === 'play' && <button onClick={finish} className="btn btn-sm btn-line absolute right-4 top-4 md:right-8 md:top-8">Skip intro</button>}
      </>}
    </div>
    <div className="hero-copy pointer-events-none absolute inset-0 flex items-end pb-7 lg:items-center lg:pb-0"><div className="wrap">
      <div className="pointer-events-auto max-w-[36rem] lg:max-w-[42rem] max-lg:mx-auto max-lg:text-center">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4.9rem)] leading-[1] text-plum">Feel beautiful.<br />Be unforgettable.</h1>
        <p className="mt-4 text-[clamp(1.1rem,1.6vw,1.35rem)] text-plumlit">Your beauty, your confidence, your moment.</p>
        <div className="mt-6 flex flex-wrap gap-3 max-lg:justify-center"><Link href="/book" className="btn">Book your appointment</Link><Link href="/services" className="btn btn-line">Discover our services</Link></div>
      </div></div></div>
  </section>;
}
