import { cn } from "@/lib/utils";
import { titleCase } from "@/lib/format";

const TONES: Record<string, string> = {
  // assessment
  DRAFT: "bg-muted text-muted-foreground",
  PENDING_PAYMENT: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  PUBLISHED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  CLOSED: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  // invitation / attempt / payment
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  ACCEPTED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  EXPIRED: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  REVOKED: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  IN_PROGRESS: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  SUBMITTED: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  EVALUATED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  INITIATED: "bg-muted text-muted-foreground",
  COMPLETED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  FAILED: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  CANCELLED: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  // user
  ACTIVE: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  SUSPENDED: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  // problem
  MCQ: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  WRITTEN: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  CODING: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  EASY: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  MEDIUM: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  HARD: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  ADMIN: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  COMPANY: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  CANDIDATE: "bg-teal-500/15 text-teal-700 dark:text-teal-400",
};

export function StatusBadge({ value, className }: { value: string | null | undefined; className?: string }) {
  const v = value ?? "UNASSIGNED";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[v] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {v === "MCQ" ? "MCQ" : titleCase(v)}
    </span>
  );
}
