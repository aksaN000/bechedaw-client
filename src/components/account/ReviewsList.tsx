"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { Stars } from "@/components/common/Stars";
import { TableSkeleton, ToneBadge } from "@/components/dashboard/ui";
import type { Page } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export function ReviewsList({ endpoint, mine }: { endpoint: string; mine: boolean }) {
  const [page, setPage] = useState(1);
  const { data, error } = useApi<Page<Review>>(`${endpoint}?page=${page}&limit=8`);
  if (error) return <EmptyState title="Reviews could not load" text={error} />;
  if (!data) return <TableSkeleton rows={4} />;
  if (!data.items.length)
    return <EmptyState icon={Star} title="No reviews yet" text={mine ? "Once an order is delivered, you can review it from the order page." : "Reviews from buyers appear here after their orders are delivered."} />;
  return (
    <div className="space-y-4">
      {data.items.map((review) => (
        <article key={review._id} className="flex gap-4 rounded-xl border bg-card p-5 shadow-card">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">{review.listing.image && <Image src={review.listing.image} alt="" fill sizes="64px" className="object-cover" />}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/listings/${review.listingId}`} className="font-semibold hover:text-primary">
                {review.listing.title}
              </Link>
              {review.removed && <ToneBadge tone="bad">Removed</ToneBadge>}
            </div>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <Stars value={review.rating} /> {mine ? "" : `${review.reviewer.name}, `}
              {formatDate(review.createdAt)}
            </div>
            <p className="mt-2">{review.comment}</p>
            {review.removed && <p className="mt-2 text-sm text-destructive">Removed by an admin: {review.removedReason}</p>}
          </div>
        </article>
      ))}
      <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
    </div>
  );
}
