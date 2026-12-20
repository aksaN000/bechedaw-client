import type { Metadata } from "next";
import { ListingDetailView } from "@/components/details/ListingDetailView";
import { serverApi } from "@/lib/server-api";
import type { ListingDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Listing details" };

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = /^[a-f\d]{24}$/i.test(id) ? await serverApi<ListingDetail>(`/listings/${id}`, 0) : null;
  return <ListingDetailView id={id} initial={listing} />;
}
