"use client";
import { Environment, Lightformer, PerformanceMonitor, PresentationControls, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { categories, type BloomSpec, type ProductKind } from "@/lib/content";
import { Bloom } from "./Bloom";

export type SceneProps =
  | { scene: "hero" }
  | { scene: "garden"; active: string; onPick: (id: string) => void }
  | { scene: "products"; active: number; items: { kind: ProductKind; hex: string }[]; onPick: (i: number) => void }
  | { scene: "product"; kind: ProductKind; hex: string }
  | { scene: "salon"; station: string };

const damp = THREE.MathUtils.damp;
function Lights() {
  return <><ambientLight intensity={0.95} /><directionalLight position={[-3, 5, 3]} intensity={2.1} color="#fff1e3" />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[6, 3, 1]} color="#fff3ea" />
      <Lightformer form="rect" intensity={2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} color="#ff9fc4" />
      <Lightformer form="rect" intensity={1.5} position={[5, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} color="#ffd08a" />
    </Environment></>;
}

const HERO: BloomSpec = { petals: 64, inner: "#F58A4B", outer: "#C4125C", length: 1.4, width: 0.72, curl: 1, open: 0.82 };
function Hero() {
  const group = useRef<THREE.Group>(null), s = useRef({ open: 0, scroll: 0 });
  const wide = useThree((t) => t.size.width > t.size.height * 1.05);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const seen = sessionStorage.getItem("eloria-opened");
    const bloom = gsap.to(s.current, { open: 1, duration: seen ? 1.2 : 4.2, ease: "power2.inOut", delay: seen ? 0 : 0.3 });
    sessionStorage.setItem("eloria-opened", "1");
    const scroll = gsap.to(s.current, { scroll: 1, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 0.6 } });
    return () => { bloom.kill(); scroll.scrollTrigger?.kill(); scroll.kill(); };
  }, []);
  useFrame(({ pointer, clock }, dt) => {
    const g = group.current!, { open, scroll } = s.current;
    g.rotation.x = damp(g.rotation.x, 0.75 + open * 0.25 + scroll * 0.6 - pointer.y * 0.12, 3, dt);
    g.rotation.z = damp(g.rotation.z, -0.18 - pointer.x * 0.12, 3, dt);
    g.position.y = -0.55 + Math.sin(clock.elapsedTime * 0.5) * 0.04 + scroll * 0.7;
    g.children[0].rotation.y = clock.elapsedTime * 0.06 + (1 - open) * -2.2;
  });
  return <group ref={group} position={[wide ? 1.35 : 0, -0.5, 0]} scale={wide ? 1.15 : 0.92}><Bloom spec={HERO} openness={() => s.current.open - s.current.scroll * 0.25} /></group>;
}

function Stem({ height }: { height: number }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -height, 0), new THREE.Vector3(0.09, -height * 0.5, 0.02), new THREE.Vector3(0, 0, 0)]), 16, 0.025, 8), [height]);
  const leaf = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.2, 0.1, 0.2, 0.42, 0, 0.62); s.bezierCurveTo(-0.14, 0.4, -0.12, 0.12, 0, 0); return new THREE.ShapeGeometry(s, 10); }, []);
  return <><mesh geometry={geo}><meshStandardMaterial color="#5d7048" roughness={0.7} /></mesh>
    {[[-0.7, 0.62], [0.75, 0.45]].map(([r, h]) => <mesh key={r} geometry={leaf} position={[0.07, -height * h, 0]} rotation={[0.3, 0, r]}><meshStandardMaterial color="#6f8557" side={THREE.DoubleSide} roughness={0.6} /></mesh>)}</>;
}
function GardenFlower({ i, on, onPick }: { i: number; on: boolean; onPick: () => void }) {
  const c = categories[i], ref = useRef<THREE.Group>(null), open = useRef(0.2), [hover, setHover] = useState(false);
  useEffect(() => { document.body.style.cursor = hover ? "pointer" : ""; return () => { document.body.style.cursor = ""; }; }, [hover]);
  const y = [0.35, 0.75, 0.2, 0.55, 0.85, 0.3][i];
  useFrame(({ clock }, dt) => {
    open.current = damp(open.current, on ? 1 : hover ? 0.75 : 0.42, 3, dt);
    const g = ref.current!; g.rotation.z = Math.sin(clock.elapsedTime * 0.6 + i * 1.7) * 0.035;
    const s = damp(g.scale.x, on ? 1.18 : 0.92, 4, dt); g.scale.setScalar(s);
    g.position.z = damp(g.position.z, on ? 0.7 : i % 2 ? -0.3 : 0, 4, dt);
  });
  return <group ref={ref} position={[(i - 2.5) * 1.42, y, 0]} onClick={(e) => { e.stopPropagation(); onPick(); }} onPointerOver={(e) => { e.stopPropagation(); setHover(true); }} onPointerOut={() => setHover(false)}>
    <Bloom spec={c.bloom} openness={() => open.current} rotation={[0.85, i, 0]} scale={0.78} /><Stem height={y + 1.9} />
    <mesh visible={false}><sphereGeometry args={[0.72]} /></mesh></group>;
}
function Garden({ active, onPick }: { active: string; onPick: (id: string) => void }) {
  const at = categories.findIndex((c) => c.id === active), narrow = useThree((s) => s.size.width < 760);
  useFrame(({ camera, pointer }, dt) => {
    const x = narrow ? (at - 2.5) * 1.42 : (at - 2.5) * 0.2 + pointer.x * 0.25;
    camera.position.x = damp(camera.position.x, x, 3, dt); camera.position.z = narrow ? 5.2 : 5.9; camera.lookAt(camera.position.x, 0.1, 0);
  });
  return <>{categories.map((c, i) => <GardenFlower key={c.id} i={i} on={i === at} onPick={() => onPick(c.id)} />)}
    <mesh rotation-x={-Math.PI / 2} position-y={-1.75}><circleGeometry args={[6, 64]} /><meshBasicMaterial color="#381730" /></mesh></>;
}

const gold = <meshStandardMaterial color="#d9a24a" metalness={0.95} roughness={0.22} />;
const lacquer = <meshPhysicalMaterial color="#3a1230" roughness={0.25} clearcoat={1} clearcoatRoughness={0.08} />;
function ProductModel({ kind, hex }: { kind: ProductKind; hex: string }) {
  const bullet = useMemo(() => { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.75, 40, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * (1 + p.getX(i) * 1.5)); g.computeVertexNormals(); return g; }, []);
  const profile = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  const oil = useMemo(() => profile([[0, -0.8], [0.42, -0.8], [0.46, -0.74], [0.46, 0], [0.4, 0.2], [0.18, 0.42], [0.14, 0.52], [0.14, 0.62], [0, 0.62]]), []);
  if (kind === "lipstick") return <group><mesh position-y={-0.5}><cylinderGeometry args={[0.32, 0.32, 0.8, 48]} />{lacquer}</mesh><mesh position-y={0.02}><cylinderGeometry args={[0.25, 0.25, 0.32, 48]} />{gold}</mesh><mesh geometry={bullet} position-y={0.42}><meshPhysicalMaterial color={hex} roughness={0.38} clearcoat={0.3} /></mesh></group>;
  if (kind === "compact") return <group rotation-x={0.35}><mesh position-y={-0.35}><cylinderGeometry args={[0.75, 0.75, 0.16, 64]} />{lacquer}</mesh><mesh position-y={-0.26}><cylinderGeometry args={[0.66, 0.66, 0.03, 64]} />{gold}</mesh><mesh position-y={-0.24}><cylinderGeometry args={[0.61, 0.61, 0.03, 64]} /><meshStandardMaterial color={hex} roughness={0.95} /></mesh><group position={[0, 0.33, -0.86]} rotation-x={1.35}><mesh><cylinderGeometry args={[0.75, 0.75, 0.1, 64]} />{lacquer}</mesh><mesh position-y={0.06}><cylinderGeometry args={[0.65, 0.65, 0.02, 64]} /><meshStandardMaterial color="#eef1f6" metalness={1} roughness={0.05} /></mesh></group></group>;
  if (kind === "serum") return <group><mesh position-y={-0.25}><cylinderGeometry args={[0.4, 0.4, 1.05, 48]} /><meshPhysicalMaterial color={hex} transparent opacity={0.62} roughness={0.08} clearcoat={1} /></mesh><mesh position-y={-0.38}><cylinderGeometry args={[0.35, 0.35, 0.74, 48]} /><meshStandardMaterial color={hex} roughness={0.3} /></mesh><mesh position-y={0.38}><cylinderGeometry args={[0.22, 0.22, 0.24, 48]} />{gold}</mesh><mesh position-y={0.68}><capsuleGeometry args={[0.13, 0.28, 8, 24]} />{lacquer}</mesh></group>;
  if (kind === "lacquer") return <group><RoundedBox args={[0.8, 0.72, 0.8]} radius={0.16} smoothness={5} position-y={-0.45}><meshPhysicalMaterial color={hex} roughness={0.12} clearcoat={1} clearcoatRoughness={0.03} /></RoundedBox><mesh position-y={-0.04}><cylinderGeometry args={[0.2, 0.2, 0.12, 40]} />{gold}</mesh><mesh position-y={0.42}><cylinderGeometry args={[0.15, 0.2, 0.82, 40]} />{lacquer}</mesh></group>;
  return <group><mesh><latheGeometry args={[oil, 56]} /><meshPhysicalMaterial color={hex} roughness={0.1} clearcoat={1} side={THREE.DoubleSide} /></mesh><mesh position-y={-0.38}><cylinderGeometry args={[0.468, 0.468, 0.5, 48, 1, true]} /><meshStandardMaterial color="#fbf7fa" roughness={0.8} /></mesh><mesh position-y={0.72}><cylinderGeometry args={[0.19, 0.19, 0.3, 40]} />{lacquer}</mesh></group>;
}
function Products({ items, active, onPick }: Extract<SceneProps, { scene: "products" }>) {
  const ring = useRef<THREE.Group>(null), n = items.length, R = 2.3;
  useFrame(({ clock }, dt) => {
    const g = ring.current!; let to = -(active / n) * Math.PI * 2; to += Math.round((g.rotation.y - to) / (Math.PI * 2)) * Math.PI * 2;
    g.rotation.y = damp(g.rotation.y, to, 3.5, dt);
    g.children.forEach((c, i) => { c.rotation.y = (i / n) * Math.PI * 2 + (i === active ? Math.sin(clock.elapsedTime * 0.6) * 0.5 : 0); const s = damp(c.scale.x, i === active ? 1.12 : 0.72, 4, dt); c.scale.setScalar(s); });
  });
  return <group ref={ring} position={[0, 0.1, -1]}>{items.map((p, i) => { const a = (i / n) * Math.PI * 2; return <group key={i} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} onClick={(e) => { e.stopPropagation(); onPick(i); }}><ProductModel {...p} /><mesh position-y={-1.02}><cylinderGeometry args={[0.85, 0.85, 0.16, 56]} /><meshStandardMaterial color="#f3b9cc" roughness={0.7} /></mesh></group>; })}</group>;
}

const VIEWS: Record<string, [[number, number, number], [number, number, number]]> = {
  entrance: [[0, 2.7, 8.6], [0, 1, 0]], hair: [[-0.6, 1.9, 2.6], [-3.4, 1.35, -1.6]], nails: [[1.9, 2, 3.8], [2.7, 0.8, 0.8]], skin: [[1.3, 1.9, 0.9], [3.7, 0.8, -2.4]], bridal: [[-0.2, 1.7, 1], [0, 1.45, -4]],
};
function Salon({ station }: { station: string }) {
  const look = useRef(new THREE.Vector3(0, 1, 0)), to = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, pointer, size }, dt) => {
    const [p, t] = VIEWS[station], back = size.width < size.height ? 1.35 : 1;
    camera.position.set(damp(camera.position.x, t[0] + (p[0] - t[0]) * back + pointer.x * 0.25, 2.2, dt), damp(camera.position.y, p[1] + pointer.y * 0.12, 2.2, dt), damp(camera.position.z, t[2] + (p[2] - t[2]) * back, 2.2, dt));
    look.current.lerp(to.set(...t), 1 - Math.exp(-2.4 * dt)); camera.lookAt(look.current);
  });
  const M = (color: string, r = 0.8) => <meshStandardMaterial color={color} roughness={r} />;
  const mirror = <meshStandardMaterial color="#dfe6ef" metalness={0.35} roughness={0.12} />;
  const arch = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h - w); s.absarc(0, h - w, w, Math.PI, 0, true); s.lineTo(w, 0); return s; };
  const big = useMemo(() => arch(0.56, 1.9), []), small = useMemo(() => arch(0.49, 1.8), []);
  const Chair = (p: { x: number; z: number; ry?: number; c?: string }) => <group position={[p.x, 0, p.z]} rotation-y={p.ry ?? 0}><mesh position-y={0.03} castShadow><cylinderGeometry args={[0.3, 0.32, 0.05, 32]} />{gold}</mesh><mesh position-y={0.25}><cylinderGeometry args={[0.05, 0.05, 0.4, 16]} />{gold}</mesh><RoundedBox args={[0.68, 0.18, 0.64]} radius={0.08} position-y={0.52} castShadow>{M(p.c ?? "#8a1550", 0.55)}</RoundedBox><RoundedBox args={[0.68, 0.72, 0.15]} radius={0.07} position={[0, 0.92, 0.28]} rotation-x={0.12} castShadow>{M(p.c ?? "#8a1550", 0.55)}</RoundedBox></group>;
  return <group>
    <directionalLight position={[4, 7, 6]} intensity={1.3} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0005} shadow-normalBias={0.04} />
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[11, 11]} />{M("#c98fa5", 0.45)}</mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 1.6]} receiveShadow><circleGeometry args={[1.5, 64]} />{M("#8a1550", 0.95)}</mesh>
    <mesh position={[0, 2, -5]} receiveShadow><boxGeometry args={[11, 4, 0.1]} />{M("#efd3de")}</mesh>
    <mesh position={[-5.2, 2, 0]} receiveShadow><boxGeometry args={[0.1, 4, 10]} />{M("#6e1a48")}</mesh>
    <mesh position={[5.2, 2, 0]} receiveShadow><boxGeometry args={[0.1, 4, 10]} />{M("#e8b9c9")}</mesh>
    {[-3.4, -1.6, 0.2].map((z) => <group key={z} position={[-5.1, 0, z]} rotation-y={Math.PI / 2}><mesh position={[0, 0.8, 0.02]}><shapeGeometry args={[big, 32]} />{gold}</mesh><mesh position={[0, 0.85, 0.04]}><shapeGeometry args={[small, 32]} />{mirror}</mesh><mesh position={[0, 0.74, 0.24]} castShadow><boxGeometry args={[1.3, 0.07, 0.44]} />{M("#fbf0f4", 0.4)}</mesh>{[-0.68, 0.68].map((x) => <mesh key={x} position={[x, 1.75, 0.08]}><capsuleGeometry args={[0.035, 0.7, 6, 12]} /><meshStandardMaterial color="#fff" emissive="#ffe0b8" emissiveIntensity={1.4} /></mesh>)}</group>)}
    {[-3.4, -1.6, 0.2].map((z) => <Chair key={z} x={-3.7} z={z} ry={Math.PI / 2} />)}
    <group position={[2.7, 0, 0.9]}><RoundedBox args={[2.6, 0.08, 0.75]} radius={0.04} position-y={0.78} castShadow>{M("#fbf0f4", 0.35)}</RoundedBox>{[-1.05, 1.05].map((x) => <mesh key={x} position={[x, 0.38, 0]}><cylinderGeometry args={[0.05, 0.16, 0.76, 24]} />{gold}</mesh>)}{["#d6246e", "#3a1230", "#e9a23b", "#4c5b3f", "#e0567f", "#7a1240", "#6a4aa0"].map((c, i) => <mesh key={c} position={[-0.75 + i * 0.25, 0.9, -0.15]} castShadow><cylinderGeometry args={[0.055, 0.065, 0.16, 20]} /><meshPhysicalMaterial color={c} clearcoat={1} roughness={0.15} /></mesh>)}</group>
    <Chair x={2} z={1.75} c="#e0567f" /><Chair x={3.4} z={1.75} c="#e0567f" />
    <group position={[3.8, 0, -2.6]}><RoundedBox args={[0.95, 0.42, 2.1]} radius={0.12} position-y={0.5} castShadow>{M("#fbf0f4")}</RoundedBox><RoundedBox args={[0.98, 0.14, 1.3]} radius={0.06} position={[0, 0.72, 0.36]} castShadow>{M("#8fa06c", 0.9)}</RoundedBox><RoundedBox args={[0.6, 0.16, 0.4]} radius={0.08} position={[0, 0.78, -0.75]}>{M("#fff")}</RoundedBox></group>
    {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[2.35 + (i % 2) * 0.07, 1.65, -4.7 + i * 0.13]} castShadow><cylinderGeometry args={[0.085, 0.1, 3.3, 10]} />{M("#e0567f", 0.95)}</mesh>)}
    <group position={[0, 0, -4]}><mesh position-y={0.11} receiveShadow castShadow><cylinderGeometry args={[1.35, 1.4, 0.22, 64]} />{M("#fbf0f4", 0.5)}</mesh><mesh position={[0, 1.75, -0.86]}><torusGeometry args={[1.02, 0.06, 16, 72]} />{gold}</mesh><mesh position={[0, 1.75, -0.88]}><circleGeometry args={[1, 64]} />{mirror}</mesh></group>
    {([["bridal", -1.7, -4, 1], ["makeup", 1.65, -4, 0.8], ["hair", -4.4, 2.6, 1.1], ["nails", 4.4, 2.9, 1.1]] as const).map(([id, x, z, s]) => <group key={id} position={[x, 0, z]}><mesh position-y={0.3} castShadow><cylinderGeometry args={[0.24, 0.15, 0.6, 24]} />{M("#4c5b3f", 0.5)}</mesh><Bloom spec={categories.find((c) => c.id === id)!.bloom} openness={() => 0.9} position-y={0.65} scale={0.62 * s} /></group>)}
    {[-2, 0, 2].map((x) => <group key={x} position={[x, 3.1, 0.4]}><mesh><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color="#fff" emissive="#ffd9a8" emissiveIntensity={1.2} /></mesh><mesh position-y={0.7}><cylinderGeometry args={[0.012, 0.012, 1.1]} />{gold}</mesh></group>)}
  </group>;
}

export default function Scenes(p: SceneProps & { running: boolean; label: string }) {
  const [dpr, setDpr] = useState(1.5);
  const cam = p.scene === "salon" ? { position: [0, 2.9, 10.5] as const, fov: 45 } : p.scene === "garden" ? { position: [0, 0.8, 7.2] as const, fov: 38 } : p.scene === "hero" ? { position: [0, 0.4, 5] as const, fov: 40 } : { position: [0, 0.7, p.scene === "products" ? 7.6 : 5.6] as const, fov: 34 };
  let content: ReactNode;
  if (p.scene === "hero") content = <Hero />;
  else if (p.scene === "garden") content = <Garden active={p.active} onPick={p.onPick} />;
  else if (p.scene === "products") content = <Products {...p} />;
  else if (p.scene === "salon") content = <Salon station={p.station} />;
  else content = <PresentationControls global={false} cursor snap={false} speed={1.4} polar={[-0.3, 0.5]} azimuth={[-Infinity, Infinity]}><group scale={p.kind === "compact" ? 1.02 : 1.25} rotation={[0.12, -0.4, 0]}><ProductModel kind={p.kind} hex={p.hex} /></group></PresentationControls>;
  return (
    <Canvas flat dpr={[1, dpr]} shadows={p.scene === "salon"} frameloop={p.running ? "always" : "never"} camera={{ position: [...cam.position], fov: cam.fov }} gl={{ antialias: true, alpha: true }} aria-label={p.label} role="img" style={{ touchAction: "pan-y" }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} /><Lights />{content}
    </Canvas>
  );
}
