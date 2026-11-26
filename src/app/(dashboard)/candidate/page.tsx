import type { Metadata } from "next";
import { CandidateOverview } from "@/components/candidate/candidate-overview";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Candidate dashboard" };

export default function Page() {
  return (
    <>
      <PageHeader title="Candidate dashboard" description="Your invitations, attempts and results." />
      <CandidateOverview />
    </>
  );
}
