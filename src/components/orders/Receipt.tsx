"use client";

import { Printer } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CONDITION_LABEL, formatDateTime, formatTaka, shortId } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export function Receipt({ id }: { id: string }) {
  const { data: order, error } = useApi<OrderDetail>(`/orders/${id}`);

  if (error) return <p className="p-10 text-center text-muted-foreground">{error}</p>;
  if (!order) return <Skeleton className="mx-auto mt-10 h-[600px] max-w-2xl" />;
  if (!order.payment) return <p className="p-10 text-center text-muted-foreground">A receipt is available once the order is paid.</p>;

  const refunded = order.payment.status === "refunded";
  return (
    <div className="min-h-screen bg-muted/40 py-10 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-2xl justify-end print:hidden">
        <Button onClick={() => window.print()}>
          <Printer /> Print or save as PDF
        </Button>
      </div>
      <article className="mx-auto max-w-2xl rounded-xl border bg-card p-10 shadow-card print:border-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b pb-6">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-muted-foreground">Road 27, Dhanmondi, Dhaka 1209 · hello@bechedaw.com</p>
          </div>
          <div className="text-right">
            <h1 className="font-heading text-2xl font-semibold">{refunded ? "Refund receipt" : "Payment receipt"}</h1>
            <p className="text-sm text-muted-foreground">Order {shortId(order._id)}</p>
          </div>
        </header>
        <section className="grid grid-cols-1 gap-6 py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Billed to</p>
            <p className="mt-1 font-medium">{order.buyer.name}</p>
            <p className="break-all">{order.buyer.email}</p>
            <p className="mt-2">{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.city}</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Sold by</p>
            <p className="mt-1 font-medium">{order.seller.businessName ?? order.seller.name}</p>
            {order.seller.businessName && <p>{order.seller.name}</p>}
            <p className="mt-2">Paid {formatDateTime(order.payment.createdAt)}</p>
            {refunded && order.payment.refundedAt && <p>Refunded {formatDateTime(order.payment.refundedAt)}</p>}
          </div>
        </section>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y text-left text-xs text-muted-foreground uppercase">
              <th className="py-2 font-semibold">Item</th>
              <th className="py-2 font-semibold">Condition</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-3">{order.listing.title}</td>
              <td className="py-3">{CONDITION_LABEL[order.listing.condition]}</td>
              <td className="py-3 text-right">{formatTaka(order.amount)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2} className="pt-4 text-right font-semibold">
                {refunded ? "Refunded" : "Total paid"}
              </td>
              <td className="pt-4 text-right text-lg font-bold">{formatTaka(order.payment.amount)}</td>
            </tr>
          </tfoot>
        </table>
        <dl className="mt-8 grid grid-cols-2 gap-4 rounded-lg bg-muted/60 p-4 text-xs">
          <div>
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="font-mono break-all">{order.payment.transactionId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Method</dt>
            <dd className="capitalize">{order.payment.method} through Stripe</dd>
          </div>
        </dl>
        <p className="mt-8 text-center text-xs text-muted-foreground">Thank you for buying pre-owned. Questions about this order? Write to hello@bechedaw.com with the order number.</p>
      </article>
    </div>
  );
}
