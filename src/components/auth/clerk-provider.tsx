"use client";

import { ClerkProvider } from "@clerk/react";

const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

/** Google sign-in only. Clerk lives on the auth pages; the app session itself stays in our httpOnly cookies. */
export function AuthClerkProvider({ children }: { children: React.ReactNode }) {
  if (!PUBLISHABLE_KEY) return children;
  return <ClerkProvider publishableKey={PUBLISHABLE_KEY}>{children}</ClerkProvider>;
}

export const googleEnabled = !!PUBLISHABLE_KEY;
