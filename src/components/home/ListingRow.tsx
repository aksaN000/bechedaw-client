"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/components/listing/ListingCard";
import { Button } from "@/components/ui/button";
import { api, type Page } from "@/lib/api";
import type { Listing } from "@/lib/types";

export function ListingRow({ path, emptyTitle, emptyText }: { path: string; emptyTitle: string; emptyText: string }) {
  const [items, setItems] = useState<Listing[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api<Page<Listing>>(path, { auth: false })
      .then(({ data }) => setItems(data.items))
      .catch(() => setFailed(true));
  }, [path]);

  if (failed) return <EmptyState title="Listings could not load" text="Please refresh the page in a moment." />;
  if (!items)
    return (
      <ListingGrid>
        {Array.from({ length: 4 }).map((_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </ListingGrid>
    );
  if (!items.length)
    return (
      <EmptyState
        title={emptyTitle}
        text={emptyText}
        action={
          <Button asChild>
            <Link href="/listings">Browse all listings</Link>
          </Button>
        }
      />
    );
  return (
    <ListingGrid>
      {items.map((listing) => (
        <ListingCard key={listing._id} listing={listing} withButton />
      ))}
    </ListingGrid>
  );
}
