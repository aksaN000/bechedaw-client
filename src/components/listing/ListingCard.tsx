import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import type { Listing } from "@/lib/types";
import { ConditionBadge } from "./ConditionBadge";
import { PriceTag } from "./PriceTag";
import { SaveButton } from "./SaveButton";

export function ListingCard({ listing, priority = false, withButton = false }: { listing: Listing; priority?: boolean; withButton?: boolean }) {
  const sold = listing.status === "sold";
  return (
    <Link href={`/listings/${listing._id}`} className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {listing.images[0] && <Image src={listing.images[0]} alt={listing.title} fill priority={priority} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
        <ConditionBadge condition={listing.condition} className="absolute top-3 left-3" />
        {!sold && <SaveButton listingId={listing._id} className="absolute top-2.5 right-2.5" />}
        {sold && <span className="absolute inset-x-0 bottom-0 bg-foreground/80 py-1.5 text-center text-xs font-semibold tracking-wide text-background uppercase">Sold</span>}
        {listing.isFeatured && !sold && <span className="absolute bottom-3 left-3 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Featured</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">{listing.category.name}</span>
        <h3 className="line-clamp-2 min-h-10 leading-5 font-semibold">{listing.title}</h3>
        <p className="line-clamp-1 text-sm text-muted-foreground">{listing.description}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <PriceTag price={listing.price} previous={listing.previousPrice} />
          <span className="flex min-w-0 items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{listing.location.split(",")[0]}</span>
          </span>
        </div>
        {withButton && <span className="mt-3 flex h-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">View Details</span>}
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex justify-between pt-3">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </div>
  );
}

export function ListingGrid({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 ${className}`}>{children}</div>;
}
