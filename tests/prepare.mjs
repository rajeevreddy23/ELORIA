// Builds a throwaway database with one admin and one staff account. Run before starting the test server.
import { rmSync, mkdirSync, writeFileSync } from 'node:fs'; import { randomBytes, scryptSync } from 'node:crypto'; import { spawnSync } from 'node:child_process'; import { join } from 'node:path';
process.env.LOCAL_DB_DIR = join(import.meta.dirname, 'output', 'db'); process.env.DATABASE_URL = '';
mkdirSync(join(import.meta.dirname, 'output'), { recursive: true }); rmSync(process.env.LOCAL_DB_DIR, { recursive: true, force: true });
spawnSync(process.execPath, ['scripts/migrate.mjs', '--seed'], { stdio: 'inherit', env: process.env });
const { open } = await import('../scripts/pg.mjs'); const db = await open(); const creds = {};
for (const role of ['admin', 'staff']) {
  const password = randomBytes(12).toString('hex'), salt = randomBytes(16), email = `${role}@test.local`;
  const [p] = await db.query('insert into profiles (email,name,phone,role,password_hash) values ($1,$2,$3,$4,$5) returning id', [email, `Test ${role}`, '9000000000', role, `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`]);
  if (role === 'staff') await db.query(`update staff set profile_id=$1 where id='tara-iyer'`, [p.id]);
  creds[role] = { email, password };
}
writeFileSync(join(import.meta.dirname, 'output', 'creds.json'), JSON.stringify(creds)); await db.close();
