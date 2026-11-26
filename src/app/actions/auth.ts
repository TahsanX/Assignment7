"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  BACKEND_URL,
  encodeUser,
  getSession,
  homeFor,
  SESSION_MAX_AGE,
  TOKEN_COOKIE,
  USER_COOKIE,
} from "@/lib/session";
import type { ApiEnvelope, Role, SessionUser } from "@/lib/types";
import { type LoginInput, loginSchema, type RegisterInput, registerSchema } from "@/lib/schemas";

export type AuthResult = { ok: true; redirectTo: string } | { ok: false; message: string };

interface LoginPayload {
  token: string;
  user: { id: string; name: string; email: string; role: Role | null };
}

const DEMO_ACCOUNTS: Record<Role, LoginInput> = {
  ADMIN: { email: "admin@codeassess.dev", password: "Admin#CodeAssess2026" },
  COMPANY: { email: "hiring@northwind-labs.dev", password: "CodeAssess#2026" },
  CANDIDATE: { email: "nusrat.jahan@example.com", password: "CodeAssess#2026" },
};

async function startSession(path: string, body: unknown, next?: string): Promise<AuthResult> {
  let json: ApiEnvelope<LoginPayload>;
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    json = (await res.json()) as ApiEnvelope<LoginPayload>;
  } catch {
    return { ok: false, message: "Cannot reach the CodeAssess API. Please try again." };
  }
  if (!json.success) {
    const detail = json.errors?.map((e) => e.message).join(", ");
    return { ok: false, message: detail || json.message };
  }
  const { token, user } = json.data;
  if (!user.role) return { ok: false, message: "This account has not completed onboarding." };

  const sessionUser: SessionUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  const jar = await cookies();
  const opts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
  jar.set(TOKEN_COOKIE, token, opts);
  jar.set(USER_COOKIE, encodeUser(sessionUser), opts);

  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
  return { ok: true, redirectTo: safeNext ?? homeFor(user.role) };
}

export async function loginAction(input: LoginInput, next?: string): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid email or password" };
  return startSession("/auth/login", parsed.data, next);
}

export async function demoLoginAction(role: Role): Promise<AuthResult> {
  return startSession("/auth/login", DEMO_ACCOUNTS[role]);
}

export async function registerAction(input: RegisterInput): Promise<AuthResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { confirmPassword: _c, companyName, headline, ...rest } = parsed.data;
  const body =
    rest.role === "COMPANY" ? { ...rest, companyName } : { ...rest, ...(headline ? { headline } : {}) };
  return startSession("/auth/register", body);
}

export async function logoutAction() {
  const session = await getSession();
  if (session) {
    await fetch(`${BACKEND_URL}/api/v1/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${session.token}` },
      cache: "no-store",
    }).catch(() => undefined);
  }
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  jar.delete(USER_COOKIE);
  redirect("/login");
}
