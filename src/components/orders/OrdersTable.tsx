"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { DatePicker } from "@/components/forms/DatePicker";
import { OrderStatusBadge, PaymentBadge, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Page, query } from "@/lib/api";
import { formatDate, formatTaka, shortId } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useApi } from "@/lib/use-api";

type Props = { endpoint: string; linkBase: string; side: "buyer" | "seller" | "admin"; emptyText: string; dates?: boolean };

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
const PAYMENTS = ["unpaid", "paid", "failed", "refunded"];

export function OrdersTable({ endpoint, linkBase, side, emptyText, dates = false }: Props) {
  const [search, setSearch] = useState("");
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const path = `${endpoint}${query({ search, status: status === "all" ? "" : status, paymentStatus: payment === "all" ? "" : payment, from, to, page, limit: 10 })}`;
  const { data, error, loading } = useApi<Page<Order>>(path);
  const other = side === "seller" ? "Buyer" : "Seller";
  const filtered = search || status !== "all" || payment !== "all" || from || to;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <form
          className="relative min-w-56 flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(typed.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={side === "admin" ? "Order ID, item, buyer or seller" : "Search by item or order ID"} className="pl-9" aria-label="Search orders" />
        </form>
        <Select value={status} onValueChange={(value) => (setStatus(value), setPage(1))}>
          <SelectTrigger className="w-40" aria-label="Order status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((item) => (
              <SelectItem key={item} value={item} className="capitalize">
                {item === "pending" ? "Awaiting payment" : item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={payment} onValueChange={(value) => (setPayment(value), setPage(1))}>
          <SelectTrigger className="w-36" aria-label="Payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All payments</SelectItem>
            {PAYMENTS.map((item) => (
              <SelectItem key={item} value={item} className="capitalize">
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {dates && (
          <>
            <DatePicker value={from} onChange={(value) => (setFrom(value), setPage(1))} placeholder="From date" clearable className="w-44" />
            <DatePicker value={to} onChange={(value) => (setTo(value), setPage(1))} min={from || undefined} placeholder="To date" clearable className="w-44" />
          </>
        )}
      </div>
      {error ? (
        <EmptyState title="Orders could not load" text={error} />
      ) : loading || !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title={filtered ? "No orders match" : "No orders yet"} text={filtered ? "Try a different search or filter." : emptyText} />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Item</TableHead>
                  {side === "admin" ? (
                    <>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Seller</TableHead>
                    </>
                  ) : (
                    <TableHead>{other}</TableHead>
                  )}
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((order) => (
                  <TableRow key={order._id} className="relative">
                    <TableCell className="font-mono text-xs">
                      <Link href={`${linkBase}/${order._id}`} className="after:absolute after:inset-0 hover:text-primary">
                        {shortId(order._id)}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <div className="flex max-w-64 min-w-48 items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">{order.listing.image && <Image src={order.listing.image} alt="" fill sizes="40px" className="object-cover" />}</div>
                        <span className="line-clamp-2 text-sm font-medium">{order.listing.title}</span>
                      </div>
                    </TableCell>
                    {side === "admin" ? (
                      <>
                        <TableCell className="text-sm">{order.buyer.name}</TableCell>
                        <TableCell className="text-sm">{order.seller.businessName ?? order.seller.name}</TableCell>
                      </>
                    ) : (
                      <TableCell className="text-sm">
                        {side === "seller" ? (
                          <>
                            <span className="block">{order.buyer.name}</span>
                            <span className="text-xs text-muted-foreground">{order.shippingAddress.city}</span>
                          </>
                        ) : (
                          (order.seller.businessName ?? order.seller.name)
                        )}
                      </TableCell>
                    )}
                    <TableCell className="text-right font-semibold tabular-nums">{formatTaka(order.amount)}</TableCell>
                    <TableCell>
                      <PaymentBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableShell>
          <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
