'use client';
import * as THREE from 'three';
import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Stage } from '@/three/Stage';
import { Petals, Studio } from '@/three/parts';
import { ProductModel } from '@/three/products';
import type { Product } from '@/lib/types';

type Props = { kind: Product['kind']; colour: string; turn: RefObject<number> };
function Spin({ kind, colour, turn, fine }: Props & { fine: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => { if (!g.current) return; g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, turn.current, 6, Math.min(dt, 0.05)); g.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.05; });
  return <group ref={g} rotation={[0, -0.45, 0]}><ProductModel kind={kind} colour={colour} fine={fine} /></group>;
}
export default function ProductCanvas({ name, ...p }: Props & { name: string }) {
  return <Stage className="absolute inset-0" label={`3D model of ${name}`} camera={{ position: [0, 0.5, 5.2], fov: 27 }} fallback={<img src={`/stills/${p.kind}.webp`} alt={name} className="absolute inset-[10%] h-[80%] w-[80%] object-contain" />}>
    {tier => <><Studio /><ambientLight intensity={0.25} /><directionalLight position={[-3, 5, 4]} intensity={1.8} color="#fff0e0" /><Spin {...p} fine={tier === 'high'} />
      <ContactShadows position={[0, -1.25, 0]} scale={5} blur={2.6} opacity={0.45} color="#6d3a52" /><Petals count={8} dust={50} area={[4, 3.4, 2]} /></>}
  </Stage>;
}
