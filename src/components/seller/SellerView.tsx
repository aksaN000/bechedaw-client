"use client";

import { PackageCheck, ShieldCheck, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ReviewCard } from "@/components/common/ReviewCard";
import { Stars } from "@/components/common/Stars";
import { UserAvatar } from "@/components/layout/UserMenu";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/components/listing/ListingCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, type Page } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Listing, Review } from "@/lib/types";

export type Seller = {
  _id: string;
  name: string;
  businessName: string | null;
  businessDescription: string | null;
  image: string | null;
  memberSince: string;
  liveListings: number;
  completedSales: number;
  rating: { average: number; count: number; breakdown: { star: number; count: number }[] };
};

export function SellerView({ id, initial }: { id: string; initial: { seller: Seller; reviews: Page<Review> | null; listings: Page<Listing> | null } | null }) {
  const [seller, setSeller] = useState<Seller | null>(initial?.seller ?? null);
  const [missing, setMissing] = useState(false);
  const [listings, setListings] = useState<Page<Listing> | null>(initial?.listings ?? null);
  const [reviews, setReviews] = useState<Page<Review> | null>(initial?.reviews ?? null);
  const [page, setPage] = useState(1);
  const [listingsPage, setListingsPage] = useState(initial?.listings ? 1 : 0);

  useEffect(() => {
    if (initial) return;
    api<Seller>(`/users/sellers/${id}`, { auth: false })
      .then(({ data }) => setSeller(data))
      .catch(() => setMissing(true));
    api<Page<Review>>(`/reviews/seller/${id}?limit=6`, { auth: false })
      .then(({ data }) => setReviews(data))
      .catch(() => null);
  }, [id, initial]);

  useEffect(() => {
    if (listingsPage === page) return;
    api<Page<Listing>>(`/listings?seller=${id}&limit=8&page=${page}`, { auth: false })
      .then(({ data }) => (setListings(data), setListingsPage(page)))
      .catch(() => null);
  }, [id, page, listingsPage]);

  if (missing)
    return (
      <div className="container-page py-16">
        <EmptyState title="This shop could not be found" text="The seller may have closed their shop." action={<Button asChild><Link href="/listings">Browse listings</Link></Button>} />
      </div>
    );

  const total = seller?.rating.count ?? 0;
  return (
    <>
      <section className="border-b bg-clay/60">
        <div className="container-page grid grid-cols-1 gap-8 py-10 md:grid-cols-[1fr_300px]">
          {seller ? (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <UserAvatar name={seller.name} image={seller.image} className="size-24 border-4 border-card" />
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                  <ShieldCheck className="size-4" /> Verified seller
                </p>
                <h1 className="mt-1 font-heading text-3xl font-semibold md:text-4xl">{seller.businessName ?? seller.name}</h1>
                <p className="mt-1 text-muted-foreground">
                  {seller.businessName ? `Run by ${seller.name}. ` : ""}Selling on Bechedaw since {formatDate(seller.memberSince)}.
                </p>
                {seller.businessDescription && <p className="mt-3 max-w-xl">{seller.businessDescription}</p>}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Skeleton className="size-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
          )}
          {seller && (
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-4xl font-semibold">{total ? seller.rating.average.toFixed(1) : "New"}</span>
                {total > 0 && <Stars value={seller.rating.average} />}
              </div>
              <p className="text-sm text-muted-foreground">{total ? `from ${total} review${total === 1 ? "" : "s"}` : "No reviews yet"}</p>
              <div className="mt-3 space-y-1.5">
                {seller.rating.breakdown.map((row) => (
                  <div key={row.star} className="flex items-center gap-2 text-xs">
                    <span className="w-3">{row.star}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-shapla" style={{ width: `${total ? (row.count / total) * 100 : 0}%` }} />
                    </span>
                    <span className="w-5 text-right text-muted-foreground">{row.count}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <Store className="size-4 text-primary" /> {seller.liveListings} live
                </span>
                <span className="flex items-center gap-1.5">
                  <PackageCheck className="size-4 text-primary" /> {seller.completedSales} sold
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="container-page space-y-14 py-10">
        <section>
          <h2 className="mb-6 font-heading text-2xl font-semibold">Listings from this shop</h2>
          {!listings ? (
            <ListingGrid>
              {Array.from({ length: 4 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </ListingGrid>
          ) : listings.items.length === 0 ? (
            <EmptyState title="Nothing for sale right now" text="Check back soon, this seller lists new things often." />
          ) : (
            <>
              <ListingGrid>
                {listings.items.map((listing) => (
                  <ListingCard key={listing._id} listing={listing} />
                ))}
              </ListingGrid>
              <div className="mt-8">
                <Pagination page={page} totalPages={listings.meta.totalPages} onChange={setPage} />
              </div>
            </>
          )}
        </section>
        <section>
          <h2 className="mb-6 font-heading text-2xl font-semibold">What buyers say</h2>
          {reviews && reviews.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.items.map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))}
            </div>
          ) : (
            <EmptyState title="No reviews yet" text="Reviews appear here after buyers receive their orders." />
          )}
        </section>
      </div>
    </>
  );
}
