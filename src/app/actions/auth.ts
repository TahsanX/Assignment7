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
import {
  type LoginInput,
  loginSchema,
  type OnboardInput,
  onboardSchema,
  type RegisterInput,
  registerSchema,
} from "@/lib/schemas";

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

/** Holds a Google user's token until they pick a role (the route guard needs a role). */
const PENDING_COOKIE = "ca_pending";

const cookieOpts = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
});

async function callApi<T>(path: string, init: { body?: unknown; token?: string }): Promise<ApiEnvelope<T> | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(init.token && { authorization: `Bearer ${init.token}` }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
    return (await res.json()) as ApiEnvelope<T>;
  } catch {
    return null;
  }
}

const failure = (json: ApiEnvelope<unknown> | null): AuthResult => {
  if (!json) return { ok: false, message: "Cannot reach the CodeAssess API. Please try again." };
  const detail = json.errors?.map((e) => e.message).join(", ");
  return { ok: false, message: detail || json.message };
};

async function setSession(token: string, user: LoginPayload["user"] & { role: Role }, next?: string): Promise<AuthResult> {
  const sessionUser: SessionUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, cookieOpts());
  jar.set(USER_COOKIE, encodeUser(sessionUser), cookieOpts());
  jar.delete(PENDING_COOKIE);
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
  return { ok: true, redirectTo: safeNext ?? homeFor(user.role) };
}

async function startSession(path: string, body: unknown, next?: string): Promise<AuthResult> {
  const json = await callApi<LoginPayload>(path, { body });
  if (!json?.success) return failure(json);
  const { token, user } = json.data;
  if (!user.role) return { ok: false, message: "This account has not completed onboarding." };
  return setSession(token, { ...user, role: user.role }, next);
}

export type OAuthResult = AuthResult | { ok: "onboard"; name: string; email: string };

/** Google sign-in: trade Clerk's short-lived browser token for a 1-hour API session. */
export async function oauthExchangeAction(browserToken: string): Promise<OAuthResult> {
  const json = await callApi<LoginPayload>("/auth/oauth/exchange", { token: browserToken });
  if (!json?.success) return failure(json);
  const { token, user } = json.data;
  if (user.role) return setSession(token, { ...user, role: user.role });
  (await cookies()).set(PENDING_COOKIE, token, cookieOpts());
  return { ok: "onboard", name: user.name, email: user.email };
}

/** First Google sign-in: pick a role once, then start the normal session. */
export async function oauthOnboardAction(input: OnboardInput): Promise<AuthResult> {
  const parsed = onboardSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
  const token = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!token) return { ok: false, message: "Your sign-in expired. Please continue with Google again." };
  const body =
    parsed.data.role === "COMPANY"
      ? { role: "COMPANY", companyName: parsed.data.companyName }
      : { role: "CANDIDATE", ...(parsed.data.headline ? { headline: parsed.data.headline } : {}) };
  const json = await callApi<LoginPayload["user"]>("/auth/onboard", { token, body });
  if (!json?.success) return failure(json);
  const user = json.data;
  return setSession(token, { ...user, role: user.role ?? parsed.data.role });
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
