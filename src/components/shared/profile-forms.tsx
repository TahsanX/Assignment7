"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field } from "@/components/shared/field";
import { FileUpload } from "@/components/shared/file-upload";
import { DetailSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { keys, useMe } from "@/hooks/queries";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import {
  type CandidateProfileInput,
  candidateProfileSchema,
  type CompanyProfileInput,
  companyProfileSchema,
  nameSchema,
} from "@/lib/schemas";
import type { Me } from "@/lib/types";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function AccountCard({ me }: { me: Me }) {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<z.infer<typeof nameSchema>>({ resolver: zodResolver(nameSchema), defaultValues: { name: me.name } });
  const save = useMutation({
    mutationFn: (v: { name: string }) => api.patch("/users/me", v),
    onSuccess: () => {
      toast.success("Name updated");
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>
          {me.email} · member since {formatDate(me.createdAt)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Display name" htmlFor="name" error={errors.name?.message} className="flex-1">
            <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Button type="submit" disabled={!isDirty || save.isPending}>
            {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function useSaveProfile(path: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => api.put(path, body),
    onSuccess: () => {
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function CompanyProfileForm() {
  const qc = useQueryClient();
  const { data: me, isPending, error } = useMe();
  const save = useSaveProfile("/users/me/profile/company");
  const p = me?.companyProfile;
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CompanyProfileInput>({
    resolver: zodResolver(companyProfileSchema),
    values: { companyName: p?.companyName ?? "", website: p?.website ?? "", description: p?.description ?? "" },
  });
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AccountCard me={me} />
      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
          <CardDescription>Shown to candidates on invitations and assessments.</CardDescription>
        </CardHeader>
        <CardContent>
          <FileUpload
            endpoint="/users/me/logo"
            accept={IMAGE_TYPES}
            maxMb={2}
            kind="image"
            label="Logo"
            currentUrl={p?.logoUrl}
            onUploaded={() => qc.invalidateQueries({ queryKey: keys.me })}
          />
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Company details</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((v) => save.mutate({ ...v, website: v.website || null, description: v.description || null }))}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field label="Company name" htmlFor="companyName" error={errors.companyName?.message}>
              <Input id="companyName" aria-invalid={!!errors.companyName} {...register("companyName")} />
            </Field>
            <Field label="Website" htmlFor="website" error={errors.website?.message}>
              <Input id="website" type="url" placeholder="https://" aria-invalid={!!errors.website} {...register("website")} />
            </Field>
            <Field label="About the company" htmlFor="description" error={errors.description?.message} className="sm:col-span-2">
              <Textarea id="description" rows={4} {...register("description")} />
            </Field>
            <Button type="submit" className="justify-self-start" disabled={!isDirty || save.isPending}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save details
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function CandidateProfileForm() {
  const qc = useQueryClient();
  const { data: me, isPending, error } = useMe();
  const save = useSaveProfile("/users/me/profile/candidate");
  const p = me?.candidateProfile;
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CandidateProfileInput>({
    resolver: zodResolver(candidateProfileSchema),
    values: { headline: p?.headline ?? "", skills: p?.skills.join(", ") ?? "", github: p?.github ?? "" },
  });
  if (isPending) return <DetailSkeleton />;
  if (error) throw error;
  const refresh = () => qc.invalidateQueries({ queryKey: keys.me });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AccountCard me={me} />
      <Card>
        <CardHeader>
          <CardTitle>Photo & résumé</CardTitle>
          <CardDescription>Companies that invite you can see these.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <FileUpload endpoint="/users/me/avatar" accept={IMAGE_TYPES} maxMb={2} kind="image" label="Photo" currentUrl={p?.avatarUrl} onUploaded={refresh} />
          <FileUpload endpoint="/users/me/resume" accept={["application/pdf"]} maxMb={5} kind="document" label="Résumé" currentUrl={p?.resumeUrl} onUploaded={refresh} />
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Professional profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((v) =>
              save.mutate({
                headline: v.headline || null,
                github: v.github || null,
                skills: v.skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              }),
            )}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            <Field label="Headline" htmlFor="headline" error={errors.headline?.message} className="sm:col-span-2">
              <Input id="headline" placeholder="Backend developer · Node.js & PostgreSQL" {...register("headline")} />
            </Field>
            <Field label="Skills" htmlFor="skills" error={errors.skills?.message} hint="Comma separated">
              <Input id="skills" placeholder="typescript, node, sql" aria-invalid={!!errors.skills} {...register("skills")} />
            </Field>
            <Field label="GitHub" htmlFor="github" error={errors.github?.message}>
              <Input id="github" type="url" placeholder="https://github.com/username" aria-invalid={!!errors.github} {...register("github")} />
            </Field>
            <Button type="submit" className="justify-self-start" disabled={!isDirty || save.isPending}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save profile
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
