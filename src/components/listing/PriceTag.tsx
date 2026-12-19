import { formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PriceTag({ price, previous, size = "md", className }: { price: number; previous?: number | null; size?: "md" | "lg"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className={cn("tag-shape relative inline-flex items-center bg-marigold font-bold text-marigold-foreground", size === "lg" ? "py-1.5 pr-4 pl-6 text-2xl" : "py-1 pr-2.5 pl-5 text-sm")}>
        <span className={cn("absolute top-1/2 -translate-y-1/2 rounded-full bg-card", size === "lg" ? "left-2 size-2" : "left-1.5 size-1.5")} />
        {formatTaka(price)}
      </span>
      {previous && previous > price && <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-xs")}>{formatTaka(previous)}</span>}
    </span>
  );
}
