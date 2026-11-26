import "server-only";
import { BACKEND_URL, getSession } from "./session";
import type { ApiEnvelope } from "./types";

/** Authenticated backend fetch for Server Components (per-request, never shared between users). */
export async function serverFetch<T>(path: string): Promise<T> {
  const session = await getSession();
  const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
    headers: session ? { Authorization: `Bearer ${session.token}` } : {},
  });
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !body.success) throw new Error(body.message || `Request failed (${res.status})`);
  return body.data;
}
