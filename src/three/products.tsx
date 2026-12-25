'use client';
import * as THREE from 'three';
import { useMemo } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Product } from '@/lib/types';

type G = Omit<ThreeElements['group'], 'children'>;
export const Gold = ({ rough = 0.22 }: { rough?: number }) => <meshStandardMaterial color="#d9b072" metalness={1} roughness={rough} />;
/** Real refraction on capable devices, a clear coat of tinted gloss on phones. */
export const Glass = ({ colour = '#fff', fine = true, o = 0.28 }: { colour?: string; fine?: boolean; o?: number }) => fine
  ? <meshPhysicalMaterial color={colour} roughness={0.04} transmission={1} thickness={0.35} ior={1.45} envMapIntensity={1.3} />
  : <meshPhysicalMaterial color={colour} roughness={0.05} transparent opacity={o + 0.12} clearcoat={1} envMapIntensity={1.6} depthWrite={false} />;
const useLathe = (pts: [number, number][], seg = 56) => useMemo(() => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), []);
let mark: THREE.CanvasTexture | null = null;
/** The salon's monogram, drawn once and used on every label. */
function label() {
  if (mark) return mark; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')!; x.fillStyle = '#6b2c47'; x.textAlign = 'center'; x.font = '92px Rosarivo, Georgia, serif'; x.fillText('Éloria', 256, 150); x.fillRect(216, 184, 80, 2);
  mark = new THREE.CanvasTexture(c); mark.colorSpace = THREE.SRGBColorSpace; mark.anisotropy = 8; return mark;
}
const Label = ({ w = 0.6, ...p }: { w?: number } & Omit<ThreeElements['mesh'], 'children'>) => <mesh {...p}><planeGeometry args={[w, w / 2]} /><meshBasicMaterial map={label()} transparent toneMapped={false} /></mesh>;
const Wrap = ({ r, y, w = 0.9 }: { r: number; y: number; w?: number }) => <mesh position={[0, y, 0]} rotation={[0, -w / 2, 0]}><cylinderGeometry args={[r, r, r * w * 0.5, 24, 1, true, 0, w]} /><meshBasicMaterial map={label()} transparent toneMapped={false} /></mesh>;

function Perfume({ colour, fine }: { colour: string; fine: boolean }) {
  return <group position={[0, -0.05, 0]}>
    <RoundedBox args={[1.05, 1.15, 0.5]} radius={0.11} smoothness={5} castShadow><Glass fine={fine} /></RoundedBox>
    <RoundedBox args={[0.86, 0.8, 0.32]} radius={0.07} smoothness={4} position={[0, -0.1, 0]}><meshPhysicalMaterial color={colour} roughness={0.12} transparent opacity={0.86} emissive={colour} emissiveIntensity={0.12} /></RoundedBox>
    <Label position={[0, -0.06, 0.257]} w={0.66} />
    <mesh position={[0, 0.64, 0]}><cylinderGeometry args={[0.17, 0.19, 0.14, 40]} /><Gold /></mesh>
    <mesh position={[0, 0.95, 0]} castShadow><icosahedronGeometry args={[0.27, 1]} /><meshPhysicalMaterial color={colour} roughness={0.03} flatShading clearcoat={1} transparent opacity={0.92} envMapIntensity={1.8} /></mesh>
  </group>;
}
function Jar({ colour }: { colour: string }) {
  const body = useLathe([[0, -0.36], [0.5, -0.36], [0.58, -0.31], [0.6, -0.2], [0.6, 0.12], [0.55, 0.18], [0, 0.18]]);
  return <group><mesh geometry={body} castShadow><meshPhysicalMaterial color={colour} roughness={0.22} clearcoat={0.9} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.575, 0.575, 0.24, 64]} /><Gold rough={0.28} /></mesh><mesh position={[0, 0.425, 0]}><cylinderGeometry args={[0.5, 0.56, 0.02, 64]} /><Gold rough={0.1} /></mesh><Wrap r={0.606} y={-0.05} w={1.1} /></group>;
}
function Serum({ colour, fine }: { colour: string; fine: boolean }) {
  const glass = useLathe([[0, -0.75], [0.36, -0.75], [0.42, -0.68], [0.42, 0.22], [0.36, 0.38], [0.17, 0.46], [0.17, 0.56]]), oil = useLathe([[0, -0.68], [0.34, -0.68], [0.36, -0.62], [0.36, 0.05], [0, 0.05]]);
  return <group><mesh geometry={oil}><meshPhysicalMaterial color={colour} roughness={0.1} transparent opacity={0.88} emissive={colour} emissiveIntensity={0.15} /></mesh><mesh geometry={glass} castShadow><Glass fine={fine} colour="#fff4e4" /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.03, 0.02, 1, 12]} /><Glass fine={false} o={0.4} /></mesh><mesh position={[0, 0.66, 0]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.24, 48]} /><Gold /></mesh>
    <mesh position={[0, 0.92, 0]} castShadow><capsuleGeometry args={[0.105, 0.24, 8, 24]} /><meshStandardMaterial color="#f5e6de" roughness={0.5} /></mesh><Wrap r={0.427} y={-0.25} w={1.3} /></group>;
}
function Lipstick({ colour }: { colour: string }) {
  const bullet = useMemo(() => { const g = new THREE.CylinderGeometry(0.17, 0.17, 0.6, 40, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) p.setY(i, y - Math.max(0, p.getX(i) + 0.17) * (y / 0.3) * 0.95); if (y > 0.299) p.setY(i, 0.3 - Math.max(0, p.getX(i) + 0.17) * 0.95 - (p.getX(i) ** 2 + p.getZ(i) ** 2) * 0.4); } g.computeVertexNormals(); return g; }, []);
  return <group><mesh position={[0, -0.6, 0]} castShadow><cylinderGeometry args={[0.27, 0.27, 0.62, 56]} /><meshPhysicalMaterial color="#5a2540" roughness={0.18} clearcoat={1} /></mesh><mesh position={[0, -0.27, 0]}><cylinderGeometry args={[0.275, 0.275, 0.05, 56]} /><Gold /></mesh>
    <mesh position={[0, -0.02, 0]} castShadow><cylinderGeometry args={[0.215, 0.215, 0.5, 56]} /><Gold rough={0.16} /></mesh><mesh geometry={bullet} position={[0, 0.5, 0]} castShadow><meshPhysicalMaterial color={colour} roughness={0.36} clearcoat={0.35} clearcoatRoughness={0.4} /></mesh></group>;
}
function Brush({ colour }: { colour: string }) {
  const handle = useLathe([[0, -1.15], [0.05, -1.13], [0.085, -0.95], [0.075, -0.5], [0.12, -0.12], [0.13, 0]]), ferrule = useLathe([[0.13, 0], [0.14, 0.05], [0.12, 0.12], [0.17, 0.32], [0.185, 0.36]]);
  const hair = useMemo(() => { const n = 900, m: THREE.Matrix4[] = [], o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.39996, k = Math.sqrt(i / n), r = k * 0.165, l = 0.72 - k * k * 0.2; o.position.set(Math.sin(a) * r, 0.34 + l / 2, Math.cos(a) * r); o.rotation.set(Math.cos(a) * k * 0.3, 0, -Math.sin(a) * k * 0.3); o.position.x += Math.sin(a) * k * 0.09; o.position.z += Math.cos(a) * k * 0.09; o.scale.set(1, l, 1); o.updateMatrix(); m.push(o.matrix.clone()); } return m; }, []);
  return <group position={[0, 0.12, 0]}><mesh geometry={handle} castShadow><meshPhysicalMaterial color="#f3ddd4" roughness={0.25} clearcoat={1} side={THREE.DoubleSide} /></mesh><mesh geometry={ferrule} castShadow><meshStandardMaterial color="#d9b072" metalness={1} roughness={0.2} side={THREE.DoubleSide} /></mesh>
    <instancedMesh args={[undefined, undefined, hair.length]} ref={r => { if (r) { hair.forEach((x, i) => r.setMatrixAt(i, x)); r.instanceMatrix.needsUpdate = true; } }}><coneGeometry args={[0.012, 1, 4]} /><meshStandardMaterial color={colour} roughness={0.75} /></instancedMesh></group>;
}
function Palette() {
  const shades = ['#f3e2d3', '#ecbfb9', '#c97f85', '#b7755a', '#a183b8', '#62304c'];
  return <group rotation={[0.42, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.86, 0.86, 0.13, 72]} /><meshPhysicalMaterial color="#f6e7df" roughness={0.3} clearcoat={0.8} /></mesh><mesh><torusGeometry args={[0.86, 0.035, 14, 90]} /><Gold /></mesh>
    {shades.map((c, i) => <mesh key={c} position={[Math.sin((i * Math.PI) / 3) * 0.47, Math.cos((i * Math.PI) / 3) * 0.47, 0.066]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 40]} /><meshPhysicalMaterial color={c} roughness={i % 2 ? 0.35 : 0.7} sheen={1} sheenColor="#ffffff" /></mesh>)}
    <mesh position={[0, 0, 0.072]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.03, 40]} /><meshStandardMaterial color="#fff" metalness={1} roughness={0.03} /></mesh></group>;
}
function HairOil({ colour, fine }: { colour: string; fine: boolean }) {
  const g = useLathe([[0, -0.78], [0.33, -0.78], [0.37, -0.72], [0.37, 0.35], [0.3, 0.48], [0.13, 0.53], [0.13, 0.62]]), l = useLathe([[0, -0.72], [0.31, -0.72], [0.32, -0.66], [0.32, 0.25], [0, 0.25]]);
  return <group><mesh geometry={l}><meshPhysicalMaterial color={colour} transparent opacity={0.85} roughness={0.1} emissive={colour} emissiveIntensity={0.1} /></mesh><mesh geometry={g} castShadow><Glass fine={fine} colour="#fbe9d2" /></mesh><mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.16, 0.16, 0.2, 40]} /><Gold /></mesh>
    <mesh position={[0, 0.88, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.14, 32]} /><Gold /></mesh><mesh position={[0.1, 0.93, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.045, 0.24, 6, 16]} /><Gold /></mesh><Wrap r={0.377} y={-0.2} w={1.4} /></group>;
}
export function ProductModel({ kind, colour, fine = true, ...rest }: G & { kind: Product['kind']; colour: string; fine?: boolean }) {
  return <group {...rest}>{kind === 'perfume' ? <Perfume colour={colour} fine={fine} /> : kind === 'jar' ? <Jar colour={colour} /> : kind === 'serum' ? <Serum colour={colour} fine={fine} /> : kind === 'lipstick' ? <Lipstick colour={colour} /> : kind === 'brush' ? <Brush colour={colour} /> : kind === 'palette' ? <Palette /> : <HairOil colour={colour} fine={fine} />}</group>;
}
