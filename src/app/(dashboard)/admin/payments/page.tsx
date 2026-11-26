import type { Metadata } from "next";
import { AdminPaymentsView } from "@/components/admin/admin-payments-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return (
    <>
      <PageHeader title="Payments" description="All Stripe payments across companies." />
      <AdminPaymentsView />
    </>
  );
}
