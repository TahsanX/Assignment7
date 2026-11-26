import type { Metadata } from "next";
import { CompanyOverview } from "@/components/company/company-overview";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Company dashboard" };

export default function Page() {
  return (
    <>
      <PageHeader title="Company dashboard" description="Your hiring pipeline at a glance." />
      <CompanyOverview />
    </>
  );
}
