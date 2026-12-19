import { NextResponse } from "next/server";
import { COOKIE, adminConfigured, clearFailures, loginAllowed, makeSession, noteFailure, passwordMatches, sameOrigin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!adminConfigured()) return NextResponse.json({ error: "The admin password has not been set up in Vercel yet." }, { status: 503 });
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!loginAllowed(ip)) return NextResponse.json({ error: "Too many tries. Wait 15 minutes and try again." }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (typeof password !== "string" || !passwordMatches(password)) {
    noteFailure(ip);
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ error: "That password is not right." }, { status: 401 });
  }
  clearFailures(ip);
  const s = makeSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, s.value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: s.maxAge });
  return res;
}
