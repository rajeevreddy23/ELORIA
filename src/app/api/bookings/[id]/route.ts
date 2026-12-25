import { requireUser } from "@/lib/auth";
import { salonNow } from "@/lib/booking";
import { route } from "@/lib/http";
import { Problem, store } from "@/lib/store";
/** Cancels the signed-in customer's own upcoming appointment. */
export const DELETE = route(async (_req, { id }) => {
  const user = await requireUser();
  const [b] = await store().list("bookings", { id, user_id: user.id });
  if (!b) throw new Problem("That appointment wasn't found.", 404);
  const now = salonNow();
  if (!["requested", "confirmed"].includes(b.status) || b.date < now.date || (b.date === now.date && b.start_min <= now.minute)) throw new Problem("This appointment can no longer be cancelled here.", 409);
  await store().update("bookings", { id, user_id: user.id, status: b.status }, { status: "cancelled" });
});
