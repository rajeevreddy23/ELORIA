// Shared by the scripts: opens DATABASE_URL, or the local embedded database.
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['.env.local', '.env']) if (existsSync(join(root, f))) process.loadEnvFile(join(root, f));
export async function open() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg'); const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
    return { exec: s => c.query(s), query: async (s, p) => (await c.query(s, p)).rows, close: () => c.end(), where: 'DATABASE_URL' };
  }
  const { PGlite } = await import('@electric-sql/pglite'); const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
  const dir = process.env.LOCAL_DB_DIR || join(root, '.data', 'db'); mkdirSync(dir, { recursive: true });
  const d = await PGlite.create({ dataDir: dir, extensions: { btree_gist } });
  return { exec: s => d.exec(s), query: async (s, p) => (await d.query(s, p)).rows, close: () => d.close(), where: 'the local database in .data/db' };
}
export const read = p => readFileSync(join(root, p), 'utf8');
