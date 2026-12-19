import Image from "next/image";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/dashboard/ui";
import { formatTaka, timeAgo } from "@/lib/format";
import type { Order } from "@/lib/types";

export function RecentOrders({ orders, linkBase, side }: { orders: Order[]; linkBase: string; side: "buyer" | "seller" | "admin" }) {
  if (!orders.length) return <p className="py-6 text-center text-sm text-muted-foreground">No orders yet.</p>;
  return (
    <ul className="divide-y">
      {orders.map((order) => (
        <li key={order._id}>
          <Link href={`${linkBase}/${order._id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-muted">
            <div className="relative size-11 shrink-0 overflow-hidden rounded-md bg-muted">{order.listing.image && <Image src={order.listing.image} alt="" fill sizes="44px" className="object-cover" />}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{order.listing.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {side === "buyer" ? (order.seller.businessName ?? order.seller.name) : side === "seller" ? order.buyer.name : `${order.buyer.name} from ${order.seller.businessName ?? order.seller.name}`}, {timeAgo(order.createdAt)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums">{formatTaka(order.amount)}</span>
              <OrderStatusBadge status={order.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
