'use client';
import * as THREE from 'three';
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, RoundedBox } from '@react-three/drei';
import { Flower, Studio } from './parts';
import { Gold, ProductModel } from './products';

type V = [number, number, number];
/** Where the camera stands and looks for each part of the lounge. */
export const AREAS = {
  all: { label: 'The whole lounge', eye: [0, 4.2, 12.5] as V, look: [0, 1.3, -1] as V, spot: [0, 0, 0] as V },
  reception: { label: 'Reception', eye: [-0.6, 2.6, 6.2] as V, look: [-2.6, 1.1, 1.6] as V, spot: [-2.9, 2.45, 1.6] as V },
  makeup: { label: 'Makeup stations', eye: [-0.8, 2.3, 1.4] as V, look: [-2.6, 1.55, -3.6] as V, spot: [-2.6, 3.35, -3.6] as V },
  skincare: { label: 'Treatment room', eye: [2.7, 3, 2.3] as V, look: [3.7, 0.8, -2.8] as V, spot: [3.6, 2.5, -2.8] as V },
  nails: { label: 'Nail table', eye: [1.4, 2.5, 5.8] as V, look: [2.9, 1, 1.5] as V, spot: [2.9, 2.1, 1.5] as V },
  shelves: { label: 'Product shelves', eye: [0.6, 2.2, 0.2] as V, look: [0.6, 1.8, -4.4] as V, spot: [0.6, 3.45, -4.3] as V },
};
export type Area = keyof typeof AREAS;

const tile = () => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!; x.fillStyle = '#efe5de'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { let px = (i * 197) % 512, py = (i * 89) % 512; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 7; k++) { px += Math.sin(i + k * 2.1) * 36; py += Math.cos(i * 1.3 + k) * 30; x.lineTo(px, py); } x.strokeStyle = `rgba(140,110,118,${0.04 + (i % 5) * 0.025})`; x.lineWidth = 0.5 + (i % 3) * 0.6; x.stroke(); }
  x.strokeStyle = 'rgba(184,138,72,.55)'; x.lineWidth = 3; x.strokeRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 6); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const Velvet = ({ c = '#b4656f' }: { c?: string }) => <meshPhysicalMaterial color={c} roughness={0.85} sheen={1} sheenColor="#ffd8d4" sheenRoughness={0.4} />;
const Box = ({ s, p, c, r = 0.05, rough = 0.6, ...m }: { s: V; p: V; c: string; r?: number; rough?: number; metalness?: number }) => <RoundedBox args={s} radius={r} smoothness={3} position={p} castShadow receiveShadow><meshStandardMaterial color={c} roughness={rough} {...m} /></RoundedBox>;
const Rod = ({ p, r = 0.035, h }: { p: V; r?: number; h: number }) => <mesh position={p} castShadow><cylinderGeometry args={[r, r, h, 14]} /><Gold /></mesh>;
function Chair({ at, turn = 0, colour }: { at: V; turn?: number; colour?: string }) {
  return <group position={at} rotation={[0, turn, 0]}>
    <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.46, 0.42, 0.2, 40]} /><Velvet c={colour} /></mesh>
    <mesh position={[0, 1.12, 0.33]} castShadow><capsuleGeometry args={[0.34, 0.36, 8, 28]} /><Velvet c={colour} /></mesh>
    <Rod p={[0, 0.27, 0]} r={0.06} h={0.5} /><mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.36, 0.4, 0.05, 40]} /><Gold /></mesh></group>;
}
function Mirror({ x }: { x: number }) {
  return <group position={[x, 0, -4.35]}>
    <group position={[0, 2.25, 0]} scale={[0.72, 1, 1]}><mesh><circleGeometry args={[0.92, 56]} /><meshStandardMaterial color="#dfe6ea" metalness={1} roughness={0.06} /></mesh><mesh><torusGeometry args={[0.93, 0.05, 14, 80]} /><Gold /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0.04]} scale={[1 / 0.72, 1, 1]}><sphereGeometry args={[0.042, 12, 10]} /><meshBasicMaterial color="#fff3d6" toneMapped={false} /></mesh>; })}</group>
    <Box s={[1.6, 0.09, 0.55]} p={[0, 1.08, 0.3]} c="#f3e9e2" rough={0.2} /><Rod p={[-0.7, 0.53, 0.3]} h={1.05} /><Rod p={[0.7, 0.53, 0.3]} h={1.05} />
    <ProductModel kind="lipstick" colour="#a3162c" position={[-0.45, 1.34, 0.35]} scale={0.24} /><ProductModel kind="jar" colour="#f1e2da" position={[0.05, 1.22, 0.4]} scale={0.26} /><ProductModel kind="perfume" colour="#e9b9ae" fine={false} position={[0.45, 1.3, 0.3]} scale={0.26} />
    <Chair at={[0, 0, 1.2]} turn={0.12} />
  </group>;
}
function Vase({ at, species = 'rose' as 'rose' | 'tulip' | 'dahlia', colours }: { at: V; species?: 'rose' | 'tulip' | 'dahlia'; colours?: [string, string, string] }) {
  return <group position={at}><mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.13, 0.1, 0.4, 24]} /><meshPhysicalMaterial color="#e8cfc8" roughness={0.1} clearcoat={1} /></mesh>
    {[[0, 0.68, 0], [-0.17, 0.55, 0.06], [0.17, 0.57, -0.03]].map((p, i) => <group key={i} position={p as V} rotation={[0.5, i * 2, (i - 1) * -0.3]} scale={0.19}><Flower species={species} detail={0.6} stem={false} colours={colours} /></group>)}</group>;
}
function Words({ text, position, width = 2.6 }: { text: string; position: V; width?: number }) {
  const map = useMemo(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d')!; x.fillStyle = '#85602a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '150px Rosarivo, Georgia, serif'; x.fillText(text, 512, 130); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [text]);
  return <mesh position={position}><planeGeometry args={[width, width / 4]} /><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh>;
}
function Camera({ area, drag }: { area: Area; drag: RefObject<number> }) {
  const look = useRef(new THREE.Vector3(...AREAS.all.look)), eye = useMemo(() => new THREE.Vector3(), []), aim = useMemo(() => new THREE.Vector3(), []), { size } = useThree();
  useFrame(({ camera, pointer }, dt) => {
    const d = Math.min(dt, 0.05), a = AREAS[area], wide = Math.max(1, 1.25 / (size.width / size.height));
    aim.set(...a.look); eye.set(...a.eye).sub(aim).multiplyScalar(wide).applyAxisAngle(THREE.Object3D.DEFAULT_UP, drag.current + pointer.x * 0.05).add(aim); eye.y += pointer.y * 0.15;
    camera.position.lerp(eye, 1 - Math.exp(-2.4 * d)); look.current.lerp(aim, 1 - Math.exp(-2.8 * d)); camera.lookAt(look.current);
  });
  return null;
}
export function Salon({ area, onPick, drag, fine }: { area: Area; onPick: (a: Area) => void; drag: RefObject<number>; fine: boolean }) {
  const floor = useMemo(tile, []);
  return <>
    <color attach="background" args={['#f1ded3']} /><fog attach="fog" args={['#f1ded3', 18, 34]} />
    <Studio warm={0.8} /><ambientLight intensity={0.2} />
    <directionalLight position={[-5, 8, 6]} intensity={1.6} color="#fff0dc" castShadow={fine} shadow-mapSize={2048} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
    <pointLight position={[-2.6, 3.2, -2.8]} intensity={4} color="#ffd9a8" distance={6} /><pointLight position={[3.6, 2.8, -2.4]} intensity={5} color="#d9c4f0" distance={6} />
    <Camera area={area} drag={drag} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial map={floor} roughness={0.2} metalness={0.05} /></mesh>
    <mesh position={[0, 2.5, -4.55]} receiveShadow><boxGeometry args={[11, 5, 0.2]} /><meshStandardMaterial color="#ecd3c8" roughness={0.95} /></mesh>
    <mesh position={[-5.55, 2.5, 0]} receiveShadow><boxGeometry args={[0.2, 5, 9.2]} /><meshStandardMaterial color="#e5cbc4" roughness={0.95} /></mesh>
    <mesh position={[5.55, 2.5, 0]} receiveShadow><boxGeometry args={[0.2, 5, 9.2]} /><meshStandardMaterial color="#d9cbe0" roughness={0.95} /></mesh>
    {/* Arched windows with daylight */}
    {[-1.8, 1.4].map(z => <group key={z} position={[-5.43, 0, z]} rotation={[0, Math.PI / 2, 0]}><mesh position={[0, 1.9, 0]}><planeGeometry args={[1.5, 2.2]} /><meshBasicMaterial color="#fff6e6" toneMapped={false} /></mesh><mesh position={[0, 3, 0]}><circleGeometry args={[0.75, 40, 0, Math.PI]} /><meshBasicMaterial color="#fff6e6" toneMapped={false} /></mesh><mesh position={[0, 3, 0.02]}><torusGeometry args={[0.76, 0.04, 8, 48, Math.PI]} /><Gold /></mesh><Rod p={[0, 2.25, 0.02]} r={0.025} h={3} /></group>)}
    <Words text="Éloria" position={[3.4, 4.1, -4.42]} />
    <Mirror x={-3.7} /><Mirror x={-1.6} />
    {/* Product shelves */}
    <group position={[0.75, 0, -4.3]}>{[1.05, 1.8, 2.55].map((y, row) => <group key={y}><Box s={[1.9, 0.07, 0.4]} p={[0, y, 0]} c="#d9b072" metalness={0.9} rough={0.25} />
      {(['perfume', 'serum', 'jar', 'haircare'] as const).map((k, i) => <ProductModel key={k} kind={(['perfume', 'serum', 'jar', 'haircare'] as const)[(i + row) % 4]} colour={['#e9b9ae', '#d99a4e', '#f1e2da', '#b9a5cf'][(i + row) % 4]} fine={false} position={[-0.68 + i * 0.45, y + 0.26, 0.02]} scale={0.3} />)}</group>)}</group>
    {/* Treatment room behind a sheer curtain */}
    <group position={[3.7, 0, -2.7]}>
      <Box s={[1.15, 0.4, 2.3]} p={[0, 0.55, 0]} c="#fbf6f2" r={0.12} rough={0.9} /><Box s={[1.18, 0.14, 1.4]} p={[0, 0.8, 0.45]} c="#cdbbd8" r={0.06} rough={0.9} /><Box s={[0.8, 0.18, 0.45]} p={[0, 0.85, -0.8]} c="#fff" r={0.08} rough={0.9} />
      <Box s={[1, 0.34, 2]} p={[0, 0.17, 0]} c="#b88a48" metalness={0.8} rough={0.35} /><Chair at={[-1.1, 0, -0.9]} turn={-1.2} colour="#8d76b5" /><Vase at={[1.15, 0, -1.3]} species="dahlia" />
      <mesh position={[0, 3.5, 1.45]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 3.2, 10]} /><Gold /></mesh>
      {[-1.45, -1.25, -1.05, 1.2, 1.4].map((x, i) => <mesh key={x} position={[x, 1.75, 1.45 + (i % 2) * 0.07]}><cylinderGeometry args={[0.13, 0.17, 3.45, 16, 1, true]} /><meshStandardMaterial color="#f7e3df" transparent opacity={0.72} roughness={0.9} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
    </group>
    {/* Reception */}
    <group position={[-2.9, 0, 1.7]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow scale={[1.5, 1, 0.55]}><cylinderGeometry args={[0.85, 0.85, 1.1, 64]} /><meshStandardMaterial color="#d8a7a3" roughness={0.55} /></mesh>
      <mesh position={[0, 1.14, 0]} scale={[1.56, 1, 0.6]} castShadow><cylinderGeometry args={[0.85, 0.85, 0.09, 64]} /><meshPhysicalMaterial map={floor} roughness={0.12} clearcoat={0.6} /></mesh>
      {Array.from({ length: 19 }, (_, i) => { const a = -1.15 + i * 0.128; return <Rod key={i} p={[Math.sin(a) * 1.285, 0.55, Math.cos(a) * 0.475]} r={0.014} h={1.05} />; })}
      <Vase at={[-0.75, 1.18, 0]} /><Box s={[0.5, 0.34, 0.04]} p={[0.55, 1.36, -0.1]} c="#3a1729" rough={0.3} />
    </group>
    {/* Nail table */}
    <group position={[2.9, 0, 1.5]} rotation={[0, -0.35, 0]}>
      <Box s={[1.7, 0.08, 0.75]} p={[0, 0.95, 0]} c="#f6ede7" rough={0.15} /><Rod p={[-0.75, 0.47, 0]} h={0.95} /><Rod p={[0.75, 0.47, 0]} h={0.95} />
      <Chair at={[0, 0, -0.85]} turn={Math.PI} colour="#8d76b5" /><Chair at={[0, 0, 0.85]} />
      {['#a3162c', '#cf6f86', '#5d1f3f', '#c07d6f', '#8d76b5'].map((c, i) => <group key={c} position={[-0.55 + i * 0.13, 1.07, -0.15]}><mesh><cylinderGeometry args={[0.045, 0.05, 0.13, 14]} /><meshPhysicalMaterial color={c} roughness={0.1} clearcoat={1} /></mesh><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.022, 0.022, 0.11, 10]} /><meshStandardMaterial color="#2b1a22" /></mesh></group>)}
      <Vase at={[0.62, 0.99, 0]} species="tulip" /><Rod p={[0.25, 1.25, -0.22]} r={0.015} h={0.55} /><mesh position={[0.25, 1.55, -0.12]} rotation={[0.9, 0, 0]}><coneGeometry args={[0.14, 0.16, 24, 1, true]} /><meshStandardMaterial color="#d9b072" metalness={1} roughness={0.25} side={THREE.DoubleSide} /></mesh>
    </group>
    {/* Pendant lights */}
    {[[-2.9, 3.6, 1.7], [-2.6, 4, -3], [2.9, 3.4, 1.5]].map((p, i) => <group key={i} position={p as V}><Rod p={[0, 0.9, 0]} r={0.008} h={1.6} /><mesh><sphereGeometry args={[0.2, 28, 20]} /><meshStandardMaterial color="#fff6e4" emissive="#ffd9a0" emissiveIntensity={0.9} roughness={0.3} /></mesh><mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.1, 0.13, 0.07, 24]} /><Gold /></mesh></group>)}
    <Vase at={[4.9, 0, 3.2]} species="dahlia" colours={['#b8486a', '#ec9fae', '#fbe0da']} />
    <ContactShadows position={[0, 0.012, 0]} scale={13} blur={2} opacity={0.35} far={2.2} color="#5a2d44" frames={1} />
    {(Object.keys(AREAS) as Area[]).filter(k => k !== 'all' && k !== area).map(k => <Html key={k} position={AREAS[k].spot} center zIndexRange={[20, 0]}><button className="hotspot" tabIndex={-1} onClick={() => onPick(k)}><span aria-hidden="true" />{AREAS[k].label}</button></Html>)}
  </>;
}
