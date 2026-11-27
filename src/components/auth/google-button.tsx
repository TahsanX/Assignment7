"use client";

import { useClerk } from "@clerk/react";
import { useSignIn } from "@clerk/react/legacy";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { googleEnabled } from "@/components/auth/clerk-provider";
import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

function GoogleButtonInner({ label }: { label: string }) {
  const { isLoaded, signIn } = useSignIn();
  const clerk = useClerk();
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (!signIn) return;
    setBusy(true);
    try {
      // A previous Google session may linger in Clerk's browser state after logging out of the app.
      if (clerk.user) await clerk.signOut();
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/oauth/complete",
      });
    } catch (e) {
      setBusy(false);
      toast.error(e instanceof Error ? e.message : "Couldn't start Google sign-in");
    }
  };

  return (
    <Button type="button" variant="outline" className="w-full" onClick={start} disabled={!isLoaded || busy}>
      {busy ? <Loader2 className="animate-spin" /> : <GoogleIcon />} {label}
    </Button>
  );
}

export function GoogleButton({ label = "Continue with Google" }: { label?: string }) {
  if (!googleEnabled) return null;
  return <GoogleButtonInner label={label} />;
}
