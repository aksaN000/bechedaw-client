"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/components/listing/ListingCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { api, type Page, query } from "@/lib/api";
import { useCategories } from "@/lib/categories";
import { CONDITION_LABEL, formatNumber, formatTaka } from "@/lib/format";
import type { Condition, Listing } from "@/lib/types";
import { type FilterValues, Filters } from "./Filters";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most viewed" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];
type Key = "search" | "category" | "condition" | "minPrice" | "maxPrice" | "location" | "featured" | "sort" | "page";

export type BrowseResult = { key: string; data: Page<Listing> };

export function BrowseView({ initial }: { initial: BrowseResult | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const categories = useCategories();
  const [loaded, setLoaded] = useState<BrowseResult | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const read = (key: Key) => params.get(key) ?? "";
  const values: FilterValues = { category: read("category"), condition: read("condition"), minPrice: read("minPrice"), maxPrice: read("maxPrice"), location: read("location"), featured: read("featured") };
  const search = read("search");
  const sort = read("sort") || "newest";
  const page = Number(read("page")) || 1;
  const key = params.toString();
  const result = loaded?.data ?? null;
  const pending = loaded !== null && loaded.key !== key;
  const loadedKey = loaded?.key;

  useEffect(() => {
    if (loadedKey === key) return;
    let live = true;
    const current = new URLSearchParams(key);
    api<Page<Listing>>(`/listings${query({ ...Object.fromEntries(current), limit: 12 })}`, { auth: false })
      .then(({ data }) => live && (setLoaded({ key, data }), setError(null)))
      .catch((reason: Error) => live && setError(reason.message));
    return () => {
      live = false;
    };
  }, [key, loadedKey]);

  function update(patch: Partial<Record<Key, string>>, keepPage = false) {
    const next = new URLSearchParams(params.toString());
    for (const [name, value] of Object.entries(patch)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    if (!keepPage) next.delete("page");
    window.history.pushState(null, "", `${pathname}?${next.toString()}`);
  }

  const reset = () => window.history.pushState(null, "", pathname);

  const chips = [
    search && { key: "search", label: `"${search}"` },
    values.category && { key: "category", label: categories.find((item) => item.slug === values.category)?.name ?? values.category },
    values.condition && { key: "condition", label: CONDITION_LABEL[values.condition as Condition] ?? values.condition },
    (values.minPrice || values.maxPrice) && { key: "price", label: `${values.minPrice ? formatTaka(Number(values.minPrice)) : "Any"} to ${values.maxPrice ? formatTaka(Number(values.maxPrice)) : "any"}` },
    values.location && { key: "location", label: values.location },
    values.featured && { key: "featured", label: "Featured" },
  ].filter(Boolean) as { key: string; label: string }[];

  const filters = <Filters key={`${values.minPrice}|${values.maxPrice}`} values={values} onChange={(patch) => (update(patch), setOpen(false))} onReset={() => (reset(), setOpen(false))} />;

  return (
    <div className="container-page grid grid-cols-1 gap-8 py-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-24">{filters}</div>
      </aside>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-sm text-muted-foreground" aria-live="polite">
            {result ? `${formatNumber(result.meta.total)} listing${result.meta.total === 1 ? "" : "s"} found` : "Searching..."}
          </p>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal /> Filters {chips.length > 0 && `(${chips.length})`}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-8">{filters}</div>
            </SheetContent>
          </Sheet>
          <Select value={sort} onValueChange={(value) => update({ sort: value === "newest" ? "" : value })}>
            <SelectTrigger className="w-48" aria-label="Sort listings">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => update(chip.key === "price" ? { minPrice: "", maxPrice: "" } : { [chip.key]: "" })}
                className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground hover:bg-accent/70"
              >
                {chip.label} <X className="size-3.5" />
              </button>
            ))}
          </div>
        )}
        {error ? (
          <EmptyState title="Listings could not load" text={error} action={<Button onClick={() => router.refresh()}>Try again</Button>} />
        ) : !result ? (
          <ListingGrid className="xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ListingCardSkeleton key={index} />
            ))}
          </ListingGrid>
        ) : result.items.length === 0 ? (
          <EmptyState title="Nothing matches yet" text="Try a wider price range, another city, or fewer filters. New things are listed every day." action={<Button onClick={reset}>Clear filters</Button>} />
        ) : (
          <>
            <ListingGrid className={pending ? "opacity-60 transition-opacity xl:grid-cols-3" : "transition-opacity xl:grid-cols-3"}>
              {result.items.map((listing, index) => (
                <ListingCard key={listing._id} listing={listing} priority={index < 3} />
              ))}
            </ListingGrid>
            <div className="mt-10">
              <Pagination
                page={page}
                totalPages={result.meta.totalPages}
                onChange={(next) => {
                  update({ page: next > 1 ? String(next) : "" }, true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
