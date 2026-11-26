import { Eye, Scale, Zap } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/shared/marketing";

export const metadata: Metadata = {
  title: "About",
  description: "Why CodeAssess exists and the principles behind fair technical assessments.",
  openGraph: { title: "About CodeAssess", description: "Fair, evidence-based developer hiring." },
};

const VALUES = [
  {
    icon: Scale,
    title: "Fairness first",
    text: "Every candidate gets the same questions, the same clock and the same rubric. Question order is shuffled per attempt to discourage answer sharing.",
  },
  {
    icon: Eye,
    title: "Transparent results",
    text: "Companies decide when to release results, and candidates see a per-question breakdown with evaluator feedback instead of a bare pass or fail.",
  },
  {
    icon: Zap,
    title: "Less busywork",
    text: "MCQs are graded automatically, invitations are emailed with one-time links, and reports build themselves as submissions come in.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About CodeAssess"
        title="Hiring developers should be about what they can do"
        description="CodeAssess started as a backend for running structured technical screens. This dashboard is the full workflow on top of it: build, invite, attempt, grade and decide."
      />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-3">
        {VALUES.map((v) => (
          <article key={v.title} className="rounded-2xl border p-6">
            <v.icon className="size-6 text-primary" />
            <h2 className="mt-4 text-lg font-semibold">{v.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-3xl space-y-4 px-4 pb-20 text-muted-foreground sm:px-6">
        <h2 className="text-xl font-semibold text-foreground">How the platform is built</h2>
        <p>
          The API is an Express and PostgreSQL service with role-based access for companies,
          candidates and administrators. Attempts start inside a locked database transaction, so a
          candidate can never run two attempts at once. Deadlines are enforced on the server, and
          payments are verified with Stripe before an assessment goes live.
        </p>
        <p>
          This frontend is a Next.js App Router application. Marketing pages are statically
          rendered, dashboards stream with skeleton loaders, and every list keeps its filters in
          the URL so you can bookmark or share an exact view.
        </p>
      </section>
    </>
  );
}
