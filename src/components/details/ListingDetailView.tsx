"use client";

import { AlertTriangle, CalendarDays, Eye, MapPin, MessageCircleQuestion, ShieldCheck, Store, Tag } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { Stars } from "@/components/common/Stars";
import { UserAvatar } from "@/components/layout/UserMenu";
import { ConditionBadge } from "@/components/listing/ConditionBadge";
import { ListingCard, ListingGrid } from "@/components/listing/ListingCard";
import { PriceTag } from "@/components/listing/PriceTag";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { openAssistant, setAssistantItem } from "@/lib/assistant";
import { CONDITION_LABEL, formatDate, formatNumber, shortId, timeAgo } from "@/lib/format";
import type { ListingDetail } from "@/lib/types";
import { BuyBox } from "./BuyBox";
import { Gallery } from "./Gallery";

const CONDITION_NOTE = {
  new: "Unused, often still in the box.",
  "like-new": "Used a few times with no visible wear.",
  used: "Normal signs of use. Works as it should.",
  refurbished: "Repaired or restored to full working order.",
};

export function ListingDetailView({ id, initial }: { id: string; initial: ListingDetail | null }) {
  const [listing, setListing] = useState<(ListingDetail & { heldBy?: string | null }) | null>(initial);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const cancelled = useSearchParams().get("checkout") === "cancelled";

  useEffect(() => {
    if (cancelled) toast.info("Payment cancelled. Nothing was charged, and the item is free again in a few minutes.");
  }, [cancelled]);

  useEffect(() => {
    if (initial) return;
    let live = true;
    api<ListingDetail>(`/listings/${id}`)
      .then(({ data }) => live && setListing(data))
      .catch((reason: ApiError) => live && setError({ status: reason.status, message: reason.message }));
    return () => {
      live = false;
    };
  }, [id, initial]);

  useEffect(() => {
    if (!listing) return;
    setAssistantItem({ id: listing._id, title: listing.title, image: listing.images[0] ?? null, price: listing.price });
    return () => setAssistantItem(null);
  }, [listing]);

  if (error)
    return (
      <div className="container-page py-16">
        <EmptyState title={error.status === 404 ? "This listing is not here any more" : "The listing could not load"} text={error.status === 404 ? "It may have been sold, removed, or is still waiting for review." : error.message} action={<Button asChild><Link href="/listings">Browse other listings</Link></Button>} />
      </div>
    );
  if (!listing) return <DetailSkeleton />;

  const seller = listing.sellerInfo;
  const banner =
    listing.status === "pending"
      ? "Only you and the admins can see this listing. It goes live once an admin approves it."
      : listing.status === "rejected"
        ? `Not approved: ${listing.rejectionReason ?? "see your dashboard for details"}`
        : null;

  return (
    <div className="container-page py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/listings" className="hover:text-primary">
          Listings
        </Link>
        /
        <Link href={`/listings?category=${listing.category.slug}`} className="hover:text-primary">
          {listing.category.name}
        </Link>
        /<span className="truncate text-foreground">{listing.title}</span>
      </nav>
      {banner && (
        <p className="mb-6 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" /> {banner}
        </p>
      )}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <Gallery images={listing.images} title={listing.title} />
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <ConditionBadge condition={listing.condition} />
              <Link href={`/listings?category=${listing.category.slug}`} className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground hover:text-primary">
                {listing.category.name}
              </Link>
              {listing.isFeatured && <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">Featured</span>}
            </div>
            <h1 className="font-heading text-3xl leading-tight font-semibold md:text-4xl">{listing.title}</h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {listing.location}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" /> Listed {timeAgo(listing.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="size-4" /> {formatNumber(listing.views)} views
              </span>
            </div>
          </div>
          <PriceTag price={listing.price} previous={listing.previousPrice} size="lg" />
          {listing.previousPrice && listing.previousPrice > listing.price && <p className="-mt-3 text-sm font-medium text-success">Price dropped recently</p>}
          <BuyBox listing={listing} />
          {seller && (
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center gap-4">
                <UserAvatar name={seller.name} image={seller.image} className="size-14" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <Store className="size-4 text-primary" /> {seller.businessName ?? seller.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {seller.businessName ? `${seller.name}, ` : ""}selling since {formatDate(seller.memberSince)}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-sm">
                    {seller.reviews > 0 ? (
                      <>
                        <Stars value={seller.rating} />
                        <span className="font-semibold">{seller.rating.toFixed(1)}</span>
                        <span className="text-muted-foreground">({seller.reviews} review{seller.reviews === 1 ? "" : "s"})</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">No reviews yet</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/sellers/${seller._id}`}>View shop and reviews</Link>
                </Button>
                <span className="flex items-center gap-1 text-xs text-success">
                  <ShieldCheck className="size-4" /> Verified seller
                </span>
              </div>
            </div>
          )}
          <button type="button" onClick={() => openAssistant("Tell me about this item. Is the price fair, and what should I check before buying?")} className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-left text-sm transition-colors hover:border-primary hover:bg-accent/40">
            <MessageCircleQuestion className="size-5 text-primary" />
            <span>
              <span className="block font-semibold">Ask the assistant about this item</span>
              <span className="text-muted-foreground">Is the price fair? What does the condition mean? How does buying work?</span>
            </span>
          </button>
        </div>
      </div>
      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="mb-3 font-heading text-2xl font-semibold">About this item</h2>
          <p className="leading-7 whitespace-pre-line text-muted-foreground">{listing.description}</p>
        </section>
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-semibold">Details</h2>
          <dl className="space-y-3 text-sm">
            {[
              ["Condition", `${CONDITION_LABEL[listing.condition]}. ${CONDITION_NOTE[listing.condition]}`],
              ["Category", listing.category.name],
              ["Location", listing.location],
              ["Listed on", formatDate(listing.createdAt)],
              ["Listing ID", shortId(listing._id)],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-[100px_1fr] gap-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 flex items-start gap-2 border-t pt-4 text-xs text-muted-foreground">
            <Tag className="mt-0.5 size-4 shrink-0" /> Never pay a seller outside Bechedaw. Payments made here are recorded and can be refunded if something goes wrong.
          </p>
        </section>
      </div>
      {listing.related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-heading text-2xl font-semibold">More in {listing.category.name}</h2>
          <ListingGrid>
            {listing.related.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </ListingGrid>
        </section>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-page grid grid-cols-1 gap-10 py-14 lg:grid-cols-2">
      <Skeleton className="aspect-square rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}
