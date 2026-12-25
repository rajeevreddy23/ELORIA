import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { body, route } from "@/lib/http";
import { lookSchema } from "@/lib/schemas";
import { Problem, store } from "@/lib/store";
export const POST = route(async (req) => {
  const user = await requireUser(), b = await body(req, lookSchema);
  if ((await store().list("looks", { user_id: user.id })).length >= 50) throw new Problem("You have 50 saved looks. Remove one in your account first.");
  await store().insert("looks", { id: randomUUID(), user_id: user.id, name: b.name, look: b.look, created_at: new Date().toISOString() });
});
