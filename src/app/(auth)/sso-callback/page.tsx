"use client";

import { AuthenticateWithRedirectCallback } from "@clerk/react";
import { Loader2 } from "lucide-react";

/** Clerk finishes the Google redirect here (new Google users are signed up automatically). */
export default function SsoCallbackPage() {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="font-medium">Finishing Google sign-in…</p>
      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/oauth/complete"
        signUpForceRedirectUrl="/oauth/complete"
      />
    </div>
  );
}
