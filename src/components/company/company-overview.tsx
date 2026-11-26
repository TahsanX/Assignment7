"use client";

import { ClipboardList, CreditCard, FileClock, Plus, Radio } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type Column, DataTable } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAssessments } from "@/hooks/queries";
import { formatDate } from "@/lib/format";
import type { AssessmentSummary } from "@/lib/types";

export function CompanyOverview() {
  const router = useRouter();
  const recent = useAssessments({ limit: 6, sortBy: "createdAt", order: "desc" });
  const live = useAssessments({ limit: 1, status: "PUBLISHED" });
  const drafts = useAssessments({ limit: 1, status: "DRAFT" });
  const unpaid = useAssessments({ limit: 1, status: "PENDING_PAYMENT" });

  const columns: Column<AssessmentSummary>[] = [
    { header: "Assessment", cell: (a) => <span className="font-medium">{a.title}</span> },
    { header: "Status", cell: (a) => <StatusBadge value={a.status} /> },
    {
      header: "Attempts",
      cell: (a) => `${a._count.attempts} / ${a.candidateSlots}`,
      className: "hidden sm:table-cell",
    },
    { header: "Created", cell: (a) => formatDate(a.createdAt), className: "hidden md:table-cell" },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="All assessments" value={recent.data?.meta.total ?? "—"} icon={ClipboardList} />
        <StatCard label="Live now" value={live.data?.meta.total ?? "—"} hint="Accepting candidates" icon={Radio} tone="emerald" />
        <StatCard label="Drafts" value={drafts.data?.meta.total ?? "—"} icon={FileClock} tone="sky" />
        <StatCard label="Awaiting payment" value={unpaid.data?.meta.total ?? "—"} icon={CreditCard} tone="amber" />
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent assessments</CardTitle>
          <Link href="/company/assessments" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            rows={recent.data?.items}
            loading={recent.isPending}
            rowKey={(a) => a.id}
            onRowClick={(a) => router.push(`/company/assessments/${a.id}`)}
            empty={{
              title: "Create your first assessment",
              description: "Start with a few questions in your problem bank, then build an assessment around them.",
              icon: ClipboardList,
              action: (
                <Link href="/company/assessments/new" className={buttonVariants()}>
                  <Plus /> New assessment
                </Link>
              ),
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
