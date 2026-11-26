"use client";

import { ClipboardList, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type Column, DataTable } from "@/components/shared/data-table";
import { SearchInput, Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useAssessments } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate } from "@/lib/format";
import type { AssessmentSummary } from "@/lib/types";

export const ASSESSMENT_STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING_PAYMENT", label: "Pending payment" },
  { value: "PUBLISHED", label: "Published" },
  { value: "CLOSED", label: "Closed" },
];

export function AssessmentsView() {
  const router = useRouter();
  const { get, page } = useUrlState();
  const { data, isPending } = useAssessments({
    page,
    limit: 10,
    q: get("q"),
    status: get("status"),
    sortBy: get("sortBy") || "createdAt",
    order: get("order") || "desc",
  });

  const columns: Column<AssessmentSummary>[] = [
    {
      header: "Assessment",
      cell: (a) => (
        <div className="min-w-48">
          <Link href={`/company/assessments/${a.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
            {a.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {a.durationMins} min · {a._count.problems} questions
          </p>
        </div>
      ),
    },
    { header: "Status", cell: (a) => <StatusBadge value={a.status} /> },
    {
      header: "Candidates",
      cell: (a) => (
        <span className="tabular-nums">
          {a._count.invitations}/{a.candidateSlots} invited · {a._count.attempts} attempts
        </span>
      ),
      className: "hidden md:table-cell",
    },
    { header: "Closes", cell: (a) => formatDate(a.endsAt), className: "hidden lg:table-cell" },
    { header: "Created", cell: (a) => formatDate(a.createdAt), className: "hidden sm:table-cell" },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <SearchInput placeholder="Search assessments" />
        <UrlSelect param="status" label="Status" options={ASSESSMENT_STATUS_OPTIONS} />
        <UrlSelect
          param="sortBy"
          label="Sort"
          allLabel={null}
          options={[
            { value: "createdAt", label: "Newest" },
            { value: "title", label: "Title" },
            { value: "durationMins", label: "Duration" },
            { value: "endsAt", label: "Closing date" },
          ]}
        />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(a) => a.id}
        onRowClick={(a) => router.push(`/company/assessments/${a.id}`)}
        empty={{
          title: "No assessments here",
          description: "Create an assessment, attach questions and publish it to start inviting candidates.",
          icon: ClipboardList,
          action: (
            <Link href="/company/assessments/new" className={buttonVariants()}>
              <Plus /> New assessment
            </Link>
          ),
        }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
