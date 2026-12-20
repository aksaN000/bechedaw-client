"use client";

import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { Panel, ToneBadge } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/layout/UserMenu";
import { RecentOrders } from "@/components/overview/RecentOrders";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import type { Order, UserProfile } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useAdminAction } from "./useAdminAction";
import { RoleBadge, UserActions } from "./UsersAdmin";

type Detail = UserProfile & { bought: Order[]; sold: Order[]; listingCount: number };

export function UserDetail({ id }: { id: string }) {
  const { data: user, error, reload } = useApi<Detail>(`/users/${id}`);
  const act = useAdminAction(reload);
  if (error) return <EmptyState title="This account could not be found" text={error} />;
  if (!user) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/admin/users" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Back to users
      </Link>
      <div className="flex flex-wrap items-center gap-5 rounded-xl border bg-card p-6 shadow-card">
        <UserAvatar name={user.name} image={user.profileImage} className="size-20" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 className="font-heading text-2xl font-semibold">{user.name}</h1>
          <div className="flex flex-wrap gap-2">
            <RoleBadge user={user} />
            {user.isBanned && <ToneBadge tone="bad">Banned</ToneBadge>}
            {user.sellerSuspended && <ToneBadge tone="warn">Shop suspended</ToneBadge>}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Mail className="size-4" /> {user.email}
            </span>
            {user.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="size-4" /> {user.phone}
              </span>
            )}
            {user.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {user.address}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Joined {formatDate(user.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <UserActions user={user} act={act} />
        </div>
      </div>
      {user.role === "seller" && (
        <Panel title="Shop">
          <p className="font-semibold">{user.businessName ?? "No shop name yet"}</p>
          {user.businessDescription && <p className="mt-1 text-sm text-muted-foreground">{user.businessDescription}</p>}
          <p className="mt-3 text-sm">
            {user.listingCount} listing{user.listingCount === 1 ? "" : "s"}
            {user.sellerStatus === "approved" && (
              <>
                {" "}
                ·{" "}
                <Link href={`/sellers/${user._id}`} className="text-primary hover:underline">
                  public shop page
                </Link>
              </>
            )}
          </p>
        </Panel>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Orders as a buyer">
          <RecentOrders orders={user.bought} linkBase="/dashboard/admin/orders" side="buyer" />
        </Panel>
        <Panel title="Orders as a seller">
          <RecentOrders orders={user.sold} linkBase="/dashboard/admin/orders" side="seller" />
        </Panel>
      </div>
    </div>
  );
}
