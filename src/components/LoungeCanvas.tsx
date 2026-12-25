'use client';
import type { RefObject } from 'react';
import { Stage } from '@/three/Stage';
import { Salon, AREAS, type Area } from '@/three/Salon';
export default function LoungeCanvas({ area, onPick, drag }: { area: Area; onPick: (a: Area) => void; drag: RefObject<number> }) {
  return <Stage className="absolute inset-0" label={`3D view of the salon: ${AREAS[area].label}`} camera={{ position: AREAS.all.eye, fov: 36 }} fallback={<img src="/_next/image?url=%2Fphotos%2Fsalon-bright.jpg&w=1920&q=75" alt="" className="h-full w-full object-cover" />}>
    {tier => <Salon area={area} onPick={onPick} drag={drag} fine={tier === 'high'} />}
  </Stage>;
}
