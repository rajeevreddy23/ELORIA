'use client';
import { useState } from 'react';
import { inr } from '@/lib/format';
/** One series, one colour. Point at or focus a day to read it; the table holds the same numbers. */
export function Bars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map(d => d.value)), [i, set] = useState<number | null>(null);
  return <div className="mt-4">
    <p className="h-6 text-[.95rem]" aria-live="polite">{i === null ? `Highest day: ${inr(Math.max(...data.map(d => d.value)))}` : `${data[i].label}: ${inr(data[i].value)}`}</p>
    <div className="flex h-44 items-stretch gap-[2px] border-b border-[#b99fa5]" role="group" aria-label="Revenue by day" onPointerLeave={() => set(null)}>{data.map((d, k) => <button key={d.label} className="flex min-w-0 flex-1 items-end !rounded-none" onPointerEnter={() => set(k)} onFocus={() => set(k)} onClick={() => set(k)} aria-label={`${d.label}: ${inr(d.value)}`}><span className={`block w-full rounded-t ${k === i ? 'bg-plum' : 'bg-dustydeep'}`} style={{ height: d.value ? `${Math.max(2, (d.value / max) * 100)}%` : 0 }} /></button>)}</div>
    <p className="flex justify-between text-sm text-mute"><span>{data[0].label}</span><span>{data.at(-1)!.label}</span></p>
    <details className="mt-3"><summary className="link w-fit">See as a table</summary><table className="mt-2 text-left"><tbody>{data.filter(d => d.value).map(d => <tr key={d.label}><th className="pr-8 font-normal">{d.label}</th><td className="text-right tabular-nums">{inr(d.value)}</td></tr>)}</tbody></table>{!data.some(d => d.value) && <p className="text-mute">No revenue recorded yet.</p>}</details>
  </div>;
}
