import { login, logout, register } from "@/lib/auth";
import { body, limit, route } from "@/lib/http";
import { loginSchema, registerSchema } from "@/lib/schemas";
import { Problem } from "@/lib/store";
export const POST = route(async (req, { action }) => {
  if (action === "logout") return void (await logout());
  limit(req, "auth", 15);
  if (action === "register") { const b = await body(req, registerSchema); return { user: await register(b.name, b.email, b.password) }; }
  if (action === "login") { const b = await body(req, loginSchema); return { user: await login(b.email, b.password) }; }
  throw new Problem("Not found.", 404);
});
