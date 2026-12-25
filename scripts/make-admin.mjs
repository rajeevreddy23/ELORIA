// npm run make-admin -- someone@example.com [admin|staff] [staff-id]
// Gives an existing account a role. With the local database, stop the site first (only one process can open it).
import { open } from './pg.mjs';
const [email, role = 'admin', staffId] = process.argv.slice(2);
if (!email || !['admin', 'staff', 'customer'].includes(role)) { console.log('Use: npm run make-admin -- someone@example.com [admin|staff|customer] [staff-id]'); process.exit(1); }
const db = await open();
const [p] = await db.query('update profiles set role = $2 where email = lower($1) returning id', [email, role]);
if (!p) console.log('No account uses that email. Register on the site first.');
else { if (staffId) await db.query('update staff set profile_id = $1 where id = $2', [p.id, staffId]); console.log(`Done: this account is now ${role}${staffId ? ` and linked to ${staffId}` : ''}.`); }
await db.close();
