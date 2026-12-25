import "server-only";
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { Problem, store } from "./store";
import type { PublicUser, User } from "./types";

const COOKIE = "eloria_session";
const DAYS = 30;
const derive = promisify(scrypt) as (p: string, s: string, n: number) => Promise<Buffer>;
const digest = (t: string) => createHash("sha256").update(t).digest("hex");

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt, 64)).toString("hex")}`;
}
export async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash, "hex"));
}
const DUMMY = `${"0".repeat(32)}:${"0".repeat(128)}`;
export const toPublic = ({ id, email, name, role }: User): PublicUser => ({ id, email, name, role });

async function startSession(user: User) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await store().insert("sessions", { id: digest(token), user_id: user.id, expires_at: expires.toISOString() });
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: (process.env.SITE_URL ?? "").startsWith("https"), path: "/", expires });
}
export async function register(name: string, email: string, password: string) {
  const user: User = { id: randomUUID(), name, email, role: "customer", password_hash: await hashPassword(password), created_at: new Date().toISOString() };
  await store().insert("users", user);
  await startSession(user);
  return toPublic(user);
}
export async function login(email: string, password: string) {
  const [user] = await store().list("users", { email });
  // Hash either way, so timing doesn't reveal whether the email exists.
  const ok = await checkPassword(password, user?.password_hash ?? DUMMY);
  if (!user || !ok) throw new Problem("That email and password don't match.", 401);
  await startSession(user);
  return toPublic(user);
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await store().remove("sessions", { id: digest(token) });
  jar.delete(COOKIE);
}
export async function currentUser(): Promise<PublicUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [session] = await store().list("sessions", { id: digest(token) });
  if (!session || new Date(session.expires_at) < new Date()) return null;
  const [user] = await store().list("users", { id: session.user_id });
  return user ? toPublic(user) : null;
}
export async function requireUser() { const u = await currentUser(); if (!u) throw new Problem("Sign in first.", 401); return u; }
export async function requireAdmin() { const u = await requireUser(); if (u.role !== "admin") throw new Problem("This page is for salon staff.", 403); return u; }
