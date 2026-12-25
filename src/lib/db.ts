import 'server-only';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

/** One query interface over Supabase/Postgres (DATABASE_URL) or a local embedded Postgres (PGlite). */
export type Query = <T = any>(text: string, params?: unknown[]) => Promise<T[]>;
type Database = { query: Query; tx: <T>(fn: (q: Query) => Promise<T>) => Promise<T> };

const store = globalThis as unknown as { __eloriaDb?: Promise<Database> };

async function connect(): Promise<Database> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 8 });
    return {
      query: async (t, p) => (await pool.query(t, p as any[])).rows,
      tx: async fn => {
        const c = await pool.connect();
        try {
          await c.query('begin');
          const out = await fn(async (t, p) => (await c.query(t, p as any[])).rows);
          await c.query('commit');
          return out;
        } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
      },
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
  const dir = process.env.LOCAL_DB_DIR || join(process.cwd(), '.data', 'db');
  mkdirSync(dir, { recursive: true });
  const db = await PGlite.create({ dataDir: dir, extensions: { btree_gist } });
  await db.exec('create table if not exists _migrations (name text primary key, applied_at timestamptz default now())');
  const root = join(process.cwd(), 'supabase');
  const done = new Set((await db.query<{ name: string }>('select name from _migrations')).rows.map(r => r.name));
  for (const f of readdirSync(join(root, 'migrations')).sort()) {
    if (done.has(f)) continue;
    await db.exec('begin;' + readFileSync(join(root, 'migrations', f), 'utf8') + `;insert into _migrations(name) values ('${f}');commit;`);
  }
  if (!done.has('seed')) await db.exec('begin;' + readFileSync(join(root, 'seed.sql'), 'utf8') + ";insert into _migrations(name) values ('seed');commit;");
  return {
    query: async (t, p) => (await db.query(t, p as any[])).rows as any,
    tx: fn => db.transaction(t => fn(async (s, p) => (await t.query(s, p as any[])).rows as any)) as any,
  };
}
const database = () => (store.__eloriaDb ??= connect().catch(e => { store.__eloriaDb = undefined; throw e; }));

export const q: Query = async (t, p) => (await database()).query(t, p);
export const one = async <T = any>(t: string, p?: unknown[]): Promise<T | undefined> => (await q<T>(t, p))[0];
export const tx = async <T>(fn: (q: Query) => Promise<T>) => (await database()).tx(fn);
