"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, GraduationCap, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { registerAction } from "@/app/actions/auth";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type RegisterInput, registerSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "COMPANY", label: "I'm hiring", text: "Create assessments", icon: Building2 },
  { value: "CANDIDATE", label: "I'm a candidate", text: "Take assessments", icon: GraduationCap },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "COMPANY",
      companyName: "",
      headline: "",
    },
  });
  const role = watch("role");
  const password = watch("password");

  const onSubmit = (values: RegisterInput) =>
    startTransition(async () => {
      const res = await registerAction(values);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Account created. Welcome to CodeAssess!");
      router.replace(res.redirectTo);
      router.refresh();
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 rounded-2xl border bg-card p-6">
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="sr-only">Account type</legend>
        {ROLES.map((r) => (
          <label
            key={r.value}
            className={cn(
              "flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              role === r.value ? "border-primary bg-primary/5" : "hover:bg-muted",
            )}
          >
            <input
              type="radio"
              value={r.value}
              checked={role === r.value}
              onChange={() => setValue("role", r.value, { shouldValidate: true })}
              className="sr-only"
            />
            <r.icon className="size-5 text-primary" />
            <span className="text-sm font-medium">{r.label}</span>
            <span className="text-xs text-muted-foreground">{r.text}</span>
          </label>
        ))}
      </fieldset>

      <Field label="Full name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>

      {role === "COMPANY" ? (
        <Field label="Company name" htmlFor="companyName" error={errors.companyName?.message}>
          <Input id="companyName" autoComplete="organization" aria-invalid={!!errors.companyName} {...register("companyName")} />
        </Field>
      ) : (
        <Field label="Headline (optional)" htmlFor="headline" error={errors.headline?.message} hint="e.g. Backend developer, 3 years Node.js">
          <Input id="headline" {...register("headline")} />
        </Field>
      )}

      <Field
        label="Password"
        htmlFor="password"
        error={errors.password?.message}
        hint={`At least 15 characters · ${password.length}/15`}
      >
        <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          {...register("confirmPassword")}
        />
      </Field>
      <Button type="submit" size="lg" className="h-10" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />} Create account
      </Button>
    </form>
  );
}
