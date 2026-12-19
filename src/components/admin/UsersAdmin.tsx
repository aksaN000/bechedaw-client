"use client";

import { Ban, CircleCheck, Search, Store } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { PageTitle, TableShell, TableSkeleton, ToneBadge } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Page, query } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { UserProfile } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useAdminAction } from "./useAdminAction";

const ROLES = [
  { value: "user", label: "Buyers" },
  { value: "", label: "Everyone" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

export function RoleBadge({ user }: { user: UserProfile }) {
  if (user.role === "admin") return <ToneBadge tone="good">Admin</ToneBadge>;
  if (user.role === "seller") return <ToneBadge tone={user.sellerStatus === "approved" ? "good" : user.sellerStatus === "pending" ? "warn" : "bad"}>Seller, {user.sellerStatus}</ToneBadge>;
  return <ToneBadge tone="muted">Buyer</ToneBadge>;
}

export function UsersAdmin() {
  const [role, setRole] = useState("user");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<UserProfile>>(`/users${query({ role, search, page, limit: 12 })}`);
  const act = useAdminAction(reload);

  return (
    <>
      <PageTitle title="Users" text="Search accounts by name or email, see their orders, ban or unban them, and promote buyers to sellers." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {ROLES.map((item) => (
            <button key={item.label} type="button" onClick={() => (setRole(item.value), setPage(1))} className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground", role === item.value && "bg-card text-foreground shadow-sm")}>
              {item.label}
            </button>
          ))}
        </div>
        <form
          className="relative ml-auto min-w-64"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(typed.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Name or email" className="pl-9" aria-label="Search users" />
        </form>
      </div>
      {error ? (
        <EmptyState title="Users could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title="No accounts match" text="Try a different name or email." />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <Link href={`/dashboard/admin/users/${user._id}`} className="flex items-center gap-3 hover:text-primary">
                        <UserAvatar name={user.name} image={user.profileImage} className="size-9" />
                        <span className="min-w-0">
                          <span className="block font-medium">{user.name}</span>
                          <span className="block text-xs text-muted-foreground">{user.email}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <RoleBadge user={user} />
                    </TableCell>
                    <TableCell>{user.isBanned ? <ToneBadge tone="bad">Banned</ToneBadge> : user.sellerSuspended ? <ToneBadge tone="warn">Shop suspended</ToneBadge> : <ToneBadge tone="good">Active</ToneBadge>}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/admin/users/${user._id}`}>Details</Link>
                        </Button>
                        <UserActions user={user} act={act} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableShell>
          <div className="mt-4">
            <Pagination page={page} totalPages={data.meta.totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </>
  );
}

export function UserActions({ user, act }: { user: UserProfile; act: ReturnType<typeof useAdminAction> }) {
  if (user.role === "admin") return null;
  return (
    <>
      {user.role === "user" && (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm">
              <Store /> Make seller
            </Button>
          }
          title={`Make ${user.name} a seller?`}
          description="Their account becomes an approved seller account right away, and they can start listing."
          confirmLabel="Make seller"
          onConfirm={() => act(`/users/${user._id}/promote`, "PATCH", undefined, "Promoted")}
        />
      )}
      {user.isBanned ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm">
              <CircleCheck /> Unban
            </Button>
          }
          title={`Unban ${user.name}?`}
          description="They can log in again and their listings come back."
          confirmLabel="Unban"
          onConfirm={() => act(`/users/${user._id}/ban`, "PATCH", { isBanned: false }, "Unbanned")}
        />
      ) : (
        <ConfirmDialog
          trigger={
            <Button variant="destructive" size="sm">
              <Ban /> Ban
            </Button>
          }
          title={`Ban ${user.name}?`}
          description="They are logged out of the API at once, cannot log in again, and their listings are hidden. Past orders are kept."
          confirmLabel="Ban account"
          destructive
          onConfirm={() => act(`/users/${user._id}/ban`, "PATCH", { isBanned: true }, "Banned")}
        />
      )}
    </>
  );
}
