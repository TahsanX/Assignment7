"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { AttemptDetail } from "@/lib/types";
import { keys } from "./queries";

/** Starts an attempt, seeds the attempt cache with the returned questions and opens the runner. */
export function useStartAttempt() {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (assessmentId: string) => api.post<AttemptDetail>(`/assessments/${assessmentId}/attempts`),
    onSuccess: (attempt, assessmentId) => {
      qc.setQueryData(keys.attempt(attempt.attemptId), { ...attempt, assessmentId, status: "IN_PROGRESS", submittedAt: null });
      qc.invalidateQueries({ queryKey: ["my-attempts"] });
      toast.success("Attempt started. Good luck!");
      router.push(`/candidate/attempts/${attempt.attemptId}`);
    },
  });
}
