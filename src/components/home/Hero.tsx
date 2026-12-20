import { ArrowRight, BadgeCheck, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { NavSearch } from "@/components/layout/NavSearch";
import { Button } from "@/components/ui/button";
import { formatNumber, formatTaka } from "@/lib/format";
import { scene } from "@/lib/photos";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";
import { HeroAsk } from "./HeroAsk";

function askAbout(listing: Listing | undefined) {
  if (!listing) return { question: "", label: "" };
  const thing = listing.title.split(",")[0].toLowerCase();
  const budget = Math.ceil((listing.price * 1.25) / 500) * 500;
  return { question: `A ${thing} under ${formatNumber(budget)} taka`, label: `${thing} under ${formatTaka(budget)}` };
}

export function Hero({ live, sellers, picks }: { live: number; sellers: number; picks: Listing[] }) {
  const photo = scene("Kawran");
  const ask = askAbout(picks[1] ?? picks[0]);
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
          {picks.length >= 3 ? (
            <>
              <div className="grid aspect-[5/4] grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
                {picks.slice(0, 3).map((listing, index) => (
                  <Link
                    key={listing._id}
                    href={`/listings/${listing._id}`}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl border-4 border-card bg-muted shadow-xl transition-transform hover:z-10 hover:scale-[1.02]",
                      index === 0 ? "row-span-2 -rotate-1" : index === 1 ? "rotate-1" : "-rotate-1",
                    )}
                  >
                    <Image src={listing.images[0]} alt={listing.title} fill priority={index === 0} sizes="(min-width: 1024px) 24vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
                      <p className="line-clamp-1 text-sm font-semibold text-white">{listing.title.split(",")[0]}</p>
                      <span className="tag-shape mt-1.5 inline-block bg-sand py-1 pr-2.5 pl-5 text-sm font-bold text-sand-foreground">{formatTaka(listing.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
              <HeroAsk question={ask.question} label={ask.label} />
            </>
          ) : (
            photo && (
              <div className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem] border-8 border-card bg-muted shadow-2xl">
                <Image src={photo.image} alt="Shoppers at Kawran Bazar in Dhaka" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
