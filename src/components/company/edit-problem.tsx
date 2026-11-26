"use client";

import { useParams } from "next/navigation";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { useProblem } from "@/hooks/queries";
import { ProblemForm } from "./problem-form";

export function EditProblem() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, error } = useProblem(id);
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;
  return <ProblemForm problem={data} />;
}
