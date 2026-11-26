"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, RefreshCw } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { PAYMENT_STATUS_OPTIONS } from "@/components/admin/admin-payments-view";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { usePayments } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { api } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { Payment } from "@/lib/types";

export function BillingView() {
  const qc = useQueryClient();
  const { get, page } = useUrlState();
  const { data, isPending } = usePayments({ page, limit: 10, status: get("status") });
  const { data: paid } = usePayments({ limit: 100, status: "COMPLETED" });
  const spent = paid?.items.reduce((s, p) => s + Number(p.amount), 0) ?? 0;

  const refresh = useMutation({
    mutationFn: (id: string) => api.post<{ status: string }>(`/payments/${id}/refresh`),
    onSuccess: (r) => {
      toast.success(`Status synced with Stripe: ${r.status.toLowerCase()}`);
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["assessments"] });
    },
  });

  const columns: Column<Payment>[] = [
    { header: "Invoice", cell: (p) => <span className="font-mono text-xs">{p.invoiceNumber}</span> },
    {
      header: "Assessment",
      cell: (p) => (
        <Link href={`/company/assessments/${p.assessment.id}`} className="hover:underline">
          {p.assessment.title}
        </Link>
      ),
    },
    { header: "Amount", cell: (p) => <span className="tabular-nums">{formatMoney(p.amount, p.currency)}</span> },
    { header: "Status", cell: (p) => <StatusBadge value={p.status} /> },
    { header: "Date", cell: (p) => formatDate(p.paidAt ?? p.createdAt, true), className: "hidden md:table-cell" },
    {
      header: "",
      className: "text-right",
      cell: (p) =>
        p.status === "INITIATED" || p.status === "PENDING" ? (
          <Button size="sm" variant="ghost" disabled={refresh.isPending} onClick={() => refresh.mutate(p.id)}>
            <RefreshCw /> Sync
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total spent" value={formatMoney(spent)} hint={`${paid?.meta.total ?? 0} completed payments`} icon={CreditCard} tone="emerald" />
        <StatCard label="All transactions" value={data?.meta.total ?? "—"} hint="Including cancelled checkouts" icon={RefreshCw} tone="sky" />
      </div>
      <Toolbar>
        <UrlSelect param="status" label="Status" options={PAYMENT_STATUS_OPTIONS} />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(p) => p.id}
        empty={{ title: "No payments yet", description: "Publishing an assessment creates a Stripe payment here.", icon: CreditCard }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
