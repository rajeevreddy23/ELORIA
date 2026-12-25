import type { BloomSpec } from "@/lib/content";
const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const n = (x: number) => x.toFixed(2);
/** The flat version of the 3D bloom, drawn from the same numbers. */
export function BloomSvg({ spec, className }: { spec: BloomSpec; className?: string }) {
  const count = Math.min(spec.petals, 44);
  return (
    <svg viewBox="-110 -110 220 220" className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, k) => {
        const t = 1 - k / Math.max(count - 1, 1);
        const len = (30 + 72 * Math.sqrt(t)) * (0.55 + spec.length * 0.45), w = len * spec.width * 0.62;
        const c = mix(spec.inner, spec.outer, t);
        return <path key={k} d={`M0 0C${n(-w)} ${n(-len * 0.35)} ${n(-w * 0.9)} ${n(-len * 0.92)} 0 ${n(-len)}C${n(w * 0.9)} ${n(-len * 0.92)} ${n(w)} ${n(-len * 0.35)} 0 0Z`} fill={c} stroke={mix(c, "#2a1022", 0.28)} strokeWidth=".7" transform={`rotate(${n(k * 137.508)})`} />;
      })}
      <circle r="6" fill={mix(spec.inner, "#e9a23b", 0.6)} />
    </svg>
  );
}
