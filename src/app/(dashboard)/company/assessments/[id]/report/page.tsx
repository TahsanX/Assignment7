import type { Metadata } from "next";
import { ReportView } from "@/components/company/report-view";

export const metadata: Metadata = { title: "Assessment report" };

export default function Page() {
  return <ReportView />;
}
