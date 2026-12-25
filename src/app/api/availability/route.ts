import { openSlots } from "@/lib/booking";
import { route } from "@/lib/http";
import { slotQuery } from "@/lib/schemas";
import { store } from "@/lib/store";
export const GET = route(async (req) => {
  const q = slotQuery.parse(Object.fromEntries(new URL(req.url).searchParams));
  return { slots: (await openSlots(store(), q.service, q.staff, q.date)).map((s) => s.start) };
});
