import { currentUser } from "@/lib/auth";
import { createBooking } from "@/lib/booking";
import { body, limit, route } from "@/lib/http";
import { bookingSchema } from "@/lib/schemas";
import { store } from "@/lib/store";
export const POST = route(async (req) => {
  limit(req, "booking", 12);
  const b = await createBooking(store(), await body(req, bookingSchema), (await currentUser())?.id ?? null);
  return { booking: { ref: b.ref, staff_id: b.staff_id, date: b.date, start_min: b.start_min, service_id: b.service_id } };
});
