import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseView } from "@/components/browse/BrowseView";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = { title: "Browse listings", description: "Search pre-owned phones, furniture, bicycles, books and more from verified sellers across Bangladesh." };

export default function ListingsPage() {
  return (
    <>
      <PageHeader eyebrow="Browse" title="Find something good, pre-owned" text="Every listing here was checked by our team and comes from a verified seller. Filter by city, condition and price." />
      <Suspense>
        <BrowseView />
      </Suspense>
    </>
  );
}
