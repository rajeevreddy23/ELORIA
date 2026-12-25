import * as THREE from 'three';

/** Original procedural flowers. Each petal is a small grid whose vertices are recomputed as the flower opens. */
export type Species = 'rose' | 'lotus' | 'dahlia' | 'tulip' | 'cosmos';
type Petal = { az: number; size: number; closed: number; tilt: number; curl: number; width: number; lift: number; r0: number; delay: number; seed: number };
type Kind = { petals: () => Petal[]; shape: (v: number) => number; cup: number; ruffle: number; colours: [string, string, string] };
const G = 2.39996, TAU = Math.PI * 2;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep;

const KINDS: Record<Exclude<Species, 'rose'>, Kind> = {
  lotus: { colours: ['#e58fa3', '#f7cfd3', '#fff3ee'], cup: 0.5, ruffle: 0.01, shape: v => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.72) * (1 - 0.18 * v),
    petals: () => Array.from({ length: 26 }, (_, i) => { const k = i / 25; return { az: i * G, size: lerp(0.72, 1.12, k), closed: 0.06 + k * 0.1, tilt: lerp(0.18, 1.28, k), curl: lerp(-0.25, -0.75, k), width: lerp(0.17, 0.27, k), lift: -k * 0.07, r0: lerp(0.09, 0.14, k), delay: 1 - k, seed: i }; }) },
  dahlia: { colours: ['#7d5b9a', '#b99bd0', '#ead9f2'], cup: 0.95, ruffle: 0, shape: v => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.62),
    petals: () => Array.from({ length: 92 }, (_, i) => { const k = i / 91; return { az: i * G, size: lerp(0.16, 0.86, Math.pow(k, 0.72)), closed: 0.02 + k * 0.28, tilt: lerp(0.08, 1.62, Math.pow(k, 0.8)), curl: lerp(-0.5, -0.32, k), width: lerp(0.05, 0.125, k), lift: lerp(0.26, -0.06, k), r0: lerp(0.02, 0.17, Math.sqrt(k)), delay: 1 - k, seed: i }; }) },
  tulip: { colours: ['#b8486a', '#ec9fae', '#fbe0da'], cup: 0.62, ruffle: 0.014, shape: v => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62)), 0.6) * (1 - 0.1 * v),
    petals: () => Array.from({ length: 6 }, (_, i) => ({ az: (i * TAU) / 3 + (i > 2 ? Math.PI / 3 : 0), size: 1.12, closed: 0.42, tilt: i > 2 ? 0.82 : 0.68, curl: i > 2 ? -0.95 : -0.85, width: 0.42, lift: 0, r0: 0.03, delay: i > 2 ? 0 : 0.3, seed: i })) },
  cosmos: { colours: ['#c98b4e', '#f3d3a6', '#fff6e6'], cup: 0.16, ruffle: 0.03, shape: v => Math.pow(v, 0.55) * (v > 0.86 ? 1 - Math.pow((v - 0.86) / 0.14, 2.4) * 0.42 : 1),
    petals: () => Array.from({ length: 16 }, (_, i) => ({ az: (i * TAU) / 8 + (i > 7 ? TAU / 16 : 0), size: i > 7 ? 0.98 : 0.84, closed: 0.12, tilt: i > 7 ? 1.38 : 1.12, curl: i > 7 ? 0.22 : 0.12, width: 0.27, lift: i > 7 ? -0.015 : 0.02, r0: 0.09, delay: i > 7 ? 0 : 0.4, seed: i })) },
};
export const PALETTE: Record<Species, [string, string, string]> = { rose: ['#841b3b', '#d35f74', '#f3b5b0'], lotus: KINDS.lotus.colours, dahlia: KINDS.dahlia.colours, tulip: KINDS.tulip.colours, cosmos: KINDS.cosmos.colours };

export class FlowerGeometry extends THREE.BufferGeometry {
  private nu: number; private nv: number; private petals: Petal[] = []; private count: number; private last = -1;
  constructor(public species: Species, detail = 1, colours = PALETTE[species]) {
    super();
    const rose = species === 'rose';
    this.nu = Math.max(6, Math.round((rose ? 18 : species === 'dahlia' ? 6 : 12) * detail)); this.nv = Math.max(6, Math.round((rose ? 20 : species === 'dahlia' ? 9 : 16) * detail));
    if (!rose) this.petals = KINDS[species].petals();
    this.count = rose ? 38 : this.petals.length;
    const { nu, nv, count } = this, per = (nu + 1) * (nv + 1), n = per * count;
    const col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [];
    const [deep, mid, pale] = colours.map(c => new THREE.Color(c)), c = new THREE.Color();
    for (let p = 0; p < count; p++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = p * per + j * (nu + 1) + i, v = j / nv, u = (i / nu) * 2 - 1, layer = p / count;
      const inner = rose ? 1 - layer : species === 'dahlia' ? 1 - layer : 0;
      const t = clamp(Math.pow(v, 1.15) - inner * 0.22 + (rnd(p) - 0.5) * 0.16, 0, 1);
      c.copy(deep).lerp(mid, ss(t, 0, 0.55)).lerp(pale, ss(t, 0.45, 1.02));
      const shade = lerp(0.5, 1, ss(v, 0, 0.5)) * (1 - 0.1 * inner) * (1 - 0.05 * Math.abs(u));
      col.set([c.r * shade, c.g * shade, c.b * shade], k * 3); uv.set([(u + 1) / 2 + p * 0.37, v], k * 2);
      if (i < nu && j < nv) { const a = k, b = k + 1, d = k + nu + 1; idx.push(a, d, b, b, d, d + 1); }
    }
    this.setIndex(idx);
    this.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.setOpen(1);
    this.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.3, 0), 1.6);
  }
  /** 0 is a closed bud, 1 is full bloom. Skips work when nothing visible has changed. */
  setOpen(open: number) {
    if (Math.abs(open - this.last) < 0.0012) return;
    this.last = open;
    if (this.species === 'rose') this.rose(open); else this.radial(open);
    this.attributes.position.needsUpdate = true; this.computeVertexNormals();
  }
  /** Garden rose. Heart petals wrap each other in a tight spiral; outer petals open into a bowl and roll back at the lip. */
  private rose(open: number) {
    const { nu, nv, count } = this, a = this.attributes.position.array as Float32Array; let n = 0;
    for (let p = 0; p < count; p++) {
      const k = 1 - p / (count - 1), t = clamp(open * 1.5 - (1 - k) * 0.5, 0, 1), e = t * t * (3 - 2 * t), j1 = rnd(p) - 0.5, j2 = rnd(p + 70) - 0.5;
      const R = lerp(0.035 + 0.17 * k, 0.045 + 0.86 * Math.pow(k, 0.92), e) * (1 + j1 * 0.08), H = lerp(0.86 - 0.16 * k, 0.7 - 0.36 * k * k, e) * (1 + j2 * 0.1);
      const aw = lerp(2.5, 0.92, Math.pow(k, 0.55)), roll = k * e, az = p * G + j2 * 0.2, tip = 0.05 * k;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const v = j / nv, u = (i / nu) * 2 - 1, au = Math.abs(u), s = v * (1 - lerp(0.28, 0.42, k) * Math.pow(au, 2.5) + tip * Math.max(0, 1 - au * 5) * v);
        const q = Math.max(0, s - 0.62) / 0.38, wave = Math.sin(u * 5 + p * 1.9) * 0.022 * q * (0.3 + k) * e;
        const r = R * Math.pow(Math.sin(Math.min(1, s * 1.18) * Math.PI / 2), 0.85) * (1 + 0.13 * u * (1 - 0.5 * k)) + (0.3 * roll - 0.035 * (1 - k)) * q * q + wave;
        const h = H * Math.pow(s, 1.45) - 0.2 * roll * q * q * q + wave * 0.8 - 0.1 * k * e, th = az + u * aw * lerp(0.5, 1, ss(v, 0, 0.55));
        a[n++] = r * Math.sin(th); a[n++] = h; a[n++] = r * Math.cos(th);
      }
    }
  }
  private radial(open: number) {
    const kind = KINDS[this.species as Exclude<Species, 'rose'>], { nu, nv } = this, a = this.attributes.position.array as Float32Array; let k = 0;
    for (const p of this.petals) {
      const t = clamp(open * 1.5 - p.delay * 0.5, 0, 1), e = t * t * (3 - 2 * t);
      const tilt = lerp(p.closed, p.tilt + (rnd(p.seed) - 0.5) * 0.12, e), curl = lerp(-0.35, p.curl, e) || 0.001, L = p.size * lerp(0.72, 1, e) * (1 + (rnd(p.seed + 40) - 0.5) * 0.08);
      const W = p.width * lerp(0.62, 1, e), az = p.az + (rnd(p.seed + 9) - 0.5) * 0.09, sa = Math.sin(az), ca = Math.cos(az);
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, ang = tilt + curl * v;
        const r = p.r0 + L * (Math.cos(tilt) - Math.cos(ang)) / curl, y = p.lift + L * (Math.sin(ang) - Math.sin(tilt)) / curl, w = W * kind.shape(clamp(v, 0.02, 0.995));
        for (let i = 0; i <= nu; i++) {
          const u = (i / nu) * 2 - 1, off = kind.cup * w * u * u * lerp(1.7, 1, e) + kind.ruffle * Math.sin(u * 7 + p.seed) * v * v - 0.02 * (1 - Math.abs(u)) * Math.sin(v * Math.PI);
          const rr = r - Math.cos(ang) * off, yy = y + Math.sin(ang) * off, side = u * w;
          a[k++] = rr * sa + side * ca; a[k++] = yy; a[k++] = rr * ca - side * sa;
        }
      }
    }
  }
}

let veins: THREE.CanvasTexture | null = null;
/** Fine lengthwise veins, shared by every petal as a bump map. */
export function veinTexture() {
  if (veins) return veins;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d')!;
  x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 130; i++) { const s = rnd(i) * 256, l = 100 + rnd(i + 5) * 60; x.strokeStyle = `rgba(${rnd(i + 1) > 0.5 ? 255 : 0},${rnd(i + 1) > 0.5 ? 255 : 0},${rnd(i + 1) > 0.5 ? 255 : 0},${0.05 + rnd(i + 2) * 0.1})`; x.lineWidth = 0.6 + rnd(i + 3) * 1.6; x.beginPath(); x.moveTo(s, 256); x.bezierCurveTo(s + (rnd(i + 6) - 0.5) * 10, 256 - l * 0.4, s + (s - 128) * 0.1, 256 - l, s + (s - 128) * 0.16, 0); x.stroke(); }
  veins = new THREE.CanvasTexture(c); veins.wrapS = THREE.RepeatWrapping; veins.wrapT = THREE.ClampToEdgeWrapping; veins.anisotropy = 4;
  return veins;
}
/** One loose petal, gently cupped, for the falling petals. */
export function loosePetal() {
  const g = new THREE.PlaneGeometry(1, 1.15, 8, 9), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) / 1.15 + 0.5, w = Math.pow(Math.sin(Math.PI * Math.pow(clamp(v, 0.03, 0.98), 0.62)), 0.6); p.setXYZ(i, u * w * 0.5, (v - 0.5) * 1.1, 0.3 * (u * w) ** 2 + 0.32 * (v - 0.4) ** 2); }
  g.computeVertexNormals(); return g;
}
