import type { Metadata } from "next";
import { CandidateProfileForm } from "@/components/shared/profile-forms";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <>
      <PageHeader title="Profile" description="Your skills, resume and links." />
      <CandidateProfileForm />
    </>
  );
}
