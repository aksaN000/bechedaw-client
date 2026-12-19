"use client";

import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatTaka, shortId } from "@/lib/format";
import type { Order } from "@/lib/types";

type Result = { order: Order | null; paid: boolean };

export function PaymentResult() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(sessionId ? null : "This page needs a payment reference.");

  useEffect(() => {
    if (!sessionId) return;
    api<Result>(`/payments/confirm?session_id=${encodeURIComponent(sessionId)}`)
      .then(({ data }) => setResult(data))
      .catch((reason: Error) => setError(reason.message));
  }, [sessionId]);

  const order = result?.order;
  const ordersHref = "/dashboard/user/orders";
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-card">
        {error ? (
          <>
            <XCircle className="mx-auto size-14 text-destructive" />
            <h1 className="mt-4 font-heading text-2xl font-semibold">We could not confirm this payment</h1>
            <p className="mt-2 text-muted-foreground">{error} If money left your account, it will show in your orders within a few minutes.</p>
          </>
        ) : !result ? (
          <>
            <Loader2 className="mx-auto size-12 animate-spin text-primary" />
            <h1 className="mt-4 font-heading text-2xl font-semibold">Checking your payment</h1>
            <p className="mt-2 text-muted-foreground">We are confirming the payment with Stripe. This takes a moment.</p>
          </>
        ) : result.paid && order?.status === "refunded" ? (
          <>
            <Clock className="mx-auto size-14 text-warning" />
            <h1 className="mt-4 font-heading text-2xl font-semibold">The item sold just before you paid</h1>
            <p className="mt-2 text-muted-foreground">Your payment of {formatTaka(order.amount)} has been refunded to your card. Sorry about that.</p>
          </>
        ) : result.paid && order ? (
          <>
            <CheckCircle2 className="mx-auto size-14 text-success" />
            <h1 className="mt-4 font-heading text-2xl font-semibold">Payment received</h1>
            <p className="mt-2 text-muted-foreground">
              Order {shortId(order._id)} for <span className="font-medium text-foreground">{order.listing.title}</span> is confirmed. We told the seller to ship it to {order.shippingAddress.city}.
            </p>
            <p className="mt-4 text-3xl font-bold">{formatTaka(order.amount)}</p>
          </>
        ) : (
          <>
            <Clock className="mx-auto size-14 text-warning" />
            <h1 className="mt-4 font-heading text-2xl font-semibold">Payment not finished</h1>
            <p className="mt-2 text-muted-foreground">Stripe has not confirmed this payment yet. If you closed the page early, you can start checkout again.</p>
          </>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order && result?.paid && (
            <Button asChild>
              <Link href={`${ordersHref}/${order._id}`}>View order</Link>
            </Button>
          )}
          {order && result?.paid && order.status !== "refunded" && (
            <Button variant="outline" asChild>
              <Link href={`/receipt/${order._id}`}>Receipt</Link>
            </Button>
          )}
          <Button variant="ghost" asChild>
            <Link href="/listings">Keep browsing</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
