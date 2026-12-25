import { randomUUID } from "node:crypto";
import { body, limit, route } from "@/lib/http";
import { enquirySchema } from "@/lib/schemas";
import { store } from "@/lib/store";
export const POST = route(async (req) => {
  limit(req, "enquiry", 6);
  await store().insert("enquiries", { id: randomUUID(), ...(await body(req, enquirySchema)), handled: false, created_at: new Date().toISOString() });
});
