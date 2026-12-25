"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefs } from "@/lib/client";
import type { SceneProps } from "./three/scenes";
const Scenes = dynamic(() => import("./three/scenes"), { ssr: false });

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? this.props.fallback : this.props.children; }
}
let webgl: boolean | undefined;
const hasWebGL = () => { if (webgl === undefined) { try { const g = document.createElement("canvas").getContext("webgl2"); webgl = Boolean(g); g?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { webgl = false; } } return webgl; };

/** Shows the 3D scene when the device can run it, and the flat drawing for everyone else. Pauses when off screen. */
export function Stage({ fallback, label, className, ...scene }: SceneProps & { fallback: ReactNode; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null), flat = usePrefs((s) => s.flat);
  const [can, setCan] = useState(false), [near, setNear] = useState(false), [seen, setSeen] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => setCan(!m.matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData && hasWebGL());
    check(); m.addEventListener("change", check);
    const io = new IntersectionObserver(([e]) => { setNear(e.isIntersecting); if (e.isIntersecting) setSeen(true); }, { rootMargin: "120px" });
    io.observe(box.current!);
    return () => { m.removeEventListener("change", check); io.disconnect(); };
  }, []);
  return <div ref={box} className={className}>{can && seen && !flat ? <Guard fallback={fallback}><Scenes {...scene} running={near} label={label} /></Guard> : fallback}</div>;
}
