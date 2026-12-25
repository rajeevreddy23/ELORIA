'use client';
import { Canvas, type CanvasProps } from '@react-three/fiber';
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { useTier, type Tier } from './quality';

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? this.props.fallback : this.props.children; } }
/** A canvas that exists only near the viewport, pauses when hidden, and falls back to a still picture. */
export function Stage({ children, fallback, className = '', label, onReady, ...rest }: Omit<CanvasProps, 'children' | 'fallback'> & { children: (tier: Tier) => ReactNode; fallback: ReactNode; label: string; onReady?: () => void }) {
  const tier = useTier(), box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [seen, setSeen] = useState(false), [lost, setLost] = useState(false);
  useEffect(() => { const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '500px 0px' }), b = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); a.observe(box.current!); b.observe(box.current!); return () => { a.disconnect(); b.disconnect(); }; }, []);
  const live = tier && tier !== 'off' && near && !lost;
  return <div ref={box} className={className} role="img" aria-label={label}>
    {live ? <Guard fallback={fallback}><Canvas dpr={tier === 'high' ? [1, 1.75] : [1, 1.4]} frameloop={seen ? 'always' : 'never'} shadows={tier === 'high' ? 'percentage' : false}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} {...rest}
      onCreated={s => { s.gl.domElement.addEventListener('webglcontextlost', () => setLost(true)); requestAnimationFrame(() => onReady?.()); }}><Suspense fallback={null}>{children(tier)}</Suspense></Canvas></Guard>
      : tier === 'off' || lost ? fallback : null}
  </div>;
}
