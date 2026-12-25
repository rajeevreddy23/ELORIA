// Deletes the local sample database only. Never touches DATABASE_URL.
import { rmSync } from 'node:fs'; import { join } from 'node:path'; import { root } from './pg.mjs';
rmSync(join(root, '.data', 'db'), { recursive: true, force: true }); console.log('Local database removed. It is rebuilt the next time the site starts.');
