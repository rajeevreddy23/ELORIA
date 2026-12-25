'use client';
import { Canvas } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { Flower, Studio } from '@/three/parts';
import { ProductModel } from '@/three/products';
export default function Render() {
  const [p, set] = useState<URLSearchParams | null>(null); useEffect(() => { document.documentElement.style.background = document.body.style.background = 'transparent'; set(new URLSearchParams(location.search)); }, []); if (!p) return null;
  const flower = p.get('flower') as any, open = Number(p.get('open') ?? 1), tilt = Number(p.get('tilt') ?? 0.75);
  return <div style={{ position: 'fixed', inset: 0, zIndex: 9999 }}><Canvas shadows gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }} dpr={2} camera={{ position: [0, 0, flower ? 5.2 : 4.6], fov: 28 }}><Studio /><ambientLight intensity={0.35} /><directionalLight position={[-3, 5, 4]} intensity={2.2} color="#fff0e0" castShadow shadow-mapSize={2048} shadow-bias={-0.0005} shadow-normalBias={0.02} />
    {flower ? <Flower species={flower} open={open} detail={1.8} stem={p.get('stem') === '1'} rotation={[tilt, 0.4, 0]} position={[0, p.get('stem') === '1' ? 0.9 : -0.12, 0]} scale={p.get('stem') === '1' ? 0.72 : 1} /> : <ProductModel kind={p.get('product') as any} colour={'#' + p.get('colour')} fine={false} rotation={[0.12, -0.45, 0]} />}
  </Canvas></div>;
}
