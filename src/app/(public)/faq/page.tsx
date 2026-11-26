import type { Metadata } from "next";
import { PageHero } from "@/components/shared/marketing";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about timers, grading, payments and roles in CodeAssess.",
  openGraph: { title: "CodeAssess FAQ", description: "Common questions about running assessments." },
};

const FAQS = [
  {
    q: "What happens if a candidate refreshes or loses connection?",
    a: "Answers are saved to the server as the candidate works, and the deadline is stored server-side. Reopening the attempt restores saved answers and the remaining time.",
  },
  {
    q: "What happens when time runs out?",
    a: "The attempt is submitted automatically. Late saves are rejected by the API after a five-second grace period.",
  },
  {
    q: "How are coding questions graded?",
    a: "Candidates see the visible sample test cases. Companies score coding answers against the full rubric, including hidden cases, and can leave feedback.",
  },
  {
    q: "When do candidates see their results?",
    a: "Only after the company finalises evaluation and releases results for that assessment.",
  },
  {
    q: "How does payment work?",
    a: "When you request to publish, the price is candidate slots × $2. You pay through Stripe Checkout and the assessment is published as soon as Stripe confirms the payment.",
  },
  {
    q: "Can a candidate take the same assessment twice?",
    a: "Only if the company allows more than one attempt (up to three), and never two attempts at the same time.",
  },
  {
    q: "Who can become an administrator?",
    a: "Self-registration offers company and candidate roles only. Admin access is granted by an existing administrator.",
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="Frequently asked questions"
        description="Can't find what you need? Use the contact page and we'll get back to you."
      />
      <div className="mx-auto max-w-3xl divide-y px-4 py-12 sm:px-6">
        {FAQS.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
