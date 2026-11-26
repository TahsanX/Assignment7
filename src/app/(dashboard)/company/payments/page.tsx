import type { Metadata } from "next";
import { BillingView } from "@/components/company/billing-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return (
    <>
      <PageHeader title="Billing" description="Stripe payments for publishing assessments." />
      <BillingView />
    </>
  );
}
