import type { Metadata } from "next";
import { Suspense } from "react";
import { AcceptInvite } from "@/components/candidate/accept-invite";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Accept invitation" };

export default function Page() {
  return (
    <>
      <PageHeader title="Accept invitation" description="Paste the token from your invitation email." />
      <Suspense fallback={<DetailSkeleton />}>
        <AcceptInvite />
      </Suspense>
    </>
  );
}
