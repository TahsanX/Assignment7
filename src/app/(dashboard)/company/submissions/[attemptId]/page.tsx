import type { Metadata } from "next";
import { EvaluateView } from "@/components/company/evaluate-view";

export const metadata: Metadata = { title: "Evaluate submission" };

export default function Page() {
  return <EvaluateView />;
}
