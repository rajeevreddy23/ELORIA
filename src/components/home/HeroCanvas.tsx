'use client';
import type { RefObject } from 'react';
import { Stage } from '@/three/Stage';
import { HeroScene } from '@/three/HeroScene';
export default function HeroCanvas({ time, onReady }: { time: RefObject<number>; onReady: () => void }) {
  return <Stage className="absolute inset-0" label="A rose opening in a studio with perfume, serum and cream on marble plinths" camera={{ fov: 30, position: [0, 4.3, 2.9] }} onReady={onReady} fallback={<img src="/stills/rose.webp" alt="" className="absolute right-[8%] top-[18%] w-[min(60vw,520px)]" />}>
    {tier => <HeroScene time={time} fine={tier === 'high'} />}
  </Stage>;
}
