// Starts the site on port 3100 with the test database. Usage: node tests/server.mjs [dev]
import { spawn } from 'node:child_process'; import { join } from 'node:path';
const dev = process.argv[2] === 'dev';
spawn(process.execPath, ['node_modules/next/dist/bin/next', dev ? 'dev' : 'start', '-p', '3100'], { stdio: 'inherit', env: { ...process.env, DATABASE_URL: '', LOCAL_DB_DIR: join(import.meta.dirname, 'output', 'db'), RATE_LIMIT_SCALE: '100', NEXT_PUBLIC_SITE_URL: 'http://localhost:3100', NEXT_TELEMETRY_DISABLED: '1' } }).on('exit', c => process.exit(c ?? 0));
