"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, CreditCard, Loader2, Lock, Rocket, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAssessment } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { api } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { AssessmentDetail as Detail } from "@/lib/types";
import { InvitationsPanel } from "./invitations-panel";
import { SubmissionsPanel } from "./submissions-panel";

const LIFECYCLE = ["DRAFT", "PENDING_PAYMENT", "PUBLISHED", "CLOSED"] as const;

function Lifecycle({ a }: { a: Detail }) {
  const router = useRouter();
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["assessments"] });
  };

  const publish = useMutation({
    mutationFn: () => api.post(`/assessments/${a.id}/publish-request`),
    onSuccess: () => {
      toast.success("Ready for payment");
      refresh();
    },
  });
  const pay = useMutation({
    mutationFn: () => api.post<{ checkoutUrl: string }>("/payments/initiate", { assessmentId: a.id, redirect: "client" }),
    onSuccess: (r) => {
      toast.loading("Redirecting to Stripe Checkout…");
      window.location.href = r.checkoutUrl;
    },
  });
  const close = useMutation({
    mutationFn: () => api.post(`/assessments/${a.id}/close`),
    onSuccess: () => {
      toast.success("Assessment closed");
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: () => api.del(`/assessments/${a.id}`),
    onSuccess: () => {
      toast.success("Assessment archived");
      refresh();
      router.push("/company/assessments");
    },
  });

  const stepIndex = LIFECYCLE.indexOf(a.status);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lifecycle</CardTitle>
        <CardDescription>Draft → payment → published → closed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ol className="grid grid-cols-4 gap-1" aria-label="Assessment lifecycle">
          {LIFECYCLE.map((s, i) => (
            <li key={s} aria-current={i === stepIndex ? "step" : undefined}>
              <div className={i <= stepIndex ? "h-1.5 rounded-full bg-primary" : "h-1.5 rounded-full bg-muted"} />
              <p className="mt-1 truncate text-[11px] text-muted-foreground">{s.replace("_", " ").toLowerCase()}</p>
            </li>
          ))}
        </ol>

        {a.status === "DRAFT" && (
          <div className="grid gap-2">
            <Button onClick={() => publish.mutate()} disabled={publish.isPending || !a.problems?.length}>
              {publish.isPending ? <Loader2 className="animate-spin" /> : <Rocket />} Request to publish
            </Button>
            {!a.problems?.length && <p className="text-xs text-muted-foreground">Attach at least one question first.</p>}
            <ConfirmButton
              variant="ghost"
              title="Archive this draft?"
              description="The draft will be soft-deleted and disappear from your list."
              confirmLabel="Archive"
              destructive
              onConfirm={() => remove.mutateAsync()}
            >
              <Trash2 /> Archive draft
            </ConfirmButton>
          </div>
        )}
        {a.status === "PENDING_PAYMENT" && (
          <div className="grid gap-2">
            <p className="text-sm">
              {a.candidateSlots} slots × $2 = <span className="font-semibold">{formatMoney(a.price ?? a.candidateSlots * 2)}</span>
            </p>
            <Button onClick={() => pay.mutate()} disabled={pay.isPending}>
              {pay.isPending ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay with Stripe
            </Button>
            <p className="text-xs text-muted-foreground">Test card: 4242 4242 4242 4242, any future date, any CVC.</p>
          </div>
        )}
        {a.status === "PUBLISHED" && (
          <ConfirmButton
            variant="outline"
            title="Close this assessment?"
            description="Candidates can no longer start attempts. Submissions already in progress are unaffected."
            confirmLabel="Close assessment"
            onConfirm={() => close.mutateAsync()}
          >
            <Lock /> Close assessment
          </ConfirmButton>
        )}
        {(a.status === "PUBLISHED" || a.status === "CLOSED") && (
          <Link href={`/company/assessments/${a.id}/report`} className={buttonVariants({ variant: "secondary", className: "w-full" })}>
            <BarChart3 /> View report
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function Questions({ a }: { a: Detail }) {
  const qc = useQueryClient();
  const detach = useMutation({
    mutationFn: (problemId: string) => api.del(`/assessments/${a.id}/problems/${problemId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments", "detail", a.id] }),
  });
  const total = a.problems?.reduce((s, p) => s + p.points, 0) ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Questions</CardTitle>
        <CardDescription>
          {a.problems?.length ?? 0} questions · {total} points · pass at {a.passMarks}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="divide-y">
          {a.problems?.map((p, i) => (
            <li key={p.problem.id} className="flex items-center gap-3 py-3">
              <span className="w-6 text-sm text-muted-foreground">{i + 1}.</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.problem.title}</p>
                <div className="mt-1 flex gap-1">
                  <StatusBadge value={p.problem.type} />
                  <StatusBadge value={p.problem.difficulty} />
                </div>
              </div>
              <span className="text-sm tabular-nums text-muted-foreground">{p.points} pts</span>
              {a.status === "DRAFT" && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${p.problem.title}`}
                  disabled={detach.isPending}
                  onClick={() => detach.mutate(p.problem.id)}
                >
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

export function AssessmentDetail() {
  const { id } = useParams<{ id: string }>();
  const { get, set } = useUrlState();
  const { data: a, isPending, error } = useAssessment(id);
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;

  const tab = get("tab") || "overview";

  return (
    <>
      <PageHeader
        title={a.title}
        description={a.description || "No description"}
        actions={<StatusBadge value={a.status} className="text-sm" />}
      />
      {a.moderationNote && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-400">
          An administrator moderated this assessment: {a.moderationNote}
        </p>
      )}
      <Tabs value={tab} onValueChange={(v) => set({ tab: v === "overview" ? null : String(v) })}>
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="invitations">Invitations</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-6">
              <Card>
                <CardContent>
                  <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                    {[
                      ["Duration", `${a.durationMins} min`],
                      ["Candidate slots", a.candidateSlots],
                      ["Attempts allowed", a.maxAttempts],
                      ["Invited", a._count?.invitations ?? 0],
                      ["Attempts", a._count?.attempts ?? 0],
                      ["Opens", formatDate(a.startsAt, true)],
                      ["Closes", formatDate(a.endsAt, true)],
                      ["Results", a.resultsReleased ? "Released" : "Not released"],
                    ].map(([k, v]) => (
                      <div key={String(k)}>
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
              <Questions a={a} />
            </div>
            <Lifecycle a={a} />
          </div>
        </TabsContent>
        <TabsContent value="invitations" className="mt-4">
          <InvitationsPanel assessment={a} />
        </TabsContent>
        <TabsContent value="submissions" className="mt-4">
          <SubmissionsPanel assessment={a} />
        </TabsContent>
      </Tabs>
    </>
  );
}
