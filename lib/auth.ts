import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { users } from "./schema";

const COOKIE = "9ja_session";
const TTL = 60 * 60 * 24 * 7;
function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(s);
}
export type Role = "buyer" | "manufacturer" | "admin";
export type SessionUser = { id: string; role: Role; name: string; email: string };

export async function createSession(userId: string, role: Role) {
  const token = await new SignJWT({ role }).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${TTL}s`).sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: TTL });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    const [u] = await db.select({ id: users.id, role: users.role, name: users.name, email: users.email }).from(users).where(eq(users.id, payload.sub));
    return u ? ({ ...u, role: u.role as Role }) : null; // role always re-read from DB, never trusted from the token
  } catch { return null; }
}
export async function requireUser(role?: Role, next?: string): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect("/login" + (next ? `?next=${encodeURIComponent(next)}` : ""));
  if (role && u.role !== role) redirect("/login?error=wrong-role");
  return u;
}
export const homeFor = (r: Role) => (r === "buyer" ? "/buyer" : r === "manufacturer" ? "/maker" : "/admin");
export const safeNext = (n: string | null | undefined) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);
