import type { Metadata } from "next";
import { ModerationView } from "@/components/admin/moderation-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Assessment moderation" };

export default function Page() {
  return (
    <>
      <PageHeader title="Assessment moderation" description="Review every assessment on the platform and take action when needed." />
      <ModerationView />
    </>
  );
}
