// npm run db:migrate          applies new files in supabase/migrations
// npm run db:seed             the same, then loads the sample content once
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { open, read, root } from './pg.mjs';
const db = await open();
await db.exec('create table if not exists _migrations (name text primary key, applied_at timestamptz default now()); alter table _migrations enable row level security;');
const done = new Set((await db.query('select name from _migrations')).map(r => r.name));
const run = async (name, sql) => { if (done.has(name)) return; await db.exec(`begin;${sql};insert into _migrations(name) values ('${name}');commit;`); console.log('applied', name); };
for (const f of readdirSync(join(root, 'supabase/migrations')).sort()) await run(f, read('supabase/migrations/' + f));
if (process.argv.includes('--seed')) await run('seed', read('supabase/seed.sql'));
console.log('Up to date on', db.where); await db.close();
