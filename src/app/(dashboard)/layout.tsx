import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

// Server Component: the cookie read streams inside Suspense, the safe user profile goes to the client shell.
async function SessionGate({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}

function ShellFallback() {
  return (
    <div className="flex min-h-dvh w-full">
      <div className="hidden w-64 shrink-0 space-y-4 border-r p-4 lg:block">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-8 w-60" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <SessionGate>{children}</SessionGate>
    </Suspense>
  );
}
