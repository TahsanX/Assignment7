"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/** Reads and writes list state (filters, sort, search, page) in the URL so views are shareable. */
export function useUrlState<K extends string>(defaults: Partial<Record<K, string>> = {}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const get = useCallback((key: K) => params.get(key) ?? defaults[key] ?? "", [params, defaults]);

  const set = useCallback(
    (updates: Partial<Record<K | "page", string | number | null>>, resetPage = true) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === undefined || v === "") next.delete(k);
        else next.set(k, String(v));
      }
      if (resetPage && !("page" in updates)) next.delete("page");
      const s = next.toString();
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const page = Math.max(1, Number(params.get("page")) || 1);
  return { get, set, page, params };
}
