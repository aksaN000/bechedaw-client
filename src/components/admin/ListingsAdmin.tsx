"use client";

import { Check, Eye, Search, Sparkles, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { ListingStatusBadge, PageTitle, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Page, query } from "@/lib/api";
import { useCategories } from "@/lib/categories";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useAdminAction } from "./useAdminAction";

const STATUSES = [
  { value: "", label: "All" },
  { value: "pending", label: "To review" },
  { value: "approved", label: "Live" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

export function ListingsAdmin() {
  const params = useSearchParams();
  const seller = params.get("seller") ?? "";
  const categories = useCategories();
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<Listing>>(`/listings/admin/all${query({ status, seller, search, category: category === "all" ? "" : category, sort, page, limit: 10 })}`);
  const act = useAdminAction(reload);

  return (
    <>
      <PageTitle title="Listings" text={seller ? "Listings from one seller." : "Approve new listings, feature the good ones and remove anything that breaks the rules."} action={seller ? <Button variant="outline" asChild><Link href="/dashboard/admin/listings">Show all sellers</Link></Button> : undefined} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
          {STATUSES.map((item) => (
            <button key={item.label} type="button" onClick={() => (setStatus(item.value), setPage(1))} className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground", status === item.value && "bg-card text-foreground shadow-sm")}>
              {item.label}
            </button>
          ))}
        </div>
        <Select value={category} onValueChange={(value) => (setCategory(value), setPage(1))}>
          <SelectTrigger className="w-44" aria-label="Category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item._id} value={item.slug}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(value) => (setSort(value), setPage(1))}>
          <SelectTrigger className="w-44" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="popular">Most viewed</SelectItem>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
          </SelectContent>
        </Select>
        <form
          className="relative ml-auto min-w-56"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(typed.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Search title or description" className="pl-9" aria-label="Search listings" />
        </form>
      </div>
      {error ? (
        <EmptyState title="Listings could not load" text={error} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title={status === "pending" ? "Nothing waiting for review" : "No listings match"} />
      ) : (
        <>
          <TableShell>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead>Listed</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((listing) => {
                  const live = listing.status === "approved" || listing.status === "active";
                  return (
                    <TableRow key={listing._id}>
                      <TableCell className="whitespace-normal">
                        <div className="flex max-w-80 min-w-56 items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">{listing.images[0] && <Image src={listing.images[0]} alt="" fill sizes="48px" className="object-cover" />}</div>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-sm font-medium">{listing.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {listing.category.name}
                              {listing.isFeatured && <span className="ml-1.5 font-semibold text-primary">· Featured</span>}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{listing.seller.businessName ?? listing.seller.name}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{formatTaka(listing.price)}</TableCell>
                      <TableCell>
                        <ListingStatusBadge status={listing.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(listing.views)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(listing.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" asChild aria-label="View">
                            <Link href={`/listings/${listing._id}`} target="_blank">
                              <Eye />
                            </Link>
                          </Button>
                          {(listing.status === "pending" || listing.status === "rejected") && (
                            <ConfirmDialog
                              trigger={
                                <Button variant="ghost" size="icon-sm" aria-label="Approve" className="text-success">
                                  <Check />
                                </Button>
                              }
                              title="Approve this listing?"
                              description={`"${listing.title}" goes live on Bechedaw and the seller is told.`}
                              confirmLabel="Approve"
                              onConfirm={() => act(`/listings/${listing._id}/review`, "PATCH", { decision: "approve" }, "Approved")}
                            />
                          )}
                          {(listing.status === "pending" || live) && (
                            <ConfirmDialog
                              trigger={
                                <Button variant="ghost" size="icon-sm" aria-label="Reject" className="text-warning">
                                  <X />
                                </Button>
                              }
                              title="Reject this listing?"
                              description="It is taken off the site. The seller sees your reason and can fix it and resubmit."
                              confirmLabel="Reject"
                              destructive
                              reason={{ label: "Reason shown to the seller", min: 10, placeholder: "The photos do not show the item clearly." }}
                              onConfirm={(reason) => act(`/listings/${listing._id}/review`, "PATCH", { decision: "reject", reason }, "Rejected")}
                            />
                          )}
                          {live && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={listing.isFeatured ? "Unfeature" : "Feature"}
                              aria-pressed={listing.isFeatured}
                              className={listing.isFeatured ? "text-marigold" : ""}
                              onClick={() => act(`/listings/${listing._id}/feature`, "PATCH", { isFeatured: !listing.isFeatured }, listing.isFeatured ? "Unfeatured" : "Featured").catch(() => null)}
                            >
                              <Sparkles className={listing.isFeatured ? "fill-current" : ""} />
                            </Button>
                          )}
                          <ConfirmDialog
                            trigger={
                              <Button variant="ghost" size="icon-sm" aria-label="Remove" className="text-destructive">
                                <Trash2 />
                              </Button>
                            }
                            title="Remove this listing?"
                            description="It is deleted from Bechedaw. Orders already placed keep their details. The seller is told why."
                            confirmLabel="Remove listing"
                            destructive
                            reason={{ label: "Reason shown to the seller", min: 5, placeholder: "Counterfeit items are not allowed." }}
                            onConfirm={(reason) => act(`/listings/${listing._id}`, "DELETE", { reason }, "Removed")}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
