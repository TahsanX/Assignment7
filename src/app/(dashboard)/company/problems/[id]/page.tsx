import type { Metadata } from "next";
import { EditProblem } from "@/components/company/edit-problem";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Edit problem" };

export default function Page() {
  return (
    <>
      <PageHeader title="Edit problem" description="Changes apply to every draft that uses this question." />
      <EditProblem />
    </>
  );
}
