import { z } from "zod";
const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const name = text(80).min(2, "Enter your name.");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email address like name@example.com."));
const phone = z.string().trim().regex(/^\+?[\d\s-]{8,16}$/, "Enter a phone number with 8 to 15 digits.");
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.").refine((d) => { const t = new Date(d + "T00:00:00Z"); return !isNaN(+t) && t.toISOString().startsWith(d); }, "Choose a real date.");

export const registerSchema = z.object({ name, email, password: z.string().min(10, "Use at least 10 characters for your password.").max(200) });
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const slotQuery = z.object({ service: z.string(), staff: z.string(), date: day });
export const bookingSchema = z.object({ service: z.string(), staff: z.string(), date: day, start: z.number().int(), name, email, phone, notes: text(600).default("") });
export const orderSchema = z.object({ name, email, phone, pay: z.enum(["online", "salon"]), items: z.array(z.object({ id: z.string(), shade: z.string(), qty: z.number().int().min(1).max(10) })).min(1, "Your bag is empty.").max(20) });
export const enquirySchema = z.object({ kind: z.enum(["contact", "bridal"]), name, email, phone, event_date: day.nullable().default(null), message: text(2000).min(5, "Write a short message.") });
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const amount = z.number().min(0).max(1);
export const lookSchema = z.object({ name: text(60).min(1, "Name your look."), look: z.object({ skin: hex, hair: hex, hairStyle: z.enum(["waves", "bun", "bob", "braid"]), lip: hex, eye: hex, cheek: hex, lipAmount: amount, eyeAmount: amount, cheekAmount: amount, liner: z.boolean(), bindi: z.boolean(), jewels: z.boolean() }) });
export const adminSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("booking"), id: z.string(), status: z.enum(["confirmed", "completed", "cancelled"]) }),
  z.object({ type: z.literal("order"), id: z.string(), status: z.enum(["collected", "cancelled"]) }),
  z.object({ type: z.literal("enquiry"), id: z.string(), handled: z.boolean() }),
  z.object({ type: z.literal("inventory"), id: z.string(), price: z.number().int("Use whole rupees.").min(0).max(1e6), stock: z.number().int("Use a whole number.").min(0).max(1e5) }),
]);
