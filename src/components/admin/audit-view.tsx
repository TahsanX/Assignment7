"use client";

import { FileClock } from "lucide-react";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { useAuditLogs } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate, titleCase } from "@/lib/format";
import type { AuditLog } from "@/lib/types";

const json = (v: unknown) => (v ? JSON.stringify(v, null, 2) : "—");

export function AuditView() {
  const { get, set, page } = useUrlState();
  const { data, isPending } = useAuditLogs({
    page,
    limit: 15,
    entity: get("entity"),
    from: get("from") ? new Date(get("from")).toISOString() : undefined,
    to: get("to") ? new Date(`${get("to")}T23:59:59`).toISOString() : undefined,
  });

  const columns: Column<AuditLog>[] = [
    { header: "When", cell: (l) => <span className="whitespace-nowrap">{formatDate(l.createdAt, true)}</span> },
    {
      header: "Actor",
      cell: (l) =>
        l.actor ? (
          <div>
            <p>{l.actor.name}</p>
            <StatusBadge value={l.actor.role} />
          </div>
        ) : (
          <span className="text-muted-foreground">System</span>
        ),
    },
    { header: "Action", cell: (l) => <span className="font-medium">{titleCase(l.action)}</span> },
    { header: "Entity", cell: (l) => l.entity, className: "hidden md:table-cell" },
    {
      header: "Change",
      className: "hidden lg:table-cell",
      cell: (l) =>
        l.before || l.after ? (
          <details>
            <summary className="cursor-pointer text-xs text-primary">View diff</summary>
            <div className="mt-2 grid max-w-md gap-2 text-xs sm:grid-cols-2">
              <pre className="overflow-auto rounded bg-muted p-2">{json(l.before)}</pre>
              <pre className="overflow-auto rounded bg-muted p-2">{json(l.after)}</pre>
            </div>
          </details>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <UrlSelect
          param="entity"
          label="Entity"
          options={["User", "Assessment", "Invitation", "Attempt", "Answer", "Payment", "Problem"].map((e) => ({
            value: e,
            label: e,
          }))}
        />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          From
          <Input type="date" value={get("from")} onChange={(e) => set({ from: e.target.value || null })} className="w-40" />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          To
          <Input type="date" value={get("to")} onChange={(e) => set({ to: e.target.value || null })} className="w-40" />
        </label>
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(l) => l.id}
        empty={{ title: "No audit entries in this range", icon: FileClock }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
