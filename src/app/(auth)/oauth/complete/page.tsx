import type { Metadata } from "next";
import { OAuthComplete } from "@/components/auth/oauth-complete";

export const metadata: Metadata = { title: "Signing in", robots: { index: false } };

export default function OAuthCompletePage() {
  return <OAuthComplete />;
}
