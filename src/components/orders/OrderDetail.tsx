"use client";

import { ArrowLeft, CheckCircle2, CircleDot, PackageCheck, ReceiptText, Undo2, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { Stars } from "@/components/common/Stars";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { OrderStatusBadge, Panel, PaymentBadge } from "@/components/dashboard/ui";
import { ConditionBadge } from "@/components/listing/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime, formatTaka, shortId } from "@/lib/format";
import type { OrderDetail as Detail, OrderEvent } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { ReviewDialog } from "./ReviewDialog";
import { ShipDialog } from "./ShipDialog";

const EVENT_ICON: Record<OrderEvent["status"], typeof CircleDot> = {
  placed: CircleDot,
  pending: CircleDot,
  confirmed: CheckCircle2,
  shipped: PackageCheck,
  delivered: CheckCircle2,
  reviewed: CheckCircle2,
  cancelled: XCircle,
  refunded: Undo2,
};

export function OrderDetail({ id, backHref }: { id: string; backHref: string }) {
  const { data: order, error, reload } = useApi<Detail>(`/orders/${id}`);

  async function act(path: string, body: unknown, done: string) {
    try {
      await api(`/orders/${id}/${path}`, { method: "PATCH", body });
      toast.success(done);
      reload();
    } catch (reason) {
      toast.error((reason as Error).message);
      throw reason;
    }
  }

  if (error) return <EmptyState title="This order could not be found" text={error} action={<Button asChild><Link href={backHref}>Back to orders</Link></Button>} />;
  if (!order) return <Skeleton className="h-[480px] rounded-xl" />;

  const { side } = order;
  const paid = order.paymentStatus === "paid" || order.paymentStatus === "refunded";
  const sellerName = order.seller.businessName ?? order.seller.name;

  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Back to orders
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold md:text-3xl">Order {shortId(order._id)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PaymentBadge status={order.paymentStatus} />
          <OrderStatusBadge status={order.status} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {side === "buyer" && order.status === "pending" && (
          <ConfirmDialog trigger={<Button variant="outline">Cancel checkout</Button>} title="Cancel this checkout?" description="The item is released for other buyers. Nothing has been charged." confirmLabel="Cancel checkout" destructive onConfirm={() => act("cancel", {}, "Checkout cancelled")} />
        )}
        {side !== "seller" && order.status === "shipped" && (
          <ConfirmDialog
            trigger={
              <Button>
                <PackageCheck /> Mark as delivered
              </Button>
            }
            title="Did the item arrive?"
            description="Mark the order delivered once you have it in hand and it matches the listing."
            confirmLabel="Yes, it arrived"
            onConfirm={() => act("deliver", {}, "Marked as delivered")}
          />
        )}
        {side === "buyer" && order.canReview && <ReviewDialog orderId={order._id} sellerName={sellerName} onDone={reload} />}
        {side === "seller" && order.status === "confirmed" && <ShipDialog onShip={(note) => act("ship", note ? { note } : {}, "Marked as shipped. The buyer has been told.")} />}
        {side === "seller" && order.status === "shipped" && (
          <ConfirmDialog trigger={<Button variant="outline">Mark as delivered</Button>} title="Mark this order as delivered?" description="Use this when the courier confirms delivery." confirmLabel="Mark delivered" onConfirm={() => act("deliver", {}, "Marked as delivered")} />
        )}
        {side === "seller" && order.status === "confirmed" && (
          <ConfirmDialog
            trigger={<Button variant="destructive">Cancel and refund</Button>}
            title="Cancel this paid order?"
            description="The buyer gets a full refund to their card and the listing goes live again."
            confirmLabel="Cancel and refund"
            destructive
            reason={{ label: "Tell the buyer why", min: 10, placeholder: "The item was damaged while packing." }}
            onConfirm={(reason) => act("cancel", { reason }, "Order cancelled and refunded")}
          />
        )}
        {side === "admin" && order.paymentStatus === "paid" && (order.status === "confirmed" || order.status === "shipped") && (
          <ConfirmDialog
            trigger={
              <Button variant="destructive">
                <Undo2 /> Refund
              </Button>
            }
            title="Refund this order?"
            description="The full amount goes back to the buyer's card through Stripe, and the listing goes live again."
            confirmLabel="Send refund"
            destructive
            reason={{ label: "Reason for the refund", min: 10, placeholder: "The buyer reported the item never arrived." }}
            onConfirm={(reason) => act("refund", { reason }, "Refund sent")}
          />
        )}
        {paid && (
          <Button variant="outline" asChild>
            <Link href={`/receipt/${order._id}`} target="_blank">
              <ReceiptText /> Receipt
            </Link>
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Item">
            <div className="flex gap-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">{order.listing.image && <Image src={order.listing.image} alt="" fill sizes="96px" className="object-cover" />}</div>
              <div className="min-w-0 space-y-1.5">
                <Link href={`/listings/${order.listingId}`} className="font-semibold hover:text-primary">
                  {order.listing.title}
                </Link>
                <ConditionBadge condition={order.listing.condition} />
                <p className="text-2xl font-bold">{formatTaka(order.amount)}</p>
              </div>
            </div>
          </Panel>
          <Panel title="Timeline">
            <ol className="relative space-y-5 border-l pl-6">
              {order.timeline.map((event, index) => {
                const Icon = EVENT_ICON[event.status];
                const last = index === order.timeline.length - 1;
                return (
                  <li key={`${event.status}-${event.at}`} className="relative">
                    <span className={cn("absolute top-0.5 -left-[35px] grid size-6 place-items-center rounded-full border-2 border-card", last ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                      <Icon className="size-3.5" />
                    </span>
                    <p className="text-sm font-semibold capitalize">{event.status === "placed" ? "Checkout started" : event.status}</p>
                    <p className="text-sm text-muted-foreground">{event.note}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(event.at)}</p>
                  </li>
                );
              })}
            </ol>
          </Panel>
          {order.review && (
            <Panel title={side === "buyer" ? "Your review" : "Buyer's review"}>
              <Stars value={order.review.rating} />
              <p className="mt-2">{order.review.comment}</p>
              {order.review.removed && <p className="mt-2 text-sm text-destructive">Removed by an admin: {order.review.removedReason}</p>}
            </Panel>
          )}
        </div>
        <div className="space-y-6">
          <Panel title={side === "buyer" ? "Seller" : side === "seller" ? "Buyer" : "People"}>
            <dl className="space-y-3 text-sm">
              {side !== "seller" && (
                <div>
                  <dt className="text-muted-foreground">Seller</dt>
                  <dd className="font-medium">{sellerName}</dd>
                  {order.seller.businessName && <dd className="text-muted-foreground">{order.seller.name}</dd>}
                </div>
              )}
              {side !== "buyer" && (
                <div>
                  <dt className="text-muted-foreground">Buyer</dt>
                  <dd className="font-medium">{order.buyer.name}</dd>
                  <dd className="text-muted-foreground">{order.buyer.email}</dd>
                </div>
              )}
            </dl>
          </Panel>
          <Panel title="Shipping to">
            <address className="space-y-0.5 text-sm not-italic">
              <p className="font-medium">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}</p>
              <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
            </address>
          </Panel>
          <Panel title="Payment">
            {order.payment ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="font-semibold">{formatTaka(order.payment.amount)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd className="capitalize">{order.payment.method}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    <PaymentBadge status={order.payment.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd className="font-mono text-xs break-all">{order.payment.transactionId}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">{order.status === "pending" ? "Waiting for payment. The hold ends 30 minutes after checkout started." : "No payment was taken for this order."}</p>
            )}
            {order.cancelReason && <p className="mt-3 border-t pt-3 text-sm text-muted-foreground">Reason: {order.cancelReason}</p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
