"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/components/listing/ListingCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type Page, query } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import type { Listing } from "@/lib/types";

export function CategoryListings({ slug, initial }: { slug: string; initial: Page<Listing> | null }) {
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loaded, setLoaded] = useState<{ key: string; data: Page<Listing> } | null>(initial ? { key: "newest|1", data: initial } : null);
  const key = `${sort}|${page}`;
  const result = loaded?.data ?? null;
  const loadedKey = loaded?.key;

  useEffect(() => {
    if (loadedKey === key) return;
    let live = true;
    api<Page<Listing>>(`/listings${query({ category: slug, sort, page, limit: 12 })}`, { auth: false })
      .then(({ data }) => live && setLoaded({ key, data }))
      .catch(() => live && setLoaded({ key, data: { items: [], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } } }));
    return () => {
      live = false;
    };
  }, [slug, sort, page, key, loadedKey]);

  return (
    <div className="container-page py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{result ? `${formatNumber(result.meta.total)} live listing${result.meta.total === 1 ? "" : "s"}` : "Loading..."}</p>
        <Select value={sort} onValueChange={(value) => (setSort(value), setPage(1))}>
          <SelectTrigger className="w-48" aria-label="Sort listings">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="popular">Most viewed</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {!result ? (
        <ListingGrid>
          {Array.from({ length: 8 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </ListingGrid>
      ) : result.items.length === 0 ? (
        <EmptyState title="Nothing here right now" text="New things are listed every day. Check back soon, or browse another category." />
      ) : (
        <>
          <ListingGrid>
            {result.items.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </ListingGrid>
          <div className="mt-10">
            <Pagination
              page={page}
              totalPages={result.meta.totalPages}
              onChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
