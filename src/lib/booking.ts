import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import type { z } from "zod";
import { artists, salon, services } from "./content";
import type { bookingSchema } from "./schemas";
import { Problem, type Store } from "./store";
import type { Booking } from "./types";

const STEP = 30;
export const NOTICE = 120;
export const HORIZON = 60;
export const makeRef = (p: string) => p + "-" + randomBytes(4).toString("hex").toUpperCase();

/** Date and minutes-past-midnight on the salon's own clock. */
export function salonNow(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: salon.timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minute: +p.hour * 60 + +p.minute };
}
export const addDays = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

const find = (serviceId: string, staffId: string) => {
  const service = services.find((s) => s.id === serviceId);
  if (!service) throw new Problem("Choose a service from the list.");
  const team = artists.filter((a) => a.does.includes(service.category) && (staffId === "any" || a.id === staffId));
  if (!team.length) throw new Problem("That artist doesn't offer this service. Choose another.");
  return { service, team };
};

export async function openSlots(db: Store, serviceId: string, staffId: string, date: string, now = new Date()) {
  const { service, team } = find(serviceId, staffId);
  const today = salonNow(now);
  const hours = salon.hours[new Date(date + "T00:00:00Z").getUTCDay()];
  if (!hours || date < today.date || date > addDays(today.date, HORIZON)) return [];
  const busy = (await db.list("bookings", { date })).filter((b) => b.status !== "cancelled");
  const slots: { start: number; staff: string[] }[] = [];
  for (let start = hours[0]; start + service.minutes <= hours[1]; start += STEP) {
    if (date === today.date && start < today.minute + NOTICE) continue;
    const staff = team.filter((a) => !busy.some((b) => b.staff_id === a.id && b.start_min < start + service.minutes && start < b.end_min)).map((a) => a.id);
    if (staff.length) slots.push({ start, staff });
  }
  return slots;
}

export async function createBooking(db: Store, input: z.output<typeof bookingSchema>, userId: string | null, now = new Date()): Promise<Booking> {
  const { service } = find(input.service, input.staff);
  const slot = (await openSlots(db, input.service, input.staff, input.date, now)).find((s) => s.start === input.start);
  if (!slot) throw new Problem("That time isn't available. Choose another.", 409);
  let last: unknown;
  for (const staff_id of slot.staff) {
    try {
      return await db.book({ id: randomUUID(), ref: makeRef("B"), user_id: userId, service_id: service.id, staff_id, date: input.date, start_min: input.start, end_min: input.start + service.minutes, price: service.price, name: input.name, phone: input.phone, email: input.email, notes: input.notes, status: "requested", created_at: now.toISOString() });
    } catch (e) { if (!(e instanceof Problem) || e.status !== 409) throw e; last = e; }
  }
  throw last;
}
