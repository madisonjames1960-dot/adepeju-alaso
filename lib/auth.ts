import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// One owner, one password. The password and the signing secret live only in Vercel's
// environment settings (ADMIN_PASSWORD, ADMIN_SESSION_SECRET), never in the code.

export const COOKIE = "aa_admin";
const DAYS = 7;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
  return s;
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 10 && (process.env.ADMIN_SESSION_SECRET ?? "").length >= 32);
}

const digest = (s: string) => createHash("sha256").update(s).digest();

export function passwordMatches(given: string) {
  const real = process.env.ADMIN_PASSWORD ?? "";
  if (!real) return false;
  return timingSafeEqual(digest(given), digest(real)); // same length always, so no timing hint
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function makeSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + DAYS * 864e5 })).toString("base64url");
  return { value: `${payload}.${sign(payload)}`, maxAge: DAYS * 86400 };
}

export function sessionValid(value: string | undefined) {
  if (!value || !adminConfigured()) return false;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return false;
  const good = Buffer.from(sign(payload));
  const got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return sessionValid((await cookies()).get(COOKIE)?.value);
}

// Login attempts per address: 5 tries, then a 15-minute wait.
// Kept in memory, so each server instance counts on its own; with the slow answer below it still
// makes guessing impractical.
const tries = new Map<string, { n: number; until: number }>();
export function loginAllowed(ip: string) {
  const t = tries.get(ip);
  return !t || t.until < Date.now() || t.n < 5;
}
export function noteFailure(ip: string) {
  const t = tries.get(ip);
  const fresh = !t || t.until < Date.now();
  tries.set(ip, { n: fresh ? 1 : t!.n + 1, until: Date.now() + 15 * 60e3 });
}
export function clearFailures(ip: string) {
  tries.delete(ip);
}

/** Only accept writes sent from this site's own pages. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
