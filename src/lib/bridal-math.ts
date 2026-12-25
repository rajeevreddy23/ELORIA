export type BridalOption = { id: string; kind: 'makeup' | 'hair' | 'skin' | 'extra'; name: string; detail: string; price: number; per_event: boolean };
export type BridalPackage = { id: string; name: string; description: string; price: number; includes: string[]; photo: string };
export type BridalPick = { events: number; options: string[]; package?: string | null };
/** The same sum runs in the browser for the live total and on the server for the saved enquiry. */
export const total = (p: BridalPick, opts: BridalOption[], packagePrice = 0) =>
  packagePrice + opts.filter(o => p.options.includes(o.id)).reduce((s, o) => s + o.price * (o.per_event ? p.events : 1), 0);
