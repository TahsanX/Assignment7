"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field } from "@/components/shared/field";
import { NativeSelect } from "@/components/shared/native-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/schemas";

type ContactInput = z.infer<typeof contactSchema>;

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", topic: "support", message: "" },
  });

  // The API has no inbox endpoint, so the validated message is handed to the visitor's mail client.
  const onSubmit = (d: ContactInput) => {
    const subject = encodeURIComponent(`[${d.topic}] Message from ${d.name}`);
    const body = encodeURIComponent(`${d.message}\n\n— ${d.name} <${d.email}>`);
    window.location.assign(`mailto:admin@codeassess.dev?subject=${subject}&body=${body}`);
    toast.success("Your email app is open with the message ready to send.");
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 rounded-2xl border p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
      </div>
      <Field label="Topic" htmlFor="topic">
        <NativeSelect id="topic" {...register("topic")}>
          <option value="support">Support</option>
          <option value="sales">Pricing and sales</option>
          <option value="partnership">Partnership</option>
        </NativeSelect>
      </Field>
      <Field label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" rows={6} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      <Button type="submit" className="justify-self-start">
        <Send /> Send message
      </Button>
    </form>
  );
}
