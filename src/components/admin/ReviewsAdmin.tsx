"use client";

import { Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { Stars } from "@/components/common/Stars";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { PageTitle, TableSkeleton, ToneBadge } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Page, query } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useAdminAction } from "./useAdminAction";

export function ReviewsAdmin() {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("all");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<Review>>(`/reviews/admin/all${query({ search, rating: rating === "all" ? "" : rating, page, limit: 10 })}`);
  const act = useAdminAction(reload);

  return (
    <>
      <PageTitle title="Reviews" text="Every review on the platform. Remove abusive or fake ones; the reviewer is told why." />
      <div className="mb-4 flex flex-wrap gap-2">
        <form
          className="relative min-w-64 flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(typed.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Search text, reviewer or item" className="pl-9" aria-label="Search reviews" />
        </form>
        <Select value={rating} onValueChange={(value) => (setRating(value), setPage(1))}>
          <SelectTrigger className="w-36" aria-label="Rating">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ratings</SelectItem>
            {[5, 4, 3, 2, 1].map((star) => (
              <SelectItem key={star} value={String(star)}>
                {star} star{star === 1 ? "" : "s"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {error ? (
        <EmptyState title="Reviews could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title="No reviews match" />
      ) : (
        <div className="space-y-3">
          {data.items.map((review) => (
            <article key={review._id} className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-card sm:flex-row">
              <div className="flex items-start gap-3 sm:w-56">
                <UserAvatar name={review.reviewer.name} image={review.reviewer.image} className="size-10" />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">{review.reviewer.name}</p>
                  <p className="text-muted-foreground">{formatDate(review.createdAt)}</p>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars value={review.rating} />
                  <Link href={`/listings/${review.listingId}`} className="truncate text-sm text-muted-foreground hover:text-primary">
                    on {review.listing.title}
                  </Link>
                  {review.removed && <ToneBadge tone="bad">Removed</ToneBadge>}
                </div>
                <p className="mt-2">{review.comment}</p>
                {review.removed && <p className="mt-1 text-sm text-destructive">Reason: {review.removedReason}</p>}
              </div>
              {!review.removed && (
                <ConfirmDialog
                  trigger={
                    <Button variant="destructive" size="sm" className="self-start">
                      <Trash2 /> Remove
                    </Button>
                  }
                  title="Remove this review?"
                  description="It is hidden from the seller's page and no longer counts toward their rating. The reviewer is told why."
                  confirmLabel="Remove review"
                  destructive
                  reason={{ label: "Reason", min: 5, placeholder: "Abusive language." }}
                  onConfirm={(reason) => act(`/reviews/${review._id}/remove`, "PATCH", { reason }, "Removed")}
                />
              )}
            </article>
          ))}
          <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
        </div>
      )}
    </>
  );
}
