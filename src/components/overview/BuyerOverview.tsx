"use client";

import { Heart, Package, Undo2, Wallet } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { Stars } from "@/components/common/Stars";
import { TrendChart } from "@/components/dashboard/charts";
import { PageTitle, Panel, StatCard, StatSkeleton } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { formatNumber, formatTaka, timeAgo } from "@/lib/format";
import type { Order, Review } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { RecentOrders } from "./RecentOrders";

type Overview = {
  totals: { orders: number; spent: number; refunded: number; wishlist: number };
  statuses: { status: string; count: number }[];
  recentOrders: Order[];
  recentReviews: Review[];
  trend: { month: string; spent: number; orders: number }[];
};

export function BuyerOverview({ ordersHref, wishlistHref }: { ordersHref: string; wishlistHref: string }) {
  const { data: session } = useSession();
  const { data, error } = useApi<Overview>("/analytics/user");
  const first = session?.user.name.split(" ")[0];

  return (
    <>
      <PageTitle
        title={first ? `Hello, ${first}` : "Your dashboard"}
        text="Your orders, spending and saved things at a glance."
        action={
          <Button asChild>
            <Link href="/listings">Find something new</Link>
          </Button>
        }
      />
      {error ? (
        <EmptyState title="Your overview could not load" text={error} />
      ) : !data ? (
        <StatSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Orders placed" value={formatNumber(data.totals.orders)} icon={Package} hint={`${data.statuses.find((row) => row.status === "delivered")?.count ?? 0} delivered`} />
            <StatCard label="Total spent" value={formatTaka(data.totals.spent)} icon={Wallet} tone="marigold" hint="Paid orders, refunds excluded" />
            <StatCard label="Wishlist" value={formatNumber(data.totals.wishlist)} icon={Heart} hint="Saved listings" />
            <StatCard label="Refunded" value={formatTaka(data.totals.refunded)} icon={Undo2} tone="muted" />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
            <Panel title="Spending by month">
              <TrendChart data={data.trend} field="spent" label="Spent" money kind="bar" />
            </Panel>
            <Panel
              title="Recent orders"
              action={
                <Link href={ordersHref} className="text-sm font-medium text-primary">
                  See all
                </Link>
              }
            >
              <RecentOrders orders={data.recentOrders} linkBase={ordersHref} side="buyer" />
            </Panel>
          </div>
          <Panel
            title="Recent reviews"
            action={
              <Link href={wishlistHref} className="text-sm font-medium text-primary">
                Your wishlist
              </Link>
            }
          >
            {data.recentReviews.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">You have not reviewed anything yet. Delivered orders can be reviewed from the order page.</p>
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {data.recentReviews.map((review) => (
                  <li key={review._id} className="rounded-lg border p-4">
                    <Stars value={review.rating} />
                    <p className="mt-2 line-clamp-3 text-sm">{review.comment}</p>
                    <p className="mt-2 truncate text-xs text-muted-foreground">
                      {review.listing.title}, {timeAgo(review.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
