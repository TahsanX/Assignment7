import type { ApiEnvelope, Meta, Paginated } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: { field?: string; message: string }[] = [],
  ) {
    super(message);
  }
}

type Body = Record<string, unknown> | unknown[] | FormData | undefined;

async function request<T>(method: string, path: string, body?: Body): Promise<ApiEnvelope<T>> {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api/proxy${path}`, {
    method,
    headers: body && !isForm ? { "content-type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok || !json?.success) {
    if (res.status === 401 && typeof window !== "undefined") {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}&expired=1`;
    }
    const detail = json?.errors?.map((e) => e.message).join(" · ");
    throw new ApiError(detail || json?.message || `Request failed (${res.status})`, res.status, json?.errors);
  }
  return json;
}

export const api = {
  get: async <T>(path: string) => (await request<T>("GET", path)).data,
  envelope: <T>(path: string) => request<T>("GET", path),
  list: async <T>(path: string): Promise<Paginated<T>> => {
    const r = await request<T[]>("GET", path);
    return { items: r.data, meta: r.meta as Meta };
  },
  post: async <T>(path: string, body?: Body) => (await request<T>("POST", path, body)).data,
  put: async <T>(path: string, body?: Body) => (await request<T>("PUT", path, body)).data,
  patch: async <T>(path: string, body?: Body) => (await request<T>("PATCH", path, body)).data,
  del: async <T>(path: string) => (await request<T>("DELETE", path)).data,
};

/** Builds `?a=1&b=2`, dropping empty values. */
export const qs = (params: Record<string, string | number | boolean | undefined | null>) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
};
