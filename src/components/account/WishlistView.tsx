"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { PageTitle } from "@/components/dashboard/ui";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/components/listing/ListingCard";
import { Button } from "@/components/ui/button";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useWishlist } from "@/components/listing/useWishlist";

export function WishlistView() {
  const { data, error } = useApi<Listing[]>("/users/me/wishlist");
  const { saved, ready } = useWishlist();
  const items = data?.filter((listing) => !ready || saved.has(listing._id)) ?? null;

  return (
    <>
      <PageTitle title="Wishlist" text="Things you saved. We let you know when one of them drops in price." />
      {error ? (
        <EmptyState title="Your wishlist could not load" text={error} />
      ) : !items ? (
        <ListingGrid>
          {Array.from({ length: 4 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </ListingGrid>
      ) : items.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any listing to keep it here." action={<Button asChild><Link href="/listings">Browse listings</Link></Button>} />
      ) : (
        <ListingGrid>
          {items.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </ListingGrid>
      )}
    </>
  );
}
