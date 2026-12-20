import { BadgeCheck, Check, HandCoins, Recycle, Users, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "About us", description: "Why we built Bechedaw.com, a trusted marketplace for pre-owned goods in Bangladesh." };

const COMPARE = [
  ["Who is selling", "A stranger with a nickname", "A seller our team verified"],
  ["The price", "\u201cInbox me\u201d", "Shown on every listing"],
  ["The listing", "Buried in minutes", "Checked before it goes live"],
  ["Paying", "Cash, with no record", "Card payment with a receipt"],
  ["If it goes wrong", "You are on your own", "Refunds handled by our team"],
  ["Reviews", "Anyone can post one", "Only from real buyers"],
];

const VALUES = [
  { icon: BadgeCheck, title: "Trust first", text: "Sellers are checked, listings are moderated, and payments are verified on our server before anyone ships." },
  { icon: Recycle, title: "Things deserve a second life", text: "A good chair or a working phone should find a new owner, not a landfill." },
  { icon: HandCoins, title: "Fair for both sides", text: "Buyers pay a fair price, sellers get paid properly, and refunds work when something goes wrong." },
  { icon: Users, title: "Local and personal", text: "Most sales happen within a city. We keep the friendliness of the bazaar and remove the guesswork." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About us" title="Buying used should not feel like a gamble" text="Bechedaw.com (বেচে দাও, 'sell it on') started from a simple frustration: buying used things in Bangladesh meant scrolling crowded social media groups, chasing sellers who never reply, and hoping a stranger was honest." />
      <section className="container-page grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-2">
        <Reveal>
          <h2 className="font-heading text-3xl font-semibold">Why we built it</h2>
          <div className="mt-4 space-y-4 text-muted-foreground">
            <p>Buy-and-sell groups are full of good things, but nothing is checked. Listings are buried in minutes, prices are hidden behind &ldquo;inbox me&rdquo;, and there is no record when a deal goes wrong.</p>
            <p>Bechedaw keeps what people love about those groups, the bargains and the neighbourly feel, and adds what was missing: verified sellers, listings our team reviews, card payments with real receipts, and reviews that only real buyers can leave.</p>
            <p>An admin team watches over everything, from new seller applications to refunds, so the marketplace stays a place you can trust.</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <div className="grid grid-cols-[1fr_1fr] border-b text-sm font-semibold">
              <p className="px-4 py-3 text-muted-foreground sm:px-5">In a buy-and-sell group</p>
              <p className="bg-primary px-4 py-3 text-primary-foreground sm:px-5">On Bechedaw</p>
            </div>
            <dl>
              {COMPARE.map(([topic, before, after]) => (
                <div key={topic} className="grid grid-cols-[1fr_1fr] border-b last:border-b-0">
                  <dt className="sr-only">{topic}</dt>
                  <dd className="flex gap-2 px-4 py-3 text-sm text-muted-foreground sm:px-5">
                    <X className="mt-0.5 size-4 shrink-0 text-destructive/70" aria-hidden />
                    {before}
                  </dd>
                  <dd className="flex gap-2 bg-accent/40 px-4 py-3 text-sm font-medium sm:px-5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {after}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>
      <section className="border-y bg-card py-16">
        <div className="container-page grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06}>
              <value.icon className="size-7 text-primary" />
              <h3 className="mt-3 font-semibold">{value.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{value.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <HowItWorks />
      <section className="container-page text-center">
        <h2 className="font-heading text-3xl font-semibold">Ready to give something a second home?</h2>
        <div className="mt-6 flex justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/register?as=sell">Start selling</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/listings">Explore listings</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
