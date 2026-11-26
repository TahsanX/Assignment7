import type { Metadata } from "next";
import { ProblemForm } from "@/components/company/problem-form";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "New problem" };

export default function Page() {
  return (
    <>
      <PageHeader title="New problem" description="Add a question to your bank. You can attach it to any assessment later." />
      <ProblemForm />
    </>
  );
}
