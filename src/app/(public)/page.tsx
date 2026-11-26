import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  ShieldCheck,
  Timer,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { serverFetch } from "@/lib/server-api";
import type { PublicStats } from "@/lib/types";

export const revalidate = 300;

async function getStats() {
  try {
    return await serverFetch<PublicStats>("/public/stats", { revalidate: 300 });
  } catch {
    return null;
  }
}

const FLOW = [
  {
    icon: Building2,
    role: "Companies",
    title: "Build, publish and invite",
    text: "Assemble MCQ, written and coding questions, pay per candidate slot with Stripe, and send one-time invitations.",
  },
  {
    icon: GraduationCap,
    role: "Candidates",
    title: "Take a fair, timed attempt",
    text: "Accept the invite, start when ready and answer against a server-side clock with autosave on every question.",
  },
  {
    icon: ShieldCheck,
    role: "Admins",
    title: "Keep the platform honest",
    text: "Moderate assessments, manage user roles and suspensions, and trace every change in the audit log.",
  },
];

const FEATURES = [
  { icon: Timer, title: "Server-authoritative timer", text: "Deadlines live on the server, so refreshing or changing clocks never buys extra time." },
  { icon: ClipboardCheck, title: "Auto + manual grading", text: "MCQs grade instantly; written and coding answers get rubric scores and feedback." },
  { icon: BarChart3, title: "Hiring analytics", text: "Funnels, pass rates, per-question difficulty and a leaderboard, exportable to CSV." },
  { icon: CreditCard, title: "Pay to publish", text: "Transparent per-slot pricing through Stripe Checkout with instant publishing." },
];

export default async function HomePage() {
  const stats = await getStats();

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-emerald-500" /> Built for technical hiring teams
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Assess developers on real skills, not résumé keywords.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              CodeAssess runs timed MCQ, written and coding assessments end to end, from invitation to
              graded report, so your team can compare candidates on evidence.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={buttonVariants({ size: "lg", className: "h-11 px-5" })}>
                Start hiring <ArrowRight />
              </Link>
              <Link
                href="/login"
                className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 px-5" })}
              >
                Try a demo account
              </Link>
            </div>
          </div>
          <Image
            src="/hero-assessment.svg"
            alt="A candidate answering a coding question with a countdown timer"
            width={640}
            height={440}
            priority
            className="w-full rounded-2xl shadow-2xl shadow-primary/10"
          />
        </div>
      </section>

      {stats && (
        <section aria-label="Platform statistics" className="border-y bg-muted/30">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4">
            {[
              ["Hiring companies", stats.companies],
              ["Registered candidates", stats.candidates],
              ["Live & past assessments", stats.assessments],
              ["Graded attempts", stats.completedAttempts],
            ].map(([label, value]) => (
              <div key={label} className="text-center">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-semibold tracking-tight">One workflow, three roles</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">
          Every role gets its own dashboard and only the actions it is allowed to take.
        </p>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {FLOW.map((s, i) => (
            <li key={s.role} className="rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-5" />
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  Step {i + 1} · {s.role}
                </span>
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border p-5">
              <f.icon className="size-5 text-primary" />
              <h3 className="mt-3 font-medium">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <h2 className="text-2xl font-semibold">Ready to run your first assessment?</h2>
            <p className="mt-1 opacity-90">Create a company account and publish in minutes.</p>
          </div>
          <Link href="/register" className={buttonVariants({ variant: "secondary", size: "lg", className: "h-11 px-5" })}>
            Create account <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
