'use client';
import * as THREE from 'three';
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { FlowerGeometry, PALETTE, loosePetal, veinTexture, type Species } from './flower';

/** Soft studio lighting painted into an environment map, so glass and metal have something to reflect. */
export function Studio({ warm = 1 }: { warm?: number }) {
  return <Environment resolution={256} frames={1}>
    <color attach="background" args={['#cdb4aa']} />
    <Lightformer form="rect" intensity={3.2 * warm} color="#fff1e2" position={[-4, 4, 3]} scale={[4, 5, 1]} target={[0, 0, 0]} />
    <Lightformer form="rect" intensity={2.2} color="#ffe3da" position={[5, 2, 2]} scale={[1.2, 6, 1]} target={[0, 0, 0]} />
    <Lightformer form="rect" intensity={1.4} color="#d9c9ea" position={[0, 2, -6]} scale={[8, 3, 1]} target={[0, 0, 0]} />
    <Lightformer form="ring" intensity={2} color="#ffe9c9" position={[0, 6, 0]} scale={3} target={[0, 0, 0]} />
    <Lightformer form="rect" intensity={0.5} color="#6d3a52" position={[0, -5, 0]} scale={[10, 10, 1]} target={[0, 0, 0]} />
  </Environment>;
}
type G = ThreeElements['group'];
export function Flower({ species = 'rose', open = 1, detail = 1, colours, stem = true, speed = 1.6, ...rest }: Omit<G, 'children'> & { species?: Species; open?: number | RefObject<number>; detail?: number; colours?: [string, string, string]; stem?: boolean; speed?: number }) {
  const pal = colours ?? PALETTE[species];
  const geo = useMemo(() => new FlowerGeometry(species, detail, pal), [species, detail, pal.join()]);
  const now = useRef(typeof open === 'number' ? open : open.current);
  useMemo(() => geo.setOpen(now.current), [geo]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((_, dt) => { if (typeof open === 'number') { now.current = THREE.MathUtils.damp(now.current, open, speed, Math.min(dt, 0.05)); geo.setOpen(now.current); } else geo.setOpen(open.current); });
  return <group {...rest}>
    <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial vertexColors side={THREE.DoubleSide} roughness={0.62} sheen={0.7} sheenRoughness={0.45} sheenColor={pal[2]} bumpMap={veinTexture()} bumpScale={0.6} emissive={pal[1]} emissiveIntensity={0.07} envMapIntensity={0.75} /></mesh>
    <Heart species={species} />
    {stem && <Stem species={species} />}
  </group>;
}
/** Seed heads and stamens. */
function Heart({ species }: { species: Species }) {
  const n = species === 'cosmos' ? 90 : species === 'lotus' ? 60 : species === 'tulip' ? 6 : 0, ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => { const m = ref.current; if (!m) return; const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = i * 2.39996, k = Math.sqrt(i / n);
      if (species === 'cosmos') { o.position.set(Math.sin(a) * k * 0.15, 0.06 + (1 - k * k) * 0.05, Math.cos(a) * k * 0.15); o.scale.setScalar(0.5 + (1 - k) * 0.2); o.rotation.set(0, 0, 0); }
      else { const r = species === 'lotus' ? 0.15 + (i % 3) * 0.018 : 0.05; o.position.set(Math.sin(a) * r, 0.14 + (i % 4) * 0.018, Math.cos(a) * r); o.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); o.scale.set(0.35, 4.4, 0.35); }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }, [n, species]);
  if (!n) return null;
  return <><instancedMesh ref={ref} args={[undefined, undefined, n]}><sphereGeometry args={[0.025, 7, 6]} /><meshStandardMaterial color={species === 'cosmos' ? '#b87423' : '#e2b254'} roughness={0.7} /></instancedMesh>
    {species === 'lotus' && <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.1, 0.05, 0.16, 20]} /><meshStandardMaterial color="#c9b765" roughness={0.7} /></mesh>}</>;
}
const leafGeo = (() => { let g: THREE.BufferGeometry; return () => g ??= (() => { const p = new THREE.PlaneGeometry(1, 1, 8, 14), a = p.attributes.position;
  for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = a.getY(i) + 0.5, w = Math.pow(Math.sin(Math.PI * Math.pow(Math.min(v, 0.995), 0.75)), 0.85) * 0.27; a.setXYZ(i, u * w, v, Math.abs(u) * w * 0.35 + 0.28 * v * v + Math.sin(v * 24) * 0.006 * Math.abs(u)); } p.computeVertexNormals(); return p; })(); })();
function Stem({ species }: { species: Species }) {
  const tube = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.02, 0], [0.02, -0.7, 0.02], [-0.06, -1.6, 0], [0.03, -2.8, -0.04]].map(p => new THREE.Vector3(...p as [number, number, number]))), 28, 0.032, 8), []);
  const mat = <meshStandardMaterial color="#5f7452" roughness={0.75} side={THREE.DoubleSide} envMapIntensity={0.6} />;
  return <group><mesh geometry={tube} castShadow>{mat}</mesh>
    {[0, 1, 2, 3, 4].map(i => <mesh key={i} geometry={leafGeo()} position={[0, 0.0, 0]} rotation={[1.9, (i * Math.PI * 2) / 5, 0, 'YXZ']} scale={[0.5, 0.42, 0.5]}>{mat}</mesh>)}
    {(species === 'tulip' ? [[-2.5, 0.4, 2], [-2.4, 3.4, 1.7]] : [[-0.95, 0.5, 0.72], [-1.45, 3.3, 0.85], [-2.0, 1.7, 0.75]]).map(([y, r, s], i) => <mesh key={i} geometry={leafGeo()} position={[0, y, 0]} rotation={[species === 'tulip' ? 0.22 : 0.85, r, 0, 'YXZ']} scale={species === 'tulip' ? [s * 0.45, s, s * 0.6] : s} castShadow>{mat}</mesh>)}
  </group>;
}
/** Petals drifting down with a trail of gold dust that follows the same air current. */
export function Petals({ count = 26, dust = 160, area = [7, 5, 4], strength }: { count?: number; dust?: number; area?: [number, number, number]; strength?: RefObject<number> }) {
  const geo = useMemo(loosePetal, []), ref = useRef<THREE.InstancedMesh>(null), pts = useRef<THREE.Points>(null), o = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({ x: Math.sin(i * 91.7) * 0.5, z: Math.sin(i * 47.3) * 0.5, s: 0.09 + ((i * 7) % 10) / 90, v: 0.16 + ((i * 13) % 10) / 60, p: i * 1.7 })), [count]);
  const dots = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dust * 3), 3)); return g; }, [dust]);
  const spot = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d')!, g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,235,190,.6)'); g.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }, []);
  const tints = useMemo(() => ['#e9b1b0', '#f6d8cf', '#d98c93', '#f9e9df'].map(c => new THREE.Color(c)), []);
  useEffect(() => { seeds.forEach((_, i) => ref.current?.setColorAt(i, tints[i % 4])); if (ref.current?.instanceColor) ref.current.instanceColor.needsUpdate = true; return () => { geo.dispose(); dots.dispose(); spot.dispose(); }; }, []);
  const place = (s: (typeof seeds)[0], t: number, out: THREE.Vector3) => { const k = (((s.p * 0.31 - t * s.v * 0.22) % 1) + 1) % 1; return out.set(s.x * area[0] + Math.sin(t * 0.5 + s.p) * 0.5 + (k - 0.5) * 0.8, (k - 0.5) * area[1], s.z * area[2] + Math.cos(t * 0.37 + s.p) * 0.35); };
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => { const t = clock.elapsedTime, k = strength?.current ?? 1; if (!ref.current || !pts.current) return;
    seeds.forEach((s, i) => { place(s, t, o.position); o.rotation.set(t * s.v * 3 + s.p, t * 0.4 + s.p, Math.sin(t * 0.8 + s.p) * 1.2); o.scale.setScalar(s.s * k); o.updateMatrix(); ref.current!.setMatrixAt(i, o.matrix); }); ref.current.instanceMatrix.needsUpdate = true;
    const a = dots.attributes.position.array as Float32Array; for (let i = 0; i < dust; i++) { const s = seeds[i % count], lag = Math.floor(i / count) * 0.32 + 0.15; place(s, t - lag, v); a[i * 3] = v.x + Math.sin(i * 12.9) * 0.16; a[i * 3 + 1] = v.y + Math.sin(i * 7.7 + t) * 0.12 + 0.06; a[i * 3 + 2] = v.z + Math.cos(i * 5.1) * 0.16; } dots.attributes.position.needsUpdate = true;
    const m = pts.current.material as THREE.PointsMaterial; m.opacity = k * (0.55 + Math.sin(t * 1.7) * 0.15); });
  return <><instancedMesh ref={ref} args={[geo, undefined, count]} frustumCulled={false}><meshPhysicalMaterial side={THREE.DoubleSide} roughness={0.6} sheen={0.6} sheenColor="#fff0ea" /></instancedMesh>
    <points ref={pts} geometry={dots} frustumCulled={false}><pointsMaterial map={spot} color="#e2b665" size={0.055} transparent depthWrite={false} blending={THREE.NormalBlending} /></points></>;
}
export function Float({ children, amount = 0.08, speed = 1, seed = 0, spin = 0, ...rest }: Omit<G, 'children'> & { children: ReactNode; amount?: number; speed?: number; seed?: number; spin?: number }) {
  const r = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (!r.current) return; const t = clock.elapsedTime * speed + seed; r.current.position.y = Math.sin(t) * amount; r.current.rotation.z = Math.sin(t * 0.7) * amount * 0.6; r.current.rotation.y = spin * t + Math.sin(t * 0.4) * 0.12; });
  return <group {...rest}><group ref={r}>{children}</group></group>;
}
