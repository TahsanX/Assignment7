"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, CloudOff, Loader2, Send, Timer } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { NativeSelect } from "@/components/shared/native-select";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useAssessment, useAttempt } from "@/hooks/queries";
import { useCountdown } from "@/hooks/use-countdown";
import { api } from "@/lib/api";
import type { AnswerResponse, AttemptQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";

type SaveState = "idle" | "saving" | "saved" | "error";
const LANGUAGES = ["javascript", "typescript", "python", "java", "cpp", "go"];

const answered = (q: AttemptQuestion, r: AnswerResponse | undefined) =>
  !!r && (q.type === "MCQ" ? (r.selected?.length ?? 0) > 0 : q.type === "CODING" ? !!r.code?.trim() : !!r.text?.trim());

function QuestionEditor({
  q,
  value,
  onChange,
}: {
  q: AttemptQuestion;
  value: AnswerResponse | undefined;
  onChange: (r: AnswerResponse) => void;
}) {
  if (q.type === "MCQ") {
    const selected = new Set(value?.selected ?? []);
    return (
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">Select all that apply</legend>
        {q.options?.map((o) => {
          const on = selected.has(o.id);
          return (
            <label
              key={o.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                on ? "border-primary bg-primary/5" : "hover:bg-muted",
              )}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => {
                  const next = new Set(selected);
                  if (on) next.delete(o.id);
                  else next.add(o.id);
                  onChange({ selected: [...next] });
                }}
                className="mt-0.5 size-4 accent-primary"
              />
              <span className="text-sm">{o.text}</span>
            </label>
          );
        })}
      </fieldset>
    );
  }
  if (q.type === "CODING") {
    return (
      <div className="space-y-3">
        <NativeSelect
          aria-label="Language"
          value={value?.language ?? "javascript"}
          onChange={(e) => onChange({ ...value, language: e.target.value, code: value?.code ?? "" })}
          className="w-44"
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </NativeSelect>
        <Textarea
          aria-label="Code answer"
          spellCheck={false}
          rows={16}
          value={value?.code ?? ""}
          onChange={(e) => onChange({ language: value?.language ?? "javascript", code: e.target.value })}
          onKeyDown={(e) => {
            // Insert two spaces on Tab so the editor behaves like one; Shift+Tab still moves focus.
            if (e.key === "Tab" && !e.shiftKey) {
              e.preventDefault();
              const t = e.currentTarget;
              const { selectionStart: s, selectionEnd: end } = t;
              const code = `${t.value.slice(0, s)}  ${t.value.slice(end)}`;
              onChange({ language: value?.language ?? "javascript", code });
              requestAnimationFrame(() => t.setSelectionRange(s + 2, s + 2));
            }
          }}
          className="min-h-72 bg-slate-950 font-mono text-sm text-slate-100 dark:bg-slate-950"
        />
        {q.sampleTestCases && q.sampleTestCases.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Sample test cases</p>
            {q.sampleTestCases.map((t, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: sample cases have no id
              <div key={i} className="grid gap-2 rounded-lg bg-muted p-3 font-mono text-xs sm:grid-cols-2">
                <p>
                  <span className="text-muted-foreground">input:</span> {t.input}
                </p>
                <p>
                  <span className="text-muted-foreground">expected:</span> {t.expectedOutput}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <Textarea
      aria-label="Written answer"
      rows={12}
      value={value?.text ?? ""}
      onChange={(e) => onChange({ text: e.target.value })}
      placeholder="Write your answer…"
    />
  );
}

export function AttemptRunner() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: attempt, isPending, error } = useAttempt(id);
  const { data: assessment } = useAssessment(attempt?.assessmentId ?? "");
  const [answers, setAnswers] = useState<Record<string, AnswerResponse>>({});
  const [saveState, setSaveState] = useState<Record<string, SaveState>>({});
  const [index, setIndex] = useState(0);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const pending = useRef<Record<string, AnswerResponse>>({});
  const seeded = useRef(false);

  useEffect(() => {
    if (!attempt?.questions || seeded.current) return;
    seeded.current = true;
    setAnswers(
      Object.fromEntries(attempt.questions.filter((q) => q.savedResponse).map((q) => [q.id, q.savedResponse as AnswerResponse])),
    );
  }, [attempt]);

  const persist = useCallback(
    async (problemId: string) => {
      const response = pending.current[problemId];
      if (!response) return;
      delete pending.current[problemId];
      setSaveState((s) => ({ ...s, [problemId]: "saving" }));
      try {
        await api.put(`/attempts/${id}/answers/${problemId}`, { response });
        setSaveState((s) => ({ ...s, [problemId]: "saved" }));
      } catch (e) {
        setSaveState((s) => ({ ...s, [problemId]: "error" }));
        toast.error(e instanceof Error ? e.message : "Could not save answer");
      }
    },
    [id],
  );

  const flushAll = useCallback(async () => {
    for (const t of Object.values(timers.current)) clearTimeout(t);
    await Promise.all(Object.keys(pending.current).map(persist));
  }, [persist]);

  const change = (problemId: string, r: AnswerResponse) => {
    setAnswers((a) => ({ ...a, [problemId]: r }));
    pending.current[problemId] = r;
    clearTimeout(timers.current[problemId]);
    timers.current[problemId] = setTimeout(() => persist(problemId), 800);
  };

  const submit = useMutation({
    mutationFn: async () => {
      await flushAll();
      return api.post<{ status: string; timedOut?: boolean }>(`/attempts/${id}/submit`);
    },
    onSuccess: (r) => {
      toast.success(r.timedOut ? "Time is up. Your answers were submitted." : "Submitted. Well done!");
      qc.invalidateQueries({ queryKey: ["my-attempts"] });
      qc.removeQueries({ queryKey: ["attempt", id] });
      router.replace(`/candidate/attempts/${id}/result`);
    },
  });

  const { secondsLeft, label } = useCountdown(attempt?.deadlineAt, () => {
    if (attempt?.status === "IN_PROGRESS" && !submit.isPending) submit.mutate();
  });

  // Lightweight integrity signals; the server stores them on the attempt for evaluators.
  useEffect(() => {
    if (attempt?.status !== "IN_PROGRESS") return;
    const log = (type: string) => api.post(`/attempts/${id}/events`, { type }).catch(() => undefined);
    const onVisibility = () => document.visibilityState === "hidden" && log("TAB_SWITCH");
    const onCopy = () => log("COPY");
    const onPaste = () => log("PASTE");
    const onUnload = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length) e.preventDefault();
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("copy", onCopy);
    document.addEventListener("paste", onPaste);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("paste", onPaste);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [attempt?.status, id]);

  if (isPending) return <DetailSkeleton />;
  if (error) throw error;

  if (attempt.status !== "IN_PROGRESS" || !attempt.questions) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <StatusBadge value={attempt.status} className="text-sm" />
          <p className="font-medium">This attempt is no longer in progress.</p>
          <Link href={`/candidate/attempts/${id}/result`} className={buttonVariants()}>
            See status
          </Link>
        </CardContent>
      </Card>
    );
  }

  const questions = attempt.questions;
  const q = questions[index];
  const done = questions.filter((x) => answered(x, answers[x.id])).length;
  const urgent = secondsLeft <= 300;
  const state = saveState[q.id] ?? "idle";

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold">{assessment?.title ?? "Assessment"}</h1>
          <div className="mt-1 flex items-center gap-2">
            <Progress value={(done / questions.length) * 100} className="w-32" aria-label="Answered questions" />
            <span className="text-xs text-muted-foreground">
              {done}/{questions.length} answered
            </span>
          </div>
        </div>
        <div
          role="timer"
          aria-live={urgent ? "assertive" : "off"}
          aria-label={`Time left ${label}`}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-lg tabular-nums",
            urgent ? "bg-rose-500/15 text-rose-600 dark:text-rose-400" : "bg-muted",
          )}
        >
          <Timer className="size-4" /> {label}
        </div>
        <ConfirmButton
          title="Submit your answers?"
          description={`You answered ${done} of ${questions.length} questions. You can't change answers after submitting.`}
          confirmLabel="Submit"
          disabled={submit.isPending}
          onConfirm={() => submit.mutateAsync()}
        >
          {submit.isPending ? <Loader2 className="animate-spin" /> : <Send />} Submit
        </ConfirmButton>
      </div>

      <div className="grid gap-4 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Questions" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {questions.map((x, i) => {
            const ok = answered(x, answers[x.id]);
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? "step" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                  i === index ? "border-primary bg-primary/5 font-medium" : "hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-[10px]",
                    ok ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground",
                  )}
                >
                  {ok ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="max-w-40 truncate">{x.title}</span>
              </button>
            );
          })}
        </nav>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge value={q.type} />
              <StatusBadge value={q.difficulty} />
              <span className="text-xs text-muted-foreground">{q.points} points</span>
              <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground" aria-live="polite">
                {state === "saving" && (
                  <>
                    <Loader2 className="size-3 animate-spin" /> Saving…
                  </>
                )}
                {state === "saved" && (
                  <>
                    <Check className="size-3 text-emerald-500" /> Saved
                  </>
                )}
                {state === "error" && (
                  <>
                    <CloudOff className="size-3 text-destructive" /> Not saved
                  </>
                )}
              </span>
            </div>
            <CardTitle className="text-lg">
              {index + 1}. {q.title}
            </CardTitle>
            <CardDescription className="text-sm whitespace-pre-wrap text-foreground/80">{q.body}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <QuestionEditor q={q} value={answers[q.id]} onChange={(r) => change(q.id, r)} />
            {urgent && (
              <p className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400">
                <AlertTriangle className="size-4" /> Less than five minutes left. Answers submit automatically at 00:00.
              </p>
            )}
            <div className="flex justify-between">
              <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                <ChevronLeft /> Previous
              </Button>
              <Button variant="outline" disabled={index === questions.length - 1} onClick={() => setIndex((i) => i + 1)}>
                Next <ChevronRight />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
