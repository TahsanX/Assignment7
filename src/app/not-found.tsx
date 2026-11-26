import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary/10">
        <Compass className="size-7 text-primary" />
      </span>
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">404</p>
        <h1 className="text-3xl font-semibold tracking-tight">We couldn&apos;t find that page</h1>
        <p className="max-w-md text-muted-foreground">
          The link may be broken, or the assessment may have been archived.
        </p>
      </div>
      <div className="flex gap-2">
        <Link href="/" className={buttonVariants()}>
          Back to home
        </Link>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          Go to my dashboard
        </Link>
      </div>
    </main>
  );
}
