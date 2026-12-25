"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export class ApiError extends Error { constructor(m: string, public status: number, public field?: string) { super(m); } }
export async function api<T = { ok: true }>(path: string, method = "GET", data?: unknown): Promise<T> {
  let res: Response;
  try { res = await fetch("/api/" + path, { method, headers: data ? { "Content-Type": "application/json" } : undefined, body: data ? JSON.stringify(data) : undefined }); }
  catch { throw new ApiError("You seem to be offline. Check your connection and try again.", 0); }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? "Something went wrong. Try again.", res.status, json.field);
  return json;
}
export type BagLine = { id: string; shade: string; qty: number };
export const useBag = create<{ lines: BagLine[]; add: (id: string, shade: string, max: number) => void; setQty: (id: string, shade: string, qty: number) => void; clear: () => void }>()(persist((set) => ({
  lines: [],
  add: (id, shade, max) => set((s) => {
    const hit = s.lines.find((l) => l.id === id && l.shade === shade);
    return { lines: hit ? s.lines.map((l) => l === hit ? { ...l, qty: Math.min(l.qty + 1, max, 10) } : l) : [...s.lines, { id, shade, qty: 1 }] };
  }),
  setQty: (id, shade, qty) => set((s) => ({ lines: s.lines.flatMap((l) => l.id === id && l.shade === shade ? (qty > 0 ? [{ ...l, qty }] : []) : [l]) })),
  clear: () => set({ lines: [] }),
}), { name: "eloria-bag", skipHydration: true }));
export const usePrefs = create<{ flat: boolean; setFlat: (f: boolean) => void }>()(persist((set) => ({ flat: false, setFlat: (flat) => set({ flat }) }), { name: "eloria-prefs", skipHydration: true }));
