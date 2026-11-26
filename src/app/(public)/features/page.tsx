import {
  BarChart3,
  Bell,
  Braces,
  FileDown,
  ListChecks,
  Lock,
  Mail,
  PenLine,
  ShieldAlert,
  Shuffle,
  Timer,
  UploadCloud,
} from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/shared/marketing";

export const metadata: Metadata = {
  title: "Features",
  description: "Question types, timed attempts, grading, analytics and moderation in CodeAssess.",
  openGraph: { title: "CodeAssess features", description: "Everything you need to run technical assessments." },
};

const GROUPS = [
  {
    title: "For companies",
    items: [
      { icon: ListChecks, title: "Three question types", text: "Multiple choice with one or many correct options, long-form written answers, and coding tasks with visible and hidden test cases." },
      { icon: Mail, title: "Bulk invitations", text: "Paste up to 100 emails. Each candidate receives a one-time hashed link, capped by your purchased slots." },
      { icon: PenLine, title: "Rubric grading", text: "Score written and coding answers, add feedback, finalise attempts and release results when you are ready." },
      { icon: BarChart3, title: "Analytics", text: "Completion funnel, score distribution, pass rate, per-question difficulty and a ranked leaderboard." },
      { icon: FileDown, title: "CSV export", text: "Download results for your ATS or spreadsheet, protected against formula injection." },
    ],
  },
  {
    title: "For candidates",
    items: [
      { icon: Timer, title: "Server-side timer", text: "A countdown that matches the server deadline. Answers autosave so a refresh never loses work." },
      { icon: Shuffle, title: "Shuffled questions", text: "Question and option order is seeded per attempt, which keeps screens fair." },
      { icon: Braces, title: "Code editor", text: "Write code with visible sample test cases next to the prompt." },
      { icon: UploadCloud, title: "Profile and résumé", text: "Keep your headline, skills, GitHub and résumé on file for every company that invites you." },
    ],
  },
  {
    title: "For administrators",
    items: [
      { icon: ShieldAlert, title: "Moderation", text: "Take down or remove assessments with a recorded reason." },
      { icon: Lock, title: "Roles and suspensions", text: "Change roles or suspend accounts; suspended users are blocked at the API." },
      { icon: Bell, title: "Audit trail", text: "Every sensitive change is written to an audit log with actor, before and after." },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        title="Everything a technical screen needs"
        description="From the first question you write to the final hiring report."
      />
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-16 sm:px-6">
        {GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={g.title}>
            <h2 id={g.title} className="text-2xl font-semibold tracking-tight">
              {g.title}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((f) => (
                <article key={f.title} className="rounded-2xl border p-5">
                  <f.icon className="size-5 text-primary" />
                  <h3 className="mt-3 font-medium">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
