import type { Look } from "@/lib/content";
import { useId } from "react";
const shade = (h: string, f: number) => "#" + [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, "0"); }).join("");

/** An illustration, not a photograph and not an AI result. Every colour comes straight from the look. */
export function Portrait({ look: l, bare = false, className, title }: { look: Look; bare?: boolean; className?: string; title?: string }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const s = l.skin, lo = shade(s, -0.16), lo2 = shade(s, -0.32), hi = shade(s, 0.16);
  const h = l.hair, hHi = shade(h, 0.16), hLo = shade(h, -0.35), gold = "#e0a83f";
  const lip = shade(s, -0.22), lipA = bare ? 0 : l.lipAmount, eyeA = bare ? 0 : l.eyeAmount, cheekA = bare ? 0 : l.cheekAmount, liner = !bare && l.liner;
  const eye = (flip: boolean) => (
    <g transform={flip ? "translate(400 0) scale(-1 1)" : undefined}>
      <path d="M126 222C132 192 172 186 190 214C178 204 146 202 126 222Z" fill={l.eye} opacity={eyeA} filter={`url(#b${id})`} />
      <path d="M130 222C140 203 172 199 187 221C172 209 146 210 130 222Z" fill={l.eye} opacity={eyeA * 0.95} />
      <path d="M130 224C142 208 170 205 187 226C172 239 146 239 130 224Z" fill="#fdf6f1" />
      <clipPath id={`e${id}${flip ? 1 : 0}`}><path d="M130 224C142 208 170 205 187 226C172 239 146 239 130 224Z" /></clipPath>
      <g clipPath={`url(#e${id}${flip ? 1 : 0})`}><circle cx="160" cy="222" r="13.5" fill="#3d2317" /><circle cx="160" cy="222" r="6" fill="#120a08" /><circle cx={flip ? 156 : 164} cy="216.500" r="3.200" fill="#fff" /><path d="M126 214C142 203 172 201 190 220V212C172 194 142 196 126 208Z" fill="#000" opacity=".18" /></g>
      <path d={liner ? "M187 226C170 203 141 206 130 224C125 224 119 219 114 211C119 215 124 217 129 216C142 200 172 198 187 226Z" : "M187 226C170 204 142 207 130 224C141 203 172 201 187 226Z"} fill="#1a0d10" />
      {[[134, 215, 125, 205], [141, 210, 134, 198], [150, 206, 146, 193]].map(([a, b, c, d]) => <path key={a} d={`M${a} ${b}Q${(a + c) / 2 + 1} ${d + 5} ${c} ${d}`} stroke="#1a0d10" strokeWidth={liner ? 2.2 : 1.2} fill="none" strokeLinecap="round" opacity={liner ? 1 : 0.6} />)}
      <path d="M135 230C148 240 170 240 183 230" stroke={lo2} strokeWidth="1.200" fill="none" opacity=".6" />
      <path d="M119 189C136 170 166 169 189 184C166 177 140 178 121 192Z" fill={shade(h, h === "#B27B3C" ? -0.45 : -0.1)} />
    </g>
  );
  return (
    <svg viewBox="0 0 400 480" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <filter id={`b${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id={`c${id}`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12" /></filter>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hHi} /><stop offset=".5" stopColor={h} /><stop offset="1" stopColor={hLo} /></linearGradient>
        <linearGradient id={`f${id}`} x1="0" x2="1"><stop offset="0" stopColor={hi} /><stop offset=".55" stopColor={s} /><stop offset="1" stopColor={lo} /></linearGradient>
        <clipPath id={`k${id}`}><path d="M112 196C112 120 150 96 200 96S288 120 288 196C288 262 262 330 200 346C138 330 112 262 112 196Z" /></clipPath>
      </defs>
      {l.hairStyle === "waves" && <path d="M200 52C100 48 76 120 82 200C86 252 58 282 62 336C66 384 92 392 84 440H156V300H244V440H320C308 392 336 380 338 332C340 282 314 252 318 200C324 120 300 48 200 52Z" fill={`url(#h${id})`} />}
      {l.hairStyle === "bob" && <path d="M200 54C104 50 84 118 84 200C84 262 76 300 82 336C110 346 140 340 158 326H242C260 340 290 346 318 336C324 300 316 262 316 200C316 118 296 50 200 54Z" fill={`url(#h${id})`} />}
      {(l.hairStyle === "bun" || l.hairStyle === "braid") && <path d="M200 60C116 58 96 122 98 200C99 240 110 262 122 280H278C290 262 301 240 302 200C304 122 284 58 200 60Z" fill={`url(#h${id})`} />}
      {l.hairStyle === "bun" && <g><ellipse cx="200" cy="50" rx="52" ry="38" fill={`url(#h${id})`} /><path d="M156 48C176 24 224 24 244 48M162 62C184 42 216 42 238 62" stroke={hHi} strokeWidth="2.500" fill="none" opacity=".6" /></g>}
      <path d="M164 300V372C150 398 92 402 56 438C46 450 42 466 40 480H360C358 466 354 450 344 438C308 402 250 398 236 372V300Z" fill={s} />
      <path d="M164 326C182 352 222 352 236 324V366C216 388 184 382 164 350Z" fill={lo2} opacity=".45" />
      <path d="M40 480C44 452 66 434 98 422C130 460 270 460 302 422C334 434 356 452 360 480Z" fill="#8a1550" /><path d="M98 422C130 460 270 460 302 422" stroke={gold} strokeWidth="4" fill="none" />
      <path d="M112 200C98 194 96 214 102 232C106 246 114 250 119 246ZM288 200C302 194 304 214 298 232C294 246 286 250 281 246Z" fill={lo} />
      <path d="M112 196C112 120 150 96 200 96S288 120 288 196C288 262 262 330 200 346C138 330 112 262 112 196Z" fill={`url(#f${id})`} />
      <g clipPath={`url(#k${id})`}>
        <path d="M112 236C122 300 160 344 200 346C240 344 278 300 288 236C276 292 244 326 200 328C156 326 124 292 112 236Z" fill={lo2} opacity=".28" filter={`url(#b${id})`} />
        <ellipse cx="140" cy="268" rx="27" ry="17" fill={l.cheek} opacity={cheekA} transform="rotate(-24 140 268)" filter={`url(#c${id})`} />
        <ellipse cx="260" cy="268" rx="27" ry="17" fill={l.cheek} opacity={cheekA} transform="rotate(24 260 268)" filter={`url(#c${id})`} />
      </g>
      {eye(false)}{eye(true)}
      <path d="M184 262C188 256 193 266 200 267C207 266 212 256 216 262C213 270 206 271 200 272C194 271 187 270 184 262Z" fill={lo2} opacity=".6" />
      <path d="M196 222C195 240 195 250 197 258" stroke={hi} strokeWidth="5" opacity=".5" strokeLinecap="round" fill="none" filter={`url(#b${id})`} />
      {([[lip, 1], [l.lip, lipA]] as const).map(([c, o], i) => <g key={i} opacity={o}>
        <path d="M168 296C180 287 191 283 200 288C209 283 220 287 232 296C218 298 209 299 200 299C191 299 182 298 168 296Z" fill={shade(c, -0.12)} />
        <path d="M168 296C182 295 191 296 200 297C209 296 218 295 232 296C224 312 212 318 200 318C188 318 176 312 168 296Z" fill={c} />
      </g>)}
      <path d="M168 296C182 300 191 299 200 301C209 299 218 300 232 296" stroke={shade(lipA > 0.3 ? l.lip : lip, -0.5)} strokeWidth="1.500" fill="none" />
      <path d="M188 308C196 311 206 311 213 307" stroke="#fff" strokeWidth="3" opacity={0.18 + lipA * 0.2} strokeLinecap="round" fill="none" />
      {l.hairStyle === "waves" && <path d="M206 78C160 84 118 124 112 214C106 262 92 282 96 322C74 300 92 252 90 200C88 112 130 60 206 60C280 62 312 112 310 200C308 252 326 300 304 322C308 282 294 262 288 214C284 140 256 96 206 78Z" fill={`url(#h${id})`} />}
      {l.hairStyle === "bob" && <path d="M236 82C196 118 146 138 114 188C108 250 116 290 108 330C84 334 80 326 82 304C90 262 84 236 88 190C92 104 140 62 206 62C280 64 312 112 312 190C316 236 310 262 318 304C320 326 316 334 292 330C284 290 292 250 286 192C280 146 262 110 236 82Z" fill={`url(#h${id})`} />}
      {(l.hairStyle === "bun" || l.hairStyle === "braid") && <path d="M200 84C160 96 122 132 112 214C100 200 96 180 98 162C102 96 146 62 200 62S298 96 302 162C304 180 300 200 288 214C278 132 240 96 200 84Z" fill={`url(#h${id})`} />}
      {l.hairStyle === "bun" && [-46, -34, -21, -7, 7, 21, 34, 46].map((x) => <circle key={x} cx={200 + x} cy={62 + (x * x) / 170} r="7.5" fill="#fff6ea" stroke="#e4c9a6" />)}
      {l.hairStyle === "braid" && <g>{Array.from({ length: 8 }, (_, i) => { const y = 270 + i * 24, x = 290 + Math.sin(i * 0.5) * 7 - i * 1.5, r = 21 - i * 1.1; return <g key={i}><path d={`M${x - r} ${y}C${x - r} ${y + 22} ${x} ${y + 30} ${x + 3} ${y + 32}C${x + 6} ${y + 14} ${x} ${y + 2} ${x - r} ${y}Z`} fill={h} /><path d={`M${x + r} ${y}C${x + r} ${y + 22} ${x} ${y + 30} ${x - 3} ${y + 32}C${x - 6} ${y + 14} ${x} ${y + 2} ${x + r} ${y}Z`} fill={hHi} /></g>; })}<circle cx="284" cy="466" r="8" fill={gold} /></g>}
      <path d="M150 88C132 104 120 128 114 152M172 76C140 90 118 116 108 150M252 88C270 104 280 126 286 150" stroke={hHi} strokeWidth="2" fill="none" opacity=".45" strokeLinecap="round" />
      {l.jewels && !bare && <g fill={gold}><path d="M200 70V128" stroke={gold} strokeWidth="2.500" /><circle cx="200" cy="136" r="9" /><circle cx="200" cy="136" r="4.500" fill="#d6246e" /><circle cx="200" cy="149" r="3" fill="#fff6ea" />{[106, 294].map((x) => <g key={x}><circle cx={x} cy="250" r="6" /><path d={`M${x - 15} 278A15 15 0 0 1 ${x + 15} 278Z`} />{[-11, -4, 4, 11].map((d) => <circle key={d} cx={x + d} cy="284" r="3" fill="#fff6ea" />)}</g>)}<path d="M150 392C168 428 232 428 250 392" stroke={gold} strokeWidth="6" fill="none" strokeDasharray="1 9" strokeLinecap="round" /><path d="M146 396C166 440 234 440 254 396" stroke={gold} strokeWidth="2.500" fill="none" /><circle cx="200" cy="434" r="8" /><circle cx="200" cy="434" r="4" fill="#d6246e" /></g>}
      {l.bindi && !bare && <circle cx="200" cy="182" r="5.500" fill="#b3123f" />}
    </svg>
  );
}
