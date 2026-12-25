'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
type Bag = { items: Record<string, number>; set: (id: string, qty: number) => void; add: (id: string, qty?: number) => void; clear: () => void };
/** Only ids and quantities live in the browser. Names, prices and stock always come from the server. */
export const useBag = create<Bag>()(persist(set => ({
  items: {},
  set: (id, qty) => set(s => { const items = { ...s.items }; if (qty > 0) items[id] = Math.min(10, qty); else delete items[id]; return { items }; }),
  add: (id, qty = 1) => set(s => ({ items: { ...s.items, [id]: Math.min(10, (s.items[id] ?? 0) + qty) } })),
  clear: () => set({ items: {} }),
}), { name: 'eloria-bag', skipHydration: true }));
