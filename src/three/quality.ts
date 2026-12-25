'use client';
import { useEffect, useState } from 'react';
export type Tier = 'off' | 'low' | 'high';
/** 'off' shows the still image instead: no WebGL2, a software renderer, or the guest asked for less motion or data. */
export function detectTier(): Tier {
  const force = new URLSearchParams(location.search).get('3d'); if (force === 'off' || force === 'low' || force === 'high') return force;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as any).connection?.saveData) return 'off';
  try {
    const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return 'off';
    const info = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 'off';
  } catch { return 'off'; }
  return matchMedia('(max-width: 900px), (pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) < 5 ? 'low' : 'high';
}
export function useTier() { const [t, set] = useState<Tier | null>(null); useEffect(() => set(detectTier()), []); return t; }
