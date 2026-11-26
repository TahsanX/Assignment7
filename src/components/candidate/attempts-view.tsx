"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useMyAttempts } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate } from "@/lib/format";
import type { MyAttempt } from "@/lib/types";

export function AttemptAction({ a }: { a: MyAttempt }) {
  if (a.status === "IN_PROGRESS")
    return (
      <Link href={`/candidate/attempts/${a.id}`} className={buttonVariants({ size: "sm" })}>
        Resume
      </Link>
    );
  return (
    <Link href={`/candidate/attempts/${a.id}/result`} className={buttonVariants({ size: "sm", variant: "outline" })}>
      {a.assessment.resultsReleased && a.status === "EVALUATED" ? "View result" : "Status"}
    </Link>
  );
}

export function AttemptsView() {
  const { get, page } = useUrlState();
  const { data, isPending } = useMyAttempts({ page, limit: 10, status: get("status") });

  const columns: Column<MyAttempt>[] = [
    { header: "Assessment", cell: (a) => <span className="font-medium">{a.assessment.title}</span> },
    { header: "Status", cell: (a) => <StatusBadge value={a.status} /> },
    { header: "Started", cell: (a) => formatDate(a.startedAt, true), className: "hidden sm:table-cell" },
    { header: "Submitted", cell: (a) => formatDate(a.submittedAt, true), className: "hidden md:table-cell" },
    { header: "", className: "text-right", cell: (a) => <AttemptAction a={a} /> },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <UrlSelect
          param="status"
          label="Status"
          options={[
            { value: "IN_PROGRESS", label: "In progress" },
            { value: "SUBMITTED", label: "Submitted" },
            { value: "EXPIRED", label: "Timed out" },
            { value: "EVALUATED", label: "Evaluated" },
          ]}
        />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(a) => a.id}
        empty={{ title: "No attempts yet", description: "Start an assessment from your invitations.", icon: History }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
