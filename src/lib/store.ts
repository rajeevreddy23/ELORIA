import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { products } from "./content";
import type { Booking, Order, Table, Tables } from "./types";

/** A failure whose message is safe to show to the visitor. */
export class Problem extends Error { constructor(message: string, public status = 400) { super(message); } }
const taken = () => new Problem("That time has just been taken. Choose another.", 409);
const soldOut = (name: string) => new Problem(`There isn't enough ${name} left. Lower the quantity and try again.`, 409);
const offline = () => new Problem("The salon's records can't be reached right now. Nothing was saved. Try again shortly.", 503);

export interface Store {
  list<T extends Table>(table: T, where?: Partial<Tables[T]>): Promise<Tables[T][]>;
  insert<T extends Table>(table: T, row: Tables[T]): Promise<Tables[T]>;
  /** Updates rows that match `where` and returns the first, or null when none matched. */
  update<T extends Table>(table: T, where: Partial<Tables[T]>, patch: Partial<Tables[T]>): Promise<Tables[T] | null>;
  remove<T extends Table>(table: T, where: Partial<Tables[T]>): Promise<void>;
  /** Rejects overlapping appointments for the same artist, even when two people book at once. */
  book(row: Booking): Promise<Booking>;
  /** Saves the order and takes its items out of stock as one step. */
  placeOrder(row: Order): Promise<Order>;
  /** Cancels once, and puts the items back in stock. Null when it can't be cancelled any more. */
  cancelOrder(id: string): Promise<Order | null>;
}

type Data = { [K in Table]: Tables[K][] };
const matches = (row: object, where: object = {}) => Object.entries(where).every(([k, v]) => (row as Record<string, unknown>)[k] === v);
export const CANCELLABLE: Order["status"][] = ["awaiting_payment", "reserved"];

export function localStore(file = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "db.json")): Store {
  let queue: Promise<unknown> = Promise.resolve();
  const read = async (): Promise<Data> => {
    try { return JSON.parse(await readFile(file, "utf8")); }
    catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      return { users: [], sessions: [], bookings: [], orders: [], enquiries: [], looks: [], inventory: products.map(({ id, price, stock }) => ({ id, price, stock })) };
    }
  };
  const write = async (d: Data) => {
    try {
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file + ".tmp", JSON.stringify(d, null, 1), { mode: 0o600 });
      await rename(file + ".tmp", file);
    } catch (e) { console.error("local store write failed", e); throw offline(); }
  };
  /** One change at a time, so check-then-write is safe. */
  const change = <R>(fn: (d: Data) => R): Promise<R> => {
    const run = queue.then(async () => { const d = await read(); const r = fn(d); await write(d); return r; });
    queue = run.catch(() => {});
    return run;
  };
  const rows = <T extends Table>(d: Data, t: T) => d[t] as Tables[T][];
  return {
    async list(t, where) { await queue; return rows(await read(), t).filter((r) => matches(r, where)); },
    insert: (t, row) => change((d) => {
      if (t === "users" && d.users.some((u) => u.email === (row as Tables["users"]).email)) throw new Problem("An account with that email already exists. Sign in instead.", 409);
      rows(d, t).push(row); return row;
    }),
    update: (t, where, patch) => change((d) => { const hit = rows(d, t).filter((r) => matches(r, where)); hit.forEach((r) => Object.assign(r, patch)); return hit[0] ?? null; }),
    remove: (t, where) => change((d) => { (d as Record<Table, object[]>)[t] = rows(d, t).filter((r) => !matches(r, where)); }),
    book: (row) => change((d) => {
      if (d.bookings.some((b) => b.staff_id === row.staff_id && b.date === row.date && b.status !== "cancelled" && b.start_min < row.end_min && row.start_min < b.end_min)) throw taken();
      d.bookings.push(row); return row;
    }),
    placeOrder: (row) => change((d) => {
      for (const i of row.items) {
        const inv = d.inventory.find((p) => p.id === i.product_id);
        if (!inv || inv.stock < i.qty) throw soldOut(i.name);
        inv.stock -= i.qty;
      }
      d.orders.push(row); return row;
    }),
    cancelOrder: (id) => change((d) => {
      const o = d.orders.find((x) => x.id === id);
      if (!o || !CANCELLABLE.includes(o.status)) return null;
      o.status = "cancelled";
      for (const i of o.items) { const inv = d.inventory.find((p) => p.id === i.product_id); if (inv) inv.stock += i.qty; }
      return o;
    }),
  };
}

export function supabaseStore(db: SupabaseClient): Store {
  const fail = (e: { code?: string; message: string }): never => {
    if (e.code === "23P01") throw taken();
    if (e.code === "23505") throw new Problem("An account with that email already exists. Sign in instead.", 409);
    if (e.message.startsWith("SOLD_OUT:")) throw soldOut(e.message.slice(9));
    console.error("supabase", e.code, e.message);
    throw offline();
  };
  return {
    async list(t, where = {}) {
      const all: unknown[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db.from(t).select("*").match(where as Record<string, unknown>).order("id").range(from, from + 999);
        if (error) fail(error);
        all.push(...data!);
        if (data!.length < 1000) return all as never;
      }
    },
    async insert(t, row) { const { data, error } = await db.from(t).insert(row as never).select().single(); if (error) fail(error); return data as never; },
    async update(t, where, patch) { const { data, error } = await db.from(t).update(patch as never).match(where as Record<string, unknown>).select(); if (error) fail(error); return (data![0] ?? null) as never; },
    async remove(t, where) { const { error } = await db.from(t).delete().match(where as Record<string, unknown>); if (error) fail(error); },
    async book(row) { return this.insert("bookings", row); },
    async placeOrder(row) { const { data, error } = await db.rpc("place_order", { o: row }); if (error) fail(error); return data as Order; },
    async cancelOrder(id) { const { data, error } = await db.rpc("cancel_order", { order_id: id }); if (error) fail(error); return (data as Order | null)?.id ? (data as Order) : null; },
  };
}

let instance: Store | undefined;
export function store(): Store {
  if (instance) return instance;
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (Boolean(url) !== Boolean(key)) throw new Error("Set both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, or neither.");
  return (instance = url && key ? supabaseStore(createClient(url, key, { auth: { persistSession: false } })) : localStore());
}
