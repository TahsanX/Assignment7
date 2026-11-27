"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { NativeSelect } from "@/components/shared/native-select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useProblems } from "@/hooks/queries";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { type AssessmentInput, assessmentSchema } from "@/lib/schemas";
import type { AssessmentDetail, ProblemSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const RATE = 2;
const STEPS = [
  { title: "Details", fields: ["title", "description"] },
  { title: "Rules & schedule", fields: ["durationMins", "passMarks", "candidateSlots", "maxAttempts", "startsAt", "endsAt"] },
  { title: "Questions", fields: ["problemIds"] },
  { title: "Review", fields: [] },
] as const;

function ProblemPicker({
  selected,
  onToggle,
}: {
  selected: Map<string, ProblemSummary>;
  onToggle: (p: ProblemSummary) => void;
}) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const debounced = useDebounce(q);
  const { data, isPending } = useProblems({ limit: 50, q: debounced, type, sortBy: "createdAt", order: "desc" });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your bank" aria-label="Search problems" className="pl-8" />
        </div>
        <NativeSelect value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type" className="sm:w-40">
          <option value="">All types</option>
          <option value="MCQ">MCQ</option>
          <option value="WRITTEN">Written</option>
          <option value="CODING">Coding</option>
        </NativeSelect>
      </div>
      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : data?.items.length ? (
        <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
          {data.items.map((p) => {
            const on = selected.has(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onToggle(p)}
                  aria-pressed={on}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                    on ? "border-primary bg-primary/5" : "hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded border",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-input",
                    )}
                  >
                    {on && <Check className="size-3.5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.title}</span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <StatusBadge value={p.type} />
                      <StatusBadge value={p.difficulty} />
                    </span>
                  </span>
                  <span className="text-sm tabular-nums text-muted-foreground">{p.points} pts</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          title="No problems found"
          description="Add questions to your bank first."
          action={
            <Link href="/company/problems/new" className={buttonVariants({ variant: "outline" })}>
              Create a problem
            </Link>
          }
        />
      )}
    </div>
  );
}

export function AssessmentWizard() {
  const router = useRouter();
  const qc = useQueryClient();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(new Map<string, ProblemSummary>());
  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AssessmentInput>({
    resolver: zodResolver(assessmentSchema),
    mode: "onTouched",
    defaultValues: {
      title: "",
      description: "",
      durationMins: 60,
      passMarks: 0,
      candidateSlots: 10,
      maxAttempts: 1,
      startsAt: "",
      endsAt: "",
      problemIds: [],
    },
  });
  const values = watch();
  const totalPoints = [...picked.values()].reduce((s, p) => s + p.points, 0);

  const toggle = (p: ProblemSummary) => {
    const next = new Map(picked);
    if (next.has(p.id)) next.delete(p.id);
    else next.set(p.id, p);
    setPicked(next);
    setValue("problemIds", [...next.keys()], { shouldValidate: step === 2 });
  };

  const create = useMutation({
    mutationFn: async (v: AssessmentInput) => {
      const created = await api.post<AssessmentDetail>("/assessments", {
        title: v.title,
        description: v.description,
        durationMins: v.durationMins,
        passMarks: v.passMarks,
        candidateSlots: v.candidateSlots,
        maxAttempts: v.maxAttempts,
        startsAt: v.startsAt ? new Date(v.startsAt).toISOString() : null,
        endsAt: v.endsAt ? new Date(v.endsAt).toISOString() : null,
      });
      await api.post(`/assessments/${created.id}/problems`, { problemIds: v.problemIds });
      return created;
    },
    onSuccess: (a) => {
      toast.success("Assessment created as a draft");
      qc.invalidateQueries({ queryKey: ["assessments"] });
      router.push(`/company/assessments/${a.id}`);
    },
  });

  const next = async () => {
    const ok = await trigger(STEPS[step].fields as unknown as (keyof AssessmentInput)[]);
    if (ok) setStep((s) => s + 1);
  };

  return (
    <div className="grid gap-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined} className="space-y-2">
            <div className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
            <p className={cn("text-xs sm:text-sm", i === step ? "font-medium" : "text-muted-foreground")}>
              <span className="hidden sm:inline">{i + 1}. </span>
              {s.title}
            </p>
          </li>
        ))}
      </ol>

      <form
        onSubmit={(e) => {
          // Only the explicit "Create draft" click on the review step may save.
          if (step !== STEPS.length - 1) return e.preventDefault();
          return handleSubmit((v) => create.mutate(v))(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") e.preventDefault();
        }}
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[step].title}</CardTitle>
            <CardDescription>
              {
                [
                  "Name the assessment and tell candidates what to expect.",
                  "Time limit, passing score and how many candidates you will invite.",
                  "Pick questions from your problem bank.",
                  "Check everything before saving as a draft.",
                ][step]
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {step === 0 && (
              <>
                <Field label="Title" htmlFor="title" error={errors.title?.message}>
                  <Input id="title" placeholder="Backend Engineer Screening" aria-invalid={!!errors.title} {...register("title")} />
                </Field>
                <Field label="Description" htmlFor="description" error={errors.description?.message} hint="Shown to candidates before they start.">
                  <Textarea id="description" rows={5} {...register("description")} />
                </Field>
              </>
            )}
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Duration (minutes)" htmlFor="durationMins" error={errors.durationMins?.message}>
                  <Input id="durationMins" type="number" aria-invalid={!!errors.durationMins} {...register("durationMins", { valueAsNumber: true })} />
                </Field>
                <Field label="Pass marks" htmlFor="passMarks" error={errors.passMarks?.message} hint="Minimum total score to pass.">
                  <Input id="passMarks" type="number" aria-invalid={!!errors.passMarks} {...register("passMarks", { valueAsNumber: true })} />
                </Field>
                <Field label="Candidate slots" htmlFor="candidateSlots" error={errors.candidateSlots?.message} hint={`Price at publish: ${formatMoney((values.candidateSlots || 0) * RATE)}`}>
                  <Input id="candidateSlots" type="number" aria-invalid={!!errors.candidateSlots} {...register("candidateSlots", { valueAsNumber: true })} />
                </Field>
                <Field label="Attempts per candidate" htmlFor="maxAttempts" error={errors.maxAttempts?.message}>
                  <NativeSelect id="maxAttempts" {...register("maxAttempts", { valueAsNumber: true })}>
                    <option value={1}>1 attempt</option>
                    <option value={2}>2 attempts</option>
                    <option value={3}>3 attempts</option>
                  </NativeSelect>
                </Field>
                <Field label="Opens (optional)" htmlFor="startsAt" error={errors.startsAt?.message}>
                  <Input id="startsAt" type="datetime-local" {...register("startsAt")} />
                </Field>
                <Field label="Closes (optional)" htmlFor="endsAt" error={errors.endsAt?.message}>
                  <Input id="endsAt" type="datetime-local" aria-invalid={!!errors.endsAt} {...register("endsAt")} />
                </Field>
              </div>
            )}
            {step === 2 && (
              <>
                <p className="text-sm text-muted-foreground">
                  {picked.size} selected · {totalPoints} points total
                </p>
                {errors.problemIds?.message && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.problemIds.message}
                  </p>
                )}
                <ProblemPicker selected={picked} onToggle={toggle} />
              </>
            )}
            {step === 3 && (
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  ["Title", values.title],
                  ["Duration", `${values.durationMins} minutes`],
                  ["Pass marks", `${values.passMarks} / ${totalPoints}`],
                  ["Candidate slots", values.candidateSlots],
                  ["Attempts", values.maxAttempts],
                  ["Window", values.startsAt || values.endsAt ? `${values.startsAt || "now"} → ${values.endsAt || "open"}` : "Always open"],
                  ["Questions", [...picked.values()].map((p) => p.title).join(", ")],
                  ["Publishing price", formatMoney(values.candidateSlots * RATE)],
                ].map(([k, v]) => (
                  <div key={String(k)}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
                {values.passMarks > totalPoints && (
                  <p role="alert" className="text-destructive sm:col-span-2">
                    Pass marks exceed the total available points; nobody could pass.
                  </p>
                )}
              </dl>
            )}
          </CardContent>
        </Card>

        <div className="mt-4 flex justify-between">
          <Button type="button" variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button key="next" type="button" onClick={next}>
              Next <ChevronRight />
            </Button>
          ) : (
            <Button key="submit" type="submit" disabled={create.isPending || values.passMarks > totalPoints}>
              {create.isPending && <Loader2 className="animate-spin" />} Create draft
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
