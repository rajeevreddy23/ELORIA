"use client";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { BloomSpec } from "@/lib/content";

function petalGeometry({ width, curl }: BloomSpec) {
  const U = 24, V = 10, pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
    const u = i / U, v = (j / V) * 2 - 1;
    const w = (width / 2) * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.965 + 0.02, 1.25)), 0.62);
    const ruffle = Math.sin(v * 4 + u * 3) * 0.012 * u * u * Math.sin(Math.PI * u);
    pos.push(v * w, u, curl * (0.16 * Math.sin(Math.PI * u) - 0.1 * u * u) - 0.3 * w * v * v + ruffle);
    const g = 0.5 + 0.5 * Math.pow(u, 0.8) - 0.1 * (1 - Math.abs(v)) * u; col.push(g, g, g);
    if (i < U && j < V) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** A flower built from one petal repeated at the golden angle. `openness` runs from bud (0) to full bloom (1). */
export function Bloom({ spec, openness, ...props }: { spec: BloomSpec; openness: () => number } & ThreeElements["group"]) {
  const mesh = useRef<THREE.InstancedMesh>(null), last = useRef(-1);
  const geometry = useMemo(() => petalGeometry(spec), [spec]);
  const tmp = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color(), a: new THREE.Color(spec.inner), b: new THREE.Color(spec.outer) }), [spec]);
  useLayoutEffect(() => {
    for (let i = 0; i < spec.petals; i++) mesh.current!.setColorAt(i, tmp.c.lerpColors(tmp.a, tmp.b, Math.pow(i / (spec.petals - 1), 0.6)));
    mesh.current!.instanceColor!.needsUpdate = true; last.current = -1;
    return () => geometry.dispose();
  }, [spec, tmp, geometry]);
  useFrame(() => {
    const open = openness();
    if (Math.abs(open - last.current) < 0.0015) return;
    last.current = open;
    const { o } = tmp;
    o.rotation.order = "YXZ";
    for (let i = 0; i < spec.petals; i++) {
      const t = i / (spec.petals - 1), r = 0.05 + 0.12 * t, az = i * 2.39996;
      const tilt = 0.08 + 0.12 * t + open * spec.open * (0.22 + 1.4 * Math.pow(t, 0.8));
      o.position.set(Math.sin(az) * r, 0.06 * (1 - t), Math.cos(az) * r);
      o.rotation.set(tilt, az, Math.sin(i * 7.3) * 0.08);
      const s = spec.length * (0.42 + 0.62 * Math.sqrt(t)); o.scale.set(s, s, s); o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group {...props}>
      <instancedMesh ref={mesh} args={[geometry, undefined, spec.petals]} frustumCulled={false}>
        <meshPhysicalMaterial vertexColors side={THREE.DoubleSide} roughness={0.55} clearcoat={0.25} clearcoatRoughness={0.4} envMapIntensity={0.4} emissive={spec.outer} emissiveIntensity={0.16} />
      </instancedMesh>
      <mesh position={[0, 0.08, 0]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#e9a23b" roughness={0.8} /></mesh>
    </group>
  );
}
