'use client';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import type { Product } from '@/lib/types';
import { useTier } from '@/three/quality';
import { Arrow } from '../ui';

const Canvas3D = dynamic(() => import('./ProductCanvas'), { ssr: false });
/** Turn the product by dragging, or with the two buttons. */
export function ProductViewer({ kind, colour, name }: { kind: Product['kind']; colour: string; name: string }) {
  const turn = useRef(-0.45), held = useRef<number | null>(null), tier = useTier(), [flat, setFlat] = useState(0), live = tier && tier !== 'off';
  const nudge = (d: number) => { turn.current += d; setFlat(f => f + d); };
  return <div>
    <div className="relative aspect-square touch-pan-y select-none overflow-hidden rounded-t-full rounded-b-[32px] bg-[radial-gradient(90%_70%_at_50%_30%,#fff6ef,#efd3cb_70%,#dcc3d3)] cursor-grab active:cursor-grabbing"
      onPointerDown={e => { held.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (held.current === null) return; turn.current += (e.clientX - held.current) * 0.012; held.current = e.clientX; }} onPointerUp={() => (held.current = null)} onPointerCancel={() => (held.current = null)}>
      {live ? <Canvas3D kind={kind} colour={colour} turn={turn} name={name} /> : tier && <img src={`/stills/${kind}.webp`} alt={name} className="absolute inset-[10%] h-[80%] w-[80%] object-contain drop-shadow-2xl transition-transform duration-500" style={{ transform: `rotate(${flat * 14}deg)` }} draggable={false} />}
    </div>
    <div className="mt-3 flex items-center justify-center gap-3"><button className="chip" onClick={() => nudge(-0.7)} aria-label="Turn left"><Arrow className="rotate-180" /></button><span className="text-mute">Drag to turn</span><button className="chip" onClick={() => nudge(0.7)} aria-label="Turn right"><Arrow /></button></div>
  </div>;
}
