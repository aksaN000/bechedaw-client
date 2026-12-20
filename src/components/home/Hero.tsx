import { ArrowRight, BadgeCheck, Store } from "lucide-react";
import Link from "next/link";
import { NavSearch } from "@/components/layout/NavSearch";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { HeroWish } from "./HeroWish";

export function Hero({ live, sellers }: { live: number; sellers: number }) {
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
        <div data-rise="" className="relative pt-10 lg:pt-0" style={{ animationDelay: "0.15s" }}>
          <HeroWish />
        </div>
      </div>
    </section>
  );
}
