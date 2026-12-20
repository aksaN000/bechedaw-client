import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { ListingStatus, OrderStatus, PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageTitle({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold md:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = "primary" }: { label: string; value: React.ReactNode; hint?: string; icon: LucideIcon; tone?: "primary" | "marigold" | "danger" | "muted" }) {
  const tones = { primary: "bg-accent text-accent-foreground", marigold: "bg-marigold/20 text-warning", danger: "bg-destructive/10 text-destructive", muted: "bg-muted text-muted-foreground" };
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 place-items-center rounded-lg", tones[tone])}>
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="mt-2 font-heading text-3xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} className="h-32 rounded-xl" />
      ))}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

const ORDER_TONE: Record<OrderStatus, string> = {
  pending: "bg-muted text-muted-foreground",
  confirmed: "bg-marigold/20 text-warning",
  shipped: "bg-chart-3/20 text-primary",
  delivered: "bg-success/15 text-success",
  cancelled: "bg-muted text-muted-foreground line-through",
  refunded: "bg-destructive/10 text-destructive",
};
const PAYMENT_TONE: Record<PaymentStatus | "pending", string> = {
  unpaid: "bg-muted text-muted-foreground",
  pending: "bg-muted text-muted-foreground",
  paid: "bg-success/15 text-success",
  failed: "bg-destructive/10 text-destructive",
  refunded: "bg-destructive/10 text-destructive",
};
const LISTING_TONE: Record<ListingStatus, string> = {
  pending: "bg-marigold/20 text-warning",
  approved: "bg-success/15 text-success",
  active: "bg-success/15 text-success",
  rejected: "bg-destructive/10 text-destructive",
  sold: "bg-muted text-foreground",
};
const LISTING_LABEL: Record<ListingStatus, string> = { pending: "In review", approved: "Live", active: "Live", rejected: "Rejected", sold: "Sold" };

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap capitalize", className)}>{children}</span>;
}

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => <Pill className={ORDER_TONE[status]}>{status === "pending" ? "Awaiting payment" : status}</Pill>;
export const PaymentBadge = ({ status }: { status: PaymentStatus | "pending" }) => <Pill className={PAYMENT_TONE[status]}>{status}</Pill>;
export const ListingStatusBadge = ({ status }: { status: ListingStatus }) => <Pill className={LISTING_TONE[status]}>{LISTING_LABEL[status]}</Pill>;
export const ToneBadge = ({ tone, children }: { tone: "good" | "warn" | "bad" | "muted"; children: React.ReactNode }) => (
  <Pill className={{ good: "bg-success/15 text-success", warn: "bg-marigold/20 text-warning", bad: "bg-destructive/10 text-destructive", muted: "bg-muted text-muted-foreground" }[tone]}>{children}</Pill>
);

export function TableShell({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto rounded-xl border bg-card shadow-card">{children}</div>;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-xl border bg-card p-4">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}
