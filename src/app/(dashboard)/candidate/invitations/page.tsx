import type { Metadata } from "next";
import { InvitationsView } from "@/components/candidate/invitations-view";
import { PageHeader } from "@/components/shared/page-header";
import { ListPageSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "My invitations" };

export default function Page() {
  return (
    <>
      <PageHeader title="My invitations" description="Assessments you've been invited to." />
      <InvitationsView />
    </>
  );
}
