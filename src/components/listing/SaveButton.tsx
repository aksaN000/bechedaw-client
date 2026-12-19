"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useWishlist } from "./useWishlist";

export function SaveButton({ listingId, className, withLabel = false }: { listingId: string; className?: string; withLabel?: boolean }) {
  const router = useRouter();
  const { signedIn, role, saved, toggle } = useWishlist();
  const on = saved.has(listingId);
  if (role === "admin") return null;

  async function click(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!signedIn) {
      toast.info("Log in to save listings to your wishlist");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    try {
      const added = await toggle(listingId);
      toast.success(added ? "Saved to your wishlist. We will tell you if the price drops." : "Removed from your wishlist");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-card/95 text-foreground shadow-sm transition-colors hover:text-destructive",
        withLabel ? "h-10 border px-4 text-sm font-medium" : "size-9",
        on && "text-destructive",
        className,
      )}
    >
      <Heart className={cn("size-4.5", on && "fill-current")} />
      {withLabel && (on ? "Saved" : "Save")}
    </button>
  );
}
