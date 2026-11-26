import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCancel } from "@/components/payment/payment-result";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function Page() {
  return (
    <>
      <Suspense fallback={<DetailSkeleton />}>
        <PaymentCancel />
      </Suspense>
    </>
  );
}
