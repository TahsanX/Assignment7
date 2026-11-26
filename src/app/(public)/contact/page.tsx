import { Clock, Mail, MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";
import { PageHero } from "@/components/shared/marketing";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to the CodeAssess team about pricing, support or partnerships.",
  openGraph: { title: "Contact CodeAssess", description: "Questions about running assessments? Reach out." },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us"
        description="Questions about pricing, a stuck payment or a feature request? Send a message."
      />
      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.4fr]">
        <ul className="space-y-6">
          {[
            { icon: Mail, title: "Email", text: "admin@codeassess.dev" },
            { icon: Clock, title: "Response time", text: "Within one business day" },
            { icon: MessageSquare, title: "Already a customer?", text: "Mention your invoice number for payment questions." },
          ].map((i) => (
            <li key={i.title} className="flex gap-3">
              <i.icon className="mt-0.5 size-5 text-primary" />
              <div>
                <p className="font-medium">{i.title}</p>
                <p className="text-sm text-muted-foreground">{i.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </section>
    </>
  );
}
