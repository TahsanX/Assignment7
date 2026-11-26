import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AssessmentsView } from "@/components/company/assessments-view";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Assessments" };

export default function Page() {
  return (
    <>
      <PageHeader
        title="Assessments"
        description="Draft, publish and track every assessment."
        actions={
          <Link href="/company/assessments/new" className={buttonVariants()}>
            <Plus /> New assessment
          </Link>
        }
      />
      <AssessmentsView />
    </>
  );
}
