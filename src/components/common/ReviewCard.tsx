import { UserAvatar } from "@/components/layout/UserMenu";
import { timeAgo } from "@/lib/format";
import type { Review } from "@/lib/types";
import { Stars } from "./Stars";

export function ReviewCard({ review, showItem = true }: { review: Review; showItem?: boolean }) {
  return (
    <article className="flex h-full flex-col rounded-xl border bg-card p-5">
      <Stars value={review.rating} />
      <p className="mt-3 flex-1 leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
      <div className="mt-4 flex items-center gap-3 border-t pt-4">
        <UserAvatar name={review.reviewer.name} image={review.reviewer.image} className="size-9" />
        <div className="min-w-0 text-sm">
          <p className="font-semibold">{review.reviewer.name}</p>
          <p className="truncate text-muted-foreground">
            {showItem ? `Bought ${review.listing.title}, ` : ""}
            {timeAgo(review.createdAt)}
          </p>
        </div>
      </div>
    </article>
  );
}
