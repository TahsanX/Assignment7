"use client";

import { Loader2, Mail, Play } from "lucide-react";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useMyInvitations } from "@/hooks/queries";
import { useStartAttempt } from "@/hooks/use-start-attempt";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate } from "@/lib/format";
import type { MyInvitation } from "@/lib/types";
import { AcceptInvite } from "./accept-invite";

export function StartButton({ inv }: { inv: MyInvitation }) {
  const start = useStartAttempt();
  if (inv.status !== "ACCEPTED") return null;
  if (inv.assessment.status !== "PUBLISHED")
    return <span className="text-xs text-muted-foreground">{inv.assessment.status === "CLOSED" ? "Closed" : "Not open yet"}</span>;
  return (
    <Button size="sm" disabled={start.isPending} onClick={() => start.mutate(inv.assessment.id)}>
      {start.isPending ? <Loader2 className="animate-spin" /> : <Play />} Start
    </Button>
  );
}

export function InvitationsView() {
  const { get, page } = useUrlState();
  const { data, isPending } = useMyInvitations({ page, limit: 10, status: get("status") });

  const columns: Column<MyInvitation>[] = [
    {
      header: "Assessment",
      cell: (i) => (
        <div>
          <p className="font-medium">{i.assessment.title}</p>
          <p className="text-xs text-muted-foreground">{i.assessment.durationMins} minutes</p>
        </div>
      ),
    },
    { header: "Invitation", cell: (i) => <StatusBadge value={i.status} /> },
    { header: "Assessment status", cell: (i) => <StatusBadge value={i.assessment.status} />, className: "hidden sm:table-cell" },
    { header: "Expires", cell: (i) => formatDate(i.expiresAt), className: "hidden md:table-cell" },
    { header: "", className: "text-right", cell: (i) => <StartButton inv={i} /> },
  ];

  return (
    <div className="space-y-6">
      <AcceptInvite />
      <div className="space-y-4">
        <Toolbar>
          <UrlSelect
            param="status"
            label="Status"
            options={[
              { value: "PENDING", label: "Pending" },
              { value: "ACCEPTED", label: "Accepted" },
              { value: "EXPIRED", label: "Expired" },
              { value: "REVOKED", label: "Revoked" },
            ]}
          />
        </Toolbar>
        <DataTable
          columns={columns}
          rows={data?.items}
          loading={isPending}
          rowKey={(i) => i.id}
          empty={{
            title: "No invitations",
            description: "When a company invites you, the assessment appears here.",
            icon: Mail,
          }}
        />
        <Pagination meta={data?.meta} />
      </div>
    </div>
  );
}
