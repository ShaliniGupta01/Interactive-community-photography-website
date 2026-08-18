import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export { hashPassword, verifyPassword } from "@/lib/password";

export type SessionRole = "admin" | "photographer";
export type SessionData = { username: string; role: SessionRole };

const SESSION_COOKIE = "acf_session";
const WEEK_MS = 1000 * 60 * 60 * 24 * 7;
const SECRET = process.env.SESSION_SECRET ?? "acf-local-dev-secret-change-me";

/* ----------------------------- session tokens ----------------------------- */
function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function createToken(username: string, role: SessionRole): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, r: role, exp: Date.now() + WEEK_MS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token: string): { u: string; r?: string; exp: number } | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      u: string;
      r?: string;
      exp: number;
    };
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

/* ------------------------------- cookie helpers --------------------------- */
export async function setSession(username: string, role: SessionRole = "admin"): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createToken(username, role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK_MS / 1000,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const data = verifyToken(token);
  if (!data) return null;
  const role = data.r === "photographer" ? "photographer" : "admin";
  return { username: data.u, role };
}
