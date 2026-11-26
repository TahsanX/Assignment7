import type { Metadata } from "next";
import { AssessmentWizard } from "@/components/company/assessment-wizard";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "New assessment" };

export default function Page() {
  return (
    <>
      <PageHeader title="New assessment" description="Four quick steps. It is saved as a draft until you publish." />
      <AssessmentWizard />
    </>
  );
}
