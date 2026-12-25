import { requireUser } from "@/lib/auth";
import { route } from "@/lib/http";
import { store } from "@/lib/store";
export const DELETE = route(async (_req, { id }) => { const u = await requireUser(); await store().remove("looks", { id, user_id: u.id }); });
