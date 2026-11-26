import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSession } from "@/lib/session";

// Server Component: reads the httpOnly session once and hands the safe user profile to the client shell.
export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <Suspense>
      <DashboardShell user={session.user}>{children}</DashboardShell>
    </Suspense>
  );
}
