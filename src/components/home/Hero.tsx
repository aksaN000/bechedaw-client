import { ArrowRight, BadgeCheck, Search, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { NavSearch } from "@/components/layout/NavSearch";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { scene } from "@/lib/photos";

export function Hero({ live, sellers }: { live: number; sellers: number }) {
  const photo = scene("Kawran");
  return (
    <section className="relative overflow-hidden border-b bg-clay/50">
      <div className="container-page grid grid-cols-1 items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
        <div data-rise="">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-primary">
            <BadgeCheck className="size-4" /> Verified sellers, checked listings, card payments
          </p>
          <h1 className="font-heading text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Good things deserve a <span className="relative whitespace-nowrap text-primary">second home<svg viewBox="0 0 300 16" className="absolute -bottom-2 left-0 h-3 w-full text-sand" aria-hidden><path d="M2 12C60 3 160 2 298 9" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg></span> nearby.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Bechedaw is the organised neighbourhood bazaar for pre-owned goods in Bangladesh. Buy phones, furniture, bikes and books from sellers we have checked, and sell what you no longer use in minutes.
          </p>
          <p className="mt-2 font-bangla text-lg text-foreground/80">পুরনো জিনিস, নতুন ঠিকানা।</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="h-12 px-6 text-base" asChild>
              <Link href="/register?as=sell">
                <Store /> Start Selling
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-6 text-base" asChild>
              <Link href="/listings">
                Explore Listings <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="mt-8 max-w-md">
            <NavSearch />
          </div>
          <dl className="mt-8 flex gap-8">
            <div>
              <dt className="text-xs text-muted-foreground">Live listings</dt>
              <dd className="font-heading text-2xl font-semibold">{formatNumber(live)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Verified sellers</dt>
              <dd className="font-heading text-2xl font-semibold">{formatNumber(sellers)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Cities</dt>
              <dd className="font-heading text-2xl font-semibold">8</dd>
            </div>
          </dl>
        </div>
        <div data-rise="" className="relative" style={{ animationDelay: "0.15s" }}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border-8 border-card bg-muted shadow-2xl sm:aspect-[5/4] lg:aspect-[4/5]">
            {photo && <Image src={photo.image} alt="Shoppers at Kawran Bazar in Dhaka" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-5 text-sm font-medium text-white/90">The bazaar, organised.</p>
          </div>
          <div className="tag-shape absolute top-8 -left-4 hidden -rotate-6 items-center gap-3 bg-card py-3 pr-5 pl-8 shadow-card sm:flex">
            <span className="size-2.5 rounded-full border-2 border-primary" />
            <span className="text-sm font-semibold">Like new, 2 years old</span>
            <span className="rounded bg-sand px-2 py-0.5 text-sm font-bold text-sand-foreground">৳18,500</span>
          </div>
          <Link
            href={`/assistant?q=${encodeURIComponent("A study table under 5,000 taka in Mirpur")}`}
            className="absolute -right-3 bottom-16 hidden rotate-3 items-center gap-2 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-card transition-transform hover:rotate-0 hover:scale-105 sm:flex"
            aria-label="Ask the assistant for a study table under 5,000 taka in Mirpur"
          >
            <Search className="size-4 text-sand" />
            <span className="text-sm font-semibold">&ldquo;study table under 5,000 in Mirpur&rdquo;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
