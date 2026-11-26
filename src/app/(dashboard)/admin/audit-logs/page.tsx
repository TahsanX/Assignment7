import type { Metadata } from "next";
import { AuditView } from "@/components/admin/audit-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Audit logs" };

export default function Page() {
  return (
    <>
      <PageHeader title="Audit logs" description="A tamper-evident trail of sensitive changes." />
      <AuditView />
    </>
  );
}
