'use client';
import * as THREE from 'three';
import { useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stage } from '@/three/Stage';
import { Flower, Studio } from '@/three/parts';
import type { Species } from '@/three/flower';

type Props = { species: Species; ids: string[]; slots: RefObject<Record<string, HTMLElement | null>>; open: string; hover: string };
/** With a flat camera one world unit is one pixel, so each flower sits exactly on its button. */
function Bloom({ id, i, species, slots, open, hover }: Omit<Props, 'ids'> & { id: string; i: number }) {
  const g = useRef<THREE.Group>(null), amount = useRef(0.05), { gl, size } = useThree(), on = id === open, over = id === hover;
  useFrame(({ clock }, dt) => {
    const el = slots.current[id], m = g.current; if (!el || !m) return;
    const r = el.getBoundingClientRect(), c = gl.domElement.getBoundingClientRect(), d = Math.min(dt, 0.05);
    amount.current = THREE.MathUtils.damp(amount.current, on ? 1 : over ? 0.85 : 0.34, 2.2, d);
    m.position.set(r.left - c.left + r.width / 2 - size.width / 2, size.height / 2 - (r.top - c.top + r.height / 2), 0);
    const k = r.width * (species === 'tulip' ? 0.5 : species === 'dahlia' ? 0.5 : 0.45) * (on ? 1.08 : 1);
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, k, 5, d));
    m.rotation.set((species === 'tulip' ? 0.45 : 0.95) + Math.sin(clock.elapsedTime * 0.6 + i) * 0.05, m.rotation.y + d * (on ? 0.35 : 0.04), Math.sin(clock.elapsedTime * 0.8 + i * 2) * 0.04);
  });
  return <group ref={g} scale={1}><Flower species={species} open={amount} detail={0.75} stem={false} position={[0, species === 'tulip' ? -0.5 : -0.2, 0]} /></group>;
}
export default function GardenBed({ species, ids, ...p }: Props) {
  return <Stage className="absolute inset-0" label={`${species} flowers, one for each service`} orthographic camera={{ position: [0, 0, 1000], near: 1, far: 3000, zoom: 1 }} fallback={null}>
    {() => <><Studio /><ambientLight intensity={0.5} /><directionalLight position={[-3, 5, 4]} intensity={1.9} color="#fff0e0" />{ids.map((id, i) => <Bloom key={species + id} id={id} i={i} species={species} {...p} />)}</>}
  </Stage>;
}
