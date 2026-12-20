import { BadgeCheck, Bot, ClipboardCheck, Lock, Star } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const BENEFITS = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller sends business details and an ID document, and an admin approves them before they can list." },
  { icon: ClipboardCheck, title: "Moderated Listings", text: "New and edited listings are checked before they go live, so what you see is real and described honestly." },
  { icon: Lock, title: "Secure Payments", text: "Card payments through Stripe, verified on our server, with refunds when a seller cannot deliver." },
  { icon: Star, title: "Community Reviews", text: "Only buyers who received an order can review it, so a seller's rating reflects real sales." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Describe what you need in your own words and get real, live listings that match your budget." },
];

export function WhyBechedaw() {
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow="Why choose Bechedaw.com?" title="All the bargains of a buy-and-sell group, none of the guesswork" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
        {BENEFITS.map((benefit, index) => (
          <Reveal key={benefit.title} delay={index * 0.06} className={index < 2 ? "lg:col-span-1" : ""}>
            <div className="h-full rounded-xl border-t-4 border-t-primary bg-card p-6 shadow-card">
              <benefit.icon className="size-7 text-primary" />
              <h3 className="mt-4 font-semibold">{benefit.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{benefit.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
