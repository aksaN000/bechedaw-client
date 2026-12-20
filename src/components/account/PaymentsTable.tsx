"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { PaymentBadge, StatCard, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Page, query } from "@/lib/api";
import { formatDateTime, formatTaka, shortId } from "@/lib/format";
import type { Payment } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Banknote, Undo2 } from "lucide-react";

type Result = Page<Payment & { buyer?: string; seller?: string }> & { totals: { paid: number; refunded: number } };

export function PaymentsTable({ endpoint, orderBase, paidLabel = "Paid", showParties = false }: { endpoint: string; orderBase: string; paidLabel?: string; showParties?: boolean }) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const { data, error } = useApi<Result>(`${endpoint}${query({ search, status: status === "all" ? "" : status, page, limit: 10 })}`);

  return (
    <div className="space-y-5">
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard label={paidLabel} value={formatTaka(data.totals.paid)} icon={Banknote} hint={search || status !== "all" ? "For the current filter" : "All time"} />
          <StatCard label="Refunded" value={formatTaka(data.totals.refunded)} icon={Undo2} tone="danger" />
        </div>
      )}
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
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Transaction ID or item" className="pl-9" aria-label="Search payments" />
        </form>
        <Select value={status} onValueChange={(value) => (setStatus(value), setPage(1))}>
          <SelectTrigger className="w-36" aria-label="Payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {error ? (
        <EmptyState title="Payments could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title="No payments yet" text="Card payments appear here as soon as Stripe confirms them." />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Item</TableHead>
                  {showParties && (
                    <>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Seller</TableHead>
                    </>
                  )}
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((payment) => (
                  <TableRow key={payment._id}>
                    <TableCell className="max-w-44 truncate font-mono text-xs" title={payment.transactionId}>
                      {payment.transactionId}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <Link href={`${orderBase}/${payment.orderId}`} className="text-primary hover:underline">
                        {shortId(payment.orderId)}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-56 truncate text-sm">{payment.listingTitle}</TableCell>
                    {showParties && (
                      <>
                        <TableCell className="text-sm">{payment.buyer ?? "-"}</TableCell>
                        <TableCell className="text-sm">{payment.seller ?? "-"}</TableCell>
                      </>
                    )}
                    <TableCell className="text-right font-semibold tabular-nums">{formatTaka(payment.amount)}</TableCell>
                    <TableCell className="text-sm capitalize">{payment.method}</TableCell>
                    <TableCell>
                      <PaymentBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">{formatDateTime(payment.createdAt)}</TableCell>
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
