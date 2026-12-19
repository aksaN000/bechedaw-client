"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { ListingForm } from "./ListingForm";

export function EditListing({ id }: { id: string }) {
  const { data: session } = useSession();
  const { data, error } = useApi<Listing>(`/listings/${id}`);
  if (error) return <EmptyState title="This listing could not be found" text={error} />;
  if (!data || !session) return <Skeleton className="h-[600px] rounded-xl" />;
  if (data.sellerId !== session.user.id) return <EmptyState title="This is not your listing" text="You can only edit listings from your own shop." />;
  if (data.status === "sold") return <EmptyState title="Sold listings cannot be edited" text="The order keeps the details buyers saw when they paid." />;
  return <ListingForm listing={data} />;
}
