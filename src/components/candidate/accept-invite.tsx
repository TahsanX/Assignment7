"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field } from "@/components/shared/field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { acceptInviteSchema } from "@/lib/schemas";

type AcceptInput = z.infer<typeof acceptInviteSchema>;
interface AcceptResult {
  invitationId: string;
  assessmentId: string;
  alreadyAccepted: boolean;
}

export function AcceptInvite({ compact = false }: { compact?: boolean }) {
  const params = useSearchParams();
  const qc = useQueryClient();
  const auto = useRef(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcceptInput>({ resolver: zodResolver(acceptInviteSchema), defaultValues: { token: params.get("token") ?? "" } });

  const accept = useMutation({
    mutationFn: (v: AcceptInput) => api.post<AcceptResult>("/invitations/accept", v),
    onSuccess: (r) => {
      toast.success(r.alreadyAccepted ? "You had already accepted this invitation" : "Invitation accepted");
      qc.invalidateQueries({ queryKey: ["my-invitations"] });
      qc.invalidateQueries({ queryKey: ["assessments"] });
    },
  });

  // Links from the invitation email carry ?token=, so accept them straight away.
  useEffect(() => {
    const token = params.get("token");
    if (token && !auto.current && acceptInviteSchema.safeParse({ token }).success) {
      auto.current = true;
      accept.mutate({ token });
    }
  }, [params, accept]);

  if (accept.isSuccess)
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
          <CheckCircle2 className="size-10 text-emerald-500" />
          <p className="font-medium">You&apos;re in. The assessment is now on your invitations list.</p>
          <Link href="/candidate/invitations" className={buttonVariants()}>
            Go to my invitations
          </Link>
        </CardContent>
      </Card>
    );

  return (
    <Card>
      {!compact && (
        <CardHeader>
          <CardTitle>Have an invitation code?</CardTitle>
          <CardDescription>Paste the 64-character token from your invitation email.</CardDescription>
        </CardHeader>
      )}
      <CardContent>
        <form onSubmit={handleSubmit((v) => accept.mutate(v))} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field label="Invitation token" htmlFor="token" error={errors.token?.message} className="flex-1">
            <Input id="token" className="font-mono text-xs" autoComplete="off" aria-invalid={!!errors.token} {...register("token")} />
          </Field>
          <Button type="submit" className="sm:mt-6" disabled={accept.isPending}>
            {accept.isPending ? <Loader2 className="animate-spin" /> : <KeyRound />} Accept
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
