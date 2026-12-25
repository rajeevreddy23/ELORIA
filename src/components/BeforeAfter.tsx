'use client';
import { useEffect, useRef, useState } from 'react';
import { demoFace, render, LIGHTS, type Face, type Look } from '@/lib/makeup';

export type Mode = 'slide' | 'side' | 'after';
const Light = ({ css }: { css: string }) => css ? <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-soft-light" style={{ background: css }} /> : null;
/** Before and after of one face. Drag, use the arrow keys, or show both side by side. */
export function Compare({ face, look, light = 'day', mode = 'slide', label, after }: { face: Face; look: Look; light?: string; mode?: Mode; label: string; after?: string | null }) {
  const a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null), [at, set] = useState(52), css = LIGHTS.find(l => l[0] === light)?.[2] ?? '';
  useEffect(() => { if (b.current) render(b.current, face, {}); }, [face, mode]);
  useEffect(() => { const c = a.current; if (!c) return; const f = requestAnimationFrame(() => render(c, face, look)); return () => cancelAnimationFrame(f); }, [face, look, mode, after]);
  const ratio = { aspectRatio: `${face.width} / ${face.height}` };
  const tag = (t: string, side: string) => <span className={`absolute bottom-3 ${side} rounded-full bg-plum/80 px-3 py-1 text-sm text-pearl`}>{t}</span>;
  const done = after ? <img src={after} alt={`${label}, after`} className="block h-full w-full object-cover" /> : <canvas ref={a} className="block h-full w-full" role="img" aria-label={`${label}, with the look`} />;
  if (mode === 'side') return <div className="grid grid-cols-2 gap-2"><figure className="relative overflow-hidden rounded-2xl" style={ratio}><canvas ref={b} className="block h-full w-full" role="img" aria-label={`${label}, before`} /><Light css={css} />{tag('Before', 'left-3')}</figure><figure className="relative overflow-hidden rounded-2xl" style={ratio}>{done}<Light css={css} />{tag('After', 'right-3')}</figure></div>;
  return <figure className="group relative mx-auto w-full select-none overflow-hidden rounded-[28px_6px_28px_6px] bg-blush" style={ratio}>
    <div className="absolute inset-0">{done}</div>
    {mode === 'slide' && <><div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}><canvas ref={b} className="block h-full w-full" role="img" aria-label={`${label}, before`} /></div></>}
    <Light css={css} />
    {mode === 'slide' && <><input type="range" min={0} max={100} value={at} onChange={e => set(+e.target.value)} aria-label={`Compare before and after: ${label}`} className="compare absolute inset-0 h-full w-full" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-pearl shadow" style={{ left: `${at}%` }}><span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-pearl text-plum shadow-soft group-has-[:focus-visible]:ring-4 group-has-[:focus-visible]:ring-dustydeep">‹›</span></span>
      {tag('Before', 'left-3')}{tag('After', 'right-3')}</>}
  </figure>;
}
/** A compare view of a prepared demo model, loaded when it scrolls near. */
export function DemoCompare({ model, look, label, sweep = false }: { model: string; look: Look; label: string; sweep?: boolean }) {
  const box = useRef<HTMLDivElement>(null), [face, set] = useState<Face | null>(null), [error, setError] = useState('');
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); demoFace(model).then(set, x => setError(x.message)); } }, { rootMargin: '600px' }); io.observe(box.current!); return () => io.disconnect(); }, [model]);
  return <div ref={box} className="text-ink">{face ? <Compare face={face} look={look} label={label} /> : <div className="soft grid aspect-[4/5] place-items-center bg-blush"><p className="p-6 text-center">{error || 'Preparing the preview'}</p></div>}</div>;
}
