import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/payment/payment-result";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Payment successful" };

export default function Page() {
  return (
    <>
      <Suspense fallback={<DetailSkeleton />}>
        <PaymentSuccess />
      </Suspense>
    </>
  );
}
