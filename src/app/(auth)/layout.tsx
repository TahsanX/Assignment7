import { CheckCircle2 } from "lucide-react";
import { AuthClerkProvider } from "@/components/auth/clerk-provider";
import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <Logo />
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold tracking-tight text-balance">
            Structured technical hiring, from invite to insight.
          </h2>
          <ul className="space-y-3 text-primary-foreground/90">
            {[
              "Server-timed attempts with autosave",
              "Instant MCQ grading, rubric scoring for code",
              "Pass rates, funnels and leaderboards per assessment",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="size-4" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-primary-foreground/70">Demo accounts are available on the login page.</p>
      </aside>
      <main id="main" className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <AuthClerkProvider>{children}</AuthClerkProvider>
        </div>
      </main>
    </div>
  );
}
