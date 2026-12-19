"use client";

import { Loader2, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const WORDS = ["", "Poor", "Not great", "Okay", "Good", "Excellent"];

export function ReviewDialog({ orderId, sellerName, onDone }: { orderId: string; sellerName: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const shown = hover || rating;
  const ready = rating > 0 && comment.trim().length >= 10;

  async function submit() {
    setBusy(true);
    try {
      await api("/reviews", { method: "POST", body: { orderId, rating, comment: comment.trim() } });
      toast.success("Thank you. Your review is live.");
      setOpen(false);
      onDone();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="marigold">
          <Star /> Leave a review
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How was your order from {sellerName}?</DialogTitle>
          <DialogDescription>Your review helps the next buyer. You can review each order once.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" role="radio" aria-checked={rating === star} aria-label={`${star} star${star === 1 ? "" : "s"}`} onMouseEnter={() => setHover(star)} onClick={() => setRating(star)} className="p-0.5">
                  <Star className={cn("size-8 transition-colors", shown >= star ? "fill-marigold text-marigold" : "text-muted-foreground/40")} />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium">{WORDS[shown]}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea id="review-comment" rows={4} maxLength={600} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Was it as described? How was the packing and delivery?" />
            <p className="text-xs text-muted-foreground">{comment.trim().length < 10 ? "At least 10 characters" : `${comment.length} of 600`}</p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={!ready || busy}>
            {busy && <Loader2 className="animate-spin" />} Post review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
