// Gives an existing account access to /admin:  npm run admin -- name@example.com
import { readFileSync, writeFileSync } from "node:fs";
const email = process.argv[2]?.trim().toLowerCase();
if (!email) { console.error("Usage: npm run admin -- name@example.com"); process.exit(1); }
const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
let found;
if (url && key) {
  const { createClient } = await import("@supabase/supabase-js");
  const { data, error } = await createClient(url, key).from("users").update({ role: "admin" }).eq("email", email).select();
  if (error) throw error;
  found = data.length;
} else {
  const file = ".data/db.json", db = JSON.parse(readFileSync(file, "utf8"));
  const user = db.users.find((u) => u.email === email);
  if (user) { user.role = "admin"; writeFileSync(file, JSON.stringify(db, null, 1)); }
  found = user ? 1 : 0;
}
console.log(found ? `${email} can now open /admin.` : `No account uses ${email}. Create it on the site first.`);
process.exit(found ? 0 : 1);
