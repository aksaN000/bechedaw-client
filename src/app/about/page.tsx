import { BadgeCheck, HandCoins, Recycle, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { scene } from "@/lib/photos";

export const metadata: Metadata = { title: "About us", description: "Why we built Bechedaw.com, a trusted marketplace for pre-owned goods in Bangladesh." };

const VALUES = [
  { icon: BadgeCheck, title: "Trust first", text: "Sellers are checked, listings are moderated, and payments are verified on our server before anyone ships." },
  { icon: Recycle, title: "Things deserve a second life", text: "A good chair or a working phone should find a new owner, not a landfill." },
  { icon: HandCoins, title: "Fair for both sides", text: "Buyers pay a fair price, sellers get paid properly, and refunds work when something goes wrong." },
  { icon: Users, title: "Local and personal", text: "Most sales happen within a city. We keep the friendliness of the bazaar and remove the guesswork." },
];

export default function AboutPage() {
  const photo = scene("Bongo");
  return (
    <>
      <PageHeader eyebrow="About us" title="The bazaar, organised" text="Bechedaw.com (বেচে দাও, 'sell it on') started from a simple frustration: buying used things in Bangladesh meant scrolling crowded social media groups, chasing sellers who never reply, and hoping a stranger was honest." />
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
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">{photo && <Image src={photo.image} alt="Shoppers near Bongo Bazaar in Dhaka" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />}</div>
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
