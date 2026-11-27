"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2, Mail, Send, XCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { type Column, DataTable } from "@/components/shared/data-table";
import { Field } from "@/components/shared/field";
import { NativeSelect } from "@/components/shared/native-select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useInvitations } from "@/hooks/queries";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { inviteSchema, splitList } from "@/lib/schemas";
import type { AssessmentDetail, Invitation } from "@/lib/types";

type InviteInput = z.infer<typeof inviteSchema>;
interface InviteResult {
  invited: { email: string; token?: string; emailSent?: boolean }[];
  skipped?: { email: string; reason: string }[];
}

export function InvitationsPanel({ assessment }: { assessment: AssessmentDetail }) {
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [tokens, setTokens] = useState<{ email: string; token: string }[]>([]);
  const { data, isPending } = useInvitations(assessment.id, { page, limit: 10, status });
  const used = assessment._count?.invitations ?? 0;
  const left = Math.max(0, assessment.candidateSlots - used);
  const open = assessment.status === "PUBLISHED";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<InviteInput>({ resolver: zodResolver(inviteSchema), defaultValues: { emails: "" } });
  const count = splitList(watch("emails")).length;

  const invite = useMutation({
    mutationFn: (v: InviteInput) =>
      api.post<InviteResult>(`/assessments/${assessment.id}/invitations`, { emails: splitList(v.emails).map((e) => e.toLowerCase()) }),
    onSuccess: (r) => {
      const failed = r.invited.filter((i) => i.emailSent === false);
      toast.success(`${r.invited.length} invitation(s) created, ${r.invited.length - failed.length} emailed`);
      if (failed.length)
        toast.error(`Email could not be delivered to: ${failed.map((i) => i.email).join(", ")}. Share the invite token instead.`, {
          duration: 10000,
        });
      if (r.skipped?.length) toast.warning(`${r.skipped.length} skipped: ${r.skipped.map((s) => s.email).join(", ")}`);
      setTokens(r.invited.filter((i): i is { email: string; token: string } => !!i.token));
      reset();
      qc.invalidateQueries({ queryKey: ["invitations", assessment.id] });
      qc.invalidateQueries({ queryKey: ["assessments", "detail", assessment.id] });
    },
  });

  const revoke = useMutation({
    mutationFn: (id: string) => api.del(`/invitations/${id}`),
    onSuccess: () => {
      toast.success("Invitation revoked");
      qc.invalidateQueries({ queryKey: ["invitations", assessment.id] });
    },
  });

  const columns: Column<Invitation>[] = [
    { header: "Email", cell: (i) => <span className="break-all">{i.email}</span> },
    { header: "Status", cell: (i) => <StatusBadge value={i.status} /> },
    { header: "Expires", cell: (i) => formatDate(i.expiresAt), className: "hidden sm:table-cell" },
    {
      header: "",
      className: "text-right",
      cell: (i) =>
        i.status === "PENDING" ? (
          <ConfirmButton
            size="sm"
            variant="ghost"
            title="Revoke this invitation?"
            description={`${i.email} will no longer be able to accept it.`}
            confirmLabel="Revoke"
            destructive
            onConfirm={() => revoke.mutateAsync(i.id)}
          >
            <XCircle /> Revoke
          </ConfirmButton>
        ) : null,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Invite candidates</CardTitle>
          <CardDescription>
            {left} of {assessment.candidateSlots} slots left. Each email gets a one-time link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {open ? (
            <form onSubmit={handleSubmit((v) => invite.mutate(v))} noValidate className="grid gap-3">
              <Field label="Emails" htmlFor="emails" error={errors.emails?.message} hint={`${count} email(s) · separate with commas, spaces or new lines`}>
                <Textarea id="emails" rows={5} placeholder="rafiq.islam@example.com, tania.akter@example.com" aria-invalid={!!errors.emails} {...register("emails")} />
              </Field>
              <Button type="submit" disabled={invite.isPending || left === 0}>
                {invite.isPending ? <Loader2 className="animate-spin" /> : <Send />} Send invitations
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">Invitations open once the assessment is published.</p>
          )}
          {tokens.length > 0 && (
            <div className="mt-4 space-y-2 rounded-lg bg-muted p-3 text-xs">
              <p className="font-medium">Demo tokens (also emailed):</p>
              {tokens.map((t) => (
                <div key={t.email} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate">{t.email}</span>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(t.token);
                      toast.success("Token copied");
                    }}
                  >
                    <Copy /> Copy
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <div className="space-y-3">
        <NativeSelect
          aria-label="Filter invitations by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="sm:w-48"
        >
          <option value="">All invitations</option>
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="EXPIRED">Expired</option>
          <option value="REVOKED">Revoked</option>
        </NativeSelect>
        <DataTable
          columns={columns}
          rows={data?.items}
          loading={isPending}
          rowKey={(i) => i.id}
          empty={{ title: "No invitations yet", description: "Invited candidates appear here.", icon: Mail }}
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
    </div>
  );
}
