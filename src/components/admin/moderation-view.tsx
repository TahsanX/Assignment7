"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Field } from "@/components/shared/field";
import { SearchInput, Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { NativeSelect } from "@/components/shared/native-select";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAdminAssessments } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { moderateSchema } from "@/lib/schemas";
import type { AdminAssessment } from "@/lib/types";

type ModerateInput = z.infer<typeof moderateSchema>;

function ModerateDialog({ target, onClose }: { target: AdminAssessment | null; onClose: () => void }) {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModerateInput>({ resolver: zodResolver(moderateSchema), defaultValues: { action: "TAKEDOWN", note: "" } });

  const moderate = useMutation({
    mutationFn: (v: ModerateInput) => api.patch(`/admin/assessments/${target?.id}/moderate`, v),
    onSuccess: () => {
      toast.success("Moderation recorded");
      qc.invalidateQueries({ queryKey: ["admin"] });
      reset();
      onClose();
    },
  });

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit((v) => moderate.mutate(v))} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Moderate “{target?.title}”</DialogTitle>
            <DialogDescription>
              Take down closes the assessment. Remove also archives it. The reason is saved in the audit log.
            </DialogDescription>
          </DialogHeader>
          <Field label="Action" htmlFor="action">
            <NativeSelect id="action" {...register("action")}>
              <option value="TAKEDOWN">Take down (close)</option>
              <option value="REMOVE">Remove (archive)</option>
            </NativeSelect>
          </Field>
          <Field label="Reason" htmlFor="note" error={errors.note?.message}>
            <Textarea id="note" rows={4} aria-invalid={!!errors.note} {...register("note")} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={moderate.isPending}>
              {moderate.isPending ? "Saving…" : "Apply"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ModerationView() {
  const { get, page } = useUrlState();
  const [target, setTarget] = useState<AdminAssessment | null>(null);
  const { data, isPending } = useAdminAssessments({
    page,
    limit: 10,
    q: get("q"),
    status: get("status"),
    includeDeleted: get("includeDeleted") === "true",
  });

  const columns: Column<AdminAssessment>[] = [
    {
      header: "Assessment",
      cell: (a) => (
        <div className="min-w-44">
          <p className="font-medium">{a.title}</p>
          {a.moderationNote && <p className="text-xs text-rose-600 dark:text-rose-400">Note: {a.moderationNote}</p>}
        </div>
      ),
    },
    {
      header: "Company",
      cell: (a) => (
        <div>
          <p>{a.company.name}</p>
          <p className="text-xs text-muted-foreground">{a.company.email}</p>
        </div>
      ),
      className: "hidden md:table-cell",
    },
    { header: "Status", cell: (a) => <StatusBadge value={a.deletedAt ? "REMOVED" : a.status} /> },
    {
      header: "Usage",
      cell: (a) => (
        <span className="text-xs text-muted-foreground">
          {a._count.problems} questions · {a._count.invitations}/{a.candidateSlots} invited · {a._count.attempts} attempts
        </span>
      ),
      className: "hidden lg:table-cell",
    },
    { header: "Created", cell: (a) => formatDate(a.createdAt), className: "hidden sm:table-cell" },
    {
      header: "Actions",
      className: "text-right",
      cell: (a) =>
        a.deletedAt ? null : (
          <Button size="sm" variant="outline" onClick={() => setTarget(a)}>
            Moderate
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <SearchInput placeholder="Search assessment title" />
        <UrlSelect
          param="status"
          label="Status"
          options={[
            { value: "DRAFT", label: "Draft" },
            { value: "PENDING_PAYMENT", label: "Pending payment" },
            { value: "PUBLISHED", label: "Published" },
            { value: "CLOSED", label: "Closed" },
          ]}
        />
        <UrlSelect param="includeDeleted" label="Removed" allLabel="Hidden" options={[{ value: "true", label: "Show removed" }]} />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(a) => a.id}
        empty={{ title: "No assessments found", icon: ShieldCheck }}
      />
      <Pagination meta={data?.meta} />
      <ModerateDialog target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
