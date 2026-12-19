"use client";

import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { ListingStatusBadge, PageTitle, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, type Page, query } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "approved", label: "Live" },
  { value: "pending", label: "In review" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

export function MyListings() {
  const [status, setStatus] = useState("");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<Listing>>(`/listings/mine${query({ status, search, page, limit: 10 })}`);

  async function remove(listing: Listing) {
    try {
      await api(`/listings/${listing._id}`, { method: "DELETE" });
      toast.success("Listing deleted. Past orders keep their details.");
      reload();
    } catch (reason) {
      toast.error((reason as Error).message);
      throw reason;
    }
  }

  return (
    <>
      <PageTitle
        title="My Listings"
        text="Everything you have listed. Edits to photos or details go back for a quick review."
        action={
          <Button asChild>
            <Link href="/dashboard/seller/listings/create">
              <Plus /> Create listing
            </Link>
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
          {TABS.map((tab) => (
            <button key={tab.label} type="button" onClick={() => (setStatus(tab.value), setPage(1))} className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground", status === tab.value && "bg-card text-foreground shadow-sm")}>
              {tab.label}
            </button>
          ))}
        </div>
        <form
          className="relative ml-auto min-w-56"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(typed.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Search your listings" className="pl-9" aria-label="Search your listings" />
        </form>
      </div>
      {error ? (
        <EmptyState title="Your listings could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState
          title={status || search ? "Nothing here" : "You have not listed anything yet"}
          text={status || search ? "Try another tab or search." : "Your first listing takes a few minutes. Good photos sell faster."}
          action={
            !status && !search ? (
              <Button asChild>
                <Link href="/dashboard/seller/listings/create">Create your first listing</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((listing) => (
                  <TableRow key={listing._id}>
                    <TableCell className="whitespace-normal">
                      <div className="flex max-w-80 min-w-56 items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">{listing.images[0] && <Image src={listing.images[0]} alt="" fill sizes="48px" className="object-cover" />}</div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-medium">{listing.title}</p>
                          {listing.status === "rejected" && listing.rejectionReason && <p className="line-clamp-2 text-xs text-destructive">{listing.rejectionReason}</p>}
                          {listing.isFeatured && <p className="text-xs font-semibold text-primary">Featured</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{formatTaka(listing.price)}</TableCell>
                    <TableCell>
                      <ListingStatusBadge status={listing.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(listing.views)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(listing.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" asChild aria-label="View">
                          <Link href={`/listings/${listing._id}`}>
                            <Eye />
                          </Link>
                        </Button>
                        {listing.status !== "sold" && (
                          <Button variant="ghost" size="icon-sm" asChild aria-label="Edit">
                            <Link href={`/dashboard/seller/listings/${listing._id}/edit`}>
                              <Pencil />
                            </Link>
                          </Button>
                        )}
                        <ConfirmDialog
                          trigger={
                            <Button variant="ghost" size="icon-sm" aria-label="Delete" className="text-destructive">
                              <Trash2 />
                            </Button>
                          }
                          title="Delete this listing?"
                          description={listing.status === "sold" ? "It disappears from your shop. The order and receipt for this sale are kept." : "It disappears from Bechedaw for good. Anyone who saved it loses it from their wishlist."}
                          confirmLabel="Delete listing"
                          destructive
                          onConfirm={() => remove(listing)}
                        />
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
