import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { BACKEND_URL } from "./session";
import type { ApiEnvelope, PublicStats } from "./types";

/** Public platform counters, cached and shared by every visitor (part of the static shell). */
export async function getPublicStats(): Promise<PublicStats | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-stats");
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/stats`);
    const body = (await res.json()) as ApiEnvelope<PublicStats>;
    return body.success ? body.data : null;
  } catch {
    return null;
  }
}
