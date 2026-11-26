import "server-only";
import { cookies } from "next/headers";
import type { Role, SessionUser } from "./types";

export const TOKEN_COOKIE = "ca_token";
export const USER_COOKIE = "ca_user";
// Clerk session tokens minted by the backend live for one hour; expire the cookie slightly earlier.
export const SESSION_MAX_AGE = 55 * 60;

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:5057").replace(/\/$/, "");

export const encodeUser = (u: SessionUser) => Buffer.from(JSON.stringify(u)).toString("base64url");

export const decodeUser = (raw: string | undefined): SessionUser | null => {
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as SessionUser;
  } catch {
    return null;
  }
};

export async function getSession(): Promise<{ user: SessionUser; token: string } | null> {
  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value;
  const user = decodeUser(jar.get(USER_COOKIE)?.value);
  return token && user ? { user, token } : null;
}

export const homeFor = (role: Role) =>
  role === "ADMIN" ? "/admin" : role === "COMPANY" ? "/company" : "/candidate";
