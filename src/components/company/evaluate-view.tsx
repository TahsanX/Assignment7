"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { Field } from "@/components/shared/field";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSubmission } from "@/hooks/queries";
import { api } from "@/lib/api";
import { formatDate, titleCase } from "@/lib/format";
import { evaluateSchema } from "@/lib/schemas";
import type { SubmissionDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

type Answer = SubmissionDetail["answers"][number];

function AnswerBody({ a }: { a: Answer }) {
  const r = a.response;
  if (!r) return <p className="text-sm text-muted-foreground italic">No answer submitted.</p>;
  if (a.problem.type === "MCQ") {
    const correct = new Set(a.problem.correctAnswer ?? []);
    const chosen = new Set(r.selected ?? []);
    return (
      <ul className="grid gap-1.5">
        {a.problem.options?.map((o) => (
          <li
            key={o.id}
            className={cn(
              "flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
              chosen.has(o.id) && (correct.has(o.id) ? "border-emerald-500 bg-emerald-500/10" : "border-rose-500 bg-rose-500/10"),
              !chosen.has(o.id) && correct.has(o.id) && "border-dashed border-emerald-500",
            )}
          >
            <span className="font-medium uppercase">{o.id}</span> {o.text}
            {chosen.has(o.id) && <span className="ml-auto text-xs text-muted-foreground">selected</span>}
          </li>
        ))}
      </ul>
    );
  }
  if (a.problem.type === "CODING")
    return (
      <div className="space-y-2">
        {r.language && <p className="text-xs text-muted-foreground">Language: {r.language}</p>}
        <pre className="max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-100">{r.code || "(empty)"}</pre>
        {a.problem.testCases && (
          <details className="text-xs">
            <summary className="cursor-pointer text-primary">Rubric test cases ({a.problem.testCases.length})</summary>
            <ul className="mt-2 grid gap-1">
              {a.problem.testCases.map((t, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: test cases have no id
                <li key={i} className="rounded bg-muted p-2 font-mono">
                  {t.input} → {t.expectedOutput} {t.hidden && <span className="text-muted-foreground">(hidden)</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    );
  return <p className="rounded-lg bg-muted p-4 text-sm whitespace-pre-wrap">{r.text || "(empty)"}</p>;
}

function ScoreForm({ a, attemptId }: { a: Answer; attemptId: string }) {
  const qc = useQueryClient();
  const schema = evaluateSchema(a.maxPoints);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { score: a.manualScore ?? a.autoScore ?? 0, feedback: a.feedback ?? "" },
  });
  const save = useMutation({
    mutationFn: (v: { score: number; feedback: string }) => api.patch(`/answers/${a.id}/evaluate`, v),
    onSuccess: () => {
      toast.success("Score saved");
      qc.invalidateQueries({ queryKey: ["submission", attemptId] });
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="grid gap-3 sm:grid-cols-[8rem_1fr_auto] sm:items-start">
      <Field label={`Score / ${a.maxPoints}`} htmlFor={`score-${a.id}`} error={errors.score?.message}>
        <Input id={`score-${a.id}`} type="number" min={0} max={a.maxPoints} aria-invalid={!!errors.score} {...register("score", { valueAsNumber: true })} />
      </Field>
      <Field label="Feedback" htmlFor={`fb-${a.id}`} error={errors.feedback?.message}>
        <Textarea id={`fb-${a.id}`} rows={2} {...register("feedback")} />
      </Field>
      <Button type="submit" className="sm:mt-6" disabled={save.isPending || !isDirty}>
        {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save
      </Button>
    </form>
  );
}

export function EvaluateView() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const qc = useQueryClient();
  const { data: s, isPending, error } = useSubmission(attemptId);
  const finalize = useMutation({
    mutationFn: () => api.post<{ score: number }>(`/submissions/${attemptId}/finalize`),
    onSuccess: (r) => {
      toast.success(`Attempt finalised with ${r.score} points`);
      qc.invalidateQueries({ queryKey: ["submission", attemptId] });
      qc.invalidateQueries({ queryKey: ["submissions"] });
    },
  });
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;

  const pendingManual = s.answers.filter((a) => a.problem.type !== "MCQ" && a.manualScore === null).length;
  const canFinalize = s.status === "SUBMITTED" || s.status === "EXPIRED";

  return (
    <>
      <PageHeader
        title={s.candidate.name}
        description={`${s.assessment.title} · ${s.candidate.email} · submitted ${formatDate(s.submittedAt, true)}`}
        actions={
          <>
            <StatusBadge value={s.status} className="text-sm" />
            <Link href={`/company/assessments/${s.assessment.id}?tab=submissions`} className={buttonVariants({ variant: "outline" })}>
              All submissions
            </Link>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          {s.answers.map((a, i) => (
            <Card key={a.id}>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                  {i + 1}. {a.problem.title} <StatusBadge value={a.problem.type} />
                </CardTitle>
                <CardDescription className="whitespace-pre-wrap">{a.problem.body}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AnswerBody a={a} />
                {a.problem.type === "MCQ" ? (
                  <p className="text-sm">
                    Auto-graded: <span className="font-semibold tabular-nums">{a.autoScore ?? 0} / {a.maxPoints}</span>
                  </p>
                ) : (
                  <ScoreForm a={a} attemptId={attemptId} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                Score:{" "}
                <span className="font-semibold tabular-nums">
                  {s.score ?? "—"} / {s.totalPoints ?? s.answers.reduce((t, a) => t + a.maxPoints, 0)}
                </span>
              </p>
              {s.passed !== null && <StatusBadge value={s.passed ? "PASSED" : "FAILED"} />}
              {pendingManual > 0 && canFinalize && (
                <p className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="size-4" /> {pendingManual} answer(s) still need a score
                </p>
              )}
              {canFinalize ? (
                <ConfirmButton
                  className="w-full"
                  title="Finalise this attempt?"
                  description="The total score and pass/fail are locked in and the candidate can see them once results are released."
                  confirmLabel="Finalise"
                  disabled={pendingManual > 0 || finalize.isPending}
                  onConfirm={() => finalize.mutateAsync()}
                >
                  <CheckCircle2 /> Finalise evaluation
                </ConfirmButton>
              ) : (
                <p className="text-muted-foreground">
                  {s.status === "EVALUATED" ? "Evaluation is complete." : "The candidate is still working."}
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Integrity events</CardTitle>
              <CardDescription>Logged by the candidate&apos;s browser during the attempt.</CardDescription>
            </CardHeader>
            <CardContent>
              {s.events.length ? (
                <ul className="space-y-1 text-sm">
                  {s.events.map((e, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: events are an append-only log
                    <li key={i} className="flex justify-between gap-2">
                      <span>{titleCase(e.type)}</span>
                      <span className="text-xs text-muted-foreground">{e.at ? formatDate(e.at, true) : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No tab switches or copy/paste recorded.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
