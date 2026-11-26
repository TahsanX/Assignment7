import type { Metadata } from "next";
import { AttemptsView } from "@/components/candidate/attempts-view";
import { PageHeader } from "@/components/shared/page-header";
import { ListPageSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "My attempts" };

export default function Page() {
  return (
    <>
      <PageHeader title="My attempts" description="Every assessment you've started." />
      <AttemptsView />
    </>
  );
}
