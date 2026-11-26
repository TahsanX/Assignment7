import type { Metadata } from "next";
import { ResultView } from "@/components/candidate/result-view";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Result" };

export default function Page() {
  return (
    <>
      <ResultView />
    </>
  );
}
