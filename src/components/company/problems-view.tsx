"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Library, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { type Column, DataTable } from "@/components/shared/data-table";
import { SearchInput, Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useProblems } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ProblemSummary } from "@/lib/types";

export function ProblemsView() {
  const router = useRouter();
  const qc = useQueryClient();
  const { get, page } = useUrlState();
  const { data, isPending } = useProblems({
    page,
    limit: 10,
    q: get("q"),
    type: get("type"),
    difficulty: get("difficulty"),
    sortBy: get("sortBy") || "createdAt",
    order: get("order") || "desc",
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.del(`/problems/${id}`),
    onSuccess: () => {
      toast.success("Problem archived");
      qc.invalidateQueries({ queryKey: ["problems"] });
    },
  });

  const columns: Column<ProblemSummary>[] = [
    {
      header: "Problem",
      cell: (p) => (
        <div className="min-w-48">
          <p className="font-medium">{p.title}</p>
          {p.tags.length > 0 && <p className="text-xs text-muted-foreground">{p.tags.map((t) => `#${t}`).join(" ")}</p>}
        </div>
      ),
    },
    { header: "Type", cell: (p) => <StatusBadge value={p.type} /> },
    { header: "Difficulty", cell: (p) => <StatusBadge value={p.difficulty} />, className: "hidden sm:table-cell" },
    { header: "Points", cell: (p) => <span className="tabular-nums">{p.points}</span>, className: "hidden md:table-cell" },
    { header: "Created", cell: (p) => formatDate(p.createdAt), className: "hidden lg:table-cell" },
    {
      header: "Actions",
      className: "text-right",
      cell: (p) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: stops row navigation when using inline actions
        // biome-ignore lint/a11y/useKeyWithClickEvents: wrapper only
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Link href={`/company/problems/${p.id}`} className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label={`Edit ${p.title}`}>
            <Pencil />
          </Link>
          <ConfirmButton
            variant="ghost"
            size="icon"
            aria-label={`Archive ${p.title}`}
            title="Archive this problem?"
            description="It disappears from your bank. Assessments that already use it keep working."
            confirmLabel="Archive"
            destructive
            onConfirm={() => remove.mutateAsync(p.id)}
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <SearchInput placeholder="Search problems" />
        <UrlSelect
          param="type"
          label="Type"
          options={[
            { value: "MCQ", label: "MCQ" },
            { value: "WRITTEN", label: "Written" },
            { value: "CODING", label: "Coding" },
          ]}
        />
        <UrlSelect
          param="difficulty"
          label="Difficulty"
          options={[
            { value: "EASY", label: "Easy" },
            { value: "MEDIUM", label: "Medium" },
            { value: "HARD", label: "Hard" },
          ]}
        />
        <UrlSelect
          param="sortBy"
          label="Sort"
          allLabel={null}
          options={[
            { value: "createdAt", label: "Newest" },
            { value: "title", label: "Title" },
            { value: "points", label: "Points" },
            { value: "difficulty", label: "Difficulty" },
          ]}
        />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(p) => p.id}
        onRowClick={(p) => router.push(`/company/problems/${p.id}`)}
        empty={{
          title: "No problems yet",
          description: "Build your bank of MCQ, written and coding questions to reuse across assessments.",
          icon: Library,
          action: (
            <Link href="/company/problems/new" className={buttonVariants()}>
              <Plus /> New problem
            </Link>
          ),
        }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
