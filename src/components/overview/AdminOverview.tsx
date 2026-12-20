"use client";

import { Banknote, BadgeCheck, ClipboardList, FileClock, Package, Truck, Users } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { BarList, PairedBars, TrendChart } from "@/components/dashboard/charts";
import { PageTitle, Panel, StatCard, StatSkeleton } from "@/components/dashboard/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNumber, formatTaka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { RecentOrders } from "./RecentOrders";

type Overview = {
  totals: { users: number; sellers: number; sellersApproved: number; sellersPending: number; banned: number; orders: number; revenue: number; pendingShipments: number };
  listings: { active: number; pending: number; sold: number; rejected: number; total: number };
  applications: { pending: number; approved: number; rejected: number };
  listingTrend: { month: string; listings: number }[];
  orderTrend: { month: string; orders: number; revenue: number }[];
  approvalTrend: { month: string; approved: number; rejected: number }[];
  categories: { _id: string; name: string; listings: number; live: number }[];
  topSellers: { sellerId: string; name: string; businessName: string | null; orders: number; revenue: number; listings: number }[];
  recentOrders: Order[];
};

export function AdminOverview() {
  const { data, error } = useApi<Overview>("/analytics/admin");
  return (
    <>
      <PageTitle title="Platform overview" text="Live numbers for Bechedaw, calculated on the server from the database." />
      {error ? (
        <EmptyState title="The overview could not load" text={error} />
      ) : !data ? (
        <StatSkeleton count={8} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Buyers" value={formatNumber(data.totals.users)} icon={Users} hint={`${data.totals.banned} banned accounts`} />
            <StatCard label="Sellers" value={formatNumber(data.totals.sellers)} icon={BadgeCheck} hint={`${data.totals.sellersApproved} approved, ${data.totals.sellersPending} pending`} />
            <StatCard label="Listings" value={formatNumber(data.listings.total)} icon={ClipboardList} hint={`${data.listings.active} live, ${data.listings.pending} pending, ${data.listings.sold} sold`} />
            <StatCard label="Revenue" value={formatTaka(data.totals.revenue)} icon={Banknote} tone="marigold" hint={`From ${formatNumber(data.totals.orders)} paid orders, refunds excluded`} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link href="/dashboard/admin/sellers?tab=applications" className="block">
              <StatCard label="Applications to review" value={formatNumber(data.applications.pending)} icon={FileClock} tone={data.applications.pending ? "danger" : "muted"} hint={`${data.applications.approved} approved, ${data.applications.rejected} rejected so far`} />
            </Link>
            <Link href="/dashboard/admin/listings?status=pending" className="block">
              <StatCard label="Listings to review" value={formatNumber(data.listings.pending)} icon={ClipboardList} tone={data.listings.pending ? "danger" : "muted"} hint="Waiting for approval" />
            </Link>
            <Link href="/dashboard/admin/orders" className="block">
              <StatCard label="Orders waiting to ship" value={formatNumber(data.totals.pendingShipments)} icon={Truck} tone="muted" hint="Paid, not shipped yet" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Revenue by month">
              <TrendChart data={data.orderTrend} field="revenue" label="Revenue" money />
            </Panel>
            <Panel title="Orders by month">
              <TrendChart data={data.orderTrend} field="orders" label="Orders" kind="bar" color={2} />
            </Panel>
            <Panel title="New listings by month">
              <TrendChart data={data.listingTrend} field="listings" label="New listings" kind="bar" />
            </Panel>
            <Panel title="Seller application decisions">
              <PairedBars data={data.approvalTrend} first={{ field: "approved", label: "Approved" }} second={{ field: "rejected", label: "Rejected" }} />
            </Panel>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.2fr]">
            <Panel title="Most popular categories">
              <BarList rows={data.categories.map((category) => ({ label: category.name, value: category.listings, hint: `(${category.live} live)` }))} />
            </Panel>
            <Panel title="Top sellers by revenue">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Seller</TableHead>
                    <TableHead className="text-right">Listings</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.topSellers.map((seller) => (
                    <TableRow key={seller.sellerId}>
                      <TableCell>
                        <Link href={`/sellers/${seller.sellerId}`} className="font-medium hover:text-primary">
                          {seller.businessName ?? seller.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{seller.listings}</TableCell>
                      <TableCell className="text-right tabular-nums">{seller.orders}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{formatTaka(seller.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          </div>
          <Panel
            title="Latest orders"
            action={
              <Link href="/dashboard/admin/orders" className="flex items-center gap-1 text-sm font-medium text-primary">
                <Package className="size-4" /> All orders
              </Link>
            }
          >
            <RecentOrders orders={data.recentOrders} linkBase="/dashboard/admin/orders" side="admin" />
          </Panel>
        </div>
      )}
    </>
  );
}
