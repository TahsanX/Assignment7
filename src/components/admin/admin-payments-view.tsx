"use client";

import { CreditCard } from "lucide-react";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAdminPayments } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate, formatMoney } from "@/lib/format";
import type { Payment } from "@/lib/types";

export const PAYMENT_STATUS_OPTIONS = [
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "INITIATED", label: "Initiated" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "FAILED", label: "Failed" },
];

export function AdminPaymentsView() {
  const { get, page } = useUrlState();
  const { data, isPending } = useAdminPayments({ page, limit: 10, status: get("status") });

  const columns: Column<Payment>[] = [
    { header: "Invoice", cell: (p) => <span className="font-mono text-xs">{p.invoiceNumber}</span> },
    {
      header: "Company",
      cell: (p) => (
        <div>
          <p>{p.company?.name}</p>
          <p className="text-xs text-muted-foreground">{p.company?.email}</p>
        </div>
      ),
    },
    { header: "Assessment", cell: (p) => p.assessment.title, className: "hidden md:table-cell" },
    { header: "Amount", cell: (p) => <span className="tabular-nums">{formatMoney(p.amount, p.currency)}</span> },
    { header: "Status", cell: (p) => <StatusBadge value={p.status} /> },
    { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt, true), className: "hidden sm:table-cell" },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <UrlSelect param="status" label="Status" options={PAYMENT_STATUS_OPTIONS} />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(p) => p.id}
        empty={{ title: "No payments found", icon: CreditCard }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
