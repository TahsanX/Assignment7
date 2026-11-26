import type { Metadata } from "next";
import { AssessmentDetail } from "@/components/company/assessment-detail";

export const metadata: Metadata = { title: "Assessment" };

export default function Page() {
  return <AssessmentDetail />;
}
