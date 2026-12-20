import { CreditCard, PackageCheck, Search, UserPlus } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const STEPS = [
  { icon: UserPlus, title: "Create your account", text: "Sign up as a buyer, or as a seller and send your shop details for a quick check." },
  { icon: Search, title: "List or browse", text: "Sellers post photos and a fair price. Buyers search by city, condition and budget." },
  { icon: CreditCard, title: "Pay securely", text: "Pay by card through Stripe. The item is held for you while you pay, and every payment is verified." },
  { icon: PackageCheck, title: "Receive and review", text: "Track the order until it arrives, mark it delivered, then rate the seller for the next buyer." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="container-page scroll-mt-24 py-20">
      <SectionHeading eyebrow="How Bechedaw.com works" title="From a crowded group post to a sale in four steps" />
      <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <Reveal key={step.title} delay={index * 0.08}>
            <li className="relative h-full rounded-xl border bg-card p-6 shadow-card">
              <span className="absolute top-5 right-5 font-heading text-4xl font-semibold text-muted-foreground/25">{index + 1}</span>
              <span className="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
                <step.icon className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
