"use client";

import { useAuth } from "@clerk/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { oauthExchangeAction, oauthOnboardAction } from "@/app/actions/auth";
import { Field } from "@/components/shared/field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type OnboardInput, onboardSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";

type Stage = { kind: "working" } | { kind: "error"; message: string } | { kind: "onboard"; name: string; email: string };

/** After Google: swap Clerk's browser token for an app session, or ask a first-time user for their role. */
export function OAuthComplete() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ kind: "working" });
  const started = useRef(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || started.current) return;
    started.current = true;
    (async () => {
      const token = await getToken();
      if (!token) return setStage({ kind: "error", message: "Couldn't read your Google session." });
      const r = await oauthExchangeAction(token);
      if (r.ok === "onboard") setStage({ kind: "onboard", name: r.name, email: r.email });
      else if (r.ok) router.replace(r.redirectTo);
      else setStage({ kind: "error", message: r.message });
    })();
  }, [isLoaded, isSignedIn, getToken, router]);

  const view: Stage =
    isLoaded && !isSignedIn
      ? { kind: "error", message: "Google sign-in didn't complete. Please try again." }
      : stage;

  if (view.kind === "working")
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="font-medium">Signing you in with Google…</p>
      </div>
    );

  if (view.kind === "error")
    return (
      <div className="space-y-4 py-8 text-center">
        <h1 className="text-xl font-semibold">Google sign-in failed</h1>
        <p className="text-sm text-muted-foreground">{view.message}</p>
        <Link href="/login" className={buttonVariants()}>
          Back to log in
        </Link>
      </div>
    );

  return <Onboard name={view.name} email={view.email} />;
}

function Onboard({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OnboardInput>({ resolver: zodResolver(onboardSchema), defaultValues: { role: "CANDIDATE" } });
  const role = watch("role");

  const submit = async (v: OnboardInput) => {
    setError("");
    const r = await oauthOnboardAction(v);
    if (r.ok) router.replace(r.redirectTo);
    else setError(r.message);
  };

  const options = [
    { value: "CANDIDATE", title: "Candidate", text: "Take assessments", icon: UserRound },
    { value: "COMPANY", title: "Company", text: "Hire with assessments", icon: Building2 },
  ] as const;

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {name}</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {email}. How will you use CodeAssess? You can only choose once.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={role === o.value}
            onClick={() => setValue("role", o.value, { shouldValidate: true })}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border p-4 text-center transition-colors",
              role === o.value ? "border-primary bg-primary/5" : "hover:bg-muted",
            )}
          >
            <o.icon className="size-5 text-primary" />
            <span className="font-medium">{o.title}</span>
            <span className="text-xs text-muted-foreground">{o.text}</span>
          </button>
        ))}
      </div>
      {role === "COMPANY" ? (
        <Field label="Company name" htmlFor="companyName" error={errors.companyName?.message}>
          <Input id="companyName" placeholder="Northwind Labs" {...register("companyName")} />
        </Field>
      ) : (
        <Field label="Headline (optional)" htmlFor="headline" error={errors.headline?.message}>
          <Input id="headline" placeholder="Frontend developer" {...register("headline")} />
        </Field>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />} Continue
      </Button>
    </form>
  );
}
