"use client";

import { AlertTriangle, Banknote, Eye, Package, Plus, Star, Store, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { TrendChart } from "@/components/dashboard/charts";
import { ListingStatusBadge, PageTitle, Panel, StatCard, StatSkeleton } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { formatNumber, formatTaka } from "@/lib/format";
import type { Listing, Order, UserProfile } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { RecentOrders } from "./RecentOrders";

type Overview = {
  listings: { active: number; pending: number; sold: number; rejected: number; total: number };
  orders: { orders: number; revenue: number; pendingShipments: number; delivered: number };
  rating: { average: number; count: number };
  recentOrders: Order[];
  trend: { month: string; revenue: number; orders: number }[];
  topListings: Pick<Listing, "_id" | "title" | "views" | "price" | "status" | "images">[];
};

export function SellerOverview() {
  const { data, error } = useApi<Overview>("/analytics/seller");
  const { data: me } = useApi<UserProfile>("/users/me");

  return (
    <>
      <PageTitle
        title={me?.businessName ?? "Your shop"}
        text="Sales, shipments and how your listings are doing."
        action={
          <Button asChild>
            <Link href="/dashboard/seller/listings/create">
              <Plus /> Create listing
            </Link>
          </Button>
        }
      />
      {me?.sellerSuspended && (
        <p className="mb-6 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" /> Your shop is suspended and your listings are hidden: {me.suspendReason}. You can still ship orders that were already paid.
        </p>
      )}
      {error ? (
        <EmptyState title="Your overview could not load" text={error} />
      ) : !data ? (
        <StatSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Listings" value={formatNumber(data.listings.total)} icon={Store} hint={`${data.listings.active} live, ${data.listings.pending} in review, ${data.listings.sold} sold`} />
            <StatCard label="Orders received" value={formatNumber(data.orders.orders)} icon={Package} hint={`${data.orders.delivered} delivered`} />
            <StatCard label="Sales revenue" value={formatTaka(data.orders.revenue)} icon={Banknote} tone="marigold" hint="Paid orders, refunds excluded" />
            <StatCard label="To ship" value={formatNumber(data.orders.pendingShipments)} icon={Truck} tone={data.orders.pendingShipments ? "danger" : "muted"} hint={data.orders.pendingShipments ? "Paid and waiting for you" : "All caught up"} />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Revenue by month">
              <TrendChart data={data.trend} field="revenue" label="Revenue" money />
            </Panel>
            <Panel title="Orders by month">
              <TrendChart data={data.trend} field="orders" label="Orders" kind="bar" color={2} />
            </Panel>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
            <Panel
              title="Recent orders"
              action={
                <Link href="/dashboard/seller/sales" className="text-sm font-medium text-primary">
                  All sales
                </Link>
              }
            >
              <RecentOrders orders={data.recentOrders} linkBase="/dashboard/seller/sales" side="seller" />
            </Panel>
            <div className="space-y-6">
              <Panel title="Your rating">
                <div className="flex items-center gap-3">
                  <Star className="size-8 fill-marigold text-marigold" />
                  <div>
                    <p className="font-heading text-3xl font-semibold">{data.rating.count ? data.rating.average.toFixed(1) : "New"}</p>
                    <p className="text-sm text-muted-foreground">{data.rating.count ? `from ${data.rating.count} review${data.rating.count === 1 ? "" : "s"}` : "No reviews yet"}</p>
                  </div>
                </div>
              </Panel>
              <Panel title="Most viewed listings">
                <ul className="space-y-3">
                  {data.topListings.map((listing) => (
                    <li key={listing._id} className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">{listing.images[0] && <Image src={listing.images[0]} alt="" fill sizes="40px" className="object-cover" />}</div>
                      <Link href={`/listings/${listing._id}`} className="min-w-0 flex-1 truncate text-sm font-medium hover:text-primary">
                        {listing.title}
                      </Link>
                      <ListingStatusBadge status={listing.status} />
                      <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                        <Eye className="size-3.5" /> {formatNumber(listing.views)}
                      </span>
                    </li>
                  ))}
                  {!data.topListings.length && <p className="text-sm text-muted-foreground">No listings yet.</p>}
                </ul>
              </Panel>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
