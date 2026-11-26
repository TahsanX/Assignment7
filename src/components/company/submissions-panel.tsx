"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileCheck2, Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { type Column, DataTable } from "@/components/shared/data-table";
import { NativeSelect } from "@/components/shared/native-select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useSubmissions } from "@/hooks/queries";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AssessmentDetail, Submission } from "@/lib/types";

export function SubmissionsPanel({ assessment }: { assessment: AssessmentDetail }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("submittedAt");
  const [page, setPage] = useState(1);
  const { data, isPending } = useSubmissions(assessment.id, { page, limit: 10, status, sortBy, order: "desc" });

  const release = useMutation({
    mutationFn: () => api.post<{ notified: number }>(`/assessments/${assessment.id}/release-results`),
    onSuccess: (r) => {
      toast.success(`Results released · ${r.notified} candidate(s) notified`);
      qc.invalidateQueries({ queryKey: ["assessments", "detail", assessment.id] });
    },
  });

  const columns: Column<Submission>[] = [
    {
      header: "Candidate",
      cell: (s) => (
        <div>
          <p className="font-medium">{s.candidate.name}</p>
          <p className="text-xs text-muted-foreground">{s.candidate.email}</p>
        </div>
      ),
    },
    { header: "Status", cell: (s) => <StatusBadge value={s.status} /> },
    {
      header: "Score",
      cell: (s) =>
        s.score === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <span className="tabular-nums">
            {s.score}/{s.totalPoints} {s.passed !== null && <StatusBadge value={s.passed ? "PASSED" : "FAILED"} className="ml-1" />}
          </span>
        ),
    },
    { header: "Submitted", cell: (s) => formatDate(s.submittedAt, true), className: "hidden md:table-cell" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <NativeSelect aria-label="Filter submissions" value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="sm:w-48">
          <option value="">All submissions</option>
          <option value="SUBMITTED">Awaiting evaluation</option>
          <option value="EXPIRED">Timed out</option>
          <option value="EVALUATED">Evaluated</option>
          <option value="IN_PROGRESS">In progress</option>
        </NativeSelect>
        <NativeSelect aria-label="Sort submissions" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sm:w-48">
          <option value="submittedAt">Sort: latest submitted</option>
          <option value="score">Sort: highest score</option>
          <option value="startedAt">Sort: latest started</option>
        </NativeSelect>
        <div className="flex-1" />
        {assessment.resultsReleased ? (
          <StatusBadge value="RESULTS_RELEASED" />
        ) : (
          <ConfirmButton
            variant="outline"
            title="Release results?"
            description="Candidates with evaluated attempts will see their scores and feedback. This can't be undone."
            confirmLabel="Release"
            onConfirm={() => release.mutateAsync()}
          >
            <Megaphone /> Release results
          </ConfirmButton>
        )}
      </div>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(s) => s.id}
        onRowClick={(s) => router.push(`/company/submissions/${s.id}`)}
        empty={{ title: "No submissions yet", description: "Attempts appear here once candidates start.", icon: FileCheck2 }}
      />
      {data && data.meta.totalPages > 1 && (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </Button>
          <Button size="sm" variant="outline" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
