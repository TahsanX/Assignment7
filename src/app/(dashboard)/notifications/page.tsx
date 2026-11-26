import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationsView } from "@/components/shared/notifications-view";
import { PageHeader } from "@/components/shared/page-header";
import { ListPageSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return (
    <>
      <PageHeader title="Notifications" description="Updates about invitations, payments and results." />
      <Suspense fallback={<ListPageSkeleton />}>
        <NotificationsView />
      </Suspense>
    </>
  );
}
