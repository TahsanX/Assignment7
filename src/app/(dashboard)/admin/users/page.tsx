import type { Metadata } from "next";
import { UsersView } from "@/components/admin/users-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return (
    <>
      <PageHeader title="Users" description="Change roles, suspend or reactivate accounts." />
      <UsersView />
    </>
  );
}
