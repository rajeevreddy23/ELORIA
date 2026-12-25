'use client';
import * as THREE from 'three';
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Flower, Float, Petals, Studio } from './parts';
import { ProductModel } from './products';

export { INTRO_SECONDS } from './timing';
const ease = (x: number) => { const t = THREE.MathUtils.clamp(x, 0, 1); return t * t * (3 - 2 * t); };
/** Veined stone drawn once, for the plinths. */
function marble() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!;
  x.fillStyle = '#f3ebe5'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { let px = (i * 137) % 512, py = (i * 71) % 512; x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 9; k++) { px += Math.sin(i * 3.1 + k * 1.7) * 42; py += 30 + Math.cos(i + k) * 18; x.lineTo(px, py); }
    x.strokeStyle = `rgba(${i % 5 ? '150,122,128' : '184,138,72'},${0.06 + (i % 4) * 0.04})`; x.lineWidth = 0.6 + (i % 3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function arch(w: number, h: number, band: number) {
  const outline = (r: number, base: number) => { const p = new THREE.Path(); p.moveTo(-r, base); p.lineTo(-r, h); p.absarc(0, h, r, Math.PI, 0, true); p.lineTo(r, base); return p; };
  const s = new THREE.Shape(outline(w / 2 + band, 0).getPoints(40)); s.holes.push(outline(w / 2, 0.001));
  return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 40 });
}
function Plinth({ at, r, h, map }: { at: [number, number]; r: number; h: number; map: THREE.Texture }) {
  return <group position={[at[0], 0, at[1]]}><mesh position={[0, h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r, h, 64]} /><meshPhysicalMaterial map={map} roughness={0.25} clearcoat={0.5} /></mesh>
    <mesh position={[0, h + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[r - 0.015, 0.014, 8, 72]} /><meshStandardMaterial color="#d9b072" metalness={1} roughness={0.25} /></mesh></group>;
}
/** One continuous shot: close on a bud as it opens, then back out to the studio. `time` is seconds into the shot. */
export function HeroScene({ time, fine }: { time: RefObject<number>; fine: boolean }) {
  const map = useMemo(marble, []), arches = useMemo(() => [arch(2.5, 2.6, 0.32), arch(1.5, 1.7, 0.2)], []);
  const open = useRef(0.04), petals = useRef(0), set = useRef<THREE.Group>(null), { size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []), a = useMemo(() => new THREE.Vector3(), []), b = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, pointer }, dt) => {
    time.current += Math.min(dt, 0.05); const t = time.current, p = ease((t - 3.7) / 2.3), cam = camera as THREE.PerspectiveCamera;
    open.current = 0.04 + 0.96 * ease((t - 0.3) / 3.7); petals.current = ease((t - 0.8) / 1.6);
    if (set.current) set.current.visible = t > 3.5;
    const wide = size.width > 900, portrait = size.width / size.height;
    // Start just above the flower, finish facing the whole set.
    a.set(0.25 * (1 - ease(t / 3.7)), 4.3, 2.9);
    b.set(wide ? pointer.x * 0.35 : 0, 2.6 + (wide ? pointer.y * 0.18 : 0) + Math.sin(t * 0.25) * 0.06, wide ? Math.max(11.8, 18.6 / portrait) : Math.max(10.6, 7.7 / portrait));
    // Scrolling on: the camera rises and leans in toward the rose while the set turns a little.
    const down = p * THREE.MathUtils.clamp(scrollY / size.height, 0, 1);
    b.y += down * 1.5; b.z -= down * 1.8; if (set.current) set.current.rotation.y = down * 0.3;
    cam.position.lerpVectors(a, b, p); look.set(0, THREE.MathUtils.lerp(2.05, 1.55, p), 0); cam.lookAt(look);
    // Shifting the picture, not the camera, leaves room for the words without bending the perspective.
    cam.setViewOffset(size.width, size.height, wide ? -size.width * 0.22 * p : 0, wide ? 0 : size.height * 0.2 * p, size.width, size.height);
  });
  return <>
    <Studio warm={0.8} /><ambientLight intensity={0.18} />
    <directionalLight position={[-4, 7, 5]} intensity={1.75} color="#fff0e0" castShadow={fine} shadow-mapSize={1024} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-3} />
    <group position={[0, 2.02, 0.2]} rotation={[0.5, 0, 0]}><Flower species="rose" open={open} detail={fine ? 1.6 : 1} stem={false} scale={0.92} /></group>
    <group ref={set}>
      <Plinth at={[0, 0.2]} r={0.72} h={1.82} map={map} /><Plinth at={[-1.55, 0.7]} r={0.5} h={0.95} map={map} /><Plinth at={[1.5, 0.55]} r={0.55} h={1.25} map={map} /><Plinth at={[0.85, 1.7]} r={0.42} h={0.45} map={map} /><Plinth at={[-0.75, 1.85]} r={0.34} h={0.25} map={map} />
      <Float position={[-1.55, 1.6, 0.7]} amount={0.05} seed={1}><ProductModel kind="perfume" colour="#e9b9ae" fine={fine} rotation={[0, 0.4, 0]} /></Float>
      <Float position={[1.5, 2.05, 0.55]} amount={0.06} seed={3}><ProductModel kind="serum" colour="#d99a4e" fine={fine} /></Float>
      <ProductModel kind="jar" colour="#f1e2da" position={[0.85, 0.77, 1.7]} scale={0.72} rotation={[0, -0.4, 0]} />
      <ProductModel kind="lipstick" colour="#b5525c" position={[-0.75, 0.78, 1.85]} scale={0.6} rotation={[0, 0.8, 0]} />
      <mesh geometry={arches[0]} position={[0, 0, -1.7]} receiveShadow><meshStandardMaterial color="#e8cfc0" roughness={0.92} /></mesh>
      <mesh geometry={arches[1]} position={[-2.5, 0, -0.9]} rotation={[0, 0.3, 0]} receiveShadow><meshStandardMaterial color="#cdbbd8" roughness={0.92} /></mesh>
      <mesh geometry={arches[1]} position={[2.6, 0, -0.9]} rotation={[0, -0.3, 0]} receiveShadow><meshStandardMaterial color="#d8a7a3" roughness={0.92} /></mesh>
      <mesh position={[0, 3.6, -1.75]}><torusGeometry args={[0.75, 0.016, 8, 90]} /><meshStandardMaterial color="#d9b072" metalness={1} roughness={0.2} /></mesh>
      <group position={[-2.35, 0.3, 1.0]} rotation={[0.45, 0.6, 0]} scale={0.5}><Flower species="lotus" stem={false} detail={0.8} /></group>
      <group position={[2.3, 0.32, 1.1]} rotation={[0.55, -0.4, 0]} scale={0.48}><Flower species="dahlia" stem={false} detail={0.8} /></group>
      <Float position={[-2.1, 3.3, 0]} amount={0.12} seed={2}><group rotation={[1.1, 0, 0.3]} scale={0.3}><Flower species="cosmos" stem={false} detail={0.7} /></group></Float>
      <Float position={[2.2, 3.65, -0.4]} amount={0.1} seed={5}><group rotation={[0.9, 0, -0.3]} scale={0.34}><Flower species="rose" stem={false} detail={0.7} colours={['#b4656f', '#e8b4b0', '#fbe4dc']} /></group></Float>
      <ContactShadows position={[0, 0.01, 0.4]} scale={11} blur={2.4} opacity={0.38} far={3} color="#6d3a52" frames={1} />
    </group>
    <group position={[0, 2.2, 0.6]}><Petals count={fine ? 34 : 18} dust={fine ? 240 : 100} area={[8, 6, 3]} strength={petals} /></group>
  </>;
}
