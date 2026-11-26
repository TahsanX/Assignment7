import type { Metadata } from "next";
import { AttemptRunner } from "@/components/candidate/attempt-runner";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Assessment in progress" };

export default function Page() {
  return (
    <>
      <AttemptRunner />
    </>
  );
}
