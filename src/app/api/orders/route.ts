import { currentUser } from "@/lib/auth";
import { body, limit, route } from "@/lib/http";
import { canPayOnline, createOrder, startPayment } from "@/lib/orders";
import { orderSchema } from "@/lib/schemas";
import { Problem, store } from "@/lib/store";
export const POST = route(async (req) => {
  limit(req, "order", 12);
  const input = await body(req, orderSchema);
  if (input.pay === "online" && !canPayOnline()) throw new Problem("Online payment isn't switched on. Choose to pay at the salon.");
  const order = await createOrder(store(), input, (await currentUser())?.id ?? null);
  return { ref: order.ref, url: input.pay === "online" ? await startPayment(store(), order) : null };
});
