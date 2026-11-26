"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";

interface SuccessData {
  paymentId: string;
  status: string;
  invoiceNumber: string;
  amount?: string | number;
  currency?: string;
  assessmentId?: string;
  message: string;
}

/** Stripe success redirect: the API re-reads the Checkout session before publishing, so the result is verified server-side. */
export function PaymentSuccess() {
  const params = useSearchParams();
  const qc = useQueryClient();
  const sessionId = params.get("session_id") ?? "";
  const { data, isPending, error } = useQuery({
    queryKey: ["payment-success", sessionId],
    queryFn: () => api.get<SuccessData>(`/payments/success?session_id=${encodeURIComponent(sessionId)}`),
    enabled: sessionId.length > 10,
    retry: 2,
  });

  useEffect(() => {
    if (data?.status === "COMPLETED") {
      qc.invalidateQueries({ queryKey: ["assessments"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
    }
  }, [data, qc]);

  if (!sessionId) return <Outcome tone="error" title="Missing payment session" text="Open this page from the Stripe checkout redirect." />;
  if (isPending)
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="font-medium">Confirming your payment with Stripe…</p>
        </CardContent>
      </Card>
    );
  if (error) return <Outcome tone="error" title="We couldn't confirm this payment" text={error.message} />;

  const done = data.status === "COMPLETED";
  return (
    <Outcome
      tone={done ? "success" : "pending"}
      title={done ? "Payment successful" : "Payment is processing"}
      text={
        done
          ? `Invoice ${data.invoiceNumber}${data.amount ? ` · ${formatMoney(data.amount, data.currency)}` : ""}. Your assessment is now published and you can invite candidates.`
          : data.message
      }
      href={data.assessmentId ? `/company/assessments/${data.assessmentId}?tab=invitations` : "/company/payments"}
      cta={data.assessmentId ? "Invite candidates" : "View billing"}
    />
  );
}

export function PaymentCancel() {
  const params = useSearchParams();
  const paymentId = params.get("payment_id") ?? "";
  const { data, isPending } = useQuery({
    queryKey: ["payment-cancel", paymentId],
    queryFn: () => api.get<{ paymentId: string; status: string }>(`/payments/cancel?payment_id=${encodeURIComponent(paymentId)}`),
    enabled: !!paymentId,
    retry: false,
  });

  if (paymentId && isPending)
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );

  return data?.status === "COMPLETED" ? (
    <Outcome tone="success" title="This payment had already completed" text="Nothing was cancelled. Your assessment is live." href="/company/payments" cta="View billing" />
  ) : (
    <Outcome
      tone="error"
      title="Payment cancelled"
      text="No money was taken. Your assessment is still waiting for payment, and you can try again whenever you're ready."
      href="/company/assessments?status=PENDING_PAYMENT"
      cta="Back to assessments"
    />
  );
}

function Outcome({
  tone,
  title,
  text,
  href = "/company/payments",
  cta = "View billing",
}: {
  tone: "success" | "pending" | "error";
  title: string;
  text: string;
  href?: string;
  cta?: string;
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "pending" ? Clock : XCircle;
  return (
    <Card className="mx-auto max-w-lg">
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <Icon
          className={
            tone === "success" ? "size-12 text-emerald-500" : tone === "pending" ? "size-12 text-amber-500" : "size-12 text-rose-500"
          }
        />
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
        <Link href={href} className={buttonVariants()}>
          {cta}
        </Link>
      </CardContent>
    </Card>
  );
}
