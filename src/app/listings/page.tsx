import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseView } from "@/components/browse/BrowseView";
import { PageHeader } from "@/components/common/PageHeader";
import { type Page, query } from "@/lib/api";
import { serverApi } from "@/lib/server-api";
import type { Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Browse listings", description: "Search pre-owned phones, furniture, bicycles, books and more from verified sellers across Bangladesh." };

export default async function ListingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(await searchParams)) if (typeof value === "string") params.set(name, value);
  const data = await serverApi<Page<Listing>>(`/listings${query({ ...Object.fromEntries(params), limit: 12 })}`, 30);
  return (
    <>
      <PageHeader eyebrow="Browse" title="Find something good, pre-owned" text="Every listing here was checked by our team and comes from a verified seller. Filter by city, condition and price." />
      <Suspense>
        <BrowseView initial={data ? { key: params.toString(), data } : null} />
      </Suspense>
    </>
  );
}
