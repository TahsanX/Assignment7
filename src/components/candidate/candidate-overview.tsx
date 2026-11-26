"use client";

import { Award, CheckCircle2, History, Mail, Timer } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyAttempts, useMyInvitations } from "@/hooks/queries";
import { formatDate } from "@/lib/format";
import { AttemptAction } from "./attempts-view";
import { StartButton } from "./invitations-view";

export function CandidateOverview() {
  const invites = useMyInvitations({ limit: 5 });
  const pending = useMyInvitations({ limit: 1, status: "PENDING" });
  const attempts = useMyAttempts({ limit: 5 });
  const active = useMyAttempts({ limit: 5, status: "IN_PROGRESS" });
  const evaluated = useMyAttempts({ limit: 1, status: "EVALUATED" });

  return (
    <>
      {active.data?.items.map((a) => (
        <div
          key={a.id}
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm">
            <Timer className="size-4 text-sky-600" /> <span className="font-medium">{a.assessment.title}</span> is in progress
            and the clock is running.
          </p>
          <Link href={`/candidate/attempts/${a.id}`} className={buttonVariants({ size: "sm" })}>
            Resume now
          </Link>
        </div>
      ))}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Invitations" value={invites.data?.meta.total ?? "—"} icon={Mail} />
        <StatCard label="Awaiting acceptance" value={pending.data?.meta.total ?? "—"} icon={CheckCircle2} tone="amber" />
        <StatCard label="Attempts" value={attempts.data?.meta.total ?? "—"} icon={History} tone="sky" />
        <StatCard label="Graded" value={evaluated.data?.meta.total ?? "—"} icon={Award} tone="emerald" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Latest invitations</CardTitle>
            <Link href="/candidate/invitations" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {invites.isPending ? (
              <Skeleton className="h-40" />
            ) : invites.data?.items.length ? (
              <ul className="divide-y">
                {invites.data.items.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{i.assessment.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {i.assessment.durationMins} min · expires {formatDate(i.expiresAt)}
                      </p>
                    </div>
                    <StatusBadge value={i.status} />
                    <StartButton inv={i} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No invitations yet" icon={Mail} description="Invitations from companies show up here." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent attempts</CardTitle>
            <Link href="/candidate/attempts" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {attempts.isPending ? (
              <Skeleton className="h-40" />
            ) : attempts.data?.items.length ? (
              <ul className="divide-y">
                {attempts.data.items.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{a.assessment.title}</p>
                      <p className="text-xs text-muted-foreground">Started {formatDate(a.startedAt, true)}</p>
                    </div>
                    <StatusBadge value={a.status} />
                    <AttemptAction a={a} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No attempts yet" icon={History} />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
