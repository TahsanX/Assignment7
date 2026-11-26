import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PriceCalculator } from "@/components/marketing/price-calculator";
import { PageHero } from "@/components/shared/marketing";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Pay per candidate slot when you publish an assessment. No subscription.",
  openGraph: { title: "CodeAssess pricing", description: "$2 per candidate slot, paid once at publish." },
};

const INCLUDED = [
  "Unlimited questions in your problem bank",
  "MCQ auto-grading and manual rubric scoring",
  "One-time email invitations",
  "Server-timed attempts with autosave",
  "Analytics report and CSV export",
  "Stripe receipt for every publish",
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Pay only for the candidates you invite"
        description="Drafting is free. When an assessment is ready, you buy candidate slots once and it goes live."
      />
      <section className="mx-auto grid max-w-5xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div className="rounded-2xl border p-6">
          <h2 className="text-lg font-semibold">Per-slot publishing</h2>
          <p className="mt-2 text-4xl font-semibold">
            $2<span className="text-base font-normal text-muted-foreground"> / candidate slot</span>
          </p>
          <ul className="mt-6 space-y-2">
            {INCLUDED.map((i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" /> {i}
              </li>
            ))}
          </ul>
          <Link href="/register" className={buttonVariants({ className: "mt-6 w-full" })}>
            Create a company account
          </Link>
        </div>
        <PriceCalculator />
      </section>
    </>
  );
}
