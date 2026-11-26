import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProblemsView } from "@/components/company/problems-view";
import { PageHeader } from "@/components/shared/page-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Problem bank" };

export default function Page() {
  return (
    <>
      <PageHeader
        title="Problem bank"
        description="Reusable MCQ, written and coding questions."
        actions={
          <Link href="/company/problems/new" className={buttonVariants()}>
            <Plus /> New problem
          </Link>
        }
      />
      <ProblemsView />
    </>
  );
}
