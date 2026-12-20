import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ListingCard, ListingGrid } from "@/components/listing/ListingCard";
import { Button } from "@/components/ui/button";
import type { Listing } from "@/lib/types";

export function ListingRow({ items, emptyTitle, emptyText }: { items: Listing[] | null; emptyTitle: string; emptyText: string }) {
  if (!items) return <EmptyState title="Listings could not load" text="Please refresh the page in a moment." />;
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
