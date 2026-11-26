"use client";

import { Award, CheckCircle2, Clock, Download, Gauge, Trophy } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BarChartCard } from "@/components/charts/lazy";
import { type Column, DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardSkeleton } from "@/components/shared/skeletons";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useReport } from "@/hooks/queries";
import type { Report } from "@/lib/types";

type Row = Report["leaderboard"][number];

export function ReportView() {
  const { id } = useParams<{ id: string }>();
  const { data: r, isPending, error } = useReport(id);
  if (isPending) return <DashboardSkeleton />;
  if (error) throw error;

  const columns: Column<Row>[] = [
    { header: "#", cell: (l) => <span className="tabular-nums">{l.rank}</span> },
    {
      header: "Candidate",
      cell: (l) => (
        <div>
          <p className="font-medium">{l.candidate.name}</p>
          <p className="text-xs text-muted-foreground">{l.candidate.email}</p>
        </div>
      ),
    },
    { header: "Score", cell: (l) => <span className="tabular-nums">{l.score}{l.totalPoints ? ` / ${l.totalPoints}` : ""}</span> },
    { header: "Result", cell: (l) => <StatusBadge value={l.passed ? "PASSED" : "FAILED"} /> },
  ];

  return (
    <>
      <PageHeader
        title={`Report · ${r.assessment.title}`}
        description={`Pass mark ${r.assessment.passMarks}. Updated as candidates are evaluated.`}
        actions={
          <>
            <Link href={`/company/assessments/${id}`} className={buttonVariants({ variant: "outline" })}>
              Back to assessment
            </Link>
            {/* Plain link: the proxy streams the CSV with its Content-Disposition header. */}
            <a href={`/api/proxy/assessments/${id}/report/export`} className={buttonVariants()} download>
              <Download /> Export CSV
            </a>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Average score" value={r.scores.average} hint={`Median ${r.scores.median}`} icon={Gauge} />
        <StatCard label="Pass rate" value={`${r.scores.passRate}%`} hint={`Highest ${r.scores.highest} · lowest ${r.scores.lowest}`} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Completion" value={`${r.funnel.completionRate}%`} hint={`${r.funnel.completed} of ${r.funnel.invited} invited`} icon={Award} tone="sky" />
        <StatCard label="Avg. time" value={`${r.scores.averageTimeMinutes} min`} icon={Clock} tone="amber" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard
          title="Candidate funnel"
          description="From invitation to evaluated attempt"
          data={[
            { label: "Invited", value: r.funnel.invited },
            { label: "Attempted", value: r.funnel.attempted },
            { label: "Completed", value: r.funnel.completed },
            { label: "Evaluated", value: r.funnel.evaluated },
          ]}
          valueLabel="Candidates"
        />
        <BarChartCard
          title="Average score per question"
          description="Lower bars point to harder questions"
          layout="vertical"
          data={r.perProblem.map((p) => ({ label: p.title.length > 18 ? `${p.title.slice(0, 17)}…` : p.title, value: p.averageScore }))}
          valueLabel="Avg. points"
        />
      </div>
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Trophy className="size-5 text-amber-500" /> Leaderboard
        </h2>
        <DataTable
          columns={columns}
          rows={r.leaderboard}
          rowKey={(l) => l.candidate.id + l.rank}
          empty={{ title: "No evaluated attempts yet", description: "Finalise submissions to rank candidates.", icon: Trophy }}
        />
      </section>
    </>
  );
}
