"use client";

import { Clock, ShieldCheck, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { SaveButton } from "@/components/listing/SaveButton";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import type { ListingDetail } from "@/lib/types";

export function BuyBox({ listing }: { listing: ListingDetail & { heldBy?: string | null } }) {
  const { data } = useSession();
  const me = data?.user as { id: string; role?: string } | undefined;
  const own = me?.id === listing.sellerId;
  const admin = me?.role === "admin";
  const held = listing.holdUntil && new Date(listing.holdUntil) > new Date() && listing.heldBy !== me?.id;
  const live = listing.status === "approved" || listing.status === "active";
  const checkout = `/checkout/${listing._id}`;

  let note: string | null = null;
  if (listing.status === "sold") note = "This item has been sold.";
  else if (!live) note = "This listing is not live yet.";
  else if (own) note = "This is your listing.";
  else if (admin) note = "Admin accounts cannot buy.";
  else if (held) note = "Someone is checking out right now. It opens again if they do not pay within 30 minutes.";

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {note ? (
          <Button size="lg" className="h-12 flex-1" disabled>
            {held ? <Clock /> : <ShoppingBag />} {listing.status === "sold" ? "Sold" : held ? "On hold" : "Buy now"}
          </Button>
        ) : (
          <Button size="lg" className="h-12 flex-1 text-base" asChild>
            <Link href={me ? checkout : `/login?redirect=${encodeURIComponent(checkout)}`}>
              <ShoppingBag /> Buy now
            </Link>
          </Button>
        )}
        {live && !own && <SaveButton listingId={listing._id} withLabel className="h-12" />}
      </div>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
      <p className="flex items-start gap-2 rounded-lg bg-accent/60 p-3 text-sm text-accent-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" /> Pay by card through Bechedaw. Your payment is checked on our server before the seller is told to ship.
      </p>
    </div>
  );
}
