"use client";

import { Building2, GraduationCap, Loader2, Rocket, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { demoLoginAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMOS: { role: Role; title: string; text: string; icon: typeof ShieldCheck; tone: string }[] = [
  { role: "ADMIN", title: "Admin", text: "Moderation, users, revenue", icon: ShieldCheck, tone: "text-rose-500 bg-rose-500/10" },
  { role: "COMPANY", title: "Company", text: "Build, publish, grade", icon: Building2, tone: "text-indigo-500 bg-indigo-500/10" },
  { role: "CANDIDATE", title: "Candidate", text: "Invites, attempts, results", icon: GraduationCap, tone: "text-teal-500 bg-teal-500/10" },
];

export function DemoLogin() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [active, setActive] = useState<Role | null>(null);

  const login = (role: Role) => {
    setActive(role);
    startTransition(async () => {
      const res = await demoLoginAction(role);
      if (!res.ok) {
        toast.error(res.message);
        setActive(null);
        return;
      }
      toast.success(`Signed in as the ${role.toLowerCase()} demo`);
      router.replace(res.redirectTo);
      router.refresh();
    });
  };

  return (
    <section aria-labelledby="demo-heading" className="space-y-3">
      <h2 id="demo-heading" className="flex items-center justify-center gap-2 text-sm font-medium">
        <Rocket className="size-4 text-primary" /> Quick demo login
      </h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {DEMOS.map((d) => (
          <div key={d.role} className="flex flex-col items-center gap-2 rounded-xl border p-4 text-center">
            <span className={cn("grid size-10 place-items-center rounded-full", d.tone)}>
              <d.icon className="size-5" />
            </span>
            <div>
              <p className="font-medium">{d.title}</p>
              <p className="text-xs text-muted-foreground">{d.text}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={pending}
              onClick={() => login(d.role)}
              aria-label={`Demo login as ${d.title}`}
            >
              {pending && active === d.role ? <Loader2 className="animate-spin" /> : null}
              Demo Login
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
