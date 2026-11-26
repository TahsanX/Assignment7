import "server-only";
import { BACKEND_URL, getSession } from "./session";
import type { ApiEnvelope } from "./types";

interface ServerFetchOptions {
  auth?: boolean;
  revalidate?: number;
}

/** Fetch from the backend inside Server Components; public calls are cached with ISR. */
export async function serverFetch<T>(path: string, opts: ServerFetchOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.auth) {
    const session = await getSession();
    if (session) headers.Authorization = `Bearer ${session.token}`;
  }
  const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
    headers,
    ...(opts.auth ? { cache: "no-store" } : { next: { revalidate: opts.revalidate ?? 300 } }),
  });
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !body.success) throw new Error(body.message || `Request failed (${res.status})`);
  return body.data;
}
