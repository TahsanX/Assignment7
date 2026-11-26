import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/admin-overview";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Admin overview" };

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Platform overview" description="Users, assessments, attempts and revenue at a glance." />
      <AdminOverview />
    </>
  );
}
