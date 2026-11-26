"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/shared/field";
import { NativeSelect } from "@/components/shared/native-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { type ProblemInput, problemSchema } from "@/lib/schemas";
import type { Problem } from "@/lib/types";
import { cn } from "@/lib/utils";

const OPTION_IDS = "abcdefgh".split("");

function toDefaults(p?: Problem): ProblemInput {
  if (!p)
    return {
      type: "MCQ",
      title: "",
      body: "",
      difficulty: "MEDIUM",
      tags: "",
      points: 10,
      options: [{ text: "" }, { text: "" }],
      correct: [],
      testCases: [],
    };
  const options = p.options ?? [];
  return {
    type: p.type,
    title: p.title,
    body: p.body,
    difficulty: p.difficulty,
    tags: p.tags.join(", "),
    points: p.points,
    options: options.length ? options.map((o) => ({ text: o.text })) : [{ text: "" }, { text: "" }],
    correct: options.flatMap((o, i) => (p.correctAnswer?.includes(o.id) ? [i] : [])),
    testCases: (p.testCases ?? []).map((t) => ({ ...t, hidden: !!t.hidden })),
  };
}

function toPayload(v: ProblemInput, editing: boolean) {
  const base = {
    title: v.title,
    body: v.body,
    difficulty: v.difficulty,
    points: v.points,
    tags: v.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
  };
  const typed =
    v.type === "MCQ"
      ? {
          options: v.options.map((o, i) => ({ id: OPTION_IDS[i], text: o.text })),
          correctAnswer: v.correct.map((i) => OPTION_IDS[i]),
        }
      : v.type === "CODING"
        ? { testCases: v.testCases }
        : {};
  return editing ? { ...base, ...typed } : { type: v.type, ...base, ...typed };
}

export function ProblemForm({ problem }: { problem?: Problem }) {
  const router = useRouter();
  const qc = useQueryClient();
  const editing = !!problem;
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProblemInput>({ resolver: zodResolver(problemSchema), defaultValues: toDefaults(problem), mode: "onTouched" });
  const options = useFieldArray({ control, name: "options" });
  const tests = useFieldArray({ control, name: "testCases" });
  const type = watch("type");
  const correct = watch("correct");

  const save = useMutation({
    mutationFn: (v: ProblemInput) =>
      editing ? api.patch<Problem>(`/problems/${problem.id}`, toPayload(v, true)) : api.post<Problem>("/problems", toPayload(v, false)),
    onSuccess: () => {
      toast.success(editing ? "Problem updated" : "Problem added to your bank");
      qc.invalidateQueries({ queryKey: ["problems"] });
      router.push("/company/problems");
    },
  });

  const toggleCorrect = (i: number) =>
    setValue("correct", correct.includes(i) ? correct.filter((c) => c !== i) : [...correct, i], { shouldValidate: true });

  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Question</CardTitle>
            <CardDescription>What the candidate reads.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field label="Title" htmlFor="title" error={errors.title?.message}>
              <Input id="title" aria-invalid={!!errors.title} {...register("title")} />
            </Field>
            <Field label="Prompt" htmlFor="body" error={errors.body?.message} hint="Plain text; line breaks are kept.">
              <Textarea id="body" rows={7} aria-invalid={!!errors.body} {...register("body")} />
            </Field>
          </CardContent>
        </Card>

        {type === "MCQ" && (
          <Card>
            <CardHeader>
              <CardTitle>Options</CardTitle>
              <CardDescription>Tick every correct option. Candidates may select several.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {options.fields.map((f, i) => (
                <div key={f.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={correct.includes(i)}
                    onCheckedChange={() => toggleCorrect(i)}
                    aria-label={`Option ${OPTION_IDS[i].toUpperCase()} is correct`}
                  />
                  <span className="w-5 text-sm font-medium text-muted-foreground">{OPTION_IDS[i].toUpperCase()}</span>
                  <Input aria-label={`Option ${OPTION_IDS[i].toUpperCase()} text`} {...register(`options.${i}.text`)} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={options.fields.length <= 2}
                    aria-label="Remove option"
                    onClick={() => {
                      options.remove(i);
                      setValue("correct", correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)));
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
              {(errors.options?.message || errors.options?.root?.message) && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.options?.message ?? errors.options?.root?.message}
                </p>
              )}
              {errors.correct?.message && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.correct.message}
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-start"
                disabled={options.fields.length >= 8}
                onClick={() => options.append({ text: "" })}
              >
                <Plus /> Add option
              </Button>
            </CardContent>
          </Card>
        )}

        {type === "CODING" && (
          <Card>
            <CardHeader>
              <CardTitle>Test cases</CardTitle>
              <CardDescription>Visible cases are shown to candidates; hidden ones are only for grading.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {tests.fields.map((f, i) => (
                <div key={f.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
                  <Field label="Input" htmlFor={`tc-in-${i}`}>
                    <Textarea id={`tc-in-${i}`} rows={2} className="font-mono" {...register(`testCases.${i}.input`)} />
                  </Field>
                  <Field label="Expected output" htmlFor={`tc-out-${i}`}>
                    <Textarea id={`tc-out-${i}`} rows={2} className="font-mono" {...register(`testCases.${i}.expectedOutput`)} />
                  </Field>
                  <div className="flex items-center justify-between sm:col-span-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="accent-primary" {...register(`testCases.${i}.hidden`)} /> Hidden from candidates
                    </label>
                    <Button type="button" variant="ghost" size="sm" onClick={() => tests.remove(i)}>
                      <Trash2 /> Remove
                    </Button>
                  </div>
                </div>
              ))}
              {(errors.testCases?.message || errors.testCases?.root?.message) && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.testCases?.message ?? errors.testCases?.root?.message}
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-start"
                disabled={tests.fields.length >= 20}
                onClick={() => tests.append({ input: "", expectedOutput: "", hidden: false })}
              >
                <Plus /> Add test case
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <fieldset className="grid gap-1.5" disabled={editing}>
            <legend className="mb-1.5 text-sm font-medium">Type</legend>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
              {(["MCQ", "WRITTEN", "CODING"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setValue("type", t, { shouldValidate: false })}
                  aria-pressed={type === t}
                  className={cn(
                    "rounded-md px-2 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed",
                    type === t ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t === "MCQ" ? "MCQ" : t.charAt(0) + t.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            {editing && <p className="text-xs text-muted-foreground">Type can&apos;t change after creation.</p>}
          </fieldset>
          <Field label="Difficulty" htmlFor="difficulty">
            <NativeSelect id="difficulty" {...register("difficulty")}>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </NativeSelect>
          </Field>
          <Field label="Points" htmlFor="points" error={errors.points?.message}>
            <Input id="points" type="number" min={1} max={100} aria-invalid={!!errors.points} {...register("points", { valueAsNumber: true })} />
          </Field>
          <Field label="Tags" htmlFor="tags" error={errors.tags?.message} hint="Comma separated, e.g. http, rest">
            <Input id="tags" {...register("tags")} />
          </Field>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {editing ? "Save changes" : "Create problem"}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
