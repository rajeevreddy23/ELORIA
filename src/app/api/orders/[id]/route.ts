import { requireUser } from "@/lib/auth";
import { route } from "@/lib/http";
import { Problem, store } from "@/lib/store";
export const DELETE = route(async (_req, { id }) => {
  const user = await requireUser();
  const [o] = await store().list("orders", { id, user_id: user.id });
  if (!o) throw new Problem("That order wasn't found.", 404);
  if (o.status !== "reserved" || !(await store().cancelOrder(id))) throw new Problem("This order can no longer be cancelled here.", 409);
});
