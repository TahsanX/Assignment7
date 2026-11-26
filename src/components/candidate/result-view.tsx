"use client";

import { Award, Clock, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useResult } from "@/hooks/queries";
import { formatDate } from "@/lib/format";

export function ResultView() {
  const { id } = useParams<{ id: string }>();
  const { data: r, isPending, error } = useResult(id);
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;

  const back = (
    <Link href="/candidate/attempts" className={buttonVariants({ variant: "outline" })}>
      All attempts
    </Link>
  );

  if (r.score === undefined || r.score === null) {
    return (
      <>
        <PageHeader title={r.assessment} description={`Submitted ${formatDate(r.submittedAt, true)}`} actions={back} />
        <Card className="mx-auto max-w-lg">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <Clock className="size-10 text-amber-500" />
            <StatusBadge value={r.status} />
            <p className="font-medium">{r.message ?? "Your result is not available yet."}</p>
            <p className="text-sm text-muted-foreground">You&apos;ll get a notification when the company releases results.</p>
          </CardContent>
        </Card>
      </>
    );
  }

  const pct = r.totalPoints ? Math.round((r.score / r.totalPoints) * 100) : 0;

  return (
    <>
      <PageHeader title={r.assessment} description={`Submitted ${formatDate(r.submittedAt, true)}`} actions={back} />
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:text-left">
          <span
            className={
              r.passed
                ? "grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"
                : "grid size-16 place-items-center rounded-full bg-rose-500/15 text-rose-600"
            }
          >
            {r.passed ? <Award className="size-8" /> : <XCircle className="size-8" />}
          </span>
          <div className="flex-1 space-y-2">
            <p className="text-3xl font-semibold tabular-nums">
              {r.score} / {r.totalPoints} <span className="text-base font-normal text-muted-foreground">({pct}%)</span>
            </p>
            <Progress value={pct} aria-label="Score percentage" />
            <p className="text-sm text-muted-foreground">
              {r.passed ? "You passed" : "You did not reach"} the pass mark of {r.passMarks}.
            </p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {r.breakdown?.map((b, i) => (
              <li key={b.problemId} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-4">
                <span className="w-6 text-sm text-muted-foreground">{i + 1}.</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{b.title}</p>
                  {b.feedback && <p className="mt-1 text-sm text-muted-foreground">“{b.feedback}”</p>}
                </div>
                <StatusBadge value={b.type} />
                <span className="w-16 text-right font-medium tabular-nums">{b.score ?? 0} pts</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
