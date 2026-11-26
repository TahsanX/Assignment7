"use client";

import { ClipboardList, DollarSign, Library, UserPlus, Users } from "lucide-react";
import { BarChartCard } from "@/components/charts/lazy";
import { DashboardSkeleton } from "@/components/shared/skeletons";
import { StatCard } from "@/components/shared/stat-card";
import { useAdminStats } from "@/hooks/queries";
import { formatMoney, titleCase } from "@/lib/format";

const toBars = (rec: Record<string, number>, order: string[]) =>
  order.map((k) => ({ label: k === "null" ? "Not onboarded" : titleCase(k), value: rec[k] ?? 0 }));

export function AdminOverview() {
  const { data, isPending, error } = useAdminStats();
  if (isPending) return <DashboardSkeleton />;
  if (error) throw error;

  const users = Object.values(data.usersByRole).reduce((a, b) => a + b, 0);
  const assessments = Object.values(data.assessmentsByStatus).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={users} hint={`${data.usersByRole.COMPANY ?? 0} companies · ${data.usersByRole.CANDIDATE ?? 0} candidates`} icon={Users} />
        <StatCard label="Revenue" value={formatMoney(data.revenue.total)} hint={`${data.revenue.payments} completed payments`} icon={DollarSign} tone="emerald" />
        <StatCard label="Assessments" value={assessments} hint={`${data.assessmentsByStatus.PUBLISHED ?? 0} live now`} icon={ClipboardList} tone="sky" />
        <StatCard label="Problem bank" value={data.problems} hint="Across all companies" icon={Library} tone="amber" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard
          title="Assessments by status"
          description="Where every assessment sits in its lifecycle"
          data={toBars(data.assessmentsByStatus, ["DRAFT", "PENDING_PAYMENT", "PUBLISHED", "CLOSED"])}
          valueLabel="Assessments"
        />
        <BarChartCard
          title="Users by role"
          description="Accounts registered on the platform"
          layout="vertical"
          data={toBars(data.usersByRole, ["COMPANY", "CANDIDATE", "ADMIN", ...("null" in data.usersByRole ? ["null"] : [])])}
          valueLabel="Users"
        />
        <BarChartCard
          title="Attempts by status"
          description="Candidate attempts across all assessments"
          data={toBars(data.attemptsByStatus, ["IN_PROGRESS", "SUBMITTED", "EXPIRED", "EVALUATED"])}
          valueLabel="Attempts"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <StatCard label="Sign-ups (last 7 days)" value={data.last7Days.signups} icon={UserPlus} tone="indigo" />
          <StatCard label="Attempts started (last 7 days)" value={data.last7Days.attemptsStarted} icon={ClipboardList} tone="rose" />
        </div>
      </div>
    </>
  );
}
