import { CONDITION_LABEL } from "@/lib/format";
import type { Condition } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONE: Record<Condition, string> = {
  new: "bg-primary text-primary-foreground",
  "like-new": "bg-accent text-accent-foreground",
  refurbished: "bg-secondary text-secondary-foreground",
  used: "bg-card text-foreground border",
};

export function ConditionBadge({ condition, className }: { condition: Condition; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold shadow-sm", TONE[condition], className)}>{CONDITION_LABEL[condition]}</span>;
}
