import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DemoLogin } from "@/components/auth/demo-login";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to CodeAssess, or try the admin, company or candidate demo account in one click.",
};

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back 👋</h1>
        <p className="text-sm text-muted-foreground">Log in to your account</p>
      </div>
      <GoogleButton />
      <Suspense>
        <LoginForm />
      </Suspense>
      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
      <DemoLogin />
      <p className="text-center text-sm text-muted-foreground">
        New to CodeAssess?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
