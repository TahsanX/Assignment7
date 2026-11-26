import type { Metadata } from "next";
import { CompanyProfileForm } from "@/components/shared/profile-forms";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Company profile" };

export default function Page() {
  return (
    <>
      <PageHeader title="Company profile" description="How candidates see your company." />
      <CompanyProfileForm />
    </>
  );
}
